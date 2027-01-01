---
title: "设计提案：会话启动时提供而不认领（#959）"
description: "待领取交接由项目里下一个启动的会话自动认领、且认领一次性不可撤销；本提案新增 `[handoff] claim_on_session_start`（默认 true、行为不变）与 `AI_MEMORY_HANDOFF=off` 逐执行退出，把自动认领换成一条不消费的「提供」通知，由目标会话显式 `memory_handoff_accept` 才取走。"
source: "https://github.com/akitaonrails/ai-memory/blob/main/docs/design-handoff-offer-not-claim.md"
---

**状态：已接受的设计（维护者评审已并入，2026-10-01）。选项 1（提供模式）已在 `release/2.6` 实现并解决 #959。选项 2 与 3 不再推进**（2026-10-02 定）：提供模式已经移除了破坏性的自动认领。逐执行的退出（选项 2，在 #1032 有原型）只帮到那些把自动认领保持开启的用户，而且它无法靠跳过 session-start 请求做到，因为那个请求还要交付托管运行的连续性数据包、编译出的简报与收件箱通知；如果需求重现，安全的形状是一个服务器侧的 `handoff=off` 参数——什么都不认领、其余照常交付。`to_agent` 定向（选项 3）在没有任何东西被自动认领之后也不再需要。维护者把 #959 标为设计先行：它同时在多处触及单次认领契约（不变量 #16：一份交接恰好被认领一次，由两个独立的 `state='open'` 守卫保证），所以要求在任何代码落地之前先做这轮设计。

## 问题

一份待领取的交接由项目里下一个启动的会话认领，无论它是什么外壳、什么用途、是否交互式。认领是一次性的且无法撤销。实际上，接力棒（baton）很少到达它本意要给的会话：

- 一个不相关的下一个会话无声地消费掉它；
- 在另一个外壳或 TUI 里继续同一件工作，接力棒被先启动的那个拿走；
- 非交互式启动（`opencode run`、脚本化探针、`ai-memory run`）也会认领它。

在 2.4.1（`433a19f3`）上实测：一个 Claude Code 会话在 13:53:04Z 留下一份自动交接；一个 14:17:07Z 为不相关任务打开的交互式 Codex 会话消费了它，随后对它的 `memory_handoff_cancel` 返回 `cancelled: false, state: accepted`，因为它已经不在了。一份后续报告把原始抱怨的一部分归因于自伤性成因（每个会话结束时都调用 `memory_handoff_begin` 会创建一个*手工的*、项目范围的交接，而 `is_handoff_candidate` 总是优先于目录匹配的自动交接选择它；这按文档工作，只是不如预期），但剩下的诉求仍然成立：会话启动时的自动认领没有退出手段，而 `to_agent` 被存储却从未用于定向交付。

## 实现之前的基线

- **认领点**：`crates/ai-memory-hooks/src/router.rs` 的 `fetch_and_accept_handoff_at`（约 1355 行）。每个 `SessionStart`（以及每次 `opencode run` / `ai-memory run` 启动）都调用它。它解析项目、查找 `latest_open_handoff`（按 `OwnerFilter::User`/`Unattributed` 做 owner 过滤，所以共享服务器不会把一个操作者的接力棒泄露给另一个操作者的会话），把它渲染成 markdown，然后在同一次通知 webhook 的准入链执行里认领它。被拒或超时的准入链只取消认领，交接保持开启；无论哪种方式内容照样被服务（约 1440 行的注释解释原因：「session-start 认领是大多数交接被消费的方式，所以 webhook 必须能看到它」）。
- **选择**：`crates/ai-memory-store/src/reader.rs` 的 `is_handoff_candidate` / `prefer_handoff`（约 10301、10363 行）。手工交接（`HandoffOrigin::is_manual`：经 `memory_handoff_begin` 创建，或留下时没有源会话）是项目范围的且总是胜过自动交接。自动（`SessionEnd`）交接按 cwd 路径边界限定作用域。owner 在手工短路之前先检查，所以跨操作者混淆已被排除。本提案只触及同操作者、同项目的交付。`startup_handoff`（`reader.rs`）也已经跳过源会话仍活着的接力棒（`LIVE_BATON_QUIET_PERIOD`，10 分钟，`router.rs`），所以紧挨着一个运行中会话启动的会话不会拿走它的交接。
- **过期**：交接已有 `expired` 状态。`SessionEnd` 把同一 cwd 较旧的自动接力棒置为过期（`expire_same_cwd_auto_handoffs`，`ops.rs`），认领后的一次清扫把被取代的置为过期，所以自动接力棒不会堆积；只有手工的保持开启直到被接受或取消。
- **`to_agent`**：handoff 行上有一列（`ai-memory-store`），经与 `row_to_agent_message` 毗邻的管线穿引，并且会被写入，恒为 `None`。`memory_handoff_begin` 的参数（`crates/ai-memory-mcp/src/server.rs` 约 1188 行，`HandoffBeginArgs`）根本不接受它。选择从不读它，所以今天它什么也不做。
- **逐执行退出**：交接交付方面不存在。最接近的先例是 `--no-autowire` / `AI_MEMORY_RUN_AUTOWIRE=false`（`crates/ai-memory-cli/src/cli.rs` 约 312 行），但针对的是另一个关注点（`ai-memory run` 上的外壳钩子/MCP 自动接线）；生成的 OpenCode 插件的 `fetchHandoff` 调用（`crates/ai-memory-cli/src/commands/install_hooks.rs`，四个调用点：约 3464、约 4139/4249、约 4879/4915）没有任何形式的守卫：每一次 `experimental.chat.system.transform` 都取回并冒着消费交接的风险。
- 一个可用的、不消费的先例已经在另一个资源上存在：收件箱通知（V64），`router.rs` 的 `render_inbox_notice`（约 1572 行），在约 1557 行接入。它被附加到与交接相同的 session-start 上下文上，是增量且非破坏性的：真正消费一条消息的是 `memory_message_pop`，通知只说有一个计数在等待。它自己的文档注释明确说明原因：**「这里只携带一个静态整数计数——绝无任何消息可控文本（没有主题、没有发件人字符串）——因此一条敌意消息无法把文本注入启动上下文。」** 这正是维护者指的先例（「注入一个不消费的通知……像既有的收件箱通知那样」），而且它附带一个安全约束，本提案既要模仿也要与之调和（见下方开放问题）。

