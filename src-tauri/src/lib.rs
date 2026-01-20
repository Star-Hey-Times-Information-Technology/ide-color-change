use serde::{Deserialize, Serialize};
use serde_json::{json, Value};
use std::fs;
use std::path::{Path, PathBuf};
use std::time::UNIX_EPOCH;
use sysinfo::System;
use tauri::{AppHandle, LogicalPosition, LogicalSize, Manager};

#[cfg(target_os = "macos")]
use accessibility::AXUIElement;
#[cfg(target_os = "macos")]
use core_foundation::array::CFArray;
#[cfg(target_os = "macos")]
use core_foundation::base::{CFType, TCFType};
#[cfg(target_os = "macos")]
use core_foundation::string::CFString;
#[cfg(target_os = "macos")]
use core_foundation::ConcreteCFType;

#[derive(Serialize, Deserialize, Debug, Clone)]
pub struct ConfigPaths {
    pub project: Option<String>,
    pub project_name: Option<String>,
    pub last_modified: Option<u64>,
}

#[derive(Serialize, Deserialize, Debug, Clone)]
pub struct VscodeProject {
    pub name: String,
    pub path: String,
    pub settings_path: String,
    pub window_title: String,
    pub pid: u32,
    pub last_modified: u64,
}

// 获取目录最后修改时间的辅助函数
fn get_dir_last_modified(path: &Path) -> Option<u64> {
    fs::metadata(path)
        .and_then(|m| m.modified())
        .ok()
        .and_then(|t| t.duration_since(UNIX_EPOCH).ok())
        .map(|d| d.as_secs())
}

#[tauri::command]
fn get_vscode_paths(project_dir: Option<String>) -> ConfigPaths {
    let mut paths = ConfigPaths {
        project: None,
        project_name: None,
        last_modified: None,
    };

    if let Some(dir) = project_dir {
        let dir_path = PathBuf::from(&dir);
        let settings_file = dir_path.join(".vscode/settings.json");

        // 确保 .vscode 目录存在
        let vscode_dir = dir_path.join(".vscode");
        if !vscode_dir.exists() {
            let _ = fs::create_dir_all(&vscode_dir);
        }

        paths.project = Some(settings_file.to_string_lossy().into_owned());
        paths.project_name = dir_path
            .file_name()
            .map(|n| n.to_string_lossy().into_owned());
        paths.last_modified = get_dir_last_modified(&dir_path);
    }

    paths
}

#[cfg(target_os = "macos")]
extern "C" {
    fn AXUIElementCopyAttributeValue(
        element: core_foundation::base::CFTypeRef,
        attribute: core_foundation::base::CFTypeRef,
        value: *mut core_foundation::base::CFTypeRef,
    ) -> i32;
}

#[cfg(target_os = "macos")]
fn get_attribute<T: TCFType + ConcreteCFType>(
    element: &AXUIElement,
    attribute_name: &str,
) -> Option<T> {
    let attr_name = CFString::new(attribute_name);
    let mut value: core_foundation::base::CFTypeRef = std::ptr::null();
    unsafe {
        let element_ptr = element.as_concrete_TypeRef() as core_foundation::base::CFTypeRef;
        let attr_ptr = attr_name.as_concrete_TypeRef() as core_foundation::base::CFTypeRef;

        if AXUIElementCopyAttributeValue(element_ptr, attr_ptr, &mut value) == 0 {
            if !value.is_null() {
                let cf_type = CFType::wrap_under_create_rule(value);
                return cf_type.downcast_into::<T>();
            }
        }
    }
    None
}

// We need to import AXValue stuff to get position/size.
// Since we can't easily modify Cargo.toml to add `core-graphics` or `application-services` bindings right now (or assuming they are there via tauri deps),
// we will start with just `AXDocument` for path detection which is `CFString` (URL).

