import * as vscode from "vscode";

/**
 * Read pi.* settings and build the CLI argument string.
 * Usage: const args = buildPiArgs(); terminal.sendText(`pi ${args}`);
 */
export function buildPiArgs(): string {
    const cfg = vscode.workspace.getConfiguration("pi");
    const parts: string[] = [];

    const provider = cfg.get<string>("provider", "zai");
    if (provider) { parts.push(`--provider ${provider}`); }

    const model = cfg.get<string>("model", "glm-5.1");
    if (model) { parts.push(`--model ${model}`); }

    const apiKey = cfg.get<string>("apiKey", "");
    if (apiKey) { parts.push(`--api-key ${shellescape(apiKey)}`); }

    const thinking = cfg.get<string>("thinking", "medium");
    if (thinking && thinking !== "off") { parts.push(`--thinking ${thinking}`); }

    const mode = cfg.get<string>("mode", "text");
    if (mode && mode !== "text") { parts.push(`--mode ${mode}`); }

    const systemPrompt = cfg.get<string>("systemPrompt", "");
    if (systemPrompt) { parts.push(`--system-prompt ${shellescape(systemPrompt)}`); }

    const appendSystemPrompt = cfg.get<string>("appendSystemPrompt", "");
    if (appendSystemPrompt) { parts.push(`--append-system-prompt ${shellescape(appendSystemPrompt)}`); }

    const extensions = cfg.get<string[]>("extensions", []);
    for (const ext of extensions) {
        parts.push(`--extension ${shellescape(ext)}`);
    }

    const skills = cfg.get<string[]>("skills", []);
    for (const skill of skills) {
        parts.push(`--skill ${shellescape(skill)}`);
    }

    const models = cfg.get<string>("models", "");
    if (models) { parts.push(`--models ${shellescape(models)}`); }

    if (cfg.get<boolean>("noTools", false)) { parts.push("--no-tools"); }
    if (cfg.get<boolean>("noBuiltinTools", false)) { parts.push("--no-builtin-tools"); }

    const tools = cfg.get<string>("tools", "");
    if (tools) { parts.push(`--tools ${shellescape(tools)}`); }

    return parts.join(" ");
}

/** Minimal shell escaping for safety on arguments that might contain spaces. */
function shellescape(s: string): string {
    if (/^[a-zA-Z0-9_./:-]+$/.test(s)) { return s; }
    return `'${s.replace(/'/g, "'\\''")}'`;
}

// ─── Theme color maps ──────────────────────────────────────────────

interface ThemeColors {
    [key: string]: string;
}

