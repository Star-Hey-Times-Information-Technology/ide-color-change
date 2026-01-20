"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deactivate = exports.activate = void 0;
const vscode = require("vscode");
const SidebarProvider_1 = require("./SidebarProvider");
function activate(context) {
    const sidebarProvider = new SidebarProvider_1.SidebarProvider(context.extensionUri);
    context.subscriptions.push(vscode.window.registerWebviewViewProvider("zcolor.view", sidebarProvider));
    context.subscriptions.push(vscode.commands.registerCommand("zcolor.refresh", () => {
        // Since the webview is persistent, we might need a way to signal it.
        // For now, simpler to just let user click refresh in UI.
        vscode.window.showInformationMessage("Please click the refresh button in the sidebar.");
    }));
}
exports.activate = activate;
function deactivate() { }
exports.deactivate = deactivate;
//# sourceMappingURL=extension.js.map