// Helper to find project root by walking up
fn find_project_root(start_path: &Path, window_title: &str) -> Option<PathBuf> {
    let mut current = start_path;
    let separators = [" — ", " - "];
    // Candidate names from window title (e.g. "File.rs - ProjectName" -> "ProjectName")
    let title_parts: Vec<String> = separators
        .iter()
        .flat_map(|sep| window_title.split(sep))
        .map(|s| s.trim().to_lowercase())
        .collect();

    // First pass: Look for .vscode
    for ancestor in current.ancestors() {
        if ancestor.join(".vscode").exists() {
            return Some(ancestor.to_path_buf());
        }
        if title_parts.iter().any(|part| {
            ancestor
                .file_name()
                .map(|n| n.to_string_lossy().to_lowercase())
                == Some(part.clone())
        }) {
            // Keep this as a strong candidate, but prefer .vscode if higher up?
            // Actually if we find a name match, it's likely the root.
            // But let's check .vscode first.
        }
    }

    // Second pass: Look for name match if no .vscode found
    for ancestor in current.ancestors() {
        if let Some(name) = ancestor.file_name() {
            let name_lower = name.to_string_lossy().to_lowercase();
            if title_parts.contains(&name_lower) {
                return Some(ancestor.to_path_buf());
            }
        }
    }

    // If start_path itself is a dir and no better match, maybe return it?
    // But better to be safe.
    None
}

#[tauri::command]
async fn get_active_vscode_projects() -> Result<Vec<VscodeProject>, String> {
    let mut s = System::new();
    s.refresh_all();

    let mut projects = Vec::new();

    let pids: Vec<sysinfo::Pid> = s
        .processes()
        .iter()
        .filter(|(_, p)| {
            let name = p.name().to_string_lossy().to_lowercase();
            // Match "antigravity" (our IDE) or pure "electron"
            let is_candidate_name = name.contains("antigravity") || name == "electron";

            if !is_candidate_name {
                return false;
            }

            if let Some(exe) = p.exe() {
                let exe_path = exe.to_string_lossy().to_lowercase();
                exe_path.contains("antigravity.app")
            } else {
                false
            }
        })
        .map(|(pid, _)| *pid)
        .collect();

    if pids.is_empty() {
        return Ok(projects);
    }

    #[cfg(target_os = "macos")]
    {
        for pid in pids {
            let app = AXUIElement::application(pid.as_u32() as i32);
            if let Some(windows_array) = get_attribute::<CFArray>(&app, "AXWindows") {
                let windows: Vec<AXUIElement> = windows_array
                    .iter()
                    .filter_map(|ptr| unsafe {
                        if !ptr.is_null() {
                            return Some(AXUIElement::wrap_under_get_rule(*ptr as _));
                        }
                        None
                    })
                    .collect();

                for window in windows {
                    if let Some(cf_title) = get_attribute::<CFString>(&window, "AXTitle") {
                        let window_title = cf_title.to_string();

                        if window_title.is_empty() {
                            continue;
                        }

                        let mut found_path_buf: Option<PathBuf> = None;

                        // 1. Try AXDocument (reliable start point)
                        if let Some(cf_doc) = get_attribute::<CFString>(&window, "AXDocument") {
                            let doc_url_str = cf_doc.to_string();
                            if doc_url_str.starts_with("file://") {
                                if let Ok(url) = url::Url::parse(&doc_url_str) {
                                    if let Ok(path_buf) = url.to_file_path() {
                                        found_path_buf =
                                            find_project_root(&path_buf, &window_title);
                                        // If search failed but we have a path, and it's a directory, maybe use it?
                                        if found_path_buf.is_none() && path_buf.is_dir() {
                                            found_path_buf = Some(path_buf);
                                        } else if found_path_buf.is_none() {
                                            // Is file, use parent
                                            found_path_buf =
                                                path_buf.parent().map(|p| p.to_path_buf());
                                        }
                                    }
                                }
                            }
                        }

                        // 2. Fallback to lsof if no path found yet
                        if found_path_buf.is_none() {
                            use std::process::Command;

                            if let Ok(output) = Command::new("lsof")
                                .arg("-p")
                                .arg(pid.to_string())
                                .arg("-Fn")
                                .output()
                            {
                                let lsof_output = String::from_utf8_lossy(&output.stdout);
                                let lines: Vec<&str> = lsof_output.lines().collect();

                                // Strategy 2a: Look for open .vscode/settings.json or folder
                                for line in &lines {
                                    if line.starts_with('n') {
                                        let path_str = &line[1..];
                                        if path_str.contains("/.vscode") {
                                            // Found a .vscode path, extract project root
                                            // e.g. /Users/foo/proj/.vscode/settings.json -> /Users/foo/proj
                                            if let Some(idx) = path_str.find("/.vscode") {
                                                let root = &path_str[..idx];
                                                if Path::new(root).exists() {
                                                    found_path_buf = Some(PathBuf::from(root));
                                                    break;
                                                }
                                            }
                                        }
                                    }
                                }

                                // Strategy 2b: Match folder name with window title parts
                                if found_path_buf.is_none() {
                                    let separators = [" — ", " - "];
                                    let title_parts: Vec<String> = separators
                                        .iter()
                                        .flat_map(|sep| window_title.split(sep))
                                        .map(|s| s.trim().to_lowercase())
                                        .collect();

                                    let potential_paths: Vec<String> = lines
                                        .iter()
                                        .filter(|line| line.starts_with('n'))
                                        .map(|line| line[1..].to_string())
                                        .filter(|path| {
                                            !path.contains("/Contents/")
                                                && !path.contains("/Library/")
                                                && !path.starts_with("/dev/")
                                                && Path::new(path).is_dir()
                                        })
                                        .collect();

                                    for p in potential_paths {
                                        let path = Path::new(&p);
                                        if let Some(dir_name) = path
                                            .file_name()
                                            .map(|n| n.to_string_lossy().to_lowercase())
                                        {
                                            if title_parts.contains(&dir_name.to_string()) {
                                                found_path_buf = Some(path.to_path_buf());
                                                break;
                                            }
                                        }
                                    }
                                }
                            }
                        }

                        // Finalize
                        if let Some(final_path) = found_path_buf {
                            if final_path.exists() {
                                let dir_name = final_path
                                    .file_name()
                                    .map(|n| n.to_string_lossy().into_owned())
                                    .unwrap_or_else(|| "Unknown".to_string());

                                let settings_path = final_path.join(".vscode/settings.json");
                                let mtime = get_dir_last_modified(&final_path).unwrap_or(0);

                                projects.push(VscodeProject {
                                    name: dir_name,
                                    path: final_path.to_string_lossy().into_owned(),
                                    settings_path: settings_path.to_string_lossy().into_owned(),
                                    window_title: window_title.clone(),
                                    pid: pid.as_u32(),
                                    last_modified: mtime,
                                });
                                continue; // Next window
                            }
                        }

                        // 3. Add without path if still not found
                        projects.push(VscodeProject {
                            name: window_title.clone(),
                            path: String::new(),
                            settings_path: String::new(),
                            window_title: window_title.clone(),
                            pid: pid.as_u32(),
                            last_modified: 0,
                        });
                    }
                }
            }
        }
    }

    // 根据最后修改时间降序排序
    projects.sort_by(|a, b| b.last_modified.cmp(&a.last_modified));
    // 去重
    projects.dedup_by(|a, b| {
        if a.path.is_empty() || b.path.is_empty() {
            a.window_title == b.window_title && a.pid == b.pid
        } else {
            a.path == b.path
        }
    });

    Ok(projects)
}

