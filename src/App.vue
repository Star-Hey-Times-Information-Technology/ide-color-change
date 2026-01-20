<script setup lang="ts">
import { ref, onMounted, computed } from "vue";
import { PRESET_THEMES, type ThemeConfig } from "./themes";
import { callBackend } from "./utils/platform";
import SidebarHeader from "./components/SidebarHeader.vue";
import ThemeItem from "./components/ThemeItem.vue";
import Button from 'primevue/button';
import { Check, RotateCcw } from "lucide-vue-next";

// 结构定义
interface VscodeProject {
  name: string;
  path: string;
  settings_path: string;
  window_title: string;
  pid: number;
  last_modified: number;
  currentThemeConfig?: Record<string, string>;
}

// 状态定义
// 默认不选中任何主题
const selectedTheme = ref<ThemeConfig | null>(null);
const activeProjects = ref<VscodeProject[]>([]);
const selectedProject = ref<VscodeProject | null>(null);
const statusMessage = ref("");
const statusSeverity = ref<"success" | "error" | "info">("info");
const isLoading = ref(false);

const activeProjectName = computed(() => selectedProject.value?.name);

function showStatus(msg: string, severity: "success" | "error" | "info" = "info") {
  statusMessage.value = msg;
  statusSeverity.value = severity;
  setTimeout(() => statusMessage.value = "", 3000);
}

// 检查两个颜色配置是否匹配
function isThemeMatch(presetColors: Record<string, string>, currentColors: Record<string, string>): boolean {
    if (!currentColors) return false;
    // 只要预设的颜色在当前配置中都存在且相等，就认为匹配
    // (允许当前配置有额外的颜色)
    for (const [key, value] of Object.entries(presetColors)) {
        if (currentColors[key]?.toLowerCase() !== value.toLowerCase()) {
            return false;
        }
    }
    return true;
}

// 扫描项目
async function refreshProjects() {
  isLoading.value = true;
  try {
    const result = await callBackend<VscodeProject[]>("get_active_vscode_projects");
    activeProjects.value = result || [];
    
    // Auto-select project
    if (result && result.length > 0) {
      if (!selectedProject.value || !result.find(p => p.path === selectedProject.value?.path)) {
        selectedProject.value = result[0];
      }
    } else {
      selectedProject.value = null;
    }

    // Auto-match theme
    if (selectedProject.value?.currentThemeConfig) {
        const current = selectedProject.value.currentThemeConfig;
        const matched = PRESET_THEMES.find(t => isThemeMatch(t.colors, current));
        if (matched) {
            selectedTheme.value = matched;
        } else {
            selectedTheme.value = null;
        }
    }

  } catch (e: any) {
    console.error(e);
    showStatus("扫描项目失败", "error");
  } finally {
    isLoading.value = false;
  }
}

async function apply() {
  if (!selectedProject.value) {
    showStatus("请先选择一个项目", "info");
    return;
  }
  
  if (!selectedTheme.value) {
    showStatus("请先选择一个主题", "info");
    return;
  }

  try {
    await callBackend("apply_theme", { 
      path: selectedProject.value.settings_path, 
      themeConfig: selectedTheme.value.colors 
    });
    showStatus(`已应用 "${selectedTheme.value.name}"`, "success");
  } catch (e: any) {
    showStatus(`应用失败: ${e}`, "error");
  }
}

async function restore() {
  if (!selectedProject.value) return;
  try {
    await callBackend("restore_backup", { path: selectedProject.value.settings_path });
    showStatus("已恢复默认设置", "success");
  } catch (e: any) {
    showStatus(`恢复失败: ${e}`, "error");
  }
}

const showProjectList = ref(false);
function toggleProjectList() {
    showProjectList.value = !showProjectList.value;
}
function selectProject(p: VscodeProject) {
    selectedProject.value = p;
    showProjectList.value = false;
}

onMounted(() => {
  refreshProjects();
});
</script>

