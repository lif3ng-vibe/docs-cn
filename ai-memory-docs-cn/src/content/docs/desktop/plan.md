---
title: "桌面端支持——分阶段计划（与 RFC #878 对账的调研产出）"
description: "一份带日期的上线记录：把 RFC #878 与本目录 2026-10-07 的调研发现对账，每个阶段记录已交付什么、还需要改什么、风险在哪里。"
source: "https://github.com/akitaonrails/ai-memory/blob/main/docs/desktop/plan.md"
---


> 这份带日期的上线记录把 RFC #878（github.com/akitaonrails/ai-memory#878）与本目录的调研发现（2026-10-07）对账。这里剩下的没有任何事是已排期的；每个阶段记录的是已交付的东西，或者仍需改动的东西，以及风险所在。

## 这次调研相对 RFC 改变了什么

RFC #878 的头条——「连接已解决，捕获才是症结」——仍然成立，但它的两个前提动了：

1. **「多数桌面聊天应用不暴露任何钩子/事件面」对*编码类*桌面面而言已不再成立**：Claude Desktop 的 Code 标签页就是带用户钩子的 Claude Code（今天已捕获，零代码；Cowork 未核实），Codex desktop 共享 `~/.codex` 钩子配置（其引擎已核实），而 **Antigravity（含 IDE）有一等公民的生命周期钩子**，payload 里带转录路径。真正没有钩子的集合现在是：Claude Desktop Chat 标签页、托管的 ChatGPT 聊天、Grok Bot。
2. **Claude Desktop 的 `.mcpb` 包**作为 Phase 1 的一键路线：2026-10-08 重新验证过。Anthropic 的支持文章把 `.mcpb` 桌面扩展呈现为在桌面应用里安装本地 MCP 服务器的主要方式。插件（插件市场（marketplace）；可捆绑 MCP 服务器 + 钩子）则是 Code 标签页的扩展面。

## Phase 0——文档 + 核实零成本的收益（随时可发）

2026-10-08 状态：文档已完成，核验大部分完成；结果见 [`verification-2026-10.md`](/desktop/verification-2026-10/)。

1. 更新 [`docs/mcp-install.md`](/mcp-install/)：**已完成**。覆盖 Linux beta 及其配置路径（带该平台上 CLI 所需的 `--config-file`）、Code 标签页经 Claude Code 钩子的捕获、`.mcpb` 状态、Cowork 边界。
2. 实机核验（装着这些应用的机器）：
   - [x] Codex desktop 引擎：`codex app-server` 以 CLI 的 payload 触发受信任的钩子；不受信任/被改动的钩子被无声跳过；归档或关停时有 `SessionEnd`。
   - [ ] Codex desktop 应用：装好 ai-memory 钩子后在应用内发一条提示词。
   - [x] Antigravity CLI：工作区钩子、逐回合 `invocationNum` 重置、转录布局。
   - [ ] Antigravity IDE：在一个带记录器 `.agents/hooks.json` 的工作区里发一条提示词。
   - [x] Claude Desktop Code 标签页：钩子触发（从转录里看到）。
   - [ ] Claude Desktop Cowork：虚拟机可用后跑一个任务。
   - [x] Cursor 桌面端：默认运行 `~/.claude/settings.json` 钩子（捕获到一个草稿 composer 的启动期 `sessionStart`）。
   - [ ] Cursor 桌面端：在探测工作区里跑一次会话。
3. 记录 Claude Desktop Code 标签页会话已经流入 ai-memory，包括 scratch 工作区的项目命名行为：**已完成**（[`docs/mcp-install.md`](/mcp-install/)、[`docs/support-matrix.md`](/support-matrix/)）。

## Phase 1——Antigravity IDE 捕获对齐（最小新代码步骤）

调研发现的最佳新目标，排在 RFC 的 `.mcpb` 之前：

- 确保 `install-hooks --agent antigravity-cli` 的产出同样满足 IDE（同一份全局文件；核验；增加 `.agents/hooks.json` 工作区安装选项）。
- 钩子 payload → `/hook` 观察的映射：智能体种类 `antigravity`（覆盖 CLI+IDE+2.0）、会话 = `conversationId`、cwd = `workspacePaths[0]`、工具事件来自 PreToolUse/PostToolUse；会话边界来自 PostInvocation/Stop 的冲刷（没有 SessionStart/End 事件）。
- 测试：针对记载的 schema（camelCase 字段；每个表面各自的 `<app_data_dir>` 变体）做 payload 映射单元测试。