#[tauri::command]
fn apply_theme(path: String, theme_config: Value) -> Result<(), String> {
    let settings_path = Path::new(&path);

    if let Some(parent) = settings_path.parent() {
        if !parent.exists() {
            fs::create_dir_all(parent).map_err(|e| format!("无法创建设置目录: {}", e))?;
        }
    }

    if settings_path.exists() {
        let backup_path = settings_path.with_extension("json.bak");
        if !backup_path.exists() {
            fs::copy(settings_path, backup_path).map_err(|e| format!("备份失败: {}", e))?;
        }
    }

    let mut json_content: Value = if settings_path.exists() {
        let content = fs::read_to_string(settings_path).map_err(|e| format!("读取失败: {}", e))?;
        serde_json::from_str(&content).unwrap_or(json!({}))
    } else {
        json!({})
    };

    json_content["workbench.colorCustomizations"] = theme_config;

    let updated_content =
        serde_json::to_string_pretty(&json_content).map_err(|e| format!("格式化失败: {}", e))?;
    fs::write(settings_path, updated_content).map_err(|e| format!("保存失败: {}", e))?;

    Ok(())
}

#[tauri::command]
fn restore_backup(path: String) -> Result<(), String> {
    let path = Path::new(&path);
    let backup_path = path.with_extension("json.bak");

    if backup_path.exists() {
        fs::copy(&backup_path, path).map_err(|e| format!("还原失败: {}", e))?;
        Ok(())
    } else {
        Err("该项目尚未创建备份，无法还原".into())
    }
}