<template>
  <div class="min-h-screen bg-[var(--vscode-sideBar-background)] text-[var(--vscode-foreground)] font-sans relative flex flex-col">
    
    <SidebarHeader 
        :isLoading="isLoading"
        :projectCount="activeProjects.length"
        :activeProjectName="activeProjectName"
        @refresh="refreshProjects"
        @selectProject="toggleProjectList"
    />

    <!-- Project Picker Overlay -->
    <div v-if="showProjectList" class="absolute inset-x-0 top-[60px] z-30 px-3">
        <div class="bg-[var(--vscode-dropdown-background)] text-[var(--vscode-dropdown-foreground)] rounded-sm shadow-xl border border-[var(--vscode-dropdown-border)] overflow-hidden">
            <div class="max-h-[200px] overflow-y-auto">
                <div 
                    v-for="p in activeProjects" 
                    :key="p.path"
                    @click="selectProject(p)"
                    class="p-2 border-b border-[var(--vscode-panel-border)] cursor-pointer text-xs hover:bg-[var(--vscode-list-hoverBackground)]"
                    :class="{ 'bg-[var(--vscode-list-activeSelectionBackground)] text-[var(--vscode-list-activeSelectionForeground)]': selectedProject?.path === p.path }"
                >
                    <div class="font-bold">{{ p.name }}</div>
                    <div class="text-[10px] opacity-70 truncate">{{ p.path }}</div>
                </div>
                <div v-if="activeProjects.length === 0" class="p-4 text-center text-xs opacity-50">
                    未发现活跃项目
                </div>
            </div>
        </div>
        <div class="fixed inset-0 bg-transparent z-[-1]" @click="showProjectList = false"></div>
    </div>

    <!-- Scrollable Theme List -->
    <main class="flex-1 overflow-y-auto px-4 pt-3 pb-20">
        <div class="grid grid-cols-1 gap-3">
            <ThemeItem 
                v-for="theme in PRESET_THEMES" 
                :key="theme.id"
                :theme="theme"
                :isSelected="selectedTheme?.id === theme.id"
                @click="selectedTheme = theme"
            />
        </div>
    </main>

    <!-- Bottom Actions: Sticky Footer -->
    <div class="sticky bottom-0 left-0 right-0 p-3 bg-[var(--vscode-sideBar-background)] border-t border-[var(--vscode-panel-border)] z-20 space-y-2 shadow-[0_-5px_15px_rgba(0,0,0,0.1)]">
        <Button 
            @click="apply" 
            class="w-full !rounded-sm !bg-[var(--vscode-button-background)] hover:!bg-[var(--vscode-button-hoverBackground)] !text-[var(--vscode-button-foreground)] !border-none py-2 flex items-center justify-center gap-2 transition-all active:scale-95 shadow-sm"
            :disabled="!selectedProject || !selectedTheme"
        >
            <Check class="w-3.5 h-3.5" />
            <span class="text-xs font-semibold">{{ selectedTheme ? '使用该配色' : '请选择主题' }}</span>
        </Button>
        <Button 
            @click="restore" 
            class="w-full !rounded-sm !bg-[var(--vscode-button-secondaryBackground)] hover:!bg-[var(--vscode-button-secondaryHoverBackground)] !text-[var(--vscode-button-secondaryForeground)] !border-none py-1.5 flex items-center justify-center gap-2 text-xs font-semibold transition-all active:scale-95"
            :disabled="!selectedProject"
        >
            <RotateCcw class="w-3 h-3" />
            <span>恢复默认</span>
        </Button>
    </div>

    <!-- Toast Notification -->
    <Transition 
        enter-active-class="transition duration-200 ease-out"
        enter-from-class="transform translate-y-5 opacity-0"
        enter-to-class="transform translate-y-0 opacity-100"
        leave-active-class="transition duration-150 ease-in"
        leave-from-class="transform translate-y-0 opacity-100"
        leave-to-class="transform translate-y-5 opacity-0"
    >
        <div v-if="statusMessage" class="fixed bottom-36 left-4 right-4 z-50 flex justify-center pointer-events-none">
            <div 
                class="px-3 py-2 rounded shadow-lg text-xs font-medium flex items-center gap-2"
                :class="statusSeverity === 'error' ? 'bg-[#ef4444] text-white' : 'bg-[var(--vscode-notifications-background)] text-[var(--vscode-notifications-foreground)] border border-[var(--vscode-notifications-border)]'"
            >
                <span v-if="statusSeverity === 'success'">🎉</span>
                <span>{{ statusMessage }}</span>
            </div>
        </div>
    </Transition>

  </div>
</template>

<style>
/* Global Resets */
:root {
    /* Fallback variables for dev environment */
    --vscode-sideBar-background: #1e1e1e;
    --vscode-foreground: #d4d4d4;
    --vscode-button-background: #0e639c;
    --vscode-button-foreground: #ffffff;
    --vscode-button-hoverBackground: #1177bb;
    --vscode-button-secondaryBackground: #303031;
    --vscode-button-secondaryForeground: #cccccc;
    --vscode-button-secondaryHoverBackground: #3c3c3d;
    --vscode-editor-background: #1e1e1e;
    --vscode-widget-border: #454545;
    --vscode-panel-border: #2b2b2b;
    --vscode-list-activeSelectionBackground: #094771;
    --vscode-list-activeSelectionForeground: #ffffff;
    --vscode-list-hoverBackground: #2a2d2e;
    --vscode-notifications-background: #252526;
    --vscode-notifications-foreground: #cccccc;
    --vscode-dropdown-background: #252526;
    --vscode-dropdown-foreground: #cccccc;
     --vscode-dropdown-border: #454545;
}

body {
    background-color: var(--vscode-sideBar-background);
    color: var(--vscode-foreground);
    margin: 0;
    padding: 0;
    overflow-x: hidden;
    min-width: 300px; /* Prevent layout collapse */
}

button:disabled {
    opacity: 0.5;
    cursor: not-allowed;
}

/* Hide scrollbar for cleaner look */
.scrollbar-hide::-webkit-scrollbar {
    display: none;
}
.scrollbar-hide {
    -ms-overflow-style: none;
    scrollbar-width: none;
}
</style>