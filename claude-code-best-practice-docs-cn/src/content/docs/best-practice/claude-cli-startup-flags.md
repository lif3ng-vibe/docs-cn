---
title: CLI 启动参数
description: 从终端启动 Claude Code 时可用的启动参数（flags）、顶层子命令与启动环境变量参考。
---

![最后更新](https://img.shields.io/badge/Last_Updated-Mar%2002%2C%202026-white?style=flat&labelColor=555)

从终端启动 Claude Code 时的启动参数（flags）、顶层子命令与启动环境变量参考。

<table width="100%">
<tr>
<td><a href="/">← 返回 Claude Code 最佳实践</a></td>
<td align="right"><img src="/!/claude-jumping.svg" alt="Claude" width="60" /></td>
</tr>
</table>

---

## 目录

1. [会话管理](#会话管理)
2. [模型与配置](#模型与配置)
3. [权限与安全](#权限与安全)
4. [输出与格式](#输出与格式)
5. [系统提示词](#系统提示词)
6. [智能体与子代理](#智能体与子代理)
7. [MCP 与插件](#mcp-与插件)
8. [目录与工作区](#目录与工作区)
9. [预算与限制](#预算与限制)
10. [集成](#集成)
11. [初始化与维护](#初始化与维护)
12. [调试与诊断](#调试与诊断)
13. [设置覆盖](#设置覆盖)
14. [版本与帮助](#版本与帮助)
15. [子命令](#子命令)
16. [环境变量](#环境变量)

---

## 会话管理

| 参数 | 缩写 | 说明 |
|------|-------|-------------|
| `--continue` | `-c` | 在当前目录继续最近的一次对话 |
| `--resume` | `-r` | 按 ID 或名称恢复指定会话，或显示交互式选择器 |
| `--from-pr <NUMBER\|URL>` | | 恢复与指定 GitHub PR 关联的会话 |
| `--fork-session` | | 恢复时创建新的会话 ID（与 `--resume` 或 `--continue` 搭配使用） |
| `--session-id <UUID>` | | 使用指定的会话 ID（必须为合法 UUID） |
| `--no-session-persistence` | | 禁用会话持久化（仅打印模式） |
| `--remote` | | 在 claude.ai 上创建一个新的网页会话 |
| `--teleport` | | 在本地终端恢复一个网页会话 |

---

## 模型与配置

| 参数 | 缩写 | 说明 |
|------|-------|-------------|
| `--model <NAME>` | | 设置模型，可使用别名（`sonnet`、`opus`、`haiku`）或完整模型 ID |
| `--fallback-model <NAME>` | | 默认模型过载时自动切换的备用模型（仅打印模式） |
| `--betas <LIST>` | | 随 API 请求发送的 beta 头（仅限 API key 用户） |

---

## 权限与安全

| 参数 | 缩写 | 说明 |
|------|-------|-------------|
| `--dangerously-skip-permissions` | | 跳过所有权限确认提示。请务必谨慎使用 |
| `--allow-dangerously-skip-permissions` | | 将权限绕过作为可选项启用，但不激活 |
| `--permission-mode <MODE>` | | 以指定的权限模式启动：`default`、`plan`、`acceptEdits`、`bypassPermissions` |
| `--allowedTools <TOOLS>` | | 无需确认即可执行的工具（权限规则语法） |
| `--disallowedTools <TOOLS>` | | 从模型上下文中完全移除的工具 |
| `--tools <TOOLS>` | | 限制 Claude 可以使用的内置工具（传 `""` 可禁用全部） |
| `--permission-prompt-tool <TOOL>` | | 指定在非交互模式下处理权限确认的 MCP 工具 |

---

## 输出与格式

| 参数 | 缩写 | 说明 |
|------|-------|-------------|
| `--print` | `-p` | 以非交互模式输出响应（无头/SDK 模式） |
| `--output-format <FORMAT>` | | 输出格式：`text`、`json`、`stream-json` |
| `--input-format <FORMAT>` | | 输入格式：`text`、`stream-json` |
| `--json-schema <SCHEMA>` | | 返回符合 schema 且经过校验的 JSON（仅打印模式） |
| `--include-partial-messages` | | 包含部分流式事件（需要 `--print` 和 `--output-format=stream-json`） |
| `--verbose` | | 启用详细日志，输出完整的逐轮内容 |

---

## 系统提示词

| 参数 | 缩写 | 说明 |
|------|-------|-------------|
| `--system-prompt <TEXT>` | | 用自定义文本替换整个系统提示词 |
| `--system-prompt-file <PATH>` | | 从文件加载系统提示词并替换默认值（仅打印模式） |
| `--append-system-prompt <TEXT>` | | 在默认系统提示词后追加自定义文本 |
| `--append-system-prompt-file <PATH>` | | 将文件内容追加到默认提示词（仅打印模式） |

---

## 智能体与子代理

| 参数 | 缩写 | 说明 |
|------|-------|-------------|
| `--agent <NAME>` | | 为当前会话指定一个智能体 |
| `--agents <JSON>` | | 通过 JSON 动态定义自定义子代理 |
| `--teammate-mode <MODE>` | | 设置智能体团队的显示方式：`auto`、`in-process`、`tmux` |

---

## MCP 与插件

| 参数 | 缩写 | 说明 |
|------|-------|-------------|
| `--mcp-config <PATH\|JSON>` | | 从 JSON 文件或字符串加载 MCP 服务器 |
| `--strict-mcp-config` | | 只使用 `--mcp-config` 中的 MCP 服务器，忽略其余所有 |
| `--plugin-dir <PATH>` | | 从目录加载插件，仅对本会话生效（可重复使用） |

---

## 目录与工作区

| 参数 | 缩写 | 说明 |
|------|-------|-------------|
| `--add-dir <PATH>` | | 添加额外的工作目录供 Claude 访问 |
| `--worktree` | `-w` | 在隔离的 git worktree 中启动 Claude（从 HEAD 分出分支） |

---

## 预算与限制

| 参数 | 缩写 | 说明 |
|------|-------|-------------|
| `--max-budget-usd <AMOUNT>` | | API 调用的美元金额上限，达到后即停止（仅打印模式） |
| `--max-turns <NUMBER>` | | 限制智能体轮次（agentic turns）的数量（仅打印模式） |

---

## 集成

| 参数 | 缩写 | 说明 |
|------|-------|-------------|
| `--chrome` | | 启用 Chrome 浏览器集成，用于网页自动化 |
| `--no-chrome` | | 本次会话禁用 Chrome 浏览器集成 |
| `--ide` | | 启动时如果恰好有一个可用的有效 IDE，则自动连接 |

---

## 初始化与维护

| 参数 | 缩写 | 说明 |
|------|-------|-------------|
| `--init` | | 运行初始化钩子并进入交互模式 |
| `--init-only` | | 运行初始化钩子后退出（不进入交互会话） |
| `--maintenance` | | 运行维护钩子后退出 |

---

## 调试与诊断

| 参数 | 缩写 | 说明 |
|------|-------|-------------|
| `--debug <CATEGORIES>` | | 启用调试模式，可按类别过滤（如 `"api,hooks"`） |

---

## 设置覆盖

| 参数 | 缩写 | 说明 |
|------|-------|-------------|
| `--settings <PATH\|JSON>` | | 要加载的设置 JSON 文件路径或 JSON 字符串 |
| `--setting-sources <LIST>` | | 以逗号分隔的加载来源列表：`user`、`project`、`local` |
| `--disable-slash-commands` | | 本次会话禁用所有技能与斜杠命令 |

---

## 版本与帮助

| 参数 | 缩写 | 说明 |
|------|-------|-------------|
| `--version` | `-v` | 输出版本号 |
| `--help` | `-h` | 显示帮助信息 |

---

## 子命令

以下是以 `claude <subcommand>` 形式运行的顶层命令：

| 子命令 | 说明 |
|------------|-------------|
| `claude` | 启动交互式 REPL |
| `claude "query"` | 以初始提示词启动 REPL |
| `claude agents` | 列出已配置的智能体 |
| `claude auth` | 管理 Claude Code 认证 |
| `claude doctor` | 从命令行运行诊断 |
| `claude install` | 安装或切换 Claude Code 原生构建版本 |
| `claude mcp` | 配置 MCP 服务器（`add`、`remove`、`list`、`get`、`enable`） |
| `claude plugin` | 管理 Claude Code 插件 |
| `claude remote-control` | 管理远程控制会话 |
| `claude setup-token` | 创建用于订阅使用的长期令牌 |
| `claude update` / `claude upgrade` | 更新到最新版本 |

---

## 环境变量

以下环境变量仅在启动时生效，需要在启动 Claude Code 之前于 shell 中设置（无法通过 `settings.json` 配置）：

| 变量 | 说明 |
|----------|-------------|
| `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1` | 启用实验性的智能体团队功能。也支持环境变量配置——参见[设置参考](/best-practice/claude-settings#environment-variables) |
| `CLAUDE_CODE_TMPDIR` | 覆盖内部文件使用的临时目录。也可通过 `env` 键配置——参见[设置参考](/best-practice/claude-settings#environment-variables-via-env) |
| `CLAUDE_CODE_ADDITIONAL_DIRECTORIES_CLAUDE_MD=1` | 启用额外目录的 CLAUDE.md 加载。也可通过 `env` 键配置——参见[设置参考](/best-practice/claude-settings#environment-variables-via-env) |
| `DISABLE_AUTOUPDATER=1` | 禁用自动更新。也可通过 `env` 键配置——参见[设置参考](/best-practice/claude-settings#environment-variables-via-env) |
| `CLAUDE_CODE_EFFORT_LEVEL` | 控制思考深度——参见[设置参考](/best-practice/claude-settings#environment-variables-via-env) |
| `USE_BUILTIN_RIPGREP=0` | 使用系统 ripgrep 替代内置版本（Alpine Linux） |
| `CLAUDE_CODE_SIMPLE` | 启用简单模式（仅 Bash + Edit 两个工具）。也可通过 `env` 键配置——参见[设置参考](/best-practice/claude-settings#environment-variables-via-env) |
| `CLAUDE_BASH_NO_LOGIN=1` | 为 BashTool 跳过登录 shell |
| `CCR_FORCE_BUNDLE=1` | 使用 `claude --remote` 时强制打包/上传本地仓库。也可通过 `env` 键配置——参见[设置参考](/best-practice/claude-settings#environment-variables-via-env) |

关于可通过 `settings.json` 中 `"env"` 键配置的环境变量（包括 `MAX_THINKING_TOKENS`、`CLAUDE_CODE_SHELL`、`CLAUDE_CODE_ENABLE_TASKS`、`CLAUDE_CODE_DISABLE_BACKGROUND_TASKS`、`CLAUDE_CODE_DISABLE_EXPERIMENTAL_BETAS` 等），参见 [Claude 设置参考](/best-practice/claude-settings#environment-variables-via-env)。

---

## 参考来源

- [Claude Code CLI 参考](https://code.claude.com/docs/en/cli-reference)
- [Claude Code 无头模式](https://code.claude.com/docs/en/headless)
- [Claude Code 安装设置](https://code.claude.com/docs/en/setup)
- [Claude Code CHANGELOG](https://github.com/anthropics/claude-code/blob/main/CHANGELOG.md)
- [Claude Code 常见工作流](https://code.claude.com/docs/en/common-workflows)
