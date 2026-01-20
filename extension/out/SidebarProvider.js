"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SidebarProvider = void 0;
const vscode = require("vscode");
const fs = require("fs");
const path = require("path");
class SidebarProvider {
    constructor(_extensionUri) {
        this._extensionUri = _extensionUri;
    }
    resolveWebviewView(webviewView, context, _token) {
        this._view = webviewView;
        webviewView.webview.options = {
            // Allow scripts in the webview
            enableScripts: true,
            localResourceRoots: [this._extensionUri],
        };
        webviewView.webview.html = this._getHtmlForWebview(webviewView.webview);
        // Message Handling (Frontend -> Backend)
        webviewView.webview.onDidReceiveMessage(async (data) => {
            switch (data.command) {
                case "get_active_vscode_projects": {
                    // In Extension mode, "Active Project" is THIS window.
                    const workspaceName = vscode.workspace.name || "Untitled";
                    const workspacePath = vscode.workspace.workspaceFolders?.[0].uri.fsPath || "";
                    // Mocking the 'list' as just the current one
                    webviewView.webview.postMessage({
                        command: "get_active_vscode_projects_response",
                        payload: [{
                                name: workspaceName,
                                path: workspacePath,
                                settings_path: path.join(workspacePath, ".vscode", "settings.json"),
                                window_title: workspaceName,
                                pid: process.pid,
                                last_modified: Date.now() / 1000,
                                currentThemeConfig: vscode.workspace.getConfiguration().get("workbench.colorCustomizations") || {}
                            }]
                    });
                    break;
                }
                case "apply_theme": {
                    await this.applyTheme(data.themeConfig);
                    break;
                }
                case "restore_backup": {
                    await this.restoreTheme();
                    break;
                }
                case "show_info": {
                    vscode.window.showInformationMessage(`Antigravity: ${data.message}`);
                    break;
                }
            }
        });
    }
    async applyTheme(themeConfig) {
        const config = vscode.workspace.getConfiguration();
        // 'workbench.colorCustomizations' works in settings.json
        // We update it at Workspace level
        try {
            await config.update("workbench.colorCustomizations", themeConfig, vscode.ConfigurationTarget.Workspace);
            vscode.window.showInformationMessage("Antigravity: Theme applied successfully.");
        }
        catch (e) {
            vscode.window.showErrorMessage(`Antigravity: Failed to apply theme. ${e}`);
        }
    }
    async restoreTheme() {
        const config = vscode.workspace.getConfiguration();
        try {
            await config.update("workbench.colorCustomizations", undefined, vscode.ConfigurationTarget.Workspace);
            vscode.window.showInformationMessage("Antigravity: Default theme restored.");
        }
        catch (e) {
            vscode.window.showErrorMessage(`Antigravity: Failed to restore. ${e}`);
        }
    }
    _getHtmlForWebview(webview) {
        // Get the local path to main script run in the webview, then convert it to a uri we can use in the webview.
        // We assume 'dist' from Vite is copied to 'media' in extension
        // We need to parse index.html to find the real filenames (Vite adds hashes)
        const mediaUri = vscode.Uri.joinPath(this._extensionUri, "media");
        const indexPath = path.join(mediaUri.fsPath, "index.html");
        let htmlContent = "<h1>Error loading UI</h1>";
        try {
            htmlContent = fs.readFileSync(indexPath, "utf-8");
        }
        catch (e) {
            console.error("Could not read index.html", e);
            return `<!DOCTYPE html><html><body><h1>Error: Build not found</h1><p>Please run npm run build:extension</p></body></html>`;
        }
        // Replace absolute paths or relative paths with webview URIs
        // Vite build output usually looks like: <script ... src="/assets/index.js"></script>
        // We need to change that to: src="${webview.asWebviewUri(...)}"
        // Smart Regex Replacement for Vite Assets
        // Replaces src="/assets/..." or href="/assets/..."
        // Note: Vite in this project is configured to output to dist/
        const assetsPath = webview.asWebviewUri(vscode.Uri.joinPath(mediaUri, "assets"));
        // Replace /assets/ with the real webview uri
        // Using a simple replace for simplicity, assuming base path is / or ./
        htmlContent = htmlContent.replace(/(src|href)="\/?assets\//g, `$1="${assetsPath}/`);
        return htmlContent;
    }
}
exports.SidebarProvider = SidebarProvider;
//# sourceMappingURL=SidebarProvider.js.map