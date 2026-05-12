import * as vscode from "vscode";
import { buildPiArgs } from "./config";

export interface SessionMeta {
    id: number;
    name: string;
    cwd: string | undefined;
    args: string;
}

interface TrackedTerminal {
    terminal: vscode.Terminal;
    meta: SessionMeta;
}

const STORAGE_KEY = "pi.sessions";
let nextId = 1;
const sessions = new Map<string, TrackedTerminal>();

/** Regex to match "pi #N" terminal names and extract N. */
const PI_NAME_RE = /^pi #(\d+)$/;

/**
 * Scan all currently open terminals for ones named "pi #N".
 * Adopts them into the tracking map and sets nextId to max(existing) + 1.
 * This handles terminals VS Code restored from a previous session.
 */
export function adoptExistingTerminals(): void {
    let maxId = 0;
    for (const terminal of vscode.window.terminals) {
        const match = PI_NAME_RE.exec(terminal.name);
        if (match) {
            const id = parseInt(match[1], 10);
            sessions.set(terminal.name, {
                terminal,
                meta: {
                    id,
                    name: terminal.name,
                    cwd: undefined,
                    args: "",
                },
            });
            if (id > maxId) { maxId = id; }
        }
    }
    nextId = maxId + 1;
}

/** Load persisted session metadata from globalState (for manual restore). */
export function loadPersisted(ctx: vscode.ExtensionContext): SessionMeta[] {
    return ctx.globalState.get<SessionMeta[]>(STORAGE_KEY, []);
}

/** Wipe all persisted session metadata and nextId from globalState. */
export function clearPersisted(ctx: vscode.ExtensionContext): void {
    ctx.globalState.update(STORAGE_KEY, undefined);
}

/** Save all active session metadata to globalState. */
export function persist(ctx: vscode.ExtensionContext): void {
    const metas: SessionMeta[] = [];
    for (const [, tracked] of sessions) {
        metas.push(tracked.meta);
    }
    ctx.globalState.update(STORAGE_KEY, metas);
}

/**
 * Move all visible text editors to ViewColumn.Two so the pi terminal
 * can claim ViewColumn.One on the left side.
 */
function moveEditorsToRight(): void {
    for (const editor of vscode.window.visibleTextEditors) {
        if (
            editor.viewColumn === vscode.ViewColumn.One ||
            editor.viewColumn === undefined
        ) {
            vscode.window.showTextDocument(editor.document, vscode.ViewColumn.Two);
        }
    }
}

/**
 * Create a new pi terminal session.
 * - First session: opens as editor terminal in ViewColumn.One (left column).
 *   Existing text editors are moved to ViewColumn.Two (right column).
 * - Subsequent sessions: stack as tabs in the same editor group.
 * - nextId is always max(existing IDs) + 1, so no duplicates.
 */
export function createSession(
    ctx: vscode.ExtensionContext,
    cwd?: string,
): vscode.Terminal {
    const id = nextId++;
    const name = `pi #${id}`;
    const args = buildPiArgs();
    const workspaceRoot = vscode.workspace.workspaceFolders?.[0]?.uri.fsPath;

    // First session: push editors right so pi claims left column
    if (sessions.size === 0) {
        moveEditorsToRight();
    }

    // All sessions open as editor terminals in ViewColumn.One.
    // VS Code stacks them as tabs in the same editor group.
    const location: vscode.TerminalEditorLocationOptions = {
        viewColumn: vscode.ViewColumn.One,
        preserveFocus: false,
    };

    const terminal = vscode.window.createTerminal({
        name,
        cwd: cwd ?? workspaceRoot,
        location,
    });

    const meta: SessionMeta = { id, name, cwd: cwd ?? workspaceRoot, args };
    sessions.set(name, { terminal, meta });

    terminal.sendText(`pi ${args}`);
    terminal.show(true);

    persist(ctx);
    return terminal;
}

/** Restore sessions from persisted metadata. */
export function restoreSessions(
    ctx: vscode.ExtensionContext,
    metas: SessionMeta[],
): void {
    if (metas.length > 0 && sessions.size === 0) {
        moveEditorsToRight();
    }

    for (const meta of metas) {
        // Skip if already adopted from VS Code terminal restore
        if (sessions.has(meta.name)) { continue; }

        const location: vscode.TerminalEditorLocationOptions = {
            viewColumn: vscode.ViewColumn.One,
            preserveFocus: false,
        };

        const terminal = vscode.window.createTerminal({
            name: meta.name,
            cwd: meta.cwd,
            location,
        });
        terminal.sendText(`pi ${meta.args}`);

        sessions.set(meta.name, { terminal, meta });

        if (meta.id >= nextId) { nextId = meta.id + 1; }
    }
    persist(ctx);
}

/** Remove a tracked terminal (called on close). */
export function removeSession(name: string, ctx: vscode.ExtensionContext): void {
    sessions.delete(name);
    persist(ctx);
}

/** Get all active session names for quick pick. */
export function getSessionNames(): string[] {
    return Array.from(sessions.keys());
}

/** Show a specific session's terminal. */
export function showSession(name: string): void {
    const tracked = sessions.get(name);
    if (tracked) { tracked.terminal.show(); }
}

/** Dispose a specific session's terminal. */
export function killSession(name: string, ctx: vscode.ExtensionContext): void {
    const tracked = sessions.get(name);
    if (tracked) {
        tracked.terminal.dispose();
        sessions.delete(name);
        persist(ctx);
    }
}

/** Send text to the most recently active pi terminal. */
export function sendToActive(text: string): void {
    const active = vscode.window.activeTerminal;
    if (active && sessions.has(active.name)) {
        active.sendText(text);
        return;
    }

    const names = getSessionNames();
    if (names.length > 0) {
        const last = sessions.get(names[names.length - 1]);
        if (last) {
            last.terminal.show();
            last.terminal.sendText(text);
        }
        return;
    }

    vscode.window.showWarningMessage("No active pi session. Open one first.");
}

/** Check if a terminal name belongs to us. */
export function isPiTerminal(name: string): boolean {
    return sessions.has(name);
}
