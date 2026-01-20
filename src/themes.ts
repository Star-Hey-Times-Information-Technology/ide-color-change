export interface ThemeConfig {
    id: string;
    name: string;
    description: string;
    colors: Record<string, string>;
}

export const PRESET_THEMES: ThemeConfig[] = [
    {
        id: "cyberpunk",
        name: "Cyberpunk 2077",
        description: "高对比度的赛博朋克霓虹风格，极客感十足。",
        colors: {
            "editor.background": "#0d0d17",
            "editor.foreground": "#00f2ff",
            "activityBar.background": "#0d0d17",
            "sideBar.background": "#0d0d17",
            "statusBar.background": "#ff007c",
            "statusBar.foreground": "#ffffff",
            "titleBar.activeBackground": "#0d0d17",
            "editorGroupHeader.tabsBackground": "#0d0d17",
            "tab.activeBackground": "#ff007c",
            "tab.activeForeground": "#ffffff",
        },
    },
    {
        id: "forest",
        name: "Forest Mist",
        description: "沉静的深林配色，有效缓解编程时的视觉疲劳。",
        colors: {
            "editor.background": "#1a2421",
            "editor.foreground": "#d4eadd",
            "activityBar.background": "#161d1a",
            "sideBar.background": "#161d1a",
            "statusBar.background": "#2d5a4c",
            "accentColor": "#4ade80",
        },
    },
    {
        id: "nord",
        name: "Nordic Frost",
        description: "清爽优雅的极地配色，极简主义者的最爱。",
        colors: {
            "editor.background": "#2e3440",
            "editor.foreground": "#d8dee9",
            "activityBar.background": "#2e3440",
            "sideBar.background": "#242933",
            "statusBar.background": "#88c0d0",
            "statusBar.foreground": "#2e3440",
        },
    },
    {
        id: "oceanic",
        name: "Oceanic Deep",
        description: "深邃的蓝色调，结合柔和的对比度，保护视力。",
        colors: {
            "editor.background": "#1b2b34",
            "editor.foreground": "#d8dee9",
            "activityBar.background": "#0f171c",
            "sideBar.background": "#0f171c",
            "statusBar.background": "#4f5b66",
        },
    },
    {
        id: "sakura",
        name: "Sakura Dark",
        description: "柔和的暗樱粉配色，在黑暗中绽放的温润。",
        colors: {
            "editor.background": "#1f050a", // Deep Dark Red/Pink
            "editor.foreground": "#ffb7c5", // Light Pink
            "activityBar.background": "#140306",
            "sideBar.background": "#140306",
            "statusBar.background": "#d81b60",
            "statusBar.foreground": "#ffffff",
        },
    },
    {
        id: "solarized",
        name: "Solarized Dark",
        description: "经典的工程美学配色，注重内容的平衡感。",
        colors: {
            "editor.background": "#002b36",
            "editor.foreground": "#839496",
            "activityBar.background": "#073642",
            "sideBar.background": "#073642",
            "statusBar.background": "#586e75",
        },
    },
    {
        id: "midnight",
        name: "Midnight Pro",
        description: "极致的纯黑质感，让代码在黑暗中跃然屏上。",
        colors: {
            "editor.background": "#000000",
            "editor.foreground": "#e0e0e0",
            "activityBar.background": "#0a0a0a",
            "sideBar.background": "#0a0a0a",
            "statusBar.background": "#1a1a1a",
        },
    },
    {
        id: "coffee",
        name: "Coffee Break",
        description: "醇厚的奶咖配色，营造舒适温暖的编程氛围。",
        colors: {
            "editor.background": "#3c2f2f",
            "editor.foreground": "#d2b48c",
            "activityBar.background": "#2b1b17",
            "sideBar.background": "#2b1b17",
            "statusBar.background": "#8b4513",
        },
    },
    {
        id: "vaporwave",
        name: "Vaporwave Dream",
        description: "如梦如幻的蒸汽波风格，充满艺术气息。",
        colors: {
            "editor.background": "#2e1a47",
            "editor.foreground": "#ff71ce",
            "activityBar.background": "#2e1a47",
            "sideBar.background": "#2e1a47",
            "statusBar.background": "#05ffa1",
            "statusBar.foreground": "#2e1a47",
        },
    },
    {
        id: "obsidian",
        name: "Obsidian Neon",
        description: "曜石黑与能量蓝的碰撞，冷峻而犀利。",
        colors: {
            "editor.background": "#0f0f0f",
            "editor.foreground": "#4fc3f7",
            "activityBar.background": "#000000",
            "sideBar.background": "#000000",
            "statusBar.background": "#0288d1",
        },
    },
    {
        id: "monokai",
        name: "Retro Monokai",
        description: "复古经典的 Monokai 风格迭代，色彩饱和度高。",
        colors: {
            "editor.background": "#272822",
            "editor.foreground": "#f8f8f2",
            "activityBar.background": "#1e1f1c",
            "sideBar.background": "#1e1f1c",
            "statusBar.background": "#a6e22e",
            "statusBar.foreground": "#272822",
        },
    },
    {
        id: "azure_sky",
        name: "Azure Night",
        description: "静谧的深空蓝配色，如夜空般深邃。",
        colors: {
            "editor.background": "#0a1929", // Deep Dark Blue
            "editor.foreground": "#7cb9e8", // Light Sky Blue
            "activityBar.background": "#050c14",
            "sideBar.background": "#050c14",
            "statusBar.background": "#005a9e",
            "statusBar.foreground": "#ffffff"
        }
    },
    {
        id: "deep_abyss",
        name: "Deep Abyss",
        description: "深邃的深海蓝，如潜入海底般的宁静专注。",
        colors: {
            "editor.background": "#001f3f",
            "editor.foreground": "#7fdbff",
            "activityBar.background": "#00152b",
            "sideBar.background": "#00152b",
            "statusBar.background": "#003366"
        }
    },
    {
        id: "purple_rain",
        name: "Purple Rain",
        description: "神秘的紫罗兰色调，充满浪漫与创造力。",
        colors: {
            "editor.background": "#2d2b55",
            "editor.foreground": "#fad000",
            "activityBar.background": "#222145",
            "sideBar.background": "#222145",
            "statusBar.background": "#7d5ea3"
        }
    },
    {
        id: "autumn_gold",
        name: "Autumn Gold",
        description: "温暖的秋日金黄，如丰收般的喜悦。",
        colors: {
            "editor.background": "#3b332b",
            "editor.foreground": "#e6c35c",
            "activityBar.background": "#2e2722",
            "sideBar.background": "#2e2722",
            "statusBar.background": "#d99036"
        }
    },
    {
        id: "minty_fresh",
        name: "Dark Mint",
        description: "清凉的暗薄荷绿，护眼且专注。",
        colors: {
            "editor.background": "#0f2015", // Deep Dark Green
            "editor.foreground": "#98ff98", // Mint Green
            "activityBar.background": "#08120b",
            "sideBar.background": "#08120b",
            "statusBar.background": "#2f855a",
            "statusBar.foreground": "#ffffff"
        }
    },
    {
        id: "graphite",
        name: "Graphite Mono",
        description: "纯粹的黑白灰阶，极简冷静的工业风。",
        colors: {
            "editor.background": "#212121",
            "editor.foreground": "#bdbdbd",
            "activityBar.background": "#1a1a1a",
            "sideBar.background": "#1a1a1a",
            "statusBar.background": "#424242"
        }
    },
    {
        id: "rouge",
        name: "Rouge Red",
        description: "热情的胭脂红，激发无限的编码激情。",
        colors: {
            "editor.background": "#2b0a0a",
            "editor.foreground": "#ff9999",
            "activityBar.background": "#1a0505",
            "sideBar.background": "#1a0505",
            "statusBar.background": "#c62828"
        }
    },
    {
        id: "lavender",
        name: "Deep Lavender",
        description: "神秘的暗紫色调，优雅而静谧。",
        colors: {
            "editor.background": "#1a1025", // Deep Dark Purple
            "editor.foreground": "#e0b0ff", // Mauve
            "activityBar.background": "#100818",
            "sideBar.background": "#100818",
            "statusBar.background": "#7b1fa2",
            "statusBar.foreground": "#ffffff"
        }
    },
    {
        id: "iron_man",
        name: "Iron Armor",
        description: "红金配色的装甲风格，科技力量感。",
        colors: {
            "editor.background": "#3e0a0a",
            "editor.foreground": "#ffd700",
            "activityBar.background": "#2a0505",
            "sideBar.background": "#2a0505",
            "statusBar.background": "#ffab00",
            "statusBar.foreground": "#3e0a0a"
        }
    },
    {
        id: "emerald_city",
        name: "Emerald City",
        description: "高贵的祖母绿，典雅而深邃。",
        colors: {
            "editor.background": "#002b1d",
            "editor.foreground": "#69f0ae",
            "activityBar.background": "#001a11",
            "sideBar.background": "#001a11",
            "statusBar.background": "#00bfa5"
        }
    }
];
