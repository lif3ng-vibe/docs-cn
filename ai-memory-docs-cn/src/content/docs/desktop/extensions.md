---
title: "扩展与插件面（调研，2026-10-08）"
description: "放进每个应用插件市场里的 ai-memory 扩展，能否做到安装器做不到的事：逐应用核对 Claude（一套插件格式、三个面）、Codex、Cursor、Antigravity、Zed 与托管 ChatGPT 的插件能否捆绑钩子与 MCP；由此得出的设计提案是 RFC #1166。"
source: "https://github.com/akitaonrails/ai-memory/blob/main/docs/desktop/extensions.md"
---


> 放进每个应用插件市场（marketplace）里的 ai-memory 扩展，能否做到安装器做不到的事？来源是现行官方文档，Codex 部分还包括其源码。由此得出的设计提案是 RFC #1166；实施设计于 2026-10-13 重新核实，是 [`design-marketplace-plugins.md`](/design-marketplace-plugins/)。

## Claude（一套插件格式，三个面）

按 <https://claude.com/docs/plugins/platform-support>，同一个插件文件夹到处都能装，但每个面加载的子集不同：

| 组件 | Chat | Cowork | Claude Code（CLI、IDE、桌面 Code 标签页） |
| --- | --- | --- | --- |
| 技能、命令 | 加载（命令作为技能） | 加载 | 加载 |
| 钩子 | **忽略** | **加载** | 加载 |
| 远程 MCP（固定 `http`/`sse` URL） | 列在插件的连接器（Connectors）之下；连接后可用 | 加载；从连接器连接 | 加载 |
| 本地 MCP（一个命令，含 `.mcpb`） | **忽略** | Cowork 会话在你的计算机上运行时加载 | 加载 |
| 使用 `${user_config.*}` 的 MCP | URL 引用它时忽略 | 没有默认值时忽略；不提示 | 加载；会提示 |
| 顶层 `bin/` 可执行文件 | 无法安装 | 无法安装 | 加载 |

Chat 与 Cowork 插件从 claude.ai 或桌面应用的 **Customize > Plugins** 添加（一次点击，来自插件目录、一个添加进来的 GitHub/GitLab/Bitbucket 插件市场，或上传的 zip），挂到账号上，并作为同步插件到达 Claude Code。Claude Code 逐机器安装（`/plugin`、`claude plugin install`）。

对 ai-memory 的后果：

- **Cowork 获得一条捕获路径**：插件的钩子在那里会加载，而 `~/.claude/settings.json` 钩子没有文档说会这样做。未核实：Linux 上 Cowork 跑在 VM 里，所以在宿主上可用的钩子命令或环回服务器 URL 在里面未必可用。
- **Chat 仍然无法捕获**：钩子与本地 MCP 服务器被忽略。只有技能与一个远程 MCP 连接器会加载，而远程连接器必须按配置可达（claude.ai 是否从 Anthropic 一侧代理它——那会排除环回服务器——此处未核实）。
- 插件无法在 Chat/Cowork 上安装 ai-memory 二进制（`bin/` 在那里被拒收），所以服务器仍需单独安装；作为插件文件随附的钩子脚本（如 `hooks/` 里的 POSIX 包）不是顶层可执行文件。

## 其他应用

| 应用 | 扩展单元 | 能否捆绑钩子？ | 能否捆绑 MCP？ | 安装路径 | 来源 |
| --- | --- | --- | --- | --- | --- |
| Codex（CLI + 桌面） | 插件 | 能，但仅限手动安装的插件：带生命周期钩子的插件没有资格进公开插件目录 | 能（公开目录要求一个公开 HTTPS 端点） | 仓库、个人或 Git 插件市场（`.agents/plugins/marketplace.json`）；进公开目录则必须不带钩子 | <https://developers.openai.com/plugins/build/plugins>；<https://learn.chatgpt.com/docs/hooks>；插件钩子信任见 `codex-rs/app-server/src/effective_plugin_change.rs` |
| Cursor | Cursor Plugin（`.cursor-plugin/plugin.json` + `hooks/hooks.json`）或 Agent Plugin（根 `plugin.json`） | 仅 Cursor Plugin 格式；Agent Plugin 带技能与 MCP，不带钩子 | 能 | Cursor Marketplace / Customize 页面；`cursor://` deeplink 安装的是 MCP 配置，不是钩子 | <https://cursor.com/docs/plugins>；<https://cursor.com/docs/reference/plugins> |
| Antigravity | 插件 | 能，按文档仅限 CLI | 能（`mcp_config.json` 插件组件） | `agy plugin install <name>@antigravity-plugins-official`、一个 GitHub URL 或本地目录，或 `~/.gemini/config/plugins/` / `.agents/plugins/` 里的文件夹 | <https://antigravity.google/docs/plugins.md>；<https://antigravity.google/docs/hooks.md> |
| Zed | 扩展 | 不能 | 能，但 MCP 扩展正在被弃用，改用官方 MCP registry；远程服务器属于原生 UI | 扩展 registry（新服务器用 MCP registry） | <https://zed.dev/docs/extensions/mcp-extensions> |
| ChatGPT（托管聊天） | 插件 | 不能 | 仅远程，需要一个可达的服务器 | 经评审后进发布目录 | <https://developers.openai.com/plugins> |

Codex 只对 ChatGPT workspace 为已登录账号列出的插件自动信任其插件钩子（`trust_materialized_plugin_hooks`）；来自任何其他来源的插件走正常的逐钩子信任，所以插件并不能消除「未受信钩子」的静默失败。Cursor 插件钩子是否需要批准，其文档没有说明（钩子页面只说项目钩子在任何受信 workspace 里运行）。#721 对 Cursor 那份 Claude Code 钩子副本的去重需要 Cursor 自己的 ai-memory 钩子，所以只有 Cursor Plugin 格式能提供它。
