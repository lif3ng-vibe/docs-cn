---
title: "AI 智能体资产的备份与恢复（技能、MCP、插件）"
description: "新增客户端侧命令 `ai-memory backup-agents` / `restore-agents`：快照每个受支持智能体外壳的 MCP 配置、技能、插件与项目说明到一份脱敏、可移植、带 `manifest.json` 清单的 tar 归档，恢复前默认 dry run 检视，恢复时做路径穿越、符号链接与原子写防护。"
source: "https://github.com/akitaonrails/ai-memory/blob/main/docs/design-backup-agent-assets.md"
---

**状态：已实现。** 已交付的命令是 `ai-memory backup-agents` 与 `ai-memory restore-agents`；README 是当前的操作者指南。本文保留设计与威胁模型论证。

## 1. 背景与动机

`ai-memory` 跨 AI 编码智能体（Claude Code、OpenAI Codex、Antigravity CLI、Gemini CLI、Cursor、OpenCode、Devin、Grok、Kiro 等）协调记忆与上下文。

在这些命令加入之前：

- **服务器备份：** `ai-memory backup` 经 `POST /admin/backup` 对服务器的 SQLite 数据库（`memory.sqlite`）、git wiki（`wiki/`）与 `config.toml` 做快照。
- **客户端配置知识：** `ai-memory` 安装器（`install_mcp.rs`、`install_skills.rs`、`install_hooks.rs`、`uninstall.rs`）已经详尽定义了每个受支持 AI 外壳把 MCP 服务器、技能、插件与项目说明存在哪里。
- **缺口：** 当时没有任何命令可以快照、导出、备份或恢复宿主机上的智能体配置（MCP 服务器、智能体技能、插件、说明）。换到新机器需要逐个智能体手工重新配置。

---

## 2. 按智能体外壳划分的目标矩阵

| 外壳 | 配置 | 技能（全局 / 项目） | 插件 / 扩展 | 说明 / 规则 |
| :--- | :--- | :--- | :--- | :--- |
| **Claude Code / Desktop** | `~/.claude.json`<br>`~/.claude/settings.json`<br>`claude_desktop_config.json` | `~/.claude/skills/`<br>`.claude/skills/` | `~/.claude/plugins/`<br>`Claude Extensions/` | `CLAUDE.md` |
| **OpenAI Codex CLI** | `~/.codex/config.toml`<br>`~/.codex/mcp.json`<br>`~/.codex/hooks.json` | `~/.agents/skills/`<br>`.agents/skills/`<br>`~/.codex/skills/` | `~/.codex/plugins/` | `AGENTS.md` |
| **Antigravity CLI (`agy`) / Gemini** | `~/.gemini/settings.json`<br>`~/.gemini/config/mcp_config.json`<br>`antigravity-cli/mcp_config.json` | Antigravity: `~/.gemini/config/skills/`、`~/.gemini/antigravity-cli/skills/`、`.agents/skills/`<br>Gemini: `~/.gemini/skills/`、`.gemini/skills/` | `antigravity-cli/plugins/`<br>`~/.gemini/plugins/` | `GEMINI.md`<br>`AGENTS.md`<br>`rules/` |
| **Qwen Code** | `~/.qwen/settings.json` | `~/.qwen/skills/`<br>`~/.agents/skills/` | — | `QWEN.md`<br>`AGENTS.md` |
| **Qoder** | `~/.qoder/settings.json` | `~/.agents/skills/` | — | `AGENTS.md` |
| **MiniMax Code (`mcode`)** | `$MINIMAX_DATA_DIR/mcp.json`（默认 `~/.minimax/mcp.json`） | `~/.agents/skills/`<br>`.agents/skills/` | `$MINIMAX_DATA_DIR/plugins/`（默认 `~/.minimax/plugins/`） | `CLAUDE.md`<br>`AGENTS.md` |
| **Junie CLI** | `$JUNIE_HOME/config.json`<br>`$JUNIE_HOME/mcp/mcp.json` | `$JUNIE_HOME/skills/`<br>`.junie/skills/` | `.junie/rules/` | `$JUNIE_HOME/AGENTS.md`<br>`AGENTS.md`<br>`.junie/AGENTS.md` |
| **Cursor IDE** | `~/.cursor/mcp.json`<br>`.cursor/mcp.json` | — | VS Code / Cursor 扩展 | `.cursorrules`<br>`.cursor/rules/` |
| **OpenCode (v1 / v2)** | `opencode.json`<br>`opencode.jsonc`<br>`~/.config/opencode/opencode.json` | `~/.config/opencode/skills/` | `~/.config/opencode/plugins/` | `AGENTS.md` |
| **Devin CLI** | `~/.config/devin/config.json`<br>`~/.config/devin/mcp_config.json` | `~/.config/devin/skills/`<br>`.devin/skills/` | — | Devin 说明 |
| **Grok Build CLI** | `~/.grok/config.toml` | `~/.grok/skills/` | — | Grok 说明 |
| **Kimi Code** | `~/.kimi-code/mcp.json`<br>`~/.kimi-code/config.toml` | `~/.kimi-code/skills/` | — | — |
| **Kiro CLI (AWS)** | `~/.kiro/settings/mcp.json` | `~/.kiro/agents/*.json` | — | — |
| **OpenClaw** | `~/.openclaw/config.json` | — | `~/.openclaw/extensions/` | — |
| **GitHub Copilot CLI** | —（MCP 与钩子不归档） | `$COPILOT_HOME/skills/`（默认 `~/.copilot/skills/`）<br>`.github/skills/` | — | — |
| **Hermes** | — | `$HERMES_HOME/skills/`（平台默认值见下文）<br>`.hermes/skills/` | — | — |
| **WorkBuddy** | — | `~/.workbuddy/skills/`<br>`.workbuddy/skills/` | — | — |
| **VS Code Copilot** | `.vscode/mcp.json` | — | 扩展 | Copilot 说明 |