## 提出的模型

三个独立、增量的部分。选项 2 与 3 各自独立成立。选项 1 修复被报告的问题并承担大部分设计风险。

### 1. 提供而不认领（配置门控，默认不变）

新的 `[handoff]` 配置节（与 `crates/ai-memory-cli/src/config.rs` 里 `AutoImproveSettings` 及其同类的形状相同）：

```toml
[handoff]
claim_on_session_start = true   # default: unchanged behavior
```

**开关放在哪里。** 初始实现用一个全服务器的 `[handoff]` 键，作用于共享服务器上的每个操作者。逐项目的 `.ai-memory.toml` 覆盖仍是一个可能的后续，给需要逐仓库不同行为的团队。

为 `true`（默认值，所以既有安装看不到任何行为变化）时，`fetch_and_accept_handoff_at` 的认领与今天完全一致。

为 `false` 时，同一个函数止步于准入链认领之前，改为渲染一条通知，遵循收件箱通知模式：不消费、附加到同一 session-start 上下文，之后只经 `memory_handoff_accept` 认领（该工具已存在且已在做几乎就是这个的查找；本提案不加第二个工具）。

```
📬 ai-memory: a pending handoff `<id>` from `<from_agent>`, left `<age>` ago.
   To pick it up, call `memory_handoff_accept` with handoff_id `<id>`.
```

通知必须点出确切的 `handoff_id` 并让智能体接受那个 id。「接受最新的」可能认领一份在通知渲染之后才到达的不同交接；确切 id 的接受在通知过期时只是干净地输掉竞速（两个 `state='open'` 守卫仍在裁决）。

**托管运行台账。** 今天托管运行上下文的认领与交接认领在同一事务里提交。提供模式下，台账/上下文认领仍在会话启动时发生。只有一次性的交接槽位变成「提供」，所以托管运行不会丢它的连续性数据包。

无论哪种方式，简报与托管运行上下文（`managed_md`）都不受影响；只有一次性交接槽位自己的认领变成条件性的。

### 2. 逐执行退出（增量添加，无 schema 变更）

`AI_MEMORY_HANDOFF=off`，被每一个能取回交接的前门遵守：

- 原生 `ai-memory hook` 路径（与 `capture_policy` 已经读取自己环境变量旋钮的同一处）；
- POSIX/PowerShell 钩子包（`hooks/<agent>/session-start.sh` 与 `.ps1`，镜像原生检查，使非原生安装得到同样的退出）；
- `install_hooks.rs` 里四个生成的 TypeScript `fetchHandoff` 调用点，今天它们无条件调用；
- `ai-memory run --no-handoff` 作为 CLI 旗标拼法，给宁愿传旗标也不设环境变量的脚本化启动。

这覆盖自动化与探针而不触及 `claim_on_session_start`，并与它组合：一个退出的执行既看不到认领也看不到通知（见开放问题；这是选项 1 与选项 2 唯一相互作用的地方）。

### 3. 让 `to_agent` 承重

