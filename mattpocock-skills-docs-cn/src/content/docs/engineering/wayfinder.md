---
title: "wayfinder：规划大块工作"
source: "https://www.aihero.dev/skills-wayfinder"
---

## 它做什么

`wayfinder` 处理的是一次智能体[会话](https://www.aihero.dev/ai-coding-dictionary/session)装不下的大工程。这是一个你能说出**目的地**（destination）、却还看不清路线的想法。wayfinder 把它绘制成工单追踪器上一张由**决策工单（Decision ticket）**组成的共享**地图**（map），然后逐个解决这些工单，直到路线清晰。

它只规划，不构建。每张工单问的都是一个问题，答案是做出一个决定，而不是一块构建。在有人动手实现之前已经没有任何事需要决定时，地图才算完成。这条规则把 wayfinder 工单和普通的实现[工单](https://www.aihero.dev/ai-coding-dictionary/ticket)区分开来，也是智能体最常违反的规则。地图清空后，wayfinder 就此交接，不会继续深入代码。

## 什么时候用它

你输入 `/wayfinder` 来调用它；[智能体](https://www.aihero.dev/ai-coding-dictionary/agent)不会自己主动启用。

它是整套技能里最重的流程，所以触发条件很窄。工程量必须超出一次智能体会话所能容纳的范围，而且通往目的地的路线必须还不清晰。分工标准就是会话数：`/grill-with-docs` 负责单会话规划，`/wayfinder` 负责多会话规划。

| 你面前是什么 | 该运行什么 |
| --- | --- |
| 一个范围清晰、一次就能敲定的功能 | [grill-me](/productivity/grill-me)；有代码库时用 [grill-with-docs](/engineering/grill-with-docs) |
| 一个全新项目，或横跨多个会话、路线尚不清晰的构建 | `/wayfinder` |
| 一段决定已经全部敲定的对话 | [to-spec](/engineering/to-spec)：直接跳过地图 |
| 一张已清空的 wayfinder 地图 | [to-spec](/engineering/to-spec)，然后 [to-tickets](/engineering/to-tickets) 和 [implement](/engineering/implement) |
| 一个已经长得过大的现有会话 | 说“交接给 `/wayfinder`”（[handoff](/productivity/handoff) 既能把对话接进地图，也能从地图接出来） |

并非只有全新项目才能用。wayfinder 也常用于遗留代码库和半成品代码库，而且在那里可能更有用，因为很多迷雾是“这里已经有什么”，而不是“我们该做什么”。

## 前置条件

地图及其工单存放在仓库的工单追踪器上，所以 wayfinder 需要 [setup-matt-pocock-skills](/engineering/setup-matt-pocock-skills) 做好的追踪器设置。那一步会写入一个 “Wayfinding operations” 小节。该小节描述地图、子工单、阻塞边（blocking edges）和前沿（frontier）查询在 GitHub、GitLab 或本地 markdown 中如何表达。wayfinder 通过你 `CLAUDE.md` / `AGENTS.md` 里的指针找到这份文档，而不是走固定路径。没配置追踪器时，它会退回到本地 markdown 文件。

追踪器是真干活的。它原生的阻塞链接让前沿在追踪器自己的 UI 里呈现出来。在没有原生依赖链接的追踪器上（比如自建的 Gitea），wayfinder 会从地图文本推断阻塞关系。这样能用，但你必须盯得更紧。

## 地图、迷雾与前沿

**地图**是一个带 `wayfinder:map` 标签的工单，它的工单就是它的子工单。它是**索引，不是存储**。一个决定只活在一个地方——它的工单里，地图只给出一份一行摘要和一个链接。会话以低分辨率加载地图，需要时再打开单张工单。这样地图就能持续增长，而不必每个会话都加载它的全部历史。

地图上有四个部分：

- **目的地（Destination）**。这张地图走到终点是什么样子。先给它命名，赶在任何工单存在之前，因为目的地划定了你据以衡量每张工单的范围。
- **已有决定（Decisions so far）**。每张已关闭的工单一行，各带一个链接，指向细节所在之处。
- **尚未指明（Not yet specified）**。这就是**战争迷雾（fog of war）**：你能预感会来、却还无法清晰表述的决定。区分迷雾与工单的检验标准是*现在*能否把问题精确陈述出来，而不是能否回答它。你解决一张工单时，它前方的迷雾便告消散，如今已可明确表述的东西则“毕业”成一张新工单。
- **范围之外（Out of scope）**。超出目的地之外的工作。迷雾只会朝*目的地的方向*聚集，所以范围之外的工作保持关闭，永远不会毕业。

**前沿（frontier）**是开放的、未被阻塞的、未被认领的工单集合（已知世界的边缘）。会话在做任何工作之前先把工单指派给自己来完成认领。指派人*就是*认领标记，所以并发的会话会跳过那张工单。会话提到工单一律用名字，绝不用光秃秃的 `#42`，因为一墙的工单编号在叙述里很难读。

## 四种决策工单类型

每张工单都带一个 `wayfinder:<type>` 标签。每张工单要么是 **[人在回路（HITL）](https://www.aihero.dev/ai-coding-dictionary/human-in-the-loop)**（与一位为自己发声的人一起完成），要么是 **[AFK](https://www.aihero.dev/ai-coding-dictionary/afk)**（由智能体独自驱动）。HITL 工单只能通过实时交流解决。智能体如果自己回答了自己的[追问（grilling）](https://www.aihero.dev/ai-coding-dictionary/grilling)问题，就等于把它做砸了。

| 类型 | 模式 | 什么时候用它 | 由谁解决 |
| --- | --- | --- | --- |
| `grilling` | HITL | 默认类型。这个问题谈一谈就能敲定。 | 在全新会话中运行 [grilling](/productivity/grilling) 加 [domain-modeling](/engineering/domain-modeling) |
| `prototype` | HITL | “它该长什么样”或“它该怎么表现”：谈不下来的问题。 | [prototype](/engineering/prototype)，从工单链接到建好的产物 |
| `research` | AFK | 工作目录之外的一个事实卡住了某个决定。 | 一个 [research](/engineering/research) [子智能体](https://www.aihero.dev/ai-coding-dictionary/subagent)，绘制地图时启动，在 `research/<name>` 分支上并行运行 |
| `task` | 任一 | 没什么可决定的，但有手工工作卡住了某个决定，比如开通权限、注册某项服务，或搬运数据以便你能看清它的形状。 | 能由智能体独自做的就独自做，否则给人留一份精确的清单 |

`task` 是唯一*动手做事*而非做决定的类型。它之所以能在地图上占一席之地，只因为它解锁某个决定，绝不因为它交付目的地的一部分。这种类型在实践中最容易出岔子。智能体把它读成一个实现步骤，开始在地图里写产品代码。

`research` 是“一个会话一张工单”的唯一例外。

## 常见问题

**它和 `/grill-with-docs` 有什么区别？该从哪个开始？**
看会话数，不看项目大小。`/grill-with-docs` 是单会话规划；wayfinder 是多会话规划。如果你能把整件事装进一次对话，追问更便宜也更好，wayfinder 在这种场景下就是更慢、更密。社区沉淀出的速记法是：只有当工作装不进单次会话时，wayfinder 才说得通。这是 wayfinder 被问得最多的问题，遥遥领先。人们一直问它，是因为各种技能描述都不会告诉你自己的任务在这条线上的位置。会话数得你自己判断。

**它问“目的地”时，指的是这次会话的终点，还是全部工作的终点？**
整张地图的终点，而不只是第一次会话的。这个问题读起来有歧义，但 wayfinder 按定义就是多会话工具，以会话为范围的回答永远说不通。典型的目的地有：一份用来交接的[规格（spec）](https://www.aihero.dev/ai-coding-dictionary/spec)、一个在规划开始前要锁定的决定、一个概念验证，或一处就地完成的变更（比如数据迁移）。

**地图清空了。wayfinder 不是已经把规格写好、把工单建好了吗？为什么还需要 `/to-spec` 和 `/to-tickets`？**
没有。wayfinder 的工单是决策工单，到地图关闭时它们也全都关闭了。留下的是一张挂满相互链接的决定的地图，这不是构建计划。[to-spec](/engineering/to-spec) 把这些链接起来的决定收拢成一份规格（`/to-spec #<map_issue>`），[to-tickets](/engineering/to-tickets) 再把这份规格切成曳光弹（tracer bullet）式的实现工单。如果你把地图直接套进 [implement](/engineering/implement)，就会跳过收拢这一步，丢掉链接起来的细节。只有当工程量最终很小时才直通实现。有人跑更短的流水线并报告它可行；多出的两步给你一份评审者或同事都能读的显式规格——当你并非单打独斗时，这一点更重要。

**我的智能体在 wayfinder 会话中途开始写生产代码了。**
这是该技能被报告最多的失败模式，成因是技能里一个真实的缺口。wayfinder 的“只规划、不执行”默认可以在地图的 **Notes** 里被覆盖，但 Notes 是智能体写的，于是约束和豁免同住在受约束的智能体自己拥有的那份文件里。有用户亲眼看到智能体在自己的 Notes 里写下“这张地图承载执行”。在后续会话里，智能体把那行字读回成许可，直接在线上服务器上开发。技能对“我指的是默认规则”没有硬性刹车。在它出现之前，任何不是你自己绘制的地图都要读一读 Notes，把实现留到单独的会话里，并把任何看起来像构建切片的 `wayfinder:task` 视为标错了类型。

**我绘了 27 张工单，做到第十三张时，剩下的已经说不通了。**
这个问题是某位用户报告的原话，其他人也报告了同样的结局。默认情况下，wayfinder 会全面规划。当后面的工单建立在会被前面工单推翻的假设之上时，地图就落入了批评者指控这个技能的瀑布陷阱。两件事有帮助。第一，把地图的范围限定在一个有边界的目的地上，而不是整个产品。用户报告，范围限定在一个明确 epic 内的地图比铺开的“实现 V1”表现更好。目标是发布小的增量，不是规划一个很大的东西。第二，激进地做[原型](https://www.aihero.dev/ai-coding-dictionary/prototyping)。路线之所以能保持新鲜，是因为在实现依赖它之前，便宜的具体产物已经把不确定性暴露出来。wayfinder 是“原型拉满（prototypemaxxing）”，不是“计划拉满（planmaxxing）”。

**我能并行处理几张工单吗？**
前沿会给你看哪些工单可以拿下，阻塞边也让并行工作在纸面上是安全的。实践中，一次一张仍是更安全的默认。如果你同时处理两张追问工单，一个会话可能会问你刚在另一个会话里回答过的问题，因为两个会话不共享[上下文](https://www.aihero.dev/ai-coding-dictionary/context)。原型工单也有一个已知缺口。有用户报告，一个智能体做了三个 UI 变体，自己挑了一个，然后把工单关了。这个选择是你的，而技能目前还没把这一点说得足够清楚。如果你确实要并行跑工单，先自己过一遍依赖图。

**必须用 GitHub Issues 吗？**
不必。任何工单追踪器都行。GitHub 的支持最好，因为它原生的子工单和阻塞关系让人不打开地图就能看见前沿。GitLab、Linear、Jira 和本地 markdown 也都有人用。有两点要注意。在没有原生阻塞的追踪器上，wayfinder 会从文本推断依赖图，你得亲手修正它。本地 markdown 会把这些产物放进你的仓库，这不被推荐，因为存进仓库的材料容易意外持久化。开源维护者遇到的是相反的问题（公开追踪器被智能体生成的规划工单填满），往往还是选本地 markdown。

**追问太累人了。每个问题都长达三段。**
这是对 wayfinder 最尖锐的未决抱怨，而且还没人修复它。一位用户的拆解是：啰嗦本身就导致决策疲劳，而长度又掩盖了*智能体为什么要问这个问题*，于是随着地图变长，你丢掉了从决定到决定的链条。这种啰嗦看起来是当前这批[模型](https://www.aihero.dev/ai-coding-dictionary/model)的属性，而不是技能的属性。用户尝试两种缓解办法：调低[推理用力度](https://www.aihero.dev/ai-coding-dictionary/effort)，并在你的全局 `CLAUDE.md` 里放一条平实的指令。无论如何都要准备好在这里认真思考。wayfinder 要你付出大量思考，这不是缺陷，而是它目的的大部分。

**一个我已经关闭的决定后来发现是错的。该改旧工单还是新建一张？**
没有官方指引，而智能体的默认做法也帮不上忙。它倾向于绕着坏决定设计，而不是质疑它，所以你得亲自掌舵。有效的做法是把变化直截了当地告诉 wayfinder。它随后会更新地图、修订受影响的工单，并在已关闭的工单上留言。地图中途的范围变化是可以恢复的。但如果一张地图是你*设计*成就是要变的，那就是范围划得有问题的信号。

**`decision-mapping` 去哪儿了？**
它就是这个技能。v1.1 把它改名为 `wayfinder`，以 `/wayfinder` 调用。“Decision map”（决策地图）是行话，而且不准确，因为四种工单类型里只有一种本身就是决定。新名字给了技能一套一致的词汇（目的地、战争迷雾、前沿、地图），而不是在上面再叠一个生造的词。不过在单元这个层面，“决定”这个词留了下来：wayfinder 的工单叫**决策工单（Decision ticket）**，正是为了让人们不把它读成实现工单。

## 正常工作的标志

- 在任何工单存在之前，目的地已经写下并达成一致。
- 每张开放工单读起来都是一个问题。任何写着“构建 X”的工单，要么标错了类型，要么属于地图的下游。
- 你看一眼追踪器就知道哪些工单可以拿下，不用打开地图，因为原生阻塞关系会显示前沿。
- 一个会话解决一张工单，把答案作为解决评论发出，关闭它，并在地图的*已有决定（Decisions so far）*里留下一行。然后它停下。
- **尚未指明（Not yet specified）**随时间收缩。当迷雾毕业成一张工单时，它会离开那一节，而不是两个地方都出现。
- 当开场的广度优先追问完全找不到迷雾时，技能会停下来告诉你：工程量小到可以跳过地图。
- 完成地图的那个会话把你指向一份规格，而不是一个 pull request。

## 它在整个流程中的位置

`wayfinder` 是一条**情境化的上匝道（on-ramp）**，不是默认起点。大多数工作仍然从以追问为前导的“点子 → 上线”链条开始。当想法大到一次会话装不下时，你用的就是 wayfinder。它在 [to-spec](/engineering/to-spec) 处并回那条链，因为清空的地图是交接，不负责构建。

大部分工作发生在由 wayfinder 调度的其他技能里。[grilling](/productivity/grilling) 和 [domain-modeling](/engineering/domain-modeling) 解决默认的工单类型，[prototype](/engineering/prototype) 解决谈不下来的那些工单，[research](/engineering/research) 以子智能体运行，好让它的阅读内容不落进你的会话。[handoff](/productivity/handoff) 让工作双向进出：对话长得过大时接进地图，会话中途冒出支线任务时从地图接出。其他一切，[ask-matt](/engineering/ask-matt) 负责在整个技能集上为你导航。