`backup-agents --agents opencode --scope project` 会包含项目的 `AGENTS.md`。选择 `--agents junie` 时，若两个文件都在，会同时包含 `AGENTS.md` 与 `.junie/AGENTS.md`。混合备份把根文件只存一次。优先级为 Codex 最高，随后是 Qwen Code、Qoder、MiniMax Code、OpenCode 与 Junie。过滤恢复时用那个智能体。要在过滤备份里包含 `.vscode/mcp.json`，请选择 VS Code（例如 `--agents opencode,vscode`）。

Hermes 与 WorkBuddy 备份只包含技能。全局 Hermes 技能跟随每台机器上的 `HERMES_HOME`。未设置时，Hermes 主目录默认为 `~/.hermes`，Windows 上为 `%LOCALAPPDATA%\hermes`，并追加 `HERMES_DATA_DIR_SUFFIX`。归档保留可移植的 `.hermes/skills/` 前缀。项目技能总是用项目目录。

列在 `~/.codex` 下的 Codex 文件在设置了 `CODEX_HOME` 时使用它。归档保留可移植的 `.codex/` 路径，使文件恢复进接收机器的 Codex 主目录。`~/.agents/skills` 下的共享技能留在用户主目录之下。`hooks.json` 使用与其他配置文件相同的默认脱敏。

Copilot CLI 还读 `~/.agents/skills`、`.agents/skills` 与 `.claude/skills`；这些根目录只归档一次，挂在 Codex 与 Claude Code 之下。设置了 `COPILOT_HOME` 时，`restore-agents` 对照它解析 `.copilot/` 目标，就像对照 `CLAUDE_CONFIG_DIR` 解析 `.claude/` 一样。

设置了 `CLAUDE_CONFIG_DIR` 时，Claude Code 备份会在 `settings.json` 之外读取 `$CLAUDE_CONFIG_DIR/.claude.json`，与 `install-mcp` 一致。归档保留可移植的 `.claude.json` 条目。新旧归档的恢复都用接收机器的 `CLAUDE_CONFIG_DIR`，缺省落到 `~/.claude.json`。