状态（3.2，[#1415](https://github.com/akitaonrails/ai-memory/issues/1415)，由 [#1416](https://github.com/akitaonrails/ai-memory/pull/1416) 实现）：上文「Antigravity 没有 SessionStart」的前提已过期。`agy` 1.4.0 与 App 2.24.0 捆绑的钩子参考（以及 <https://antigravity.google/docs/hooks/>）记载了 `SessionStart`，每个新会话在第一次模型调用之前触发一次；`agy` 1.3.0（2026-10-08 在此核实）一次也没触发过。仍然没有结束事件，任何 payload 里也没有提示词。已交付的内容（沿用既有的 `antigravity-cli` 智能体种类）：

- `SessionStart` 发送 session-start 并把交接（handoff）作为 `injectSteps` `systemMessage` 注入，跨回合持久（旧的 `ephemeralMessage` 在第一回合之后就没有了）。`PreInvocation` 有自己的 `pre-invocation` handler；在没有 SessionStart 的构建上，它的 invocation zero 顶替 `SessionStart`，用既有的 `briefed/agy-start-<conversationId>` 标记按会话门控一次，所以两者绝不会交付两次。
- 提示词来自 `transcriptPath`：在每个回合开始、`SessionStart` 与 `Stop` 时，原生钩子读取自其逐会话游标（cursor）以来写下的 `USER_INPUT` 步骤，并把它们作为 `user-prompt` 事件暂存（spool）。包含性、边界与符号链接拒绝记载于 [`security-boundaries.md`](/security-boundaries/)。
- 一次 `terminationReason` 正常（`NO_TOOL_CALL`，或 web 页面拼作的 `model_stop`）且 `fullyIdle: true` 的 `Stop` 走 OpenCode 2 的回合检查点（checkpoint）路径：摘要页加一条刷新过的接力棒（baton），会话保持打开。`finalize-session` 仍是显式关闭，也是给选择启用的整编（consolidation）排队的方式。
- `PostInvocation` 保持不接线：回合检查点已覆盖在那里冲刷本来会做的事。
- 未完成：`.agents/hooks.json` 工作区安装选项，以及 IDE 的核验。

## Phase 2——桌面来源会话的作用域与去重打磨

- 决定 scratch 工作区的路由：单个 `desktop/claude-scratch` 项目，还是带 `claude-desktop` 标签的逐 scratch 项目（见 [`capture-and-dedup.md`](/desktop/capture-and-dedup/) §2）。这是调研认为必要的唯一去重工作：CLI↔Desktop 交接保持同一个会话 id，所以不需要 id 层的去重层。
- 从 `~/.config/Claude/claude-code-sessions/**/local_*.json` 做可选的元数据富化（标题、账号/组织）。严格可选，因为它们是闭源应用的内部实现。

## Phase 3——无钩子表面的显式捕获（RFC Phase 1，调整后）

- 工具面改动（当前 27 工具计数、MEMORY_INSTRUCTIONS/SNIPPET_BODY、提示面（prompt surface）回归测试、对抗性边界测试），换来一个显式捕获工具，供模型在没有钩子的应用上调用（Claude Chat 标签页、Grok Bot、托管的 ChatGPT 聊天）。作用域按 RFC 界定：固定的 `personal/desktop-chat`（可选按应用），因为不存在 cwd。
- Grok Bot MCP 条目格式：只值得按需逆向工程。

## Phase 4——面向非开发者的托盘安装器（RFC Phase 2，细化）

- Tauri v2 与 egui 的取舍、打包矩阵，以及 [`installer-and-coexistence.md`](/desktop/installer-and-coexistence/) 里的共存规则（spawn 前先探测的服务器治理（detect-before-spawn）、`server_profiles` 继承、原生运行器路径稳定、不踩 `PATH`）。
- 签名/公证成本同 RFC #878（不变）。
- 状态（3.1，#1273）：安装器那一半已以 `companions/ai-memory-desktop` 存在，基于 Tauri v2。它按这些共存规则安装或复用二进制，并在自己的窗口里展示 `ai-memory setup --web`；detect-before-spawn 与 `server_profiles` 来自 `setup` 本身。CI 在 dispatch 时构建未签名安装器。仍开放：签名与公证，以及能让它取代 Swift 伴随应用的托盘（状态灯、启动与停止）。

## 明确推迟/否决的事项

- 托管 ChatGPT 插件（指向用户自建服务器的远程 MCP）：真实，但这是一个新的分发面；需要已发布插件的评审要求（<https://developers.openai.com/plugins/deploy/app-review>）。有需求时另立 RFC。
- 盯着 Zed 原生智能体的数据库：脆弱、被版本锁死；ACP 智能体已经免费给了我们捕获。
- 建立在 `~/.claude/sessions/<pid>.json` cc-socks IPC 或 Grok Bot 的 local-exec 守护进程之上：闭源应用的内部实现，按定义不稳定。
- 以桌面 `local_*` id 为键的会话 id 映射/别名表：会话只有一个 id，用不上；只有 Anthropic 拆分 id 时再议。

## 开放问题（调研层面，不阻塞任何事）

1. Codex 应用内钩子触发：引擎已核实；还差一条应用内提示词。
2. Antigravity IDE 遵守全局钩子（Phase 0 核验）。
3. Claude Desktop 一键安装的 `.mcpb` 与插件之争：已解决。`.mcpb` 是 Anthropic 当前在桌面应用里装本地 MCP 服务器的路线。
4. scratch 工作区作用域的产品决策（Phase 2）。
5. 托盘技术栈选择 + Flatpak 可行性（Phase 4）。
6. Claude Desktop Chat 标签页会不会获得本地存储/导出？（当前没有路径；每季度复查。）
7. Antigravity 的 SessionStart 映射在每个用户回合都触发（`invocationNum` 逐回合重置）：已解决——在原生、shell 与 PowerShell 钩子里用 `briefed/agy-start-<conversationId>` 标记按会话门控。当前构建会触发一个原生 `SessionStart`，现已接线；同一个标记让 `PreInvocation` 回退不会交付第二份交接。
8. Linux 上的 Cowork 捕获，任务跑在虚拟机里。
9. Cursor 默认运行操作者的 Claude Code 钩子，所以装了 Cursor 自己的钩子时，一个 Cursor 会话会到达 ai-memory 两次（#721 的去重覆盖这种情况），否则一次；启动期的 `empty-state-draft` 会话启动需要处理。
10. 扩展（[`extensions.md`](/desktop/extensions/)）：一个 Claude 插件在 Cowork 里加载钩子但在 Chat 里不加载，本地 MCP 服务器只在 Cowork-on-your-computer 与 Claude Code 里生效；Codex、Cursor 与 Antigravity 插件可以捆绑钩子与 MCP。分发可以从写配置文件转向插件市场插件；服务器本身仍需单独安装。设计提案：RFC #1166。
