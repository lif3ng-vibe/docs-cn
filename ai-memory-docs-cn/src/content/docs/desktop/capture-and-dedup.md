---
title: "无生命周期钩子的捕获与去重——哪些应用真正有钩子"
description: "RFC #878 的调研修订：逐面列出捕获机制与工作量，说明 MCP 服务器在服务器侧能看见什么、本地存储监视器现状，以及 Claude/Codex/Antigravity 的会话身份与去重设计（去重键仍为 `(agent, session_id)`）。"
source: "https://github.com/akitaonrails/ai-memory/blob/main/docs/desktop/capture-and-dedup.md"
---


> RFC #878 的调研。这些发现驱动设计；出处见逐应用文件。RFC #878 仍然成立的一条规则：一切进入存储的东西都要经 `sanitize()` → `/hook` 或 `/hook/batch`；绝不直接写 wiki/DB。

## 1. 修订后的捕获地图

RFC #878 的核心主张（「封闭桌面应用没有干净的自动捕获故事；Cursor 是例外」）在本轮调研之后需要修订：

| 面 | 捕获机制 | 工作量 |
| --- | --- | --- |
| Claude Desktop **Code** 标签页（本地） | 已经捕获：桌面应用用用户的 `~/.claude/settings.json` 跑 Claude Code → ai-memory 钩子触发（`agent=claude-code`；无文件夹会话的 cwd 是一个 scratch workspace）。2026-10-08 从转录核实**零541新代码** | 0 |
| Claude Desktop **Cowork** | 未核实：Linux 上其任务跑在 QEMU/KVM VM 里；从未在调研机器上运行 | verify |
| Codex 桌面端（Codex 模式） | 与 CLI 相同的宿主配置（`~/.codex/hooks.json`）；应用所运行的 `codex app-server` 会触发已受信的钩子（2026-10-08 核实）。还有一个应用内提示待确认。**之后零代码** | verify |
| Antigravity IDE / 2.0 / CLI | 原生钩子（`~/.gemini/config/hooks.json` + `.agents/hooks.json`）；payload 带 `conversationId`、`transcriptPath`、`workspacePaths[]`、`toolCall`。映射为 `/hook` 观察（observation）。ai-memory 已经随附 `install-hooks --agent antigravity-cli`；IDE 读同一个全局文件 | adapter polish |
| Zed（ACP + 终端智能体） | 智能体自己的钩子；Zed 透明 | 0 |
| Claude Desktop **Chat 标签页**、托管 ChatGPT 聊天、Grok Bot | 无钩子、无本地存储 → 模型自主（model-discretion）的 MCP 工具调用（方案 a）和/或显式捕获工具 | RFC Phase 1 |
| 托管 ChatGPT 插件 | 仅远程；需要已发布的插件 + 可达的服务器 | new surface |

### MCP 服务器能在服务器侧看到什么（所有应用）

ai-memory *就是* MCP 服务器，所以在任何连接了 MCP 的应用上，我们观察到的只有：工具调用（名称 + 参数 + 结果）与调用时间戳，经 MCP 会话看不到别的。我们**看不到**聊天回合、提示词或模型输出。实际后果：

- 服务器侧观察足以支撑**用量遥测**（一个应用的模型实际调用了哪些工具）与**召回有效性**信号，不足以支撑对话捕获。
- 它*也*足以实现一个显式捕获原语，让模型可以被指示去调用（RFC #878 第 1 阶段的 `memory_capture_conversation` 想法）：在没有任何钩子面的应用上，这是唯一的带内路径，其质量受模型摘要意愿的约束。

### 本地存储监视器（方案 c）——现状

现在逐应用落到实处（除注明者外，路径均已在本地核实）：

- `~/.claude/projects/<munged-cwd>/<session>.jsonl`：Claude Code 家族的转录（含桌面 Code 标签页）。监视器可选：钩子已经覆盖；监视器只在无钩子的流程里有价值（如用户禁用了钩子）。
- `~/.codex/sessions/**/rollout-*.jsonl` + `~/.codex/history.jsonl`：Codex。
- `~/.gemini/antigravity{,-ide,-cli}/brain/<conversationId>/**/transcript.jsonl`：Antigravity（据钩子文档；尚未在本地核实，因为这台机器上没有 IDE 聊天）。
- Zed 原生智能体：Zed 数据目录里的内部 DB。**不要**在它之上构建（不稳定、随版本脆弱）；改依赖 ACP 智能体。
- Claude Chat 标签页 / 托管 ChatGPT / Grok Bot：**没有本地存储**，监视器这一类不适用。

监视器/导入器仍然是 `companions/ai-memory-importer` 的导入信封（`/hook/batch`）模式；把它留在核心之外（RFC #878 规则）。

## 2. 会话身份与去重设计

### Claude CLI ↔ Desktop（促成这一节的情况）

已核实的机制（见 `claude-desktop.md`）：