Claude Desktop 配置路径使用与 `install-mcp` 相同的感知平台的解析器，包括打包的 Windows 安装与 Linux 上的 `$XDG_CONFIG_HOME/Claude`。OpenCode 在 Windows 上也用 `%USERPROFILE%\.config\opencode`，如其[官方排障指南](https://dev.opencode.ai/docs/troubleshooting/)所记载。

Kimi Code 备份遵循 `KIMI_CODE_HOME`，如 [Kimi Code CLI 数据布局](https://moonshotai.github.io/kimi-code/en/configuration/data-locations.html)所描述。恢复时，记录在 `.kimi-code/` 下的条目跟随目标机器的 `KIMI_CODE_HOME`，缺省落到 `~/.kimi-code/`。旧式 `.kimi/` 条目保持其记录的目标位置，在用户主目录之下。生效的 `config.toml` 包含钩子定义与提供方设置。默认脱敏擦除可识别的凭据，同时保持 TOML 有效。单独的 Kimi Code `credentials/` 目录留在归档之外。

列在 `~/.grok` 下的 Grok 文件在设置了 `GROK_HOME` 时使用它，列在 `~/.kiro` 下的 Kiro CLI 文件用 `KIRO_HOME`，列在 `~/.qwen` 下的 Qwen Code 文件用 `QWEN_HOME`——与 `install-mcp`、`install-skills` 和 `install-hooks` 写入的相同主目录。归档保留可移植的 `.grok/`、`.kiro/` 与 `.qwen/` 路径，使全局条目恢复进接收机器的 Grok、Kiro 或 Qwen Code 主目录。项目作用域的 `.grok/` 条目留在项目之下。

列在 `~/.config/devin` 下的 Devin 文件在 Windows 上位于 `%APPDATA%\devin`，如 [Devin 的配置指南](https://docs.devin.ai/cli/reference/configuration/global-vs-local)所记载，也是 `install-mcp`、`install-hooks` 与 `install-skills` 写入的位置。归档保留可移植的 `.config/devin/` 路径，使全局条目恢复进接收机器的 Devin 配置根目录。旧式 `.devin/` 条目保持其记录的目标位置，在用户主目录之下；项目的 `.devin/skills` 留在项目之下。

---

## 3. 架构与 CLI 设计

### 专用宿主机 CLI 子命令：`backup-agents` 与 `restore-agents`

宿主机配置住在客户端文件系统上，与 `ai-memory serve` 守护进程是否在跑无关。因此智能体资产的备份与恢复作为客户端侧命令执行。

#### CLI 命令规格

```bash
# 把所有检测到的智能体备份进一份归档
ai-memory backup-agents -o agent-assets.tar.gz

# 过滤特定智能体或作用域
ai-memory backup-agents --agents claude,codex,antigravity --scope both -o backup.tar.gz

# 包含原始 MCP 配置机密（大声警告；Unix 上每份归档都是 0600）
ai-memory backup-agents -o backup.tar.gz --include-secrets

# 恢复之前对归档做 dry run 检视
ai-memory restore-agents -i backup.tar.gz

# 应用已审阅的恢复计划
ai-memory restore-agents -i backup.tar.gz --apply
```

---

## 4. 归档清单 schema（`manifest.json`）

存在生成的 tarball 根部：

```json
{
  "$schema": "https://ai-memory.dev/schemas/agent-backup-v1.json",
  "version": 1,
  "created_at": "2026-09-28T14:30:00Z",
  "host": {
    "os": "macos",
    "arch": "aarch64",
    "home_dir": null
  },
  "sanitized": true,
  "entries": [
    {
      "agent": "claude-code",
      "asset_kind": "mcp-config",
      "scope": "global",
      "archive_path": "agents/claude-code/settings.json",
      "target_relative": ".claude/settings.json"
    },
    {
      "agent": "claude-code",
      "asset_kind": "skill",
      "scope": "global",
      "archive_path": "agents/claude-code/skills/custom-skill/SKILL.md",
      "target_relative": ".claude/skills/custom-skill/SKILL.md"
    },
    {
      "agent": "codex",
      "asset_kind": "mcp-config",
      "scope": "global",
      "archive_path": "agents/codex/config.toml",
      "target_relative": ".codex/config.toml"
    }
  ]
}
```

---

## 5. 安全与不变量

1. **机密脱敏：**
   - 默认对 UTF-8 MCP 配置文件里已知的 token、bearer 头与环境变量键（`*_TOKEN`、`*_KEY`、`*_SECRET`）用 `ai-memory-hooks::sanitizer` 净化。
   - 技能、插件与说明文件逐字复制，可能包含机密。
   - 传 `--include-secrets` 会绕过 MCP 脱敏。Unix 上每份归档都设为 `0600` 权限，因为逐字说明与插件也可能包含凭据。其他平台依赖其原生 ACL。
2. **符号链接安全：**
   - 归档不遍历也不包含外部符号链接（`follow_symlinks(false)`）。
   - 恢复拒绝目标处、或已批准的 home/project/config 根之下任何由归档控制的子孙路径上的符号链接。
3. **路径穿越防护：**
   - 恢复拒绝穿越，只允许白名单里的智能体目的地。Claude Desktop 使用与 `install-mcp` 相同的平台特定路径解析器。
   - 归档路径使用 UTF-8 与正斜杠。如果文件或目录名包含字面反斜杠或不是有效 UTF-8，`backup-agents` 停止并保持先前任何归档完好。把被报告的条目改名后重试。文件内容仍可以是二进制。
   - 恢复只接受普通文件。在暂存内容之前，它限制条目数、清单大小、单个文件大小与总展开大小。
   - 恢复在应用任何资产之前检查 gzip 校验和与大小尾标。tar 结束标记之后至多接受 1 MiB 填充。
   - 每个清单条目必须恰好有一个正文与格式良好的 SHA-256；重复路径/目的地、缺失正文、未列入清单的正文与校验和不匹配都被拒绝。校验和检测损坏或内部不一致；它们不认证归档作者。
4. **原子恢复：**
   - 输出归档在一个私有的兄弟临时文件里完成并同步之后，才替换请求的目的地。
   - 目标文件用临时文件 + 改名 + 同步（`ai_memory_wiki::write_atomic`）。如果后面的写入失败，先前的写入被回滚；被覆盖文件的时间戳副本仍然可用。
   - 非托管的自定义文件在没有显式 `--force` 时绝不被覆盖。
   - 可移植的 Unix 执行/读/写位被恢复；set-id 与 sticky 位绝不从清单接受。内容匹配但记录权限不同的文件仍需要 `--apply --force` 才恢复其模式。没有记录模式时，或在没有可移植 Unix 权限的平台上，内容匹配保持为空操作。
5. **活动内容：**
   - 技能、插件与说明文件可以包含可执行代码或模型可见的指令。恢复默认是 dry run 并打印这条警告；只对来源与所列路径都可信的归档用 `--apply`。SHA-256 一致性不是签名。

---

## 6. 实现地图

1. **`crates/ai-memory-core`**：加一个 `agent_backup` 模块，包含 `AgentAssetKind`、`AgentAssetScope`、`AgentBackupEntry` 与 `AgentBackupManifest`。
2. **`crates/ai-memory-cli`**：`src/cli.rs`：注册 `BackupAgents(BackupAgentsArgs)` 与 `RestoreAgents(RestoreAgentsArgs)`。`src/commands/backup_agents.rs`：扫描宿主机配置、打包归档。`src/commands/restore_agents.rs`：校验清单、呈现 diff、写文件。
3. **测试**：往返测试：归档 -> 校验清单 -> 解到临时目录 -> 断言相等。脱敏测试：确保键被脱敏，除非明确请求不脱敏。安全测试：拒绝路径穿越载荷（`../../etc/passwd`）。