// ----------------------------------------------------------------
// Windows Highlight Implementation
// ----------------------------------------------------------------

#[cfg(target_os = "macos")]
extern "C" {
    fn AXValueGetValue(
        value: core_foundation::base::CFTypeRef,
        value_type: u32,
        value_ptr: *mut std::ffi::c_void,
    ) -> bool;

}

#[repr(C)]
#[derive(Debug, Clone, Copy, Default)]
struct CGPoint {
    x: f64,
    y: f64,
}

#[repr(C)]
#[derive(Debug, Clone, Copy, Default)]
struct CGSize {
    width: f64,
    height: f64,
}

#[cfg(target_os = "macos")]
fn get_window_bounds(pid: u32, target_title: &str) -> Option<(f64, f64, f64, f64)> {
    use core_foundation::base::{CFTypeRef, TCFType};
    use core_foundation::string::CFString;

    let app = AXUIElement::application(pid as i32);
    if let Some(windows_array) = get_attribute::<CFArray>(&app, "AXWindows") {
        let windows: Vec<AXUIElement> = windows_array
            .iter()
            .filter_map(|ptr| unsafe {
                if !ptr.is_null() {
                    return Some(AXUIElement::wrap_under_get_rule(*ptr as _));
                }
                None
            })
            .collect();

        for window in windows {
            if let Some(cf_title) = get_attribute::<CFString>(&window, "AXTitle") {
                let window_title = cf_title.to_string();
                if window_title == target_title {
                    let mut x: f64 = 0.0;
                    let mut y: f64 = 0.0;
                    let mut width: f64 = 0.0;
                    let mut height: f64 = 0.0;

                    unsafe {
                        let window_ref = window.as_concrete_TypeRef();

                        // Get Position
                        let pos_attr = CFString::new("AXPosition");
                        let mut pos_val: CFTypeRef = std::ptr::null_mut();
                        if AXUIElementCopyAttributeValue(
                            window_ref as *const std::ffi::c_void,
                            pos_attr.as_concrete_TypeRef() as *const std::ffi::c_void,
                            &mut pos_val,
                        ) == 0
                        {
                            // kAXErrorSuccess = 0
                            if !pos_val.is_null() {
                                let mut point = CGPoint::default();
                                if AXValueGetValue(
                                    pos_val,
                                    1, // kAXValueCGPointType
                                    &mut point as *mut _ as *mut std::ffi::c_void,
                                ) {
                                    x = point.x;
                                    y = point.y;
                                }
                            }
                        }

                        // Get Size
                        let size_attr = CFString::new("AXSize");
                        let mut size_val: CFTypeRef = std::ptr::null_mut();
                        if AXUIElementCopyAttributeValue(
                            window_ref as *const std::ffi::c_void,
                            size_attr.as_concrete_TypeRef() as *const std::ffi::c_void,
                            &mut size_val,
                        ) == 0
                        {
                            if !size_val.is_null() {
                                let mut size = CGSize::default();
                                if AXValueGetValue(
                                    size_val,
                                    2, // kAXValueCGSizeType
                                    &mut size as *mut _ as *mut std::ffi::c_void,
                                ) {
                                    width = size.width;
                                    height = size.height;
                                }
                            }
                        }
                    }

                    if width > 0.0 && height > 0.0 {
                        return Some((x, y, width, height));
                    }
                }
            }
        }
    }
    None
}

#[tauri::command]
fn highlight_window(app: AppHandle, pid: u32, window_title: String) {
    #[cfg(target_os = "macos")]
    {
        if let Some((x, y, width, height)) = get_window_bounds(pid, &window_title) {
            if let Some(window) = app.get_webview_window("highlight") {
                let _ = window.set_position(LogicalPosition::new(x, y));
                let _ = window.set_size(LogicalSize::new(width, height));
                let _ = window.show();
                let _ = window.set_focus();
            }
        }
    }
}

#[tauri::command]
fn clear_highlight(app: AppHandle) {
    if let Some(window) = app.get_webview_window("highlight") {
        let _ = window.hide();
    }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![
            get_vscode_paths,
            get_active_vscode_projects,
            apply_theme,
            restore_backup,
            highlight_window,
            clear_highlight
        ])
        .run(tauri::generate_context!())
        .expect("Tauri 应用启动失败");
}