- 桌面 Code 会话**就是** Claude Code 会话：同一个 `session_id`（CLI UUID）。`/desktop` 与 `claude --desktop --resume <id>` 把同一个 id 在不同面之间移动。因此 ai-memory 的 `(agent=claude-code, session_id)` 键看到的是**一个会话**，无需去重。
- 不带项目文件夹启动的桌面 Code 会话，是一个临时 scratch cwd（`~/.config/Claude/scratch-workspaces/<acct>/<org>/scratch-YYYY-MM-DD-hex`）之下的**新** CLI 会话。本文早先的版本把这些归给 Cowork；桌面记录显示并非如此（`verification-2026-10.md`）。要为两个效应做设计：
  1. **项目碎片化**：每个 scratch 目录都变成自己的自动命名项目。今天这意味着源源不断的一次性项目。选项（产品决策，不是调研）：
     - (a) 在作用域解析中检测 scratch-workspace 路径前缀，并路由到单一 `desktop/claude-scratch` 项目（让记忆留在同一个池子里）；或
     - (b) 保留逐 scratch 项目，但经会话元数据给它们打上 `claude-desktop` 标签以便过滤。
     桌面侧记录（`~/.config/Claude/claude-code-sessions/.../local_*.json`）提供 `title`、`createdAt`、账号/组织以及 `local_* ↔ cliSessionId` 映射，如果我们想做富化/打标签的话；但它是封闭应用的一个实现细节，当作可选提示，不是依赖（它可能随时变动而不另行通知）。
  2. **桥接 id 暴露**：桌面 id（`local_*`）永远不会到达钩子，所以与 CLI UUID 没有碰撞风险。
- 仅活跃期的关联：`~/.claude/sessions/<pid>.json` 在进程运行期间给出 `entrypoint: claude-desktop` + `hostSessionId`。不是归档数据；至多对托盘应用的「当前桌面会话」视图有用。
- cc-socks Unix 套接字（`/run/user/<uid>/cc-socks/<pid>.sock`）是封闭应用的内部 IPC；**不要**在它们之上构建。

### Codex

每用户一个 Codex 宿主：CLI + 桌面 + IDE 扩展共享 `~/.codex`（配置**和**会话 rollout 存储）。会话 id 就是 rollout UUID；`(agent=codex, session_id)` 已经正确，而在桌面应用里启动的会话只能靠内容/TUI 标记的有无来区分，没有 id 层面的分裂。托管 ChatGPT/Codex 云端会话是云端 id，从不触及本地存储；如果云端侧捕获哪天真有意义，它会经导出/API 到达，并映射为一个*独立的*智能体种类（如 `codex-cloud`），以避免与本地 rollout 重复计数。

### Antigravity

`conversationId`（UUID）是会话键，同一对话在 IDE/CLI/2.0 之间完全相同；面可以靠 `transcriptPath` 前缀区分（`antigravity-ide/` vs `antigravity-cli/` vs `antigravity/`）。映射到 ai-memory：`agent=antigravity`、session_id = `conversationId`、cwd = `workspacePaths[0]`（回退：最后一个路径；payload 没有标量 `cwd`）。这套钩子缺 SessionStart/SessionEnd，所以要从每个对话 id 的第一条/最后一条观察时间戳推导会话边界（ai-memory 会话本来就是从观察流构建的，所以一个 Stop 钩子冲刷标记就够；可选）。

### 一般规则

去重键保持 `(agent, session_id)`；**共享同一 id 空间的同一个智能体生态的各面变体保持为同一种智能体**（claude-code 覆盖 CLI+桌面；codex 覆盖 CLI+桌面+IDE 扩展；antigravity 覆盖 IDE+CLI+2.0）。封闭应用若保留自己的 id（桌面 `local_*`），绝不从它捏造捕获；只把它当作元数据。

## 3. 开放问题

1. Codex 桌面端：`codex app-server` 会触发已受信的钩子（2026-10-08 核实）；还剩一个应用内提示，用以排除桌面侧的覆盖。
2. Antigravity IDE 在实践中是否遵守 `~/.gemini/config/hooks.json`，以及 `workspacePaths` 在这套环境里是否会出现多于 1 个路径？（CLI 遵守 `.agents/hooks.json`，2026-10-08 核实；IDE 仍是待实测项。）
3. Claude Desktop Chat 标签页：有没有本地对话缓存的计划（桌面扩展/插件演进很快）？每季度复查；今天不可构建。
4. Grok Bot 的 `mcpBoxServers` 条目格式：只有当产品获得用户牵引时才值得逆向工程；没有文档。
5. scratch workspace 会话的作用域：单一 `desktop/claude-scratch` 池还是逐 scratch 项目（产品决策；影响 auto-scope）。
6. 已解决（#1306）：Antigravity 的 `invocationNum` 在每个用户回合都从 0 重开，所以 SessionStart 现在按对话（`conversationId`）门控。
