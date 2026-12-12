---
title: 集成
description: 受支持的智能体、安装器为每个智能体写配置的位置，以及手动 MCP 配置。
---

交互式安装器会自动检测并配置每一个受支持的智能体——把 CodeGraph MCP 服务器接入其中。对于使用指令文件的智能体，它还会写入一小段由标记围起来的 CodeGraph 区块（`CLAUDE.md`、`AGENTS.md`、`GEMINI.md`、`QWEN.md`，或 Grok Build 的 `rules/codegraph.md`），让子智能体和不通过 MCP 接入的智能体外壳知晓 `codegraph explore` 命令；`codegraph uninstall` 可将其移除。

## 受支持的智能体

括号内是各智能体的 `--target` id，其后是安装器写入其 MCP 服务器条目的位置：先是覆盖所有项目的全局文件，再是项目级安装（`--location=local`）写入的文件。「仅全局」表示该智能体没有项目级配置。

- **Claude Code**（`claude`）—— `~/.claude.json`，或项目内的 `.mcp.json`；设置了 `CLAUDE_CONFIG_DIR` 时为 `$CLAUDE_CONFIG_DIR/.claude.json`
- **Cursor**（`cursor`）—— `~/.cursor/mcp.json`，或项目内的 `.cursor/mcp.json`
- **Codex CLI**（`codex`）—— Codex IDE 扩展读取同一份配置：全局安装写入 `$CODEX_HOME/config.toml`（默认 `~/.codex/config.toml`），本地安装写入 `.codex/config.toml`，且 Codex 只在你标记为信任的项目里使用它
- **opencode**（`opencode`）—— `~/.config/opencode` 下的 `opencode.jsonc`（设置了 `$XDG_CONFIG_HOME` 时在其下），或项目内；已有的 `opencode.json` 会被优先使用；OpenCode 会把服务器的键放到每个工具名前面，把 `codegraph_explore` 列为 `codegraph_codegraph_explore`，CodeGraph 给 OpenCode 的指令也使用这个名字
- **Hermes Agent**（`hermes`）—— 仅全局：`$HERMES_HOME/config.yaml`（默认 `~/.hermes`）
- **Gemini CLI**（`gemini`）—— `~/.gemini/settings.json`，或项目内的 `.gemini/settings.json`
- **Antigravity IDE**（`antigravity`）—— 仅全局：`~/.gemini/config/mcp_config.json`；尚未把配置搬到那里的旧版 Antigravity 则用 `~/.gemini/antigravity/mcp_config.json`
- **Kiro**（`kiro`）—— `~/.kiro/settings/mcp.json`，或项目内的 `.kiro/settings/mcp.json`
- **VS Code 中的 GitHub Copilot**（`copilot-vscode`）—— VS Code 的用户级 `mcp.json`（macOS 在 `~/Library/Application Support/Code/User/`，Windows 在 `%APPDATA%\Code\User\`，Linux 在 `~/.config/Code/User/`），或项目内的 `.vscode/mcp.json`
- **GitHub Copilot CLI**（`copilot-cli`）—— 仅全局：`$COPILOT_HOME/mcp-config.json`（默认 `~/.copilot`）
- **JetBrains IDE 中的 GitHub Copilot**（`copilot-jetbrains`）—— 仅全局：`~/.config/github-copilot/intellij/mcp.json`，Windows 上为 `%LOCALAPPDATA%\github-copilot\intellij\mcp.json`
- **IBM Bob**（`bob`）—— Bob IDE 与 Bob Shell：`~/.bob/settings/mcp.json`，或项目内的 `.bob/mcp.json`
- **Factory Droid**（`droid`）—— `~/.factory/mcp.json`，或项目内的 `.factory/mcp.json`——这份文件本就打算提交进仓库；Droid 会自行重载该文件
- **Windsurf**（`windsurf`）—— 仅全局：`~/.codeium/windsurf/mcp_config.json`，Devin（Windsurf 的新名字）默认会导入它
- **Qwen Code**（`qwen`）—— `$QWEN_HOME`（默认 `~/.qwen`）或 `.qwen/` 下的 `settings.json`，其中的注释会原样保留；开启自动放行时，CodeGraph 的工具经由 `mcp__codegraph` 规则放行
- **DeepSeek Harness**（`dsh`）—— 仅全局：`$DSH_HOME/cordis.patch.yml`（默认 `~/.dsh`）里的一条条目覆盖所有 profile
- **Grok Build**（`grok`）—— `$GROK_HOME/config.toml`（默认 `~/.grok`），或项目内的 `.grok/config.toml`，Grok 只在信任的文件夹里使用它
- **Kimi Code**（`kimi`）—— `$KIMI_CODE_HOME/mcp.json`（默认 `~/.kimi-code`），或项目内的 `.kimi-code/mcp.json`，Kimi Code 只在信任的项目里使用它
- **Qoder CLI**（`qoder`）—— `$QODER_CONFIG_DIR/settings.json`（默认 `~/.qoder`），或项目内的 `.qoder/settings.local.json`，Qoder 只在信任的文件夹里加载它
- **Pi**（`pi`）—— Pi 智能体目录（`$PI_CODING_AGENT_DIR`，默认 `~/.pi/agent`）下的 `mcp.json`，或项目内的 `.pi/mcp.json`——你信任项目后 Pi 才会读取；`exposure: "direct"` 可让 `codegraph_explore` 留在模型的工具列表上

Claude Code、Codex CLI、Gemini CLI、opencode、Factory Droid、Qwen Code、DeepSeek Harness、Grok Build、Kimi Code 和 Pi 还会在一份指令文件里得到 CodeGraph 区块。全局安装把它写进智能体自己的文件夹，如 `~/.claude/CLAUDE.md` 或 `~/.gemini/GEMINI.md`；项目安装写到项目根，唯二例外是 Claude Code（写进 `.claude/CLAUDE.md`）与 Grok Build（写进 `.grok/rules/codegraph.md`）。

运行 `npx @colbymchenry/codegraph` 并选择你的智能体；非交互式标志见[安装](/getting-started/installation/)。

## 手动配置

如果你更愿意自己接入，可以全局安装：

```bash
npm install -g @colbymchenry/codegraph
```

将 MCP 服务器添加到 `~/.claude.json`：

```json
{
  "mcpServers": {
    "codegraph": {
      "type": "stdio",
      "command": "codegraph",
      "args": ["serve", "--mcp"]
    }
  }
}
```

（可选）在 `~/.claude/settings.json` 中为 CodeGraph 的工具设置自动放行：

```json
{
  "permissions": {
    "allow": [
      "mcp__codegraph__*"
    ]
  }
}
```

一条通配符就能自动批准每一个 CodeGraph 工具。服务器默认只列出一个工具——`codegraph_explore`——但如果你通过 `CODEGRAPH_MCP_TOOLS` 环境变量重新启用其他工具，它们同样已获准，不会再弹确认。

对其他任何智能体，`codegraph install --print-config <id>` 会打印安装器本该写入的条目及其目标文件，而不写任何东西。要关闭某条服务器条目的使用遥测，给它的参数加上 `--no-telemetry`：`"args": ["serve", "--mcp", "--no-telemetry"]`。

:::tip
Cursor 启动 MCP 子进程时所用的工作目录是错的。安装器会替你注入 `--path` 参数解决这一问题；如果你手动接入 Cursor，请显式传入项目路径。
:::
