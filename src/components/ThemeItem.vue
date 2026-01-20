<script setup lang="ts">
import { Check } from "lucide-vue-next";
import type { ThemeConfig } from "../themes";

defineProps<{
    theme: ThemeConfig;
    isSelected: boolean;
}>();

</script>

<template>
  <div 
    class="group relative cursor-pointer p-3 rounded-md transition-all duration-200 border border-transparent flex flex-col gap-2"
    :class="isSelected 
        ? 'bg-[var(--vscode-list-activeSelectionBackground)] text-[var(--vscode-list-activeSelectionForeground)] ring-1 ring-[var(--vscode-focusBorder)]' 
        : 'hover:bg-[var(--vscode-list-hoverBackground)] hover:text-[var(--vscode-list-hoverForeground)] text-[var(--vscode-foreground)]'"
  >
    <div class="flex items-center justify-between">
      <h3 class="text-sm font-semibold tracking-wide">
        {{ theme.name }}
      </h3>
      <Check v-if="isSelected" class="w-4 h-4" />
    </div>

    <!-- Mini IDE Preview Grid -->
    <div class="h-10 w-full flex rounded-sm overflow-hidden ring-1 ring-inset ring-white/10 shadow-sm">
        <!-- Activity Bar -->
        <div class="w-2 h-full" :style="{ backgroundColor: theme.colors['activityBar.background'] || '#333' }"></div>
        <!-- Side Bar -->
        <div class="w-8 h-full" :style="{ backgroundColor: theme.colors['sideBar.background'] || '#252526' }"></div>
        <!-- Editor Area -->
        <div class="flex-1 flex flex-col">
            <!-- Title Bar -->
            <div class="h-2 w-full" :style="{ backgroundColor: theme.colors['titleBar.activeBackground'] || '#3c3c3c' }"></div>
            <!-- Editor Bg -->
            <div class="flex-1 relative" :style="{ backgroundColor: theme.colors['editor.background'] || '#1e1e1e' }">
                <!-- Mock Syntax Highlighting Lines -->
                <div class="absolute top-1 left-1 w-2/3 h-0.5 opacity-40 rounded-full" :style="{ backgroundColor: theme.colors['editor.foreground'] || '#ccc' }"></div>
                <div class="absolute top-2.5 left-1 w-1/2 h-0.5 opacity-30 rounded-full" :style="{ backgroundColor: theme.colors['editor.foreground'] || '#ccc' }"></div>
                <div class="absolute top-4 left-1 w-3/4 h-0.5 opacity-30 rounded-full" :style="{ backgroundColor: theme.colors['editor.foreground'] || '#ccc' }"></div>
            </div>
            <!-- Status Bar -->
            <div class="h-1.5 w-full" :style="{ backgroundColor: theme.colors['statusBar.background'] || '#007acc' }"></div>
        </div>
    </div>
  </div>
</template>

<style scoped>
/* Ensure border box for rings */
div {
    box-sizing: border-box;
}
</style>