- `memory_handoff_begin` 增加一个可选的 `to_agent` 参数（`HandoffBeginArgs`，挨着既有的 `cwd`/`publish` 字段）。
- `is_handoff_candidate` 增加一个条件：带 `to_agent = Some(x)` 的交接对一个自身智能体 kind 不是 `x` 的会话不是候选。相对既有 owner 检查与手工胜过自动短路的位置很重要；见开放问题。
- 选择（`prefer_handoff`）其余不变：`to_agent` 过滤候选集合，不引入新的排名维度。
- 带确切 `handoff_id` 的显式 `memory_handoff_accept` 忽略 `to_agent`：定向只塑造自动交付与通知，绝不阻止用户在另一个外壳里刻意捡起一根接力棒。

## 供评审的开放问题

1. **通知带摘要摘录还是只带元数据？** issue 要求通知文本里有「摘要第一行」。收件箱通知自己的安全规则比那更严：*零*消息可控文本，专门用来阻止一份敌意交接摘要把指令注入一个从未要求看它的会话（不消费的通知按构造就是接收智能体无法选择跳过的东西，不像它可以选择不调用 `memory_handoff_accept`）。一份交接的摘要由结束上一个会话的任何智能体或操作者撰写，信任级别与跨项目消息相同。本提案倾向只带元数据（id、`from_agent`、年龄、无摘要文本），与收件箱通知自己的标准完全一致；完整摘要在显式 `memory_handoff_accept` 之后才可用（作为供权衡的不可信内容，与收件箱通知对消息的框定相同）。这是比 issue 字面措辞更严的提案，应当被确认而不是被默认。
2. **退出与 `claim_on_session_start = false` 的相互作用**：`AI_MEMORY_HANDOFF=off` 应该把*通知*也压制掉，还是只压制认领？提议：两者都压制。一个不想消费交接的自动化探针几乎肯定也不想为一则关于交接的通知花上下文，而且这让退出保持为一个单一的开/关开关而不是三种状态。
3. **`to_agent` 过滤顺序**：`to_agent` 不匹配的交接应当对错误 kind 的会话不可见（落到下一个候选，例如该 cwd 的一份未定向自动交接），还是不匹配完全阻止交付直到正确的智能体出现？提议：不可见并落穿，与「候选」在 `prefer_handoff` 排序之前已经是一个被过滤的集合相一致。一份定向交接把自己从另一个智能体的候选列表里移除，而不是占据槽位。
4. **已部署的既有 OpenCode 插件**：重新生成以获得退出支持需要 `install-hooks --apply`，与任何其他钩子形状变更一样（这已是例如 `--capture-assistant` 的既文档化路径）。值得在最终的 changelog 里显式点出，因为否则这次升级是无声的：一个未重新生成的插件永远无条件认领，这不是崩溃，只是一次无操作升级。
5. **一份无人显式接受的交接**：在 `claim_on_session_start = false` 下，未被接受的交接会自己过期吗？部分已答：自动接力棒已经被 `SessionEnd` 与认领后清扫置为过期（见上方过期一节），所以提供模式不会堆积它们。只有手工交接保持开启直到被接受或取消；除非评审反对，不为它们提议新的 TTL。

## 非目标（v1）

- 不改动已就位的 owner 过滤／跨操作者隔离。
- 不加新 MCP 工具。`memory_handoff_accept` 已经做认领；这只改变会话启动是否先自动做它。
- 除把 `to_agent` 作为一个正交过滤器加入之外，不改动 `memory_handoff_begin` 既有的手工胜过自动优先级规则。
- 不对安装升级时已在途的交接做追溯处理；配置默认值保持今天的行为，所以在操作者选择启用之前什么都不变。

## 验证计划（批准之后）

- 单元：`is_handoff_candidate` 在 `to_agent` 不匹配时把该交接排除出候选，对一个其他方面合格的自动交接与其他方面总是胜出的手工交接都测。
- 单元：`render_handoff_notice`（新增，镜像 `inbox_notice_is_count_only_and_empty_at_zero`）：只含元数据、无待领取交接时为 `None`、绝不含已存储的摘要文本（对一个植入的敌意摘要做直接字符串搜索断言，与能抓到「退化为携带消息可控文本」回归的测试同形）。
- 集成：`claim_on_session_start = false` 时，一个在默认下本会认领它的 `SessionStart` 之后交接保持 `state = 'open'`；随后的 `memory_handoff_accept` 调用以与今天自动路径相同的方式认领它。
- 集成：`AI_MEMORY_HANDOFF=off` 对原生钩子路径与至少一个生成的包/插件前门（经 `install-hooks --apply` 重新生成）同时压制通知与认领，复用本项目既有的逐智能体钩子包测试夹具而不是加一个新测量框架。
- 回归：`reader.rs` 里既有的交接选择与 owner 过滤测试继续原样通过（本提案加一个过滤阶段，不改动已在的）。
