# pi-vscode

A VS Code extension for [Pi Coding Agent](https://github.com/earendil-works/pi-coding-agent). Launches pi in a dedicated terminal panel from the status bar, with multi-session support, editor integration, and configurable terminal themes.

## Features

### Status Bar Launcher

Click the `π pi` icon in the status bar to instantly open a pi terminal session. The first session opens in the left editor column, pushing your code editors to the right — no split-pane setup needed.

### Multi-Session Terminals

Run multiple pi sessions side-by-side as stacked tabs. Each session gets a numbered name (`pi #1`, `pi #2`, …). Sessions are tracked and can be:

- **Created** — `pi: New Session`
- **Switched** — Quick-pick list of active sessions
- **Killed** — Dispose a specific session
- **Restored** — On workspace reopen, the extension offers to restore previously running sessions

### Editor Context Menu

Select code in your editor, right-click, and choose:

| Command | Action |
|---|---|
| **pi: Send Selection** | Sends selected text directly to the active pi terminal |
| **pi: Explain Selection** | Prefixes with "Explain the following code:" |
| **pi: Refactor Selection** | Prefixes with "Refactor the following code:" |

### Terminal Themes

Apply a color theme to pi terminal sessions without affecting the rest of VS Code:

- Catppuccin
- Dracula
- GitHub Dark
- Nord
- Tokyo Night
- Custom (define your own ANSI colors in settings)

### Configurable CLI Flags

All pi CLI flags are exposed as VS Code settings — no manual command-line editing needed. See [Configuration](#configuration) below.

## Install

### From GitHub Release (recommended)

```bash
curl -L https://github.com/rubens-fidelis/pi-vscode/releases/latest/download/pi-vscode-0.1.0.vsix -o pi-vscode.vsix
code --install-extension pi-vscode.vsix
```

### Build from Source

```bash
git clone https://github.com/rubens-fidelis/pi-vscode.git
cd pi-vscode
npm install
npm run compile
npx vsce package
code --install-extension pi-vscode-0.1.0.vsix
```

## Commands

| Command | Description |
|---|---|
| `pi: Open` | Open a new pi terminal session |
| `pi: New Session` | Create an additional session |
| `pi: Switch Session` | Quick-pick an active session to show |
| `pi: Kill Session` | Dispose a specific session |
| `pi: Restore Sessions` | Reopen previously saved sessions |
| `pi: Send Selection` | Send selected text to active pi |
| `pi: Explain Selection` | Ask pi to explain selected code |
| `pi: Refactor Selection` | Ask pi to refactor selected code |
| `pi: Reset Terminal Theme` | Remove terminal color overrides |

## Configuration

All settings are under the `pi` namespace in VS Code Settings (`Cmd+,`).

| Setting | Type | Default | Description |
|---|---|---|---|
| `pi.provider` | `string` | `"zai"` | Default provider |
| `pi.model` | `string` | `"glm-5.1"` | Default model |
| `pi.apiKey` | `string` | `""` | API key (falls back to env vars if empty) |
| `pi.thinking` | `enum` | `"medium"` | Thinking level: `off`, `minimal`, `low`, `medium`, `high`, `xhigh` |
| `pi.mode` | `enum` | `"text"` | Output mode: `text`, `json`, `rpc` |
| `pi.systemPrompt` | `string` | `""` | Override system prompt |
| `pi.appendSystemPrompt` | `string` | `""` | Append to system prompt |
| `pi.extensions` | `string[]` | `[]` | Extension paths to load (`--extension` per item) |
| `pi.skills` | `string[]` | `[]` | Skill paths to load (`--skill` per item) |
| `pi.models` | `string` | `""` | Comma-separated model patterns for Ctrl+P cycling |
| `pi.noTools` | `boolean` | `false` | Disable all tools |
| `pi.noBuiltinTools` | `boolean` | `false` | Disable built-in tools only |
| `pi.tools` | `string` | `""` | Comma-separated allowlist of tool names |
| `pi.panelLocation` | `enum` | `"right"` | Where to open the terminal panel: `right` or `bottom` |
| `pi.theme` | `enum` | `"none"` | Terminal theme: `none`, `catppuccin`, `dracula`, `github-dark`, `nord`, `tokyo-night`, `custom` |
| `pi.customTerminalColors` | `object` | `{}` | Custom terminal ANSI color overrides (hex values) |

## Requirements

- [Pi Coding Agent](https://github.com/earendil-works/pi-coding-agent) installed and available on `PATH`
- VS Code 1.93.0 or later

## License

MIT
