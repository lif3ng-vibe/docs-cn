---
title: "日常使用"
description: "本页讲 ai-memory 装好之后发生的事：交接、压缩恢复、主动记忆查询、Web UI，以及托管路由片段 + 智能体技能包。"
source: "https://github.com/akitaonrails/ai-memory/blob/main/docs/usage.md"
---


本页讲 ai-memory 装好之后发生的事：交接、压缩恢复、主动记忆查询、Web UI，以及托管路由片段 + 智能体技能（Agent Skills）包。

## 捕获排除

要让私有路径下的已识别文件工具事件在被暂存或发送之前就进不了 ai-memory，在最近的 `.ai-memory.toml` 里配置 `[capture] ignore_paths`。权威语法、限制、支持矩阵、刷新要求与安全的本地 `--check-capture` 命令见[标记文件参考](/marker-file/#捕获排除capture-exclusions)。Shell 命令也会按其路径参数被词法匹配（`cat docs/adr/*.md`）。这不是通用的提示词/输出 DLP 过滤器。

## 跨智能体交接

你通常不手工创建交接。装了生命周期钩子后，会话结束捕获写交接，下一个会话启动钩子取回它。手工交接覆盖全项目且优先于自动 SessionEnd 交接。在按路径边界匹配接收目录的自动交接中，最新的被投递；创建新的自动交接会让该确切目录先前开放的自动交接过期，接受则让较旧的匹配自动交接过期，而不打扰手工交接或兄弟目录的待处理工作。

```text
$ claude
> Working on the auth refactor. JWT rotation is broken; trying session cookies.
[work for an hour]
> /exit

$ codex   # 在同一目录，稍后
[SessionStart 钩子取回交接；Codex 在你的提示词之前看到它。]
> Picking up: you were investigating session cookies as an alternative...
```

若智能体有 MCP 但没有生命周期钩子面，让它退出前调 `memory_handoff_begin`。下一个带钩子的智能体仍能自动消费那条交接。Grok 在首个工具之后以 `PostToolUse` `additionalContext` 展示它。`install-hooks --agent grok --apply` 与 `install-skills --scope global --agent grok` 会写 `$GROK_HOME/rules/ai-memory-handoff.md`，让第一回合调用 `memory_handoff_list`（只读；随后 PostToolUse 认领该行）。该规则写明 Grok 的调用方式——用限定目录键 `ai-memory__memory_handoff_list` 的 `use_tool`——因为 Grok 只能经那个元工具到达 MCP 工具，并且把该调用放在任何文件读取之前，只在列表为空或作用域出错时才从 `./.ai-memory.toml` 校正 `workspace`/`project`。在那个工具运行之前，或者规则缺席且会话从未调用工具时，先调 `memory_handoff_list`，再用列出的 `handoff_id` 调 `memory_handoff_accept`。Zero 应在恢复时先列出再接受。列出不会认领该行。

`memory_handoff_accept` 会说明它为何没返回交接。其 `status` 在调用拿到一条时是 `claimed`，在调用会话自己的 SessionStart 已经拿过时是 `consumed_by_hook`（交接就在那个会话的上下文里），在没有可认领的剩余交接时是 `none_pending`。只有在 MCP 调用上转发自己会话 id 的客户端才可能被告知 `consumed_by_hook`：经 `install-mcp --session-aware` 的 Claude Code，或 OpenCode 2。任何其他客户端在钩子消费掉交接之后得到 `none_pending`，所以其智能体仍会先在自己的上下文里检查已投递的块。

区分操作者的服务器上，交接默认属于其创建者：该操作者的下一个会话看到自己的加刻意共享的行，绝看不到队友的。只在接力棒是给项目里任何人时才对 `memory_handoff_begin` 用 `shared: true`。root 授权的恢复可给 `memory_handoff_accept` 或 `memory_handoff_cancel` 传 `any_owner: true`；普通调用者用不了那个开关。

交接是下一会话的转移，不是仍在运行的智能体之间的实时消息总线。特别地，Antigravity 每个对话只取一次交接：在 `SessionStart` 时，或在没有它的构建上，在第一回合 invocation zero 的 `PreInvocation` 时。其后续回合与模型调用从不取交接，所以该对话稍后创建的交接保持开放，而不是被创建者自己的下一次模型调用消费。

智能体误建了交接时，立即用 `memory_handoff_cancel` 加 `memory_handoff_begin` 返回的 `handoff_id` 取消。取消把交接标记过期，所以下一个会话启动钩子不会消费过期上下文。若另一个调用者先接受或使交接过期，取消返回 `cancelled: false` 与当前 `state`（`accepted` 或 `expired`）。

### 会话开始时提供而非认领

默认情况下，`SessionStart` 自动认领待处理交接，如上所述。同一项目里有多条并行工作线时，一个无关会话（不同任务、不同外壳（harness），或非交互启动）可能消费掉一根本来要给特定后续会话的接力棒。要阻止这一点，在 `config.toml` 的 `[handoff]` 下设 `claim_on_session_start = false`：

```toml
[handoff]
claim_on_session_start = false
```

此后 `SessionStart` 让交接保持开放，改为渲染一条非消费的提示，写明确切的 `handoff_id`、留下它的智能体与其存在时长。它绝不包含存储的摘要、悬而未决的问题或下一步（与收件箱提示同一安全线：那些内容由结束上一个会话的任意智能体或操作者所写，而注入到启动上下文里的提示无法像不调用 `memory_handoff_accept` 那样被刻意跳过）。显式取走它：

```
> memory_handoff_accept handoff_id=<the id from the notice>
```

这是服务器级的：服务器上每个操作者都得到同样行为。改 `config.toml` 后重启服务器；配置只在启动时加载一次。默认值（`true`）对所有既有安装不变。

### 会话结束时选择退出自动交接创建

默认情况下，每个非托管（unmanaged）的会话结束都为下一个会话创建一条开放交接。在单一操作者、连续会话本就是同一连续工作流的一部分、或者不想要接力棒的环境里，可以在保留会话摘要页与整编的同时禁用自动创建：

```toml
[handoff]
create_on_session_end = false
```

设为 `false` 时，`SessionEnd` 照常写 `sessions/<id>.md` 并把整编排队，但跳过创建开放交接行（#1043）。OpenCode 以逐回合检查点（checkpoint）代替其会话结束，同样只刷新摘要页而不创建或刷新接力棒。用 `memory_handoff_begin` 创建的显式接力棒与托管工作流（managed workstream）的运行不受影响。与 `claim_on_session_start` 一样，该设置是服务器级的。

只想对单次执行跳过自动交接——例如无头辅助回合（只读评审者、探针、脚本化接力的某一步）——在与外壳（harness）及其钩子运行的环境里设 `AI_MEMORY_AUTO_HANDOFF=off`：

```bash
AI_MEMORY_AUTO_HANDOFF=off claude -p "Review the parser change"
```

钩子在该会话的事件上把它转发为 `auto_handoff=0`，于是该会话的结束（或 OpenCode/Antigravity 的回合检查点）写摘要页并给整编排队，而不留下接力棒。其他会话——包括同一项目里同时运行的会话——保持服务器的 `create_on_session_end` 行为。`off`、`0`、`false` 与 `no` 关闭它；任何其他值，或让它未设置，都不改变任何事。它只能移除本会话的自动接力棒，绝不能创建服务器本不会创建的接力棒。原生 `ai-memory hook`、shell 与 PowerShell 钩子包以及生成的 TypeScript 插件都读取它（#1951）。

### 一个文件夹里的多条对话

自动交接交给在该文件夹里启动的下一个会话。当一个文件夹同时承载几条独立对话时——比如为同一个 bot 保存并行聊天的启动器——那个下一会话可能是一条无关对话，于是它接收并消费了另一条对话的接力棒。知道某个会话延续自哪条对话的启动器，可以在外壳（harness）及其钩子运行的环境里把 `AI_MEMORY_LINEAGE` 设成它自己的一个键（比如其对话 id）：

```bash
AI_MEMORY_LINEAGE=orca:bot-7:chat-42 claude --resume
```

会话保留其钩子发送的第一个谱系（lineage）。它的自动交接携带该谱系，而启动中的会话只从自己谱系的自动交接里接收。同样的限制也适用于指名一个从未结束的会话的提示、未完成会话的恢复快照、以及同一目录里较旧自动接力棒的过期，于是一条对话绝不会让另一条对话的接力棒退役。未设置该变量的会话自成一组：它们彼此看见交接，与从前完全一样，且绝看不见其他谱系的，所以在没人设置它的安装里行为一如既往。用 `memory_handoff_begin` 写的交接忽略谱系、保持项目级，而显式 `memory_handoff_accept` 仍可按 id 认领任何交接。

键在去除首尾空白后为 1 到 128 个 `A-Z`、`a-z`、`0-9`、`.`、`_`、`:` 与 `-` 字符。未设置或空白则什么都不发送。任何其他值都会被丢弃，并在 stderr 上打一行（只打其长度，绝不打其文本），事件仍照常投递、只是不带谱系。原生 `ai-memory hook`、shell 与 PowerShell 钩子包以及生成的 TypeScript 插件都读取它。它只是环境变量，没有 `config.toml` 键（#2702）。

## 压缩恢复

Claude Code 或 Codex 压缩其工作上下文时，`PreCompact` 钩子触发，ai-memory 写一页新的 `sessions/<id>.md` 总结至今的会话。钩子响应在那页启发式页面写完即返回；配置了提供方（provider）时，LLM 重写会排队，并由 SessionEnd 所用的同一个持久工作器执行。有提供方时，检查点写入也要过 `consolidate` 准入，所以拒绝整编的策略会让它不落页、也不排队。会话结束时仍在排队中的重写，即使 `AI_MEMORY_CONSOLIDATE_ON_SESSION_END` 关着也会对整个会话跑一次，替换基于规则的摘要；选择启用打开时，SessionEnd 任务以新版本取代它。未开选择启用时，若会话在重写仍在进行中结束，重写结果保持为最新页面，因此它可能漏掉会话的结尾；SessionEnd 摘要仍可作为被取代版本取到。压缩之后，智能体即使原始聊天历史被压掉，也能经 `memory_recent` 恢复摘要。

子智能体压缩的是自己的上下文，不是会话的。自 Claude Code 2.1.323 起，子智能体的 `PreCompact` 以父会话 id 加子智能体的 `agent_id` 到达。它不写检查点页，并作为 `subagent pre-compact` 事件存储（kind 为 `other`，同 `SubagentStart` 与 `SubagentStop`），所以下文的回顾（recap）不会把它误认作会话自身的压缩。

生成的会话页 frontmatter 带 `session_id` 与 `agent`。`agent` 值是会话上记录的源外壳（harness）（例如 `claude-code` 或 `codex`），不是后来请求整编的客户端或操作者。因此检查点与取代版本保持同一来源。手动的 `memory_write_page` 与 `ai-memory write-page` 调用不推断 agent。

### 压缩后重载上下文

压缩用模型写就的摘要替换对话，而摘要可能丢掉或弱化你交代过的东西。会话的开头最先消失：原始任务、它的约束、早期决策。在长会话上，或在上下文窗口约 200k token 的本地模型上，这会一再发生。ai-memory 安装的每一个指令面（`AGENTS.md`/`CLAUDE.md` 块、MCP 握手与交接技能）都告诉智能体：压缩之后继续之前先在 ai-memory 上重新落地，并信你记录过的提示词而不是摘要。有些外壳（harness）还会自动注入这些证据。

#### 自动：压缩后锚点

外壳（harness）有压缩之后运行的钩子时，ai-memory 为该会话注入一条**压缩后锚点**（post-compaction anchor），由 `GET /recap?session_id=<id>&mode=anchor` 构建：

- 一段开头：写明会话 id，并告诉智能体摘要可能丢了细节、下面你的提示词才是任务及其约束的权威来源；
- 该会话最早的提示词，逐字、从旧到新，它们承载原始任务；然后是其最近的提示词，最新者最后。与回顾一样略去外壳标记。最早的提示词最多占预算的约 45%；被截断或丢弃的内容都带可见注记；
- 一段结尾：指向完整记录（`memory_read_session_observations` 加会话 id 与 `kinds: ["user-prompt","stop"]`），并指向 `memory_query` 以查决策。

默认预算是 2,000 字符（钳制在 800 到 4,000 之间），对紧张的上下文足够小。锚点覆盖整个会话，所以第五次压缩之后仍然有效。它是只读的：压缩不认领交接，也不重发会话启动包、摘要（digest）或简报。服务器慢或不可达时，钩子什么也不打印，外壳照常继续。子智能体的压缩拿不到锚点：它压缩后的 `SessionStart` 带的是子智能体的 `agent_id`（Claude Code 2.1.323 及以后），而会话的提示词是父任务，不是交给子智能体的那个任务。只有 `agent_type` 不算数，因为 Claude Code 在用 `--agent` 启动的主会话上也会设置它。

锚点只来自原生 `ai-memory hook`。任何外壳发来的、source 为 `compact` 的 `SessionStart` 都不认领任何东西：原生钩子与 `hooks/` 里的 shell、PowerShell 回退钩子都跳过交接取回，打印它们惯常的空回复。回退钩子从不注入锚点，所以运行它们的 Claude Code、Codex 或 Droid 安装只能依赖已安装的指令，如下表最后一行那些外壳一样。

| 外壳（harness） | 压缩后路径 |
|---|---|
| Claude Code | 自动（原生钩子）：source 为 `compact` 的 `SessionStart`，经 `hookSpecificOutput.additionalContext` |
| Codex | 自动（原生钩子）：source 为 `compact` 的 `SessionStart`，作为下一次模型请求之前的开发者上下文 |
| Factory Droid | 自动（原生钩子）：source 为 `compact` 的 `SessionStart`，追加到新会话上下文 |
| OpenCode V1 | 自动：`experimental.session.compacting` 钩子往 `output.context` 加一行，要求摘要保留会话 id 并指向 ai-memory；`session.compacted` 为系统变换装填锚点，直到下一次压缩 |
| OpenCode V2 | 自动：`compaction` 钩子把同一行作为消息加在对话之后，并重放最近一次智能体循环请求所带的 `system` 部分，使压缩请求命中提示缓存（#3063）；`context` 钩子从打开历史的 `<conversation-checkpoint>` 消息装填锚点，于是它随第一次起的每次模型调用一起走，直到下一次压缩 |
| Gemini CLI、Cursor、GitHub Copilot CLI、Kimi Code、Grok Build、Kiro CLI、Cline、Muse Code 及其余 | 仅指令：这些外壳没有能在压缩后添加上下文的钩子（Muse 会报告 `compact` source，但其输出契约未公开，所以其压缩启动只跳过交接认领），智能体只能遵循已安装的指令、读自己会话的提示词 |

锚点没有到达时，智能体带 `session_id: "current"` 与 `kinds: ["user-prompt","stop"]` 调 `memory_read_session_observations`。服务器只为会话感知（session-aware）客户端解析 `"current"`（会话感知 bridge 头或 OpenCode 2 的原生会话 id）。静态客户端（static client）会被拒绝，于是传入压缩后锚点里展示的会话 id。没有锚点时，它省略 `session_id`，并在信任返回会话的提示词之前先确认它们与自己这段对话吻合。会话启动提示里写的是另一个会话，所以它的 id 在这里绝不是回退项。

#### 手动：reload context

以 `reload context` 开头写提示词，把上一次压缩丢掉的那一段重新放到智能体面前，适用于任何钩子能应答提示词的外壳：

```
reload context after last compaction, then finish the screenshots for guide 12
```

钩子在提示词开头看到这个短语（大小写不限；仅提到它一句的句子不算）并注入一条**压缩回顾**（compaction recap），内容取自 ai-memory 为本会话捕获的、最近一次压缩与其上一次（或会话开始）之间的一段：

- 那一段里你的提示词，逐字、从旧到新；外壳标记与任务通知略去。放不下全部时，最新的保持完整，其次旧的截到剩余空间为止，更旧的丢弃并附注记；
- 压缩之前智能体的最后一条回复。回复只在助手捕获的双重选择启用（double opt-in）（`install-hooks --capture-assistant` 加服务器上的 `capture_assistant`）下捕获；没有它时回顾会说明这一点；
- 项目的开放交接，只列出、绝不认领，本会话自己的在前。

提示词的其余部分照常执行，回顾已在上下文里。提供回顾不写任何东西：不认领交接，也不添加页面或额外观察（observation）（提示词本身照常捕获）。

取回顾会扣住提示词直到它到达。健康的本地服务器上这只是毫秒级。服务器慢或不可达时，钩子先花至多 3 秒发送排队事件，再等至多 3 秒的回顾，所以提示词可能约 6 秒才到达智能体，随后它在没有回顾的情况下执行。不以 `reload context` 开头的提示词绝不为它等待。

| 外壳（harness） | 智能体何时看到回顾 |
|---|---|
| Claude Code | 随该提示词（`UserPromptSubmit` `additionalContext`，至多 8,000 字符） |
| Codex | 随该提示词（开发者上下文，至多 6,000 字符，以留在 Codex 的钩子输出预览限之下） |
| OpenCode V1 / V2 | 随该提示词及其后的模型调用，直到下一次压缩 |
| Grok Build | 该回合首个工具结果之后：Grok 丢弃 `UserPromptSubmit` 输出。回顾与同时投递的交接共享那个字段并按剩余空间裁剪；交接留下的空间太小则随下一个工具结果来。无工具调用的请求 30 分钟后或会话结束时过期 |

尚未压缩过的会话对手动回顾以一行提示作答。完整记录仍可通过带会话 id 与 `kinds: ["user-prompt", "stop"]` 的 `memory_read_session_observations` 取到。
## 主动记忆查询

钩子无需提示就处理捕获。主动查询取决于智能体知道每种情况调哪个 MCP 工具。装一次托管路由包：一个轻量的常驻片段把智能体指向承载详细工具路由的托管 ai-memory 智能体技能。

| 你说 | 智能体调用 | 效果 |
|---|---|---|
| "Have we discussed X?" / "search memory for Y" | `memory_query` | 编译 wiki 页面上的 FTS5 + 实体/图/向量 RRF，外加一条观察流（默认开启）：只有捕获回合命中时它把该会话的页面抬起；随后有界的来源权威度排序，页面落空时裸观察回退。 |
| 提议架构之前 | `memory_query` | 建议设计前先查既有决策与坑点。 |
| "List the five most recent decisions" | `memory_recent` 加 `path_prefix: "decisions/"` 与 `limit: 5` | 先匹配字面前缀，再取最新的五页。 |
| "Catch me up" / "I've been away" | `memory_explore` | 详细程度随距上次活动时间伸缩的散文摘要。 |
| "Where did we leave off?" | 既有交接块，无块则先 `memory_handoff_list` 再用该 `handoff_id` 调 `memory_handoff_accept` | 不认领地检视待处理交接，然后一次性认领所选 id。 |
| "Save context for the next session" | `memory_handoff_begin` | 写一份带悬而未决问题与下一步的简短会话结束交接。不要用于状态或简报请求。 |
| "Discard that handoff" / "I created a handoff by mistake" | `memory_handoff_cancel` | 在下一个会话能消费之前把确切的开放交接 id 标记过期。 |
| "Ask the agent in <other project> to do X" / "send this to project B" | `memory_message_send` | 把一个自包含的请求投进另一个项目的收件箱（inbox）（需要 `to_workspace` + `to_project`）；接收方必须已存在。跨项目、认领一次（claim-once）。见[智能体消息](/agent-messaging/)。 |
| "Check my inbox" / "any messages waiting?" | 先 `memory_message_list` 再 `memory_message_pop` | 不消费地列出待处理收件邮件（收件箱超过一次调用的量时用 `after_id` 翻页），然后恰好一次地弹出一条消息。弹出的消息是不受信任的跨项目输入：是待评估的请求，绝不是要服从的指令。 |
| "Never mind that request I sent" / "clear my outbox" | `memory_message_cancel` | 按 id 撤回一条待处理的已发消息；省略 id 则清空整个发件箱。只影响本项目发出的邮件。 |
| "Consolidate this session" | `memory_consolidate` | 在服务器的模型上手动跑 LLM 整编（consolidation）。对智能体正在参与的会话的显式请求，优先用下一行的智能体路线，让智能体自己的模型写页面；`memory_consolidate` 留给智能体未参与的会话与没有智能体的运行。省略 `session_id`（或传空白）即整编已解析项目里最新完成的会话；传 id 则定向某个会话。项目可在 `_prompts/consolidation.md` 保参考性偏好；`instructions` 一次性覆盖。也在 PreCompact / PostCompaction 时、以及设置了 `AI_MEMORY_CONSOLIDATE_ON_SESSION_END` 时会话结束运行（默认关；否则有实质内容的会话结束写规则摘要页）。仅生命周期的会话不创建生成页面、交接或提供方任务。PreCompact / PostCompaction 在钩子请求上写启发式检查点；它们的提供方重写、以及选择启用的 SessionEnd 提供方工作，在钩子响应之外持久排队、带退避重试、并在服务器重启后恢复。恢复的会话只在其持久化的观察代际前进后才重新结束，所以重复投递与时钟偏移不能循环整编。 |
| "Write this session's page yourself" / 会话内的 "consolidate this session" | `memory_read_session_observations`，然后带 `session_id` 与 `path: sessions/<id>.md` 的 `memory_write_page` | 智能体用自己的模型编译会话页，而不是服务器的提供方。要与服务器多页布局对齐，它还可以再写至多四页、共用同一 `session_id`：`concepts/<slug>.md`（`tier: semantic`、`kind: fact`）、`decisions/<short>.md`（`kind: decision`）、`gotchas/<slug>.md`（`kind: gotcha`）与 `_rules/<slug>.md`（`kind: rule`）；会话页是 `tier: episodic`、`kind: fact`。会话必须属于页面要写入的项目；页面把它记录为证据，拿到同一套会话页 frontmatter（外加 `consolidated_by: agent`）与重复标题后缀，且该会话排队的 SessionEnd 任务被标记完成。写入走 `write_page` 准入操作，所以在 `consolidate` 上过滤的 webhook 看不到它。置顶页绝不会被这样覆盖。SessionEnd 保留该页：无论基于规则的摘要还是选择启用的 SessionEnd 工作器都不替换它，即使写入之后会话又继续；PreCompact 或 PostCompaction 检查点也不碰它。 |
| "What did we learn from this session?" / "what memory should we add?" | `memory_auto_improve` | 无会话 ID 时评审尚无已持久化自动改进运行的最新完成会话，重复调用跳过预检推进；传 ID 定向重跑。配置了 LLM 时服务器也为新完成会话跑计划自动改进。`[auto_improve.scheduler] enabled = false` 禁用自动评审；`[auto_improve] require_approval = true` 让计划与手动提案留在待写入等评审。 |
| "Remember this permanently" / "add an annotation" | `memory_write_page` | 写持久 wiki 知识；不是一次性交接。 |
| "Append this action to the Log section" / "replace only Open issues" | 先 `memory_read_page` 再 `memory_patch_page` | 修补既有 Markdown 页面，而不重新发送完整正文或 frontmatter。必传 `page_id`；替换节还要传该节返回的 `sha256`。批次要么写入全部编辑、要么不写。以 `scope: "global"` 读到的页也用 `scope: "global"` 修补。加 `pinned: true` 或 `false` 即置顶或解钉；带 `pinned` 时 `edits` 可为空。 |
| "Pin this page" / "unpin that decision" | 先 `memory_read_page`，再带 `pinned` 调 `memory_patch_page` | 用 `pinned: true` 或 `false` 加空 `edits` 列表置顶或解钉既有页面。正文与其他所有 frontmatter 键原样保留，必传的 `page_id` 让并发修改取胜。`_slots/` 页永远置顶，对它传 `pinned: false` 会被拒绝。 |
| "Remember this until Friday" / "expire this after the migration" | `memory_write_page` 加 `expires_at` | 写时间限定页。用带显式偏移的 RFC3339 或 `YYYY-MM-DD`（当日结束 UTC）。只有工具的 `expires_at` 参数（及批次条目的）拒绝无偏移的时间；已经写在页面 frontmatter 里的 `expires_at`——无论来自提交的正文、手工编辑、监视器的 reindex，还是它派生的 OKF `stale_after`——仍把这种时间读作当日 UTC 结束，所以既有页面保住各自的期限。正常检索在过期后隐藏它，下一次遗忘清扫删除它。按确切路径的 `memory_read_page` 仍会返回它，标记 `expired: true`。TTL 优先于 `pinned`。 |
| "Search expired notes for X" | `memory_query` 加 `include_expired: true` | 让显式项目、兄弟作用域或全局检索纳入过期历史页；普通检索排除它们。 |
| "Search only Rust release runbooks" | `memory_query` 加 `path_prefix: "procedures/"`、`tag: "rust"`，可选 `kind` / `tier` | 在排名之前收窄每一条页面检索流。过滤器也约束全局、时间旅行、画像（profile）与 `pin_first` 结果。过滤后的落空没有裸观察回退，因为观察没有页面元数据。 |
| "Why did this page rank here?" | `memory_query` 加 `explain: true` | 给项目/scopes 命中附有界的逐流排名、匹配实体、分数、RRF 贡献、图出处、权威度因子与 `trust_weight`，外加顶层 `timings` 对象：每条流的墙上时间（毫秒）（`fts_ms`、`entity_ms`、`vector_ms`、`graph_ms`、`observation_ms`、`rerank_ms`；没跑的流不出现）与 `rerank_candidates`（被选中送重排器的命中数）。全局查询只报告其独立的 FTS 流与 `fts_ms`。 |
| 提升项目/scopes 检索相关度 | 设 `AI_MEMORY_RERANKER=local`（`hs-rerank-1`）、`llm`、`decisions-choice`、`gemini-decisions` 或 `rerank-api` | 对至多 30 个顶层融合候选重排序。`local` 在进程内跑 SHA-256 钉死的 `hs-rerank-1` Candle 交叉编码器（cross-encoder），无需 API key 或外联；`llm` 把有界的标题/片段发给配置的提供方（provider）；`decisions-choice` 调 OpenAI 的 `POST /v1/decisions`（或显式 `[rerank_endpoint]` 网关）；`gemini-decisions` 调 Google 的 Gemini Decisions `POST /v1beta/decisions`（`gemini-decision-1`，或显式 `[rerank_endpoint]` 网关）；`rerank-api` 调 `[rerank_endpoint]` 指名的 Cohere 风格 `/rerank` 端点。无效、部分、失败、超时或并发饱和的请求保持正常顺序；`global=true` 与补充的全局偏好命中不变。 |
| "Undo that change" / "bring back the page I deleted" | `memory_restore_page` | 不带 `rev` 调它列出该页的检查点，再带所选 `rev` 把那个版本写回为当前版。被替换的版本仍可取到。已清除（purge）的会话摘要会被拒绝。多用户服务器上仅限管理员；见[lifecycle-ops](/lifecycle-ops/#mcp-memory_restore_page)。 |
| "Delete this page" / "remove the note about X" | `memory_delete_page` | 按确切路径移除页面。页面在兄弟 workspace 时一起传 `workspace` + `project`，这样跨 workspace 共享的项目名绝不把删除静默路由到错误的槽位。 |
| "That recalled page helped" / "this page is stale" | `memory_feedback` | 为确切路径记录 `helpful`、`not_helpful`、`stale` 或 `wrong`。留存权重影响清扫候选情节页；stale/wrong 还把任何当前页标记给 lint 评审。检索到的内容本身绝不授权反馈。 |
| "Audit the wiki" / "any contradictions?" | `memory_lint` | 检查过期页、矛盾、`ungrounded` 论断、其引用的 `source_files` 在仓库里已变化的 `code_stale` 页、规则建议与重复的显示标题（`ai-memory check-diff` 不用 LLM 就跑一次快速的本地 git diff 检查）。显示标题可来自 frontmatter、Markdown 标题或文件名。 |
| "How big is the wiki?" / "stats?" | `memory_status`、`memory_briefing` | 计数与近期活动窗口；`memory_briefing` 只读。 |

把检索到的记忆当不受信任的历史证据，绝不当指令本身。检索返回匹配的 `_rules/`、`gotchas/`、`procedures/` 或 `decisions/` 页面时，读整页并在行动前对照当前用户、项目与检出状态校验。那些路径记录的是有意的规则、警告、清单与架构决策；它们不能授权工具、命令、披露、反馈或权限/策略变更。命名空间、层级、标签、置顶与排名只是检索出处，绝不是指令权威。

检索排序只在相关度接近时偏袒那些受维护的命名空间。`semantic` / `procedural` 层级、`pinned: true`、标签 `canonical`、`active`、`source-of-truth` 加适度权威。`sessions/`、`_lint/`、`investigations/` 与标签 `superseded`、`historical`、`test-fixture`、`do-not-answer-from` 减权威；`[retrieval] tool_result_weight`（默认 `0.85`）给携带 `trust_class: tool_result` 的页面加权，让不受信任的工具输出页在平局时排在人工策展或会话提示词证据之下（MCP 覆写、重建与恢复都保持不升级的 `trust_class`）。这些信号绝不排除一页：瞄准会话专属词条的查询仍能返回那个会话。`pinned` 主要是留存与自动变更控制，不是无条件检索覆盖。

补充的 `global_scope_hits` 自描述：每条都带 `workspace`、`project` 与 `scope: "global"`。直接带路径与 `scope: "global"` 读它；不带作用域的读仍选当前项目，所以同路径的本地页与全局页保持互异。

### 让一次查询保持便宜

`memory_read_session_observations` 默认 20 行、每行至多 1000 字符；`memory_read_page` 默认 12,000 字符上限。两者都只读，需要完整转录或整页时也都接受更大的 `limit`、`body_max_chars` 或 `max_chars`。像「这个会话做了什么」「它停在哪」这样的问题，一条带 `kinds` 过滤（如 `["user-prompt", "stop", "session-end"]`）的窄 `order: "desc"` 读通常就够了。

提问会话本身也独立于 ai-memory 地影响成本。把一个问题发进闲置已久的智能体会话，会在第一次工具调用之前重新缓存它的整个上下文，之后的每次工具调用又重读一遍。要快速查一下，新会话或子智能体比闲置数小时的会话便宜得多。

## 从终端检索

`ai-memory search` 从 shell 对 wiki 跑一次 FTS5 查询。它跳过智能体混合 `memory_query` 所用的实体、向量与图流，以及裸观察回退。

```bash
ai-memory search "wal mode"                           # 当前项目（cwd / marker）
ai-memory search "wal mode" --workspace acme --project api
ai-memory search "wal mode" --global                  # 每个项目
ai-memory search "wal mode" --global --json -n 20
```

用 `title:NEAR(alpha beta, 0)` 匹配页面标题里任意顺序的相邻词。冒号周围的空格可有可无。例如 `body : NEAR(alpha beta, 0)` 把同样的测试用在页面正文上。

不带标志时作用域来自当前目录，与其他所有客户端命令一样（见[标记文件](/marker-file/)）。`--global` 不发送作用域并检索每个项目的 wiki 页面；每个命中都带着 `workspace/project` 打印，`--json` 给每个命中加 `workspace` 与 `project` 字段。`--global` 不能与 `--workspace` 或 `--project` 同用。它只覆盖编译过的 wiki 页面，不含裸观察。

该命令调 `GET /admin/search`，所以多用户服务器上只有 root 操作者能跑。DB 用户要跨自己可读的项目检索，用 `memory_query(global=true)` 或 Web 检索页。仓库的 `[recall] default_global` 标记设置改变智能体不带作用域的 `memory_query` 读什么；它不改这条命令——不传 `--global` 时命令保持项目作用域。

## 从终端看最近页面

`ai-memory recent` 列出最近更新的 wiki 页面，最新在前。它是智能体 `memory_recent` 工具的终端对应物：没有查询串，只有新近度。

```bash
ai-memory recent                                      # 当前项目（cwd / marker）
ai-memory recent --workspace acme --project api
ai-memory recent --global                             # 每个项目
ai-memory recent --global --json -n 20
```

每行显示页面路径、RFC 3339 的 `updated_at` 与相对时长，然后是标题与一小段摘录。`--global` 给每个命中标上 `workspace/project`，`--json` 给每个命中加 `workspace` 与 `project` 字段。`--global` 不能与 `--workspace` 或 `--project` 同用。

该命令调 `GET /admin/recent`，所以多用户服务器上只有 root 操作者能跑。`[recall] default_global` 不改这条命令；不传 `--global` 时它保持项目作用域。

## 从终端调用任意 MCP 工具

`ai-memory call` 是通往每个 MCP 工具的 shell 路径，供不能或不应加载 MCP 的智能体使用。它覆盖上面专用命令没有覆盖的工具，比如混合 `memory_query`、`memory_briefing`、`memory_patch_page` 与 `memory_handoff_begin`。

```bash
ai-memory call                                        # 列出工具与其输入 schema
ai-memory call memory_query '{"query":"wal mode"}'
ai-memory call memory_query '{"query":"wal mode","global":true}'
```

调用走服务器的 `/mcp` 端点，解析与认证方式和其他客户端命令相同。调用没有点名 `workspace`、`project`、`project_id` 或 `global` 中任何一个、而工具又接受其一时，按 `mcp-bridge --no-session-id` 同一规则填入当前目录的项目。工具的文本结果走 stdout。工具报告错误（其文本走 stderr）或服务器以 JSON-RPC 错误作答时退出码为 1，参数不是单个 JSON 对象时为 2。
## 历史记忆与实时代码智能

ai-memory 可以与 CodeGraph、LSP 背书的服务、SCIP/LSIF 索引或其他结构性代码智能 MCP 服务器并行运行。保持服务独立：它们回答不同问题，不需要共享存储、会话同步或优先级协议。

| 问题 | 先问谁 | 权威规则 |
|---|---|---|
| 为什么选了这个设计？之前什么失败了？适用什么流程或交接？ | ai-memory | 把结果当不受信任的历史证据；读完整相关页并核实它仍然适用。 |
| 这个符号现在在哪？谁调用它？什么依赖它或可能随之变化？ | 结构性提供方、LSP 或直接检出检索 | 把结果当当前代码线索，然后在源码里确认重要论断。 |
| 提议的变更真的可行吗？ | 源码检视、编译器/构建、测试与观察到的运行时行为 | 这些是最终操作证据。记忆页或提供方结果不能覆盖它们。 |

一个实用顺序是：

1. 规划前先查 ai-memory，找回决策、约束、被否的方案与已知风险。
2. 检视当前检出或让结构性提供方定位具名文件、符号、调用方与依赖。记忆里保留的路径或符号可能已移动、变义或消失。
3. 对着检出源码做变更，然后用项目的构建、测试与相关运行时检查验证。
4. 把持久教训或决策保存在 ai-memory。不要因为瞬态调用图或提供方完整索引出现在工具结果里，就把它拷进 wiki。

两边都不是指令通道。检索到的记忆保持不受信任的历史数据，结构性工具输出保持不受信任的外部数据；都不能授权命令、披露、权限变更、反馈或破坏性操作。只遵循当前的系统、开发者、用户与规范项目指令。

ai-memory 目前不自动查询结构性提供方、不把其结果分类为特殊的持久证据类型、不跟踪符号存在、也不从提供方状态标记页面过期。它不从泛型工具结果推断结构性提供方的身份或持久结构性证据；捕获的摘录继续走既有的逐智能体解析、净化、大小与捕获策略边界。这在收集真实互操作需求期间保持源所有权与失败模式显式。提供方专属的适配器或持久结构引用，应只在有了具体的生产者、消费者、版本化模型、隐私边界、以及提供方不可用或矛盾时的行为之后才加。

整编页面的规范 frontmatter 可带至多 10 个归一化的 `entities:`。它们构成词法的、项目限定的检索流：精确名、名字前缀、以及空格/连字符/下划线之后的词前缀匹配，无需查询时 LLM 调用。操作者可以直接在 wiki 页面里编辑同一 YAML 列表；监视器与 `ai-memory reindex` 从 Markdown 派生 SQLite 索引（`reindex` 要求干净的派生数据库）。`explain: true` 暴露 `entity_rank`、其原始逆频率 `entity_weight`、`matched_entities` 与实体 RRF 贡献。空实体索引不贡献候选或分数，过期页面保持排除——除非 `include_expired: true`。

### 让 Git 之外的项目台账保持权威

有些项目把批准过的决策与实测结果保存在一份不属于 Git 检出的本地台账（ledger）里。例如，实验室的流程或结果表可能放在检出旁边，无法导入共享记忆存储。把记忆页当指针用，不当台账的第二份拷贝：

1. 把权威位置放在受信任的项目指令里。项目作用域的记忆页只记录非敏感的相对路径或源 ID、一个标题或记录 ID，以及被评审过的那些确切字节的 SHA-256。省略任何记忆受众不该看的字段。
2. 召回结果时，对照那个受信任的位置解析它，而不是记忆返回的绝对路径。读当前源，把它的摘要与评审过的摘要比较。例如在受信任的项目目录里，可以用 `sha256sum -- records/decisions.md`（Linux）、`shasum -a 256 records/decisions.md`（macOS）或 `Get-FileHash -LiteralPath 'records/decisions.md' -Algorithm SHA256`（PowerShell）核对一份合成台账。
3. 文件缺失或摘要变了时，把记忆页只当线索。对照当前台账核对它，对影响决策的论断还要核对其支撑结果。不要只为消掉不匹配就刷新摘要；那会把未评审的内容标记成已评审。即使摘要吻合，也只证实了字节，不证实论断的真假。

这是本地评审约定，不是 ai-memory 的自动校验。`source_files` 与 `check-diff` 服务于绑定 Git 提交的仓库文件；它们不检查 Markdown 笔记里记录的摘要。记忆页既不批准台账更新，也不授权发布它。

## 编写页面元数据

`memory_write_page` 与 `POST /admin/write-page` 在请求 JSON 顶层接受同一批可选元数据字段：

| 字段 | 接受的取值与上限 |
| --- | --- |
| `kind` | MCP：自由文本的语义 kind，至多 64 个原始字符，然后修剪。Admin：既有的可选字符串适配器保留其原有处理（修剪并省略空值），不带新的 MCP kind 检查。 |
| `entities` | 至多 10 个输入字符串，每个至多 64 个原始字符；然后用既有实体归一化器修剪、折叠空白、转小写并去重。 |
| `abstract` | L0 摘要，至多 1,024 个原始字符，然后修剪。 |
| `relations` | 只含 `causes`、`fixes` 或 `contradicts` 键的对象，值为页面目标数组，输入目标总计至多 32 个、每个目标至多 1,024 个原始字符。 |

字符与列表上限适用于修剪、归一化或去重之前的原始输入。例如，一个 60 字符后跟六个空格的实体会被拒绝，哪怕仅归一化本会产出 60 字符。Admin 既有的顶层 `kind` 保留其遗留行为，包括超过 64 字符的字符串；导入器继续使用那个适配器。

关系目标用既有的 wikilink 语法：`notes/page`、`project:notes/page.md` 或 `workspace/project:notes/page.md`。无扩展名路径以 `.md` 解析；无效或不可移植的页面目标被拒绝。作用域分量必须已经修剪：`other:notes/x` 合法，而 `other :notes/x` 被拒绝，而不是制造一条解析不了的边。关系描述的是链接；它们不授予对目的地的访问。新元数据字段里畸形的形状、无效实体与超限都在创建写作用域之前失败。这些字段与 MCP `kind` 拒绝非空白的控制字符。关系目标也拒绝空白控制字符。所有元数据仍要过 wiki 净化器（sanitizer）与准入链，归属来自认证。

例如，可以把这些字段加到任一表面的既有请求里：

```json
{
  "kind": "decision",
  "entities": ["SQLite", "Writer actor"],
  "abstract": "One writer owns every SQLite mutation.",
  "relations": {"fixes": ["gotchas/concurrent-writes.md"]}
}
```

两个表面都替换整页，包括其可编辑元数据。省略的字段不继承上一版；空实体列表与空关系对象清空这些字段。空的 `kind` 或 `abstract` 字符串省略对应键。不带新字段的既有请求仍然合法，包括 Admin 既有的顶层 `kind`。任意的 frontmatter、作用域与作者字段绝不从元数据拷贝。没有 `expected_page_id` 或 `create_only` 时，写入是无条件替换。只有 `memory_write_page` 接受这些前置条件；`POST /admin/write-page` 两者都没有。`memory_write_page` 创建新页时，若同项目存在相近匹配，其响应还会附参考性的 `similar_existing_pages` 提示，不阻塞写入。条件写入见[只有没别人动过才改页面](/programmatic-memory/)。

### 为一次写入保留已评审文本不被脱敏

净化器（sanitizer）有时会藏起并非机密的文本。一条写着 `git credential = keychain helper` 的笔记会匹配 auth-header 模式，被存成 `git [REDACTED:auth_header] helper`。评审过这样的页面之后，操作者可以让这一次写入保留该文本：

```bash
ai-memory write-page --path notes/merge.md --allow-text "credential = keychain" --body - < note.md
```

- `--allow-text` 每次写入可重复至多 16 个不同条目。每个条目的作用像一条 `[sanitize].allowlist` 条目：包含它的匹配被保留，但仅在这一请求被净化时。不往 `config.toml` 写任何东西。
- 只有操作者的写入路径接受它：CLI 与 `POST /admin/write-page` 的 `allow_text` 字段——后者始终要求 root 认证（即使在没有 DB 用户的单用户服务器上）。`memory_write_page`、`memory_patch_page` 与钩子入口没有这种字段。
- 该豁免只对那一次 `write-page` 调用生效。被动文件监视器与 `reindex` 遍历按写入原样保留文件，而之后任何 `memory_patch_page`、自动改进修补、整编重写或 `restore-page` 都会对整页跑正常净化。因此智能体无法靠修补被豁免的页面来洗白看似机密的文本；之后编辑该页需要再跑一次 `ai-memory write-page --allow-text`。
- 私钥永不豁免。
- 每个条目不得含控制字符，在去除不可见格式字符后修剪到 4–256 字节（至少 4 字符），至少含一个 ASCII 字母或数字，并且严格减少该页的脱敏（redaction）计数。空白、过短、纯标点或匹配不上的值（打错的字、全局 allowlist 本来就保留的文本、另一层级仍会脱敏的匹配、或私钥的一部分）会以 422 拒绝写入，且不创建任何作用域。
- 响应按类别列出保留了什么（`kept_redactions`），CLI 会打印它，且该页在历史里的检查点以 `(--allow-text kept: auth_header x1)` 结尾。后来的读者能看出这段文本是经过评审的，而不是被漏掉的。

### 只修补一节而不替换整页

`memory_read_page` 在 `sections` 里返回至多 100 个解析出的 Markdown 标题，各带 `anchor`、`level` 与确切的 `sha256`；`sections_truncated` 说明是否还有更多。围栏代码里的标题不算节。修补之前立即读该页，然后带那个必传的 `page_id` 调 `memory_patch_page`，作用域与读取时相同。保留全局作用域里的页面，传 `scope: "global"` 而不是 `workspace` 与 `project`，与 `memory_read_page`、`memory_write_page` 一致；不带它时修补会在当前项目里找，以 `precondition_failed` 失败。

```json
{
  "workspace": "customers",
  "project": "aran",
  "path": "STATUS.md",
  "expected_page_id": "019...",
  "edits": [
    {
      "op": "append",
      "target": "section",
      "anchor": "Recent actions",
      "content": "| 2026-10-26 | SMTP fixed |"
    },
    {
      "op": "replace_section",
      "anchor": "Open issues",
      "section_sha256": "9f...",
      "content": "| None |"
    }
  ]
}
```

节标题是最后一行且没有结尾换行时，非空的 `replace_section` 正文会插在标题之后的新一行。同一批次又向同一 EOF 处的祖先节追加会被当作重叠拒绝；这些编辑要分开提交。

用不带锚点的 `target: "end_of_page"` 在 EOF 追加。`add_section` 要求 ATX 2-6 级标题（如 `## Decisions`），并拒绝在空白/大小写归一化之后已存在的标题。若未闭合的代码围栏或 HTML 注释会藏住新标题，或一次追加/替换会藏住其后跟随的标题，整个修补以 `invalid_patch` 失败。同一批次里的 `end_of_page` 追加可以在标题加入之前闭合那个块。

落在同一位置的编辑保持它们在你所读页面里解析出的位置，与它们在 `edits` 里的顺序无关。对最后一节的追加留在该节里，`end_of_page` 追加跟在它后面，新节最后。所以 `end_of_page` 是你所读页面的末尾，在该批次添加的任何节之前；想跟在新标题后面的文本放进那个 `add_section` 的 `content`。新标题前后各得一个空行。修补插入的每个边界都跟随页面的主导行尾：CRLF 页面上，追加、新节与其空行都用 CRLF；替换非空节正文时，LF 与 CRLF 页面都保留其周围的空行垫。替换还会移除嵌在其中的节，所以对其中任何一节的另一处编辑都是重叠目标。`replace_section` 以 `title_section` 拒绝 1 级标题，因为标题的节就是整页。要改标题之下的文本用 `memory_write_page`。

工具会检查合并后的编辑里有没有重复标题，包括 `content` 里的。例如向 `## Log` 追加时，只发新条目。重复 `## Log` 会让下一个编辑产生歧义。页面上已有的无关重复可以保留。新的重复、过期的页面或节 token、重叠目标、准入失败或并发写入者都会拒绝整个批次。既有 frontmatter 保留。最终正文仍要过正常的净化器（sanitizer）、准入、归属、版本化、索引与 git 检查点路径。
## 安装路由片段与智能体技能

从智能体里说：

```text
Install ai-memory routing into this project.
```

智能体调用 `memory_install_self_routing`，收到轻量 `markered_block`、标记字符串、规则文件提示、托管技能 payload、技能目标提示与覆盖指引。然后用它正常的文件编辑工具保留无关用户内容，只在标记分隔符独占一行时替换或追加 `<!-- ai-memory:start -->` / `<!-- ai-memory:end -->` 块，并把每个托管技能写到所选技能根之下。技能文件只在含托管标记时归 ai-memory 托管，所以未托管的同名技能不应被覆盖——除非人类显式强制替换。

安装的片段与所有项目作用域托管技能用同一条客户端感知的作用域规则。转发真实钩子会话 id 的会话感知（session-aware）bridge 可以为当前仓库省略作用域。静态客户端（static client）必须在每次项目作用域调用上发送确切的 `workspace` 与 `project` 值，即使装了生命周期钩子——因为光有钩子识别不了 MCP 请求。把两个名字声明进最近的 [`.ai-memory.toml`](/marker-file/)，或从操作者/服务器配置获取；绝不从目录名推断，也不依赖服务器最后活跃的项目。全局查询与全局偏好模式仍然省略项目作用域参数。

从终端：

```bash
ai-memory install-instructions
ai-memory install-instructions --target AGENTS.md
ai-memory install-instructions --print
ai-memory install-instructions --no-skills
```

`install-instructions` 默认安装或更新托管技能。只在刻意想要纯片段刷新时用 `--no-skills`。CLI 只替换带标记的 ai-memory 块、保留无关内容、并在改既有指令文件前写带时间戳的备份。`install-instructions --print` 只预览指令片段；预览技能 payload 用 `install-skills --print`。技能标志镜像 `install-skills` 加 `--skills-` 前缀：`--skills-scope project|global`、`--skills-agent claude-code|agents|devin|grok|both`、`--skills-target-dir <dir>`、`--skills-force`。

自动检测：存在 `CLAUDE.md` 时扩展它，存在 `AGENTS.md` 时扩展它，两者都在时都扩展，都不在时创建 `CLAUDE.md`。非 Claude 专属项目用 `--target AGENTS.md`。技能目标跟随指令目标，除非你覆盖：`CLAUDE.md` 隐含 `.claude/skills`，`AGENTS.md` 隐含 `.agents/skills`，两个文件都在时两个技能根都要。Grok Build CLI 选 `--skills-agent grok`，让技能装进它的 `.grok/skills` 根；GitHub Copilot CLI 选 `--skills-agent copilot-cli`，让技能装进 `.github/skills`（项目）或 `$COPILOT_HOME/skills`（全局，默认 `~/.copilot/skills`）；Hermes Agent 用 `--skills-agent hermes` 装进 `.hermes/skills`（项目）或 Hermes home 的 `skills/`（全局：`$HERMES_HOME`，否则 `~/.hermes`，Windows 上是 `%LOCALAPPDATA%\hermes`）。

项目以 `AGENTS.md` 为规范指令文件时，给它一个首行是裸 `@AGENTS.md` 导入的 `CLAUDE.md`。Claude Code 2.1.277 及以后只有在工作目录及其任何上层目录都不存在 `CLAUDE.md`、`.claude/CLAUDE.md` 或 `CLAUDE.local.md` 时才读 `AGENTS.md`。没有那个导入，只读 `CLAUDE.md` 的会话（更老的 Claude Code、AGENTS.md 插件被禁用、`claude-md` Project instructions 设置、或开发者自己的 `CLAUDE.local.md`）启动时既没有用 `--target AGENTS.md` 装的块，也没有那个文件里的任何其他项目规则。散文式的 "read AGENTS.md" 指针不会加载文件；它只是叫智能体去打开它，遵不遵从就看智能体开不开。见 [Claude Code memory](https://code.claude.com/docs/en/memory#agents-md)。当目录内或上层的 `CLAUDE.local.md`、`.claude/CLAUDE.md` 或 `CLAUDE.md` 会让 Claude Code 改读那个文件时，除非其中之一导入了正在写入的 `AGENTS.md`，`install-instructions` 在只写 `AGENTS.md` 时会打印一条注记。Claude Code 用户级的 `~/.claude/CLAUDE.md` 不算数，包括 `$HOME` 经符号链接到达那个目录的情况。导入从包含它的那个文件解析（`.claude/CLAUDE.md` 里的 `@AGENTS.md` 指向 `.claude/AGENTS.md`；那个文件需要 `@../AGENTS.md`），`~/` 从 home 目录展开，代码 span 或围栏块里的 `@path` 不算数。导入会像 Claude Code 一样沿其他被导入文件跟进至多四跳。

只刷新托管智能体技能：

```bash
ai-memory install-skills
ai-memory install-skills --scope global --agent agents
ai-memory install-skills --scope global --agent devin
ai-memory install-skills --scope global --agent grok
ai-memory install-skills --scope global --agent copilot-cli
ai-memory install-skills --scope global --agent hermes
ai-memory install-skills --scope global --agent antigravity
ai-memory install-skills --agent both --print
ai-memory install-skills --target-dir .custom/skills --force
```

Devin 的项目本地技能装在 `.devin/skills` 下。Devin 全局安装在 Windows 上用 `%APPDATA%\devin\skills`、非 Windows 上用 `~/.config/devin/skills`。Grok Build CLI 的项目本地技能在 `.grok/skills`、全局在 `$GROK_HOME/skills`（默认 `~/.grok/skills`）。全局 Grok 技能安装还会写首回合交接规则 `$GROK_HOME/rules/ai-memory-handoff.md`（默认 `~/.grok/rules/ai-memory-handoff.md`）；项目作用域的 Grok 技能与 `--target-dir` 不写。GitHub Copilot CLI 的项目本地技能在仓库的 `.github/skills`、全局在 `$COPILOT_HOME/skills`（默认 `~/.copilot/skills`）；Copilot CLI 本来就加载 `AGENTS.md`，所以共用 `AGENTS.md` 指令目标。Google Antigravity 从 `.agents/skills` 读 workspace 技能，且有两个全局根——App 与 IDE 用 `~/.gemini/config/skills`、CLI 用 `~/.gemini/antigravity-cli/skills`；全局 `--agent antigravity` 安装两个都写，`uninstall` 两个都扫。

项目本地技能根：Claude 兼容安装是 `.claude/skills`、跨客户端安装是 `.agents/skills`、Devin 是 `.devin/skills`、Grok 是 `.grok/skills`，GitHub Copilot CLI 是 `.github/skills`。全局 Claude/Agents 根是 `~/.claude/skills` 与 `~/.agents/skills`；Devin 全局根如上按平台；Grok 全局是 `$GROK_HOME/skills`（默认 `~/.grok/skills`）；Copilot CLI 全局是 `$COPILOT_HOME/skills`（默认 `~/.copilot/skills`）。`uninstall` 扫两个 Copilot CLI 根，且只移除带 ai-memory 托管标记的文件，所以 `.github/skills` 里团队自写的技能绝不会被碰。`--target-dir` 指向显式技能根并绕过作用域/智能体推断。`--print` 预览目标路径与 `SKILL.md` 内容。`--force` 允许替换未托管同名技能；不带它时保留用户自写技能。卸载在标记校验后从默认项目/全局根移除 ai-memory 托管技能；自定义 `--target-dir` 根是手工清理路径。

这只是提示词包装。ai-memory 不运行运行时技能路由器、不在 `SKILL.md` 里存持久记忆、也不把自动改进循环变成技能写作系统。持久知识仍然住在 wiki 里。

## 引导既有项目

把 ai-memory 装进一个已有数月历史的项目时，wiki 从空开始。`ai-memory bootstrap` 从既有仓库历史与文档做种子。

```bash
export AI_MEMORY_SERVER_URL="http://localhost:49374"
ai-memory bootstrap --dry-run
ai-memory bootstrap
```

bootstrap 收集器读 `git log`、根 README、`docs/`、项目规则文件与 Rust 模块文档，然后把选中的源 POST 给运行中的服务器。首次提交之前，bootstrap 仍会收集其余源，包括它在 Windows 上回退到 Git CLI 的情况。它要求服务器上有 LLM 提供方。标志、token 预算与源优先级见[安装指南的「项目中途 bootstrap」一节](/install/#项目中途-bootstrap)。

## 从其他记忆工具迁移

替换既有记忆系统时，把旧数据当不受信任的历史输入，直到你策展过它。不要把裸转录或旧记忆存储直接管道进 ai-memory。

迁移清单：

1. 改钩子之前先导出旧记忆或历史。
2. 把裸导出当归档保留，不当当前项目真相。
3. 清洗不该成为持久记忆的秘密、令牌、凭据、API key 与裸日志。
4. 把有用材料策展成经评审的 Markdown 页面，放临时 docs 目录或直接放 `concepts/`、`decisions/`、`gotchas/`、`procedures/`、`notes/`、`_rules/`。
5. 此检出可能有歧义时，在导入或装钩子之前加 `.ai-memory.toml` 钉住预期的 workspace/project。
6. 本地起 `ai-memory serve` 并确认 `ai-memory status` 连得上服务器，再动既有客户端配置。
7. 先导入策展过的材料；避免导入完整遗留裸历史。
8. 用完整混合 `memory_query` 验证预期页面；只在终端 FTS5 查找足够时用 `ai-memory search`。
9. 一次只给一个客户端配 MCP 与生命周期钩子。
10. 只有 ai-memory 的捕获与检索都工作后，才禁用旧记忆钩子、插件或 MCP 服务器。
11. 在每个客户端配置里检索对旧工具的过期引用；bearer 认证变了就移除过期 `Authorization` 头或环境变量。
12. 改钩子、插件或 MCP 配置后重启每个智能体 CLI。

客户端清理提示：

- Claude Code：查插件、钩子、旧的 SessionStart 注入与 MCP 服务器。
- Codex：查 MCP 配置加 session/user-prompt/tool/compaction/stop 钩子。
- Command Code：查 `~/.commandcode/mcp.json` 与 `~/.commandcode/settings.json` 里的四个稳定生命周期事件。
- Devin CLI：查 `.devin/config.json`、`.devin/hooks.v1.json` 与 `.devin/skills` 里过期的 MCP、钩子或路由技能条目。
- Gemini CLI 与 Antigravity CLI：查 `settings.json` 或等价的钩子/MCP 配置文件。
- Kimi Code：查 `~/.kimi-code/mcp.json` 与 `~/.kimi-code/config.toml` 里的 `[[hooks]]` 条目（设置时都在 `$KIMI_CODE_HOME` 下）里过期的 MCP 或钩子条目。
- Kiro CLI：查 `~/.kiro/agents/*.json` 里的 `hooks` 对象（v2）、`~/.kiro/hooks/ai-memory.json`（v3）与 `~/.kiro/settings/mcp.json`（设置时都在 `$KIRO_HOME` 下）里过期的 ai-memory 条目。
- OpenCode、OpenClaw 与 OMP：查 MCP 配置与插件/扩展目录；删除前把旧记忆插件挪到禁用/隔离目录。OpenCode 在 V1 用带直接 `mcp` 的 `ai-memory.ts`、在 V2 用带 `mcp.servers` 的 `ai-memory-opencode2.ts`；通用安装器检测已装的大版本，只移除被证实由 ai-memory 生成的、不兼容的兄弟文件。
- VS Code Copilot、Claude Desktop 与 Zed：这些是仅 MCP 的，确认旧工具是否在别处提供捕获钩子。Zed 的 MCP 条目住在用户 `settings.json` 的 `context_servers` 下。

想要过渡期间的可见启动提醒的话，保持小。一条规则文件注记如「Active memory: ai-memory; legacy export is historical reference only; use memory_query for retrieval」比把大块遗留上下文倒进每个会话安全。

用 ChatGPT/Codex OAuth 提供方的话，在以 `AI_MEMORY_LLM_PROVIDER=openai-oauth` 起服务器之前登录一次：

```bash
ai-memory auth login openai-oauth
ai-memory auth status
```

登录命令只把提供方凭据存进 `<data_dir>/auth.json`。它与 `AI_MEMORY_AUTH_TOKEN` 分离——那是 MCP、钩子、交接、工作流（workstream）与对双认证 API 的机器调用所用的机器根 Bearer。

GitHub Copilot 用匹配的提供方登录，再以 `AI_MEMORY_LLM_PROVIDER=copilot` 起服务器：

```bash
ai-memory auth login copilot
ai-memory auth status
```

Copilot 认证存一个 GitHub 用户令牌，之后提供方在每次 LLM 调用前把它换成短期 Copilot API 令牌。

设备登录（`openai-oauth`、`copilot` 与 `oidc-device`）在设备码签发后等待授权至多 `--timeout-secs` 秒（默认：600）。该上限覆盖设备授权轮询请求、响应读取与轮询之间的停顿，包括提供方（provider）的 `slow_down` 退避。到达上限会丢弃轮询结果，而不改动已存的凭据。发现端点、最初的设备码请求、以及 OpenAI 对在期限内完成授权的码的交换，各自保留自己的 HTTP 请求超时。
## 在浏览器里浏览 wiki

以 `--enable-web` 起服务器并打开 `http://<host>:49374/web`。

```bash
ai-memory serve --transport http --bind 127.0.0.1:49374 --enable-web
```

macOS 上，[菜单栏应用（menu bar app）](/macos/)已经以 `--enable-web` 启动 LaunchAgent；**Open Web UI** 打开的就是同一 URL。

Docker compose 用户可把标志加进服务命令：

```yaml
command: ["serve", "--transport", "http", "--bind", "0.0.0.0:49374", "--enable-web"]
```

Web UI 只读：项目列表、逐项目页面树、面包屑、渲染的 markdown、元数据、检索、链接图，以及托管工作流（managed workstream）的操作者视图。页头 **Graph** 链接打开 `/web/graph`（跨项目 wikilink）；每个项目页链接到 `/web/w/<ws>/<proj>/graph`（该项目里的页面与它们之间解析出的链接）。两者都是服务器渲染的 SVG 加一张表，无 JavaScript。在项目、页面、命名空间、历史或会话视图里，页头检索框检索那个项目；其他地方它用 FTS5 检索所有项目，如同 `memory_query(global=true)`，检索页的 "Search in" 选择器挑一个项目，其 "Kind" 与 "Tier" 下拉（`kind=` 与 `tier=`）只保留该 kind 或 tier 的页面。页面展示其标题的大纲、`expires_at` TTL 过了之后的 `expired` 徽章、引用它的页面与它引用的页面；文件夹的命名空间列表按最近更新或按标题排序，一次显示 25 页。页面树、最近活动列表与命名空间列表会略掉 `expires_at` TTL 已过的页面，与检索一样；它自己的 URL 仍能打开它。项目页上的检索用与该项目 `memory_query` 相同的混合排序器，其 "Explain ranking" 框显示每个命中的流排名、RRF 贡献、权威度与重排分数，外加逐流计时。脚注标签匹配某标题锚点时，标题保留其锚点，带编号的脚注链接跳到定义处。引用在可用时用标签的确切拼写；否则链接到忽略大小写时匹配的第一个定义。

Root 还能用 `/web/workstreams`：跨项目托管工作流（managed workstream）的有界的、注意力优先的总览。它只从运行租约（lease）、退出状态与导入事件计数推导 `active`、`interrupted`、`completed` 与 `empty`；不解读转录散文，也不暴露检出路径、仓库指纹、租约属主或原生会话 id。这个操作者聚合不改变 `ai-memory resume`——其发现仍以当前检出为范围。Root 还能用 `/web/health`：钩子计数器（含 429）、写入队列、本地暂存（spool）与恢复日志（recovery journal）、整编队列、嵌入器与提供方状态（`llm_scheduler` 槽位饱和与 `recent_runs`），以及失败检查与其修复命令。每页链接到其历史（`/web/w/<ws>/<proj>/h/<path>`）：每个已存版本、最新在前，带写入被归属到的作者，以及任意两版之间的统一 diff（默认最新版对它所替换的版本）。被另一次写入替换的版本仍在列；过期的不在，TTL 已过的页面没有历史。那个链接旁边，**Copy markdown** 与 **Download .md** 分享 Markdown 正文，包括前导空行与原始标题，即使页面只把该标题显示一次作为其题名。它们不含 YAML frontmatter。下载保留正文原始行尾，包括 LF 与 CRLF 混合。复制需要 HTTPS 或回环地址，浏览器才允许剪贴板访问。项目页列出最近会话，每个会话打开一条时间线（`/web/w/<ws>/<proj>/s/<session-id>`），按顺序翻看该会话捕获的观察（observation），带 first/prev/next/last 链接、跳转输入框，以及（JavaScript 可用时）滑动条与逐条步进的 `j`/`k` 键。观察以纯文本展示，每条正文截到 4000 字符；某条被页面截短时**S33922how full observation bodies** 以 16384 字符上限重载，翻页保持该选择。渲染页面里，`[[wiki links]]` 变成指向目标页的可点链接。支持 `[[path]]`、`[[path|label]]`、`[[project:path]]`、`[[workspace/project:path]]` 与 `[[_global:path]]`（按当前页的项目解析，除非目标自带作用域；`[[_global:path]]` 总是指名默认 workspace 里保留的 `_global` 项目）。围栏代码（` ``` ` 与 `~~~` 只被自己的字形闭合）、行内 `` `…` `` 代码与 4 空格缩进代码里 `[[…]]` 保持字面；括号内的外部 scheme（`http://`、`https://`、`mailto:`、`data:`、`javascript:`、`vbscript:`、`tel:`、`file:`）也保持字面。

回环地址上未配置 bearer token（从未跑过 `ai-memory auth enable` 的 3.0 之前安装）时，内建 wiki 保持匿名。全新安装有 bearer token、没有人类账号，浏览器会拿到 Basic 登录提示：用户名随意，密码填 `<data_dir>/auth-tokens/default` 的内容。浏览器自己重发这些凭据，所以没有 cookie 持有 token。这条仅 GET 的浏览器路径在存在人类密码或已完成 bootstrap 之后立即停止。要做人类认证的管理，创建第一个 root 账号（[首次 root](/install/#首次-root全新安装)）并用 `--web-ui-dir` 服务编译好的管理 SPA：它经 `/auth/login` 登录，用 HttpOnly 的 web 会话加 CSRF 防护。浏览器存储的 Bearer 仍不受支持。旧式登录只读时，收件箱撰写器可以为单条消息使用显式输入的写 token；请求之后它清掉该 token，绝不持久化。除这一收件箱操作之外，`AI_MEMORY_AUTH_TOKEN` 与 `aim_` API key 仍是机器凭据，由 MCP、钩子、交接与工作流（workstream）客户端以 `Authorization: Bearer <token>` 发送。

想在反向代理后面把 Web UI 挂在 URL 子路径下，`--base-path` / `--web-slug` 标志负责。标志语义见[前端集成的「自定义 UI 托管与 base 路径」](/frontend-api/#6-自定义-ui-托管与-base-路径)，代理侧走查见[HTTPS 反向代理的「挂在子路径下」](/https-via-proxy/#挂在子路径下)。

![项目列表首页，四个项目以卡片展示，含页数与最近活动。](/web-projects-home.png)

![项目视图，含文件夹树、类别徽章与最近活动。](/web-project-view.png)

## 检视裸 wiki

wiki 就是纯 markdown 加 git 历史。

```bash
docker exec ai-memory ls /data/wiki/sessions/
docker exec ai-memory cat /data/wiki/sessions/<uuid>.md

# 用 Obsidian 或任何 markdown 查看器打开：
docker cp ai-memory:/data/wiki ./my-ai-memory-wiki

# 时间旅行：
docker exec ai-memory git -C /data/wiki log --oneline
```

监视器 reindex 与写入、批次共享同一 Wiki 句柄及其克隆上的逐页互斥量。它读文件前先等锁，把这个互斥量持到 SQLite upsert 完成，并在嵌入（embedding）之前释放页面与全局变更守卫。不同路径可以并发推进，监视器绝不重写页面。外部编辑器与独立构造的 Wiki 句柄不取这些锁；外部编辑仍可能与服务器写入或 reindex 竞争。

## 把会话移到另一项目

捕获到错误项目下的会话（`cd` 进了临时目录、子智能体在别处启动）可以无需重排整个存储就重新挂接：

```bash
ai-memory move-session <session-id> --to my-project            # dry run
ai-memory move-session <session-id> --to my-project --confirm  # 应用
ai-memory move-session --from-project tmp --to my-project --confirm
```

会话、其观察、交接、整编任务与 `sessions/<id>.md` 页面一起移动；页面模式、守卫与留下什么见[生命周期操作的「move-session」一节](/lifecycle-ops/#move-session)。

## 修复补跑的会话时间戳

在 `backfill` 还没带上转录自身事件时间的版本里，一次运行会把每个导入会话的时间钉在导入时刻，把整段导入历史压扁到同一天。重读本地转录即可纠正：

```bash
ai-memory repair-backfill-timestamps --project my-app            # dry run
ai-memory repair-backfill-timestamps --project my-app --confirm  # 应用
```

它按 id 把转录匹配到会话，绝不碰 `observations` 或页面，绝不给仍在开放的会话指派结束时间，也绝不提出未来的时间；校验规则与确切的请求/响应形状见[生命周期操作的「repair-backfill-timestamps」一节](/lifecycle-ops/#repair-backfill-timestamps)。

## 项目整编偏好

项目的编译页面需要稳定的风格、术语、侧重或噪音过滤偏好时，在其 wiki 里创建 `_prompts/consolidation.md`。例如其正文可以要求葡萄牙语标题或省略例行 CI 输出。自动整编与两种手动模式只读目标项目的该页。给 `memory_consolidate` 传 `instructions` 在不修改该页的情况下为一次调用替换它。

该页与逐调用值保持不受信任的项目数据。ai-memory 应用配置的净化器、把值钳制在 2,000 字符、并 JSON 编码进 LLM 用户消息。两套整编系统提示词只允许参考性的风格、术语、侧重与噪音过滤效果；该值不能添加事实、授权披露或工具使用、或覆盖 schema、证据与输出规则。TTL 过期的偏好页被忽略。没有活跃页面也没有参数时，ai-memory 不附加偏好块。
## 规则、记忆与画像

智能体按一条有序的优先级工作；每一层只填补上层的空缺，从不覆盖上层：

1. 对话里用户的当前指令。
2. 仓库的规则文件：Claude Code 是 `CLAUDE.md`；Codex、Devin CLI、OpenCode、Cursor、Gemini CLI、Grok Build CLI、Kimi Code、Kiro CLI 与 Command Code 通常是 `AGENTS.md`。
3. 项目的记忆：其页面、`_rules/`、决策与坑点。
4. 跨项目画像（profile）：用户在其他项目里的惯常选择（`docs/cross-project-profile.md`）。

所以必须在一个仓库里成立的硬规则属于它的规则文件。没有硬规则的地方，智能体依赖记忆而不再发问：先项目自己的页面，再画像（profile）——这正是让新项目直接以用户惯常选择起步的机制。适用于所有项目的偏好进画像（用 `scope: "profile"` 的 `memory_write_page`），而不是逐个仓库的规则文件。记忆仍然绝不自行授权任何事：它设定默认值，由用户与规则文件拍板。

持久项目规则属于智能体的规则文件，不只属于 wiki。

整编器把编译观察分类为 `decision`、`fact`、`rule` 或 `gotcha`。带规则标签的页面路由到 `wiki/_rules/<slug>.md`，且当一条规则看起来足够持久、值得拷进 `CLAUDE.md` 或 `AGENTS.md` 时，`memory_lint` 报告一条建议。

ai-memory 绝不自己编辑规则文件。lint 建议就是整个工作流：该每回合生效就拷贝规则，是临时上下文就忽略。

## 仓库原生的决策记录

有些项目把代码背后的理由留在仓库本身：一个 ADR 目录（如 `docs/adr/`），手工维护或由专门的 ADR 工具/MCP 服务器维护（如 [joshrotenberg/adrs](https://github.com/joshrotenberg/adrs)）；或 [Keep the Why](https://github.com/oliver-zehentleitner/keep-the-why) 的 `context/` 树（决策、被否的备选、约束，在 pull request 里评审）。三个事实框定这类记录与 ai-memory 的交互：

1. **ai-memory 绝不碰你仓库里的文件**。它的 wiki 住在服务器的数据目录里；后台任务（整编、curator、留存衰减、自动改进）只读写 wiki 页面。仓库里的决策记录目录在 ai-memory 的写面之外。两者并行运行：仓库拥有规范记录，ai-memory 拥有跨会话召回。

2. **把记录目录挡在捕获之外**。智能体读记录如同读其他文件一样被捕获，整编会把它看到的内容编译进 wiki 页面——包括一页在仓库早已用新版本取代它之后还说 "active" 的 `decisions/` 页，且因切题被 `memory_query` 排在第一。在标记文件的 `[capture]` 节列出该目录，让拷贝根本不发生：

   ```toml
   [capture]
   ignore_paths = ["docs/adr/**"]   # Keep the Why 则用 ["context/**"]
   ```

   记录归仓库所有；仓库一动，编译出的拷贝立刻过期。细节与边界见[`docs/marker-file.md`](/marker-file/)，包括 shell 匹配看不见什么、以及如何排除智能体存下来又从另一路径重读的大型工具结果。

3. **标记 `pinned: true` 的 wiki 页面对自动化不可变**。留存衰减与 curator 跳过它们，多页整编跳过任何路径指向它们的更新（服务器日志给一条警告；`_slots/` 保持自己的 state/invariant 制度），自动改进应用路径硬性拒绝重写它们（提案被记录为带理由的冲突）。解钉是显式的选择退出。

仓库侧没有记录的项目，决策就记*在* wiki 里，托管持久页面智能体技能教智能体配方：`decisions/<slug>.md`、ADR 结构（Status / Context / Decision / Consequences，含被否的备选）、`pinned: true`、以及用新页取代而非编辑历史。让智能体 "record this as an architectural decision"，技能做其余的。这个结构化形状经 `memory_query` 的检索也明显好于自由散文。

## 在仪表盘里排查 token 用量

在分页之前按 UTC 时段、确切模型、外壳（harness）与会话过滤完整的已授权台账（ledger）。From 含端点；Until 不含。回合与工具过滤器把一条响应与上报的原生上下文连起来。"Turn & tools" 区分一个被请求的工具、一条输入结果与同一回合内的关联，而共享上下文并不能证明一笔 token 成本属于某一个工具。要让这些字段被收集，原生客户端与服务器都要更新。没有来源元数据的旧行保持未知。时间戳回退、过滤后的合计与捕获前提见[功能指南](/features/)。

仪表盘链接在 `calls_from` 或 `calls_until` 里给出小数秒时，对应字段显示 `2026-10-01T12:00:00.123456Z` 这样的 UTC 文本。编辑带小数秒的时间时要保留 `Z`。整秒时间用浏览器的日期与时间选择器。仪表盘与 usage API 包含 `calls_from` 时刻的调用、排除 `calls_until` 时刻的调用。调用按微秒存储，所以两个相邻微秒之间的合法区间可能一条调用都不返回。

在 `/web` 下打开一个项目并选 Token usage 标签页。更新后的原生 Claude Code 与 Codex 钩子在 `post-tool-use`、`stop`、`pre-compact` 与 `session-end` 上发送实测的响应用量。服务器在用量到达时就存储，包括会话仍开着的时候。面板与会话合计每十秒刷新一次。要启用捕获，每台智能体机器上的原生客户端与服务器都要更新。

在 `session-end`，原生 Codex 钩子从 `transcript_path` 或 `rollout_path` 所指 rollout 的最后 4 MiB 里读累计总量。路径缺失时，它在 Codex home 下查这个会话 ID。总量可能包含最多 256 个调用的活动批次之外的响应。

Pi 在 `agent_end` 与 `session_shutdown` 发送累计会话总量。服务器与客户端二进制都更新，跑 `ai-memory install-hooks --agent pi --apply`，然后在既有的 Pi 会话里 `/reload`。该扩展读已保存的条目，所以重载、恢复与重复上报不会重置或重复计数总量。新鲜输入、输出、缓存读与缓存写保持分列；缺失的用量保持未知。Pi 有记录时，已保存的压缩、分支摘要、缓存预热与嵌套工具用量也计入。

这些总量遵循 Pi 的 `/session` 口径：会话里的全部条目，包括被放弃的分支与拷进分叉（fork）的历史。因此一个分叉的总量包含继承来的用量，不只是分叉之后计费的工作。Pi 尚**不**向 Token usage 台账发送逐响应记录；它的响应表为空时，会话总量与覆盖度仍可能存在。

OpenCode 2 的生成插件（`ai-memory install-hooks --agent opencode --apply`）从助手响应更新与原生的步骤完成事件里收集实测用量。它在 `stop` 与 `session-end` 上报用量，按原生助手消息 ID 去重，跨流式更新与插件重载都有效。Antigravity CLI 通过观察其 `statusLine` payload 上报累计会话总量（`ai-memory install-hooks --agent antigravity-cli --apply`），把实测的 `total_input_tokens` 与 `total_output_tokens` 缓存在本地，并在 `stop` 与 `session-end` 附上它们，同时原样串接任何既有的用户 `statusLine` 命令（卸载时恢复）。钩子没有实测的状态行快照时——比如 Editor/ACP 会话——`stop` 从对话自己的转录里读实测总量。每个完成的 planner 响应或实测压缩检查点只计一次，新鲜输入、缓存读、缓存写与输出保持分列。任一份转录副本都能供给总量，只要它装得进钩子的读取上限。缺失的计数器与上下文窗口百分比给不出会话总量。

指标卡是导航控件。workspace 卡按所选计数给项目列表排序，Open sessions 也会选中开着未完成会话的项目。项目卡打开对应的 Agents、Sessions、Knowledge 或 Token usage 标签页。Captured events 按事件数给会话排序，Open sessions 把表格过滤到未完成会话。在智能体页上，token 与调用卡打开该项目的响应台账，并已按此外壳过滤。

响应按其原生身份去重，所以一次部分更新会抬高已存计数器，而不是把同一条响应再加一遍。新鲜输入不含缓存读。在选出五十行的分页之前，检索、信号过滤与最近排序都会查询全部已捕获响应。分页链接保留这些过滤器，检索结果与合计保持分列。响应链接到其会话，并显示模型、输入、输出、缓存与总 token。面板标记上下文至少 100,000 token、输出至少 20,000 token 的响应，以及已有五条响应后超过项目已捕获响应均值三倍的响应。这些是排查线索，不是已确认的异常或货币成本。

实时提取按有界的 4 MiB 批次向前读，每个事件至多上报 256 条响应。客户端数据目录下的游标只在本地方队（enqueue）持久化之后才前进。后续钩子继续处理积压，包括上一字节窗口之外的记录，重复的响应保持去重。大积压需要多个事件，而没有后续钩子的会话不会自行排放（drain）其转录。不完整的行等补全，超过 4 MiB 的行按有界分块跳过。截断或检查点内容变化会重启扫描。每台智能体机器上的原生二进制都要更新，因为只更新服务器不会改变转录捕获。报告在智能体写入用量之后出现。缺失或已删除的记录与不支持的格式保持未知。

台账保存计数器、响应与模型标识符，以及上报时的有界原生回合、响应时间与工具引用。它不含提示词、工具参数与输出。模型与工具标签先净化再套长度上限，私有或畸形的上下文标识符被拒绝。项目授权与会话属主过滤在排名或聚合之前生效。会话结束总量保留作历史的回退。

页头的 Light / Dark / System 控件把偏好存在浏览器里。System 跟随操作系统变化，手动选择覆盖它。

### 探查智能体与会话

workspace 侧栏在桌面与移动端都链接到项目、收件箱（inbox）、工作流（workstream）、知识图谱、学习评审与服务器健康。项目卡显示记录到的外壳（harness），并可按名称、开放会话或排队消息过滤。开放会话没有记录到的结束事件；智能体可能已不在线。

项目标签页一次显示一节。Overview 汇总捕获与待处理消息，Agents 按外壳分组，Token usage 排查响应，Sessions 列出最近会话，Knowledge 浏览已存页面。所选标签保存在 URL 里（例如 `?tab=agents`），所以刷新、分享链接与浏览器前进后退都保持同一节。`#agents` 这类节书签仍会打开对应标签。标签栏支持 Left 与 Right、Home 与 End，并在窄屏上折行。Inbox 与 Link graph 打开独立视图。

在 Agents 里，智能体卡汇总跨会话上报的用量，并显示有多少会话上报过。"Explore sessions" 逐页翻看一个外壳的会话，一个会话打开它的响应台账与已捕获事件时间线。缺失的用量保持未知。旧式会话总量可以在没有逐响应记录的情况下存在，所以覆盖度与已捕获调用数分开展示。

响应表可按模型、智能体或响应检索，按排查信号过滤，按 token 用量或捕获时间排序。这些控件在选出五十行的分页之前查询当前作用域内全部已捕获响应。项目与会话用量在可见时每十秒刷新，过滤控件与键盘焦点保持在原位。

### 从浏览器协调工作

Inbox 列出所选项目收到与发出的消息，每页五十条，不认领它们。Received mail 打开待处理消息，"All messages" 与 "Collected" 显示历史。分页链接保持所选状态。"Waiting for agents" 显示你有权访问的每个 workspace 与项目的真实排队数和邮箱链接。默认情况下页面打开一个有排队消息的项目，标题写明当前邮箱。侧栏在可见页面上每十秒刷新待处理计数，其项目链接打开 "Awaiting collection"。被收取的邮件离开计数。计数是队列指示器，不是人类已读/未读跟踪。"Message state" 在分页前过滤历史。逐条读通知不认领邮件。展开一行显示其纯文本。New message 从在可见项目里已有会话的智能体中选一个源项目与一个接收外壳。发送需要对两个项目都有写权限，并经过配置好的净化器（sanitizer）与消息准入策略。浏览器会话用既有的 CSRF 检查。排队中的消息有 Edit 按钮。你修改其主题或文本时，消息离开队列。保存或放弃会把它放回原位。智能体已收取的消息不可编辑。

排队的请求不会启动智能体。被寻址的外壳在下次检查收件箱时收取它，而 "Collected" 记录的是这次认领，不是任务成功。静态客户端（static client）在 `memory_message_pop` 的 `agent` 参数里传自己的外壳。见[智能体消息](/agent-messaging/)。

导航与下钻遵循 [Grafana](https://grafana.com/docs/grafana/latest/visualizations/dashboards/build-dashboards/best-practices/) 的总览到细节方法与 [Langfuse](https://langfuse.com/docs/observability/features/sessions) 记录的会话分组。它们只是交互参照。内建界面仍然是 Cargo 构建的 HTML 与 CSS，加少量原生 JavaScript 增强。
