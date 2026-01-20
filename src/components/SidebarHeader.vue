<script setup lang="ts">
import Button from 'primevue/button';
import { RefreshCw, Monitor, Zap } from "lucide-vue-next";

defineProps<{
    isLoading: boolean;
    projectCount: number;
    activeProjectName?: string;
}>();

defineEmits(['refresh', 'selectProject']);
</script>

<template>
  <div class="sticky top-0 z-20 bg-[var(--vscode-sideBar-background)] border-b border-[var(--vscode-panel-border)] px-4 py-3 flex flex-col gap-3">
    <!-- Top Bar: Title & Refresh -->
    <div class="flex items-center justify-between">
      <h1 class="text-xs font-bold text-[var(--vscode-sideBarTitle-foreground)] tracking-widest uppercase opacity-80">ZColor Themes</h1>
      <Button 
        @click="$emit('refresh')" 
        class="!p-1 !w-6 !h-6 !rounded-sm !bg-transparent hover:!bg-[var(--vscode-toolbar-hoverBackground)] !border-none !text-[var(--vscode-icon-foreground)] transition-colors"
        :loading="isLoading"
        title="刷新"
      >
        <template #icon>
            <RefreshCw class="w-3.5 h-3.5" :class="{ 'animate-spin': isLoading }" />
        </template>
      </Button>
    </div>

    <!-- Active Project Indicator -->
    <div 
        @click="$emit('selectProject')"
        class="group flex items-center gap-2 px-2 py-1.5 rounded-sm cursor-pointer hover:bg-[var(--vscode-list-hoverBackground)] transition-colors"
    >
        <div class="shrink-0 text-[var(--vscode-textLink-foreground)]">
             <Monitor v-if="activeProjectName" class="w-3.5 h-3.5" />
             <Zap v-else class="w-3.5 h-3.5 text-yellow-500" />
        </div>
        <div class="flex-1 min-w-0 flex flex-col">
             <p class="text-[9px] font-bold opacity-50 uppercase text-[var(--vscode-descriptionForeground)] leading-none mb-0.5">TARGET</p>
             <p class="text-xs font-medium truncate text-[var(--vscode-foreground)] leading-tight">
                 {{ activeProjectName || "未选择项目" }}
             </p>
        </div>
    </div>
  </div>
</template>

<style scoped>
/* Native-like look */
</style>
