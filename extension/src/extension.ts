import * as vscode from "vscode";
import { SidebarProvider } from "./SidebarProvider";

export function activate(context: vscode.ExtensionContext) {
    const sidebarProvider = new SidebarProvider(context.extensionUri);

    context.subscriptions.push(
        vscode.window.registerWebviewViewProvider(
            "zcolor.view",
            sidebarProvider
        )
    );

    context.subscriptions.push(
        vscode.commands.registerCommand("zcolor.refresh", () => {
            // Since the webview is persistent, we might need a way to signal it.
            // For now, simpler to just let user click refresh in UI.
            vscode.window.showInformationMessage("Please click the refresh button in the sidebar.");
        })
    );
}

export function deactivate() { }