const THEME_MAPS: Record<string, ThemeColors> = {
    catppuccin: {
        "terminal.ansiBlack": "#45475a",
        "terminal.ansiRed": "#f38ba8",
        "terminal.ansiGreen": "#a6e3a1",
        "terminal.ansiYellow": "#f9e2af",
        "terminal.ansiBlue": "#89b4fa",
        "terminal.ansiMagenta": "#f5c2e7",
        "terminal.ansiCyan": "#94e2d5",
        "terminal.ansiWhite": "#bac2de",
        "terminal.ansiBrightBlack": "#585b70",
        "terminal.ansiBrightRed": "#f38ba8",
        "terminal.ansiBrightGreen": "#a6e3a1",
        "terminal.ansiBrightYellow": "#f9e2af",
        "terminal.ansiBrightBlue": "#89b4fa",
        "terminal.ansiBrightMagenta": "#f5c2e7",
        "terminal.ansiBrightCyan": "#94e2d5",
        "terminal.ansiBrightWhite": "#a6adc8",
        "terminal.background": "#1e1e2e",
        "terminal.foreground": "#cdd6f4",
    },
    dracula: {
        "terminal.ansiBlack": "#21222c",
        "terminal.ansiRed": "#ff5555",
        "terminal.ansiGreen": "#50fa7b",
        "terminal.ansiYellow": "#f1fa8c",
        "terminal.ansiBlue": "#bd93f9",
        "terminal.ansiMagenta": "#ff79c6",
        "terminal.ansiCyan": "#8be9fd",
        "terminal.ansiWhite": "#f8f8f2",
        "terminal.ansiBrightBlack": "#6272a4",
        "terminal.ansiBrightRed": "#ff6e6e",
        "terminal.ansiBrightGreen": "#69ff94",
        "terminal.ansiBrightYellow": "#ffffa5",
        "terminal.ansiBrightBlue": "#d6acff",
        "terminal.ansiBrightMagenta": "#ff92df",
        "terminal.ansiBrightCyan": "#a4ffff",
        "terminal.ansiBrightWhite": "#ffffff",
        "terminal.background": "#282a36",
        "terminal.foreground": "#f8f8f2",
    },
    "github-dark": {
        "terminal.ansiBlack": "#484f58",
        "terminal.ansiRed": "#ff7b72",
        "terminal.ansiGreen": "#3fb950",
        "terminal.ansiYellow": "#d29922",
        "terminal.ansiBlue": "#58a6ff",
        "terminal.ansiMagenta": "#bc8cff",
        "terminal.ansiCyan": "#39c5cf",
        "terminal.ansiWhite": "#b1bac4",
        "terminal.ansiBrightBlack": "#6e7681",
        "terminal.ansiBrightRed": "#ffa198",
        "terminal.ansiBrightGreen": "#56d364",
        "terminal.ansiBrightYellow": "#e3b341",
        "terminal.ansiBrightBlue": "#79c0ff",
        "terminal.ansiBrightMagenta": "#d2a8ff",
        "terminal.ansiBrightCyan": "#56d4dd",
        "terminal.ansiBrightWhite": "#f0f6fc",
        "terminal.background": "#0d1117",
        "terminal.foreground": "#c9d1d9",
    },
    nord: {
        "terminal.ansiBlack": "#3b4252",
        "terminal.ansiRed": "#bf616a",
        "terminal.ansiGreen": "#a3be8c",
        "terminal.ansiYellow": "#ebcb8b",
        "terminal.ansiBlue": "#81a1c1",
        "terminal.ansiMagenta": "#b48ead",
        "terminal.ansiCyan": "#88c0d0",
        "terminal.ansiWhite": "#e5e9f0",
        "terminal.ansiBrightBlack": "#4c566a",
        "terminal.ansiBrightRed": "#bf616a",
        "terminal.ansiBrightGreen": "#a3be8c",
        "terminal.ansiBrightYellow": "#ebcb8b",
        "terminal.ansiBrightBlue": "#81a1c1",
        "terminal.ansiBrightMagenta": "#b48ead",
        "terminal.ansiBrightCyan": "#8fbcbb",
        "terminal.ansiBrightWhite": "#eceff4",
        "terminal.background": "#2e3440",
        "terminal.foreground": "#d8dee9",
    },
    "tokyo-night": {
        "terminal.ansiBlack": "#15161e",
        "terminal.ansiRed": "#f7768e",
        "terminal.ansiGreen": "#9ece6a",
        "terminal.ansiYellow": "#e0af68",
        "terminal.ansiBlue": "#7aa2f7",
        "terminal.ansiMagenta": "#bb9af7",
        "terminal.ansiCyan": "#7dcfff",
        "terminal.ansiWhite": "#a9b1d6",
        "terminal.ansiBrightBlack": "#414868",
        "terminal.ansiBrightRed": "#f7768e",
        "terminal.ansiBrightGreen": "#9ece6a",
        "terminal.ansiBrightYellow": "#e0af68",
        "terminal.ansiBrightBlue": "#7aa2f7",
        "terminal.ansiBrightMagenta": "#bb9af7",
        "terminal.ansiBrightCyan": "#7dcfff",
        "terminal.ansiBrightWhite": "#c0caf5",
        "terminal.background": "#1a1b26",
        "terminal.foreground": "#c0caf5",
    },
};

/**
 * Get the terminal color overrides for the configured theme.
 * Returns an empty object if theme is "none" or unrecognized.
 */
export function getThemeColors(): ThemeColors {
    const cfg = vscode.workspace.getConfiguration("pi");
    const theme = cfg.get<string>("theme", "none");

    if (theme === "none") { return {}; }
    if (theme === "custom") {
        return cfg.get<ThemeColors>("customTerminalColors", {});
    }
    return THEME_MAPS[theme] ?? {};
}

/** Apply terminal color overrides at workspace scope. */
export function applyTheme(): void {
    const colors = getThemeColors();
    if (Object.keys(colors).length === 0) { return; }

    const cfg = vscode.workspace.getConfiguration("workbench");
    const existing = cfg.inspect<Record<string, string>>("colorCustomizations");
    const base = existing?.workspaceValue ?? {};

    cfg.update(
        "colorCustomizations",
        { ...base, ...colors },
        vscode.ConfigurationTarget.Workspace,
    );
}

/** Remove all terminal.* color overrides from workspace settings. */
export function resetTheme(): void {
    const cfg = vscode.workspace.getConfiguration("workbench");
    const existing = cfg.inspect<Record<string, string>>("colorCustomizations");
    const current = existing?.workspaceValue ?? {};

    const cleaned: Record<string, string> = {};
    for (const [key, val] of Object.entries(current)) {
        if (!key.startsWith("terminal.")) {
            cleaned[key] = val;
        }
    }

    cfg.update(
        "colorCustomizations",
        Object.keys(cleaned).length > 0 ? cleaned : undefined,
        vscode.ConfigurationTarget.Workspace,
    );
}
