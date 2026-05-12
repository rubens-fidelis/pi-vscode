import * as vscode from "vscode";
import {
    createSession,
    restoreSessions,
    loadPersisted,
    clearPersisted,
    getSessionNames,
    showSession,
    killSession,
    sendToActive,
    isPiTerminal,
    removeSession,
    adoptExistingTerminals,
} from "./sessions";
import { applyTheme, resetTheme } from "./config";

export async function activate(ctx: vscode.ExtensionContext): Promise<void> {
    // ─── Status bar button ─────────────────────────────────────────
    const statusItem = vscode.window.createStatusBarItem(
        vscode.StatusBarAlignment.Left,
        100,
    );
    statusItem.text = "$(terminal) pi";
    statusItem.tooltip = "Open pi coding agent";
    statusItem.command = "pi.open";
    statusItem.show();
    ctx.subscriptions.push(statusItem);

    // ─── Apply terminal theme if configured ────────────────────────
    applyTheme();

    // ─── Adopt VS Code-restored terminals & derive nextId ──────────
    adoptExistingTerminals();

    // ─── Offer to restore persisted sessions ─────────────────────────
    const saved = loadPersisted(ctx);
    if (saved.length > 0) {
        const yes = await vscode.window.showInformationMessage(
            `Found ${saved.length} saved pi session(s). Restore them?`,
            "Restore",
            "Dismiss",
        );
        if (yes === "Restore") {
            restoreSessions(ctx, saved);
        } else if (yes === "Dismiss") {
            clearPersisted(ctx);
        }
    }

    // ─── Clean up on terminal close ────────────────────────────────
    ctx.subscriptions.push(
        vscode.window.onDidCloseTerminal((terminal) => {
            if (isPiTerminal(terminal.name)) {
                removeSession(terminal.name, ctx);
            }
        }),
    );

    // ─── Register commands ─────────────────────────────────────────

    ctx.subscriptions.push(
        vscode.commands.registerCommand("pi.open", () => {
            createSession(ctx);
            applyTheme();
        }),
    );

    ctx.subscriptions.push(
        vscode.commands.registerCommand("pi.newSession", () => {
            createSession(ctx);
            applyTheme();
        }),
    );

    ctx.subscriptions.push(
        vscode.commands.registerCommand("pi.switchSession", async () => {
            const names = getSessionNames();
            if (names.length === 0) {
                vscode.window.showInformationMessage("No active pi sessions.");
                return;
            }
            const picked = await vscode.window.showQuickPick(names, {
                placeHolder: "Switch to pi session…",
            });
            if (picked) { showSession(picked); }
        }),
    );

    ctx.subscriptions.push(
        vscode.commands.registerCommand("pi.killSession", async () => {
            const names = getSessionNames();
            if (names.length === 0) {
                vscode.window.showInformationMessage("No active pi sessions.");
                return;
            }
            const picked = await vscode.window.showQuickPick(names, {
                placeHolder: "Kill pi session…",
            });
            if (picked) { killSession(picked, ctx); }
        }),
    );

    ctx.subscriptions.push(
        vscode.commands.registerCommand("pi.restoreSessions", async () => {
            const saved = loadPersisted(ctx);
            if (saved.length === 0) {
                vscode.window.showInformationMessage("No saved sessions to restore.");
                return;
            }
            restoreSessions(ctx, saved);
            vscode.window.showInformationMessage(
                `Restored ${saved.length} pi session(s).`,
            );
        }),
    );

    ctx.subscriptions.push(
        vscode.commands.registerCommand("pi.sendSelection", () => {
            const editor = vscode.window.activeTextEditor;
            if (!editor) { return; }
            const text = editor.document.getText(editor.selection);
            if (text) { sendToActive(text); }
        }),
    );

    ctx.subscriptions.push(
        vscode.commands.registerCommand("pi.sendExplain", () => {
            const editor = vscode.window.activeTextEditor;
            if (!editor) { return; }
            const text = editor.document.getText(editor.selection);
            if (text) { sendToActive(`Explain the following code:\n\n${text}`); }
        }),
    );

    ctx.subscriptions.push(
        vscode.commands.registerCommand("pi.sendRefactor", () => {
            const editor = vscode.window.activeTextEditor;
            if (!editor) { return; }
            const text = editor.document.getText(editor.selection);
            if (text) { sendToActive(`Refactor the following code:\n\n${text}`); }
        }),
    );

    ctx.subscriptions.push(
        vscode.commands.registerCommand("pi.resetTheme", () => {
            resetTheme();
            vscode.window.showInformationMessage("pi terminal theme reset.");
        }),
    );
}

export function deactivate(): void {
    // Theme cleanup happens via "pi.resetTheme" command if user wants it.
    // Session persistence is handled in onDidCloseTerminal.
}
