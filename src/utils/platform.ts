import { invoke } from "@tauri-apps/api/core";


// Define the environment type
type Environment = 'tauri' | 'webview' | 'browser';

// Detect environment appropriately
export const getEnvironment = (): Environment => {
    // @ts-ignore
    if (window.__TAURI_INTERNALS__) {
        return 'tauri';
    }
    // Check for VSCode Webview API
    // We need to check if 'acquireVsCodeApi' is available in global scope 
    // OR if we already saved the state
    // @ts-ignore
    if (typeof acquireVsCodeApi === 'function' || window.vscode) {
        return 'webview';
    }
    return 'browser';
};

// Singleton vscode API instance
let vscodeApi: any = null;
function getVsCodeApi() {
    if (vscodeApi) return vscodeApi;
    try {
        // @ts-ignore
        vscodeApi = acquireVsCodeApi();
        // @ts-ignore
        window.vscode = vscodeApi;
        return vscodeApi;
    } catch (e) {
        return null;
    }
}

/**
 * Generic wrapper for backend calls.
 */
export async function callBackend<T>(command: string, args?: Record<string, unknown>): Promise<T> {
    const env = getEnvironment();
    console.log(`[Platform] Calling ${command} in ${env} mode`, args);

    if (env === 'tauri') {
        try {
            return await invoke<T>(command, args);
        } catch (error) {
            console.error(`[Platform] Tauri invoke error for ${command}:`, error);
            throw error;
        }
    } else if (env === 'webview') {
        const vscode = getVsCodeApi();
        if (!vscode) throw new Error("VSCode API not available");

        // Send message
        // Deep clone args to remove Vue Proxies which cause DataCloneError
        const sanitizedArgs = args ? JSON.parse(JSON.stringify(args)) : {};

        vscode.postMessage({
            command: command,
            ...sanitizedArgs
        });

        // For "get_active_vscode_projects", we expect a response.
        // Currently naive implementation: wait for NEXT message.
        // In production, we need a correlation ID.
        if (command === 'get_active_vscode_projects') {
            return new Promise<T>((resolve) => {
                const listener = (event: MessageEvent) => {
                    const message = event.data;
                    if (message.command === 'get_active_vscode_projects_response') {
                        window.removeEventListener('message', listener);
                        resolve(message.payload);
                    }
                };
                window.addEventListener('message', listener);
            });
        }

        // For other Commands (fire and forget for now)
        return Promise.resolve({} as T);

    } else {
        // Browser/Mock mode
        console.warn(`[Platform] Mocking response for ${command}`);
        if (command === 'get_active_vscode_projects') {
            // Mock data for browser testing
            return Promise.resolve([
                {
                    name: "Mock Project",
                    path: "/mock/path",
                    settings_path: "/mock/path/.vscode/settings.json",
                    window_title: "Mock Window",
                    pid: 123,
                    last_modified: Date.now()
                }
            ] as any);
        }
        return Promise.resolve({} as T);
    }
}
