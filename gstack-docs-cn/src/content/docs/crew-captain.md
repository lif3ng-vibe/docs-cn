---
title: "在 Capy 上用 gstack 运行一支 Captain 编队"
---

本页写给这样的团队：希望由一个协调 agent（Capy 的 Captain，或任何控制器
agent）指挥多条工作线程对同一个仓库干活，而以 gstack 充当工程宿主
（engineering harness）。内容覆盖 Drive 布局、编队规则文件、READY 契约、
合并列车、审批、摘要以及每日不稳定测试修复。在运行时把同一套模型教给控制
器的技能是 [`/captain`](/skills/#captain)（它也响应 `/crew`）；在 Captain
手下干活的线程要遵守的车道侧规则见
[`capy/skill/gstack/captain.md`](https://github.com/garrytan/gstack/blob/main/capy/skill/gstack/captain.md)
和 [`capy-install.md` 的 Working under a Captain 一节](https://github.com/garrytan/gstack/blob/main/docs/capy-install.md#working-under-a-captain)。下文点到的每个文件都在
[`captain/templates/`](https://github.com/garrytan/gstack/tree/main/captain/templates)
下有可复制粘贴的模板。想知道一位所有者的编队日常如何运转、实测数字几何，
读 [`capy/README.md`](/capy/)。每条 Capy 会话还会读
[`capy/skill/gstack/factory.md`](https://github.com/garrytan/gstack/blob/main/capy/skill/gstack/factory.md)——一页纸的实践摘要，附指向各规则的链接。

## 一段话说清模型

各条车道在自己的分支和机器上建造。一条车道的职责终点是一份**未打戳的
READY**：由 `gstack-ship-queue ready` 打印的一块内容，外加完整的 head SHA、
筛检选择和不稳定用例清单。控制器校验这块内容，把 READY 钉子攒成**合并列车**，
对列车头读一整轮门禁，然后逐槽位合并：它召唤槽位，车道应召打上版本戳，控制
器验证树，按预期的 head 合并，再验证一遍。红的列车按红用例二分定位，至多重
建一次。所有者做的每个决定都以固定形状经控制器传达，并以所有者原话记录在案。
不稳定情况记进台账，由每日修复轮处理；任何东西都不靠重跑刷绿。

## 角色

- **所有者**决定只有所有者能决定的事：产品、UX 与行为表现，明确的所有者
  设定上限或限制，外部支出或购买，抬高账户额度，必需的访问权限或凭据，一切
  发布到仓库之外的东西，评测阈值，评测/测试门禁预算，试用次数或用例种类，
  关闭所有者自己的 issue 或 PR，一切破坏性或不可逆的操作，以及越过真实的
  评审阻塞项发布——除非编队策略明确把这项裁决委托出去。每个回答都以所有者
  的原话记录在案。
- **控制器**（即 Captain）指挥编队——它和所有者是两回事：在不重叠的文件上
  启动车道，给出一笔一次性的总预算（建造、评审/验证、收尾与重启），保管
  规则文件、摘要和笔记，校验 READY，组织并合并列车，召唤槽位，以三种形状
  中转只有所有者能答的请示，跑不稳定修复轮，处理编队份额内的例内工程预算
  调整（份额缺口交给工作流/组织编排器，绝不找所有者拍板），在提出任何停下
  或请示之前先审计已有的有效证据，并决定一切不需要访问权限、凭据、所有者
  明确设定上限/外部支出或引用审批的事。到评审上限时，越过真实阻塞发现发布
  （或任何触及所有者专属边界的事）是一次**引用审批**（cited approval）——由
  控制器从所有者处中转（普通发现用 `gstack-approvals rule` 加 `--words`、
  `--by` 和 `--owner-ref`；带 `gate_id` 的门禁发现用 `gstack-approvals gate`，
  `rule` 永远关不掉它）——而不是控制器自己拍板；只有当仓库或编队的策略明确
  把该裁决委托出去时，控制器才用自己的口吻记录一条 ruled note
  （[ship-policy.md](https://github.com/garrytan/gstack/blob/main/docs/ship-policy.md#ruled-notes)、
  [门禁处置](https://github.com/garrytan/gstack/blob/main/docs/ship-policy.md#gate-dispositions)）。它只归档自己编队的线程，且每条线程都要等它为该线程
  制定的计划说工作已完结、同时它自己手里没有未了的活时才归档
  （[不留孤儿工作](#no-orphaned-work)）；它知道每条线程的下一步，所以用不着
  别人来归档。不属于任何编队的线程归所有者所有，保持原样：除非所有者开口，
  没有 Captain 会归档它、标记它或把它列入归档清单——哪怕它是 Captain 自己的
  自动化创建的。
- **车道**（一条编队线程）认领指名文件，在自己的分支和机器上建造，运行
  /gstack-ship，送出一份 READY 块，应召打戳（仅当打戳提交的一部分需要合并
  base 进自己的 pin，或控制器点名存在真实代码冲突时才合并 base），写一份
  报告，从不合并 PR。
- **合并车道**（可选）是一条替控制器盯 PR 和 CI 的编队线程。 Captain 每次
  唤醒若距上次召唤超过约五分钟，就要按数倍于热缓存的价格重写整个上下文
  缓存，所以当自己的 PR 带来大量检查、评审与合并唤醒时，Captain 会把这份
  盯梢交给合并车道，自己不再订阅 PR。合并车道持有 PR 侦听，按编队规则允许
  的方式落已验证的 READY，只向 Captain 报告：一次落地、一次需要决策的红检查，
  或一个阻塞项。其余每条车道仍然负责自己 PR 到 READY 为止的 CI 和评审，所以
  CI 唤醒的是能处理它的那条车道，绝不是 Captain。
- **控制器绝不向车道的分支提交**，车道也绝不向别的车道的分支推送。一棵共享
  树只有一个提交者。
- **与其他 agent 系统协作**（第二个编码 agent、别的机器上的 agent）遵循
  [working-across-agent-systems.md](https://github.com/garrytan/gstack/blob/main/docs/working-across-agent-systems.md)。

## Drive 布局

Captain 的 Drive 以读写方式挂载给每条编队线程，所以它就是交接面。保持它小而
可预测：

| 路径 | 谁写 | 放什么 |
|---|---|---|
| `AGENTS.md` | 控制器 | 控制器自己的规则与所有者的决定，每条带日期和原话（[模板](https://github.com/garrytan/gstack/blob/main/captain/templates/AGENTS.md)） |
| `CREW.md` | 控制器 | 车道间的契约，以及车道要引用的所有者原话（[模板](https://github.com/garrytan/gstack/blob/main/captain/templates/CREW.md)） |
| `DIGEST.md` | 控制器 | 需要你 / 新进展 / 进行中，每轮重写（[模板](https://github.com/garrytan/gstack/blob/main/captain/templates/DIGEST.md)） |
| `NOTES.md` | 控制器 | 只追加、带时间戳的日志，摘要从它派生（[模板](https://github.com/garrytan/gstack/blob/main/captain/templates/NOTES.md)） |
| `skills/<name>/SKILL.md` | 控制器 | 车道加载的编队规程（即操作手册） |
| `reports/<code>.md` | 每条车道，一次 | 结果，含其 Failed or skipped、Also changed 和 Unverified 行，PR、Needs、Cost、Lesson、Approvals（[模板](https://github.com/garrytan/gstack/blob/main/captain/templates/report.md)） |
| `reports/postmortem-<n>.md` | 控制器，或它点名的一条车道 | 一个被回滚或 S1 修复的已合并 PR 当时为何骗过了每位评审（[模板](https://github.com/garrytan/gstack/blob/main/captain/templates/postmortem.md） | |
| `handoffs/` | 车道 | 下一条车道需要的数据集与规格；`handoffs/flaky-ledger.md` 是不稳定台账（[模板](https://github.com/garrytan/gstack/blob/main/captain/templates/flaky-ledger.md)） |
| `plans/` | 控制器 | 已批准的计划，连同其 Approvals 表 |

在 Capy 上，编队线程每轮都读 `CREW.md`，但从不读 Drive 根目录的 `AGENTS.md`，
后者只到达控制器（[Capy 的 Captain 文档](https://docs.capy.ai/captains)）。
把每条面向车道的规则、以及车道要引用的每句所有者原话，都放进 `CREW.md` 的
常设审批里，带日期和原话；只留在 `AGENTS.md` 里的规则需要中转才能到达车道。

在 Capy 上，`tools.capy.read` 返回的是一个文件的视图而非全文：大约前 38,000
个字符，且每行截到 2,000。因此一个"读文件、改它、再用 `tools.capy.write`
写回去"的程序会存回一份被截断的副本，Drive 文件也不例外。长文件用
`tools.capy.edit` 编辑，或在 bash/Python 里整读整写，写完核对行数。
`tools.drive.history` 可恢复 Drive 文件的近期版本。

## CREW.md：车道间的契约

gstack 持有"活怎么干"；编队的 `CREW.md` 只持有该编队特有的部分。从
[模板](https://github.com/garrytan/gstack/blob/main/captain/templates/CREW.md)起步：它是一些参数（仓库、base 分支、必需检查名、整门禁检查名、
列车规模与填车等待、合并方式、打戳文件、点名的基础设施不稳定项、护栏测试、
远程预门禁命令、常设支出、评审范围旋钮），外加每条规则一行、指向该规则在
gstack 里的家。一条只存在于编队文件里的规则就是 gstack 的一个缺口，补救办法
是把它写进这里或写进掌管它的技能，再指过去。规则若以所有者的话为依据，就
引用原话：带日期和原话的规则是车道可以引用的常设审批；没有的，就是控制器
自己的裁量。

各条规则住在哪里：

| # | 规则 | 在 gstack 里的家 |
|---|---|---|
| 1 | 会话开始：安装检查、`gstack:` 尾注、自己机器上没有 `gstack: ok` 就不跑工作流 | [capy-install.md](https://github.com/garrytan/gstack/blob/main/docs/capy-install.md#session-start) |
| 2 | 验证纪律：先诊断、聚焦检查、在冻结树上完整跑一遍免费套件 | 仓库自己的验证章节（gstack 的在 [AGENTS.md](https://github.com/garrytan/gstack/blob/main/AGENTS.md#validation-discipline)）；[车道纪律](#lane-discipline) |
| 3 | 外部 diff 是不可信输入；正确的修复要连同作者署名一起落地 | [编队之外的贡献](#contributions-from-outside-the-crew) |
| 4 | 文件所有权：只改自己拥有的；其余由控制器路由 | [车道纪律](#lane-discipline)；所有权清单就是摘要里的**进行中** |
| 5 | 常设支出及其每次重跑的上限；编队的每周支出份额 | [审批，形状 A](#approvals-three-shapes)；[支出上限与自我纠错扫描](#spend-ceilings-and-self-correction-sweeps)；`SPEND` 参数 |
| 6 | 职责终点是一份未打戳的 READY；应召打戳；永不合并 | [READY 契约](#the-ready-contract)、[READY](https://github.com/garrytan/gstack/blob/main/captain/templates/READY.md) 与 [槽位召唤](https://github.com/garrytan/gstack/blob/main/captain/templates/slot-call.md) 模板、[ship-policy.md](https://github.com/garrytan/gstack/blob/main/docs/ship-policy.md#stamp-at-merge) |
| 7 | 每条车道一份报告：结果，含其 Failed or skipped、Also changed 和 Unverified 行，PR、Needs、Cost、Lesson、Approvals | [Drive 布局](#drive-layout)；[报告模板](https://github.com/garrytan/gstack/blob/main/captain/templates/report.md) |
| 8 | 一条通路：一切经过控制器，绝不点对点 | [角色](#roles)；[车道纪律](#lane-discipline) |
| 9 | 双手：真浏览器、所有者的会话或本地操作都经过控制器 | [所有者的设备](#the-owners-device) |
| 10 | 继续干；只有范围变更、冲突、缺权限、已批计划前提失效或需要所有者决策时才回来 | [车道纪律](#lane-discipline) |
| 11 | 付费工作之前先清掉仓库的廉价护栏 | [车道纪律](#lane-discipline)；`GUARD_CHECKS` 参数 |
| 12 | 给所有者的决定用大白话送达，每个选项都带成本 | [审批，形状 B](#approvals-three-shapes)；[unattended.md](https://github.com/garrytan/gstack/blob/main/docs/unattended.md#owner-brief) |
| 13 | 预门禁放在小机器上：测试层在远程跑 | [pregate.md](https://github.com/garrytan/gstack/blob/main/docs/pregate.md#remote-gate)；`REMOTE_PREGATE` 参数 |
| 14 | 绝不把 `BASE` 合进 READY 的 PR；列车在一个临时 worktree 里合并 | [合并列车](#merge-trains)；[ship-policy.md](https://github.com/garrytan/gstack/blob/main/docs/ship-policy.md#run-a-merge-train) |
| 15 | READY 之前在 `## [Unreleased]` 下写 CHANGELOG 条目；打戳只碰 `STAMP_FILES` | [ship-policy.md](https://github.com/garrytan/gstack/blob/main/docs/ship-policy.md#stamp-at-merge)；[READY 契约](#the-ready-contract) |
| 16 | 不稳定重跑：一次、同一棵树、记录在案；两次就是真的 | [TESTING_INTERNALS.md](https://github.com/garrytan/gstack/blob/main/docs/TESTING_INTERNALS.md#flaky-reruns)（门禁侧）；[每日不稳定修复轮](#the-daily-flaky-pass)（车道侧与台账） |
| 17 | 新文件遵循仓库关于入口、隔离与布局的约定 | 仓库自己的 `AGENTS.md`（`REPO_CONVENTIONS` 参数指明章节） |
| 18 | 外部 PR 是 bug 报告：48 小时内回复，7 天内给出结论；真正的修复在 main 上重写并署名；只有纯文档 PR 经通读后原样合并 | [编队之外的贡献](#contributions-from-outside-the-crew) |
| 19 | 只涉及 CHANGELOG 的冲突归列车解决，不归车道 | 并入第 14 条：[ship-policy.md](https://github.com/garrytan/gstack/blob/main/docs/ship-policy.md#ship-before-ready)（"打戳提交保留 pin 的回执"） |
| 20 | 契约变更之前取的 READY 需要一份新回执 | [READY 契约](#the-ready-contract) |
| 21 | 审批、规划请示与合并请示走三种形状 | [审批](#approvals-three-shapes)；[capy/skill/gstack/captain.md](https://github.com/garrytan/gstack/blob/main/capy/skill/gstack/captain.md) |
| 22 | 每个 READY 之前跑 /gstack-ship；块里带 `SHIP_RECEIPT`；打戳提交只装工具输出 | [ship-policy.md](https://github.com/garrytan/gstack/blob/main/docs/ship-policy.md#ship-before-ready)；[车道 READY 前的 /gstack-ship 序列](#the-lanes-gstack-ship-sequence-before-ready) |
| 23 | 评审循环收敛：第 1 轮后冻结范围，之后各轮只看增量，设轮数上限与阻塞底线 | `/gstack-ship` 与 `/review` 技能自带的收敛策略（[skills.md](/skills/#gstack-ship)）；编队用一行点名它，且只设范围旋钮（`REVIEW_SCOPE`） |
| 24 | 先规划再建造：一次按规模定好的 `/autoplan` 是建造车道的第一个动作；规划请示上行，所有者的话进了运行记录并回报 `APPROVED` 后才开始建造 | [先规划再建造](#plan-before-build)；[简报模板](https://github.com/garrytan/gstack/blob/main/captain/templates/brief.md) |

## 车道纪律

车道遵循仓库自己的验证纪律（gstack 的写在它 AGENTS.md 的
[Validation discipline](https://github.com/garrytan/gstack/blob/main/AGENTS.md#validation-discipline)
一节）：先诊断再修，修复期间跑聚焦检查，结尾在冻结树上完整跑一遍免费套件，
机器小就放到远程执行器上跑
（[pregate.md](https://github.com/garrytan/gstack/blob/main/docs/pregate.md#remote-gate)）。
任何付费运行之前，先清掉仓库的廉价护栏（生成内容新鲜度、体量与提示词预算、
凭据扫描；编队在 `GUARD_CHECKS` 里点名它们），因为一个被免费检查染红的付费
门禁就是白花的支出。

车道用大白话书写公开记录：它的分支名、PR 标题、提交主题和 changelog 片段
都说清对使用这个项目的人而言什么变了，只在结尾放一个 issue 代码
（`capy/github-rate-limit-gst-1713`，"Stop gstack from hitting GitHub's rate
limit while it waits on PRs (GST-1713)"），而 PR 正文把代码、回执和车道状态
收进结尾的 Agent notes 小节
（[ship-policy.md](https://github.com/garrytan/gstack/blob/main/docs/ship-policy.md#plain-titles)）。

**一个集成负责人、重叠作业、以及精确到修订的绑定。** 每个工作单元只有一位
集成负责人。车道负责实现、检查和到 READY 为止的评审，控制器（或合并车道）
负责往 base 分支上的集成。把独立评审、CI（靠尽早推送）和宿主准备重叠起来做，
而不是把相互独立的步骤串行化，并把每项检查、评审和回执绑定到精确的修订
（commit、tree 与 head 的 SHA）上，让过期证据永远放行不了更新的 head。

车道在结果级授权下工作，在既有门禁内只拿一笔一次性总预算，只上报真正的
所有者专属例外。它只改分给它的文件。控制器把所有权清单保存在摘要的
**进行中**里；需要别人正持有的文件时告诉控制器，由控制器路由，自己绝不
动手。一切事务都经控制器跨越编队（跨线程提问、所有权冲突、新范围、交接），
绝不点对点，这样状态只存在一个地方。

车道从不停车请示"要不要继续"。提出任何停下或请示之前，先审计已有回执、
既往发现（含分诊笔记）、CI 状态和剩余承诺，免得有效工作被丢弃或重复付费。
它回到控制器的情况：新范围、与另一位所有者的冲突、缺访问权限、编队份额内
的例内预算调整（绝不是找所有者拍板）、一处中期发现推翻或架空了已批计划的
前提而范围本身没变，或一件真正的所有者专属决策；且每个决定都附上每个选项
的大白话说明：它是什么、为什么重要、每个回答会带来什么、各花多少钱。光有
一个门禁码或工具结果行不算请示。

当中期发现架空一份已批计划的前提时（比如计划要打开的某个开关，当初正是
为了防另一处故障而被刻意关掉的；或目标在 `BASE` 上早已满足），车道把受影响的
切片停下来，而不是悄悄削减计划或把被架空的变更发出去；不依赖该答案的无关
部分继续推进，并把决定以请示格式连同自己的推荐经控制器带给所有者。因为一次
已完成的 `/autoplan` 运行（`status=complete`）不能原位修订
（`gstack-autoplan revise` 会以 `PHASE_NOT_AWAITING` 拒绝），所有者的回答必须
在受影响的工作恢复之前记录在案：有界的调整或放弃用 `gstack-approvals add`
（工作被搁置时附上
[搁置尝试的记录](https://github.com/garrytan/gstack/blob/main/docs/shelved-attempt.md)）；
所有者选中替代设计时，在新的 `--out` 目录里重新起一次 `/autoplan`，再用
`gstack-approvals import --autoplan` 导入其审批。

车道向前推进，而不是停下来修路。某一件东西坏了（一个页面、一个文件、一个
测试用例、报告里的一行），就把那一件放到一边，让其余工作继续走，在下一次
报告里说明放了什么、为什么，之后再修那一件。仍会停工的只有两件事：main 变红
时，把弄坏它的变更回滚，而不是全编队等根因；以及在阻塞底线上找到的发现
（[review-policy.md](https://github.com/garrytan/gstack/blob/main/docs/review-policy.md)）
仍会拦下它所在的那条 PR。

当一轮评审又找到某类早先轮次已经找到过的案例（又一个绕过、又一次误触发、
又一条双重发送路径），车道就停止逐案打补丁，转而改设计。要么把每种情况
预先列全（每个调用方或触发点对每种结局：完成、失败、中途失败、被拒绝、
重试），并给每个会发送、删除或授权的用例配上测试；要么重建在一个不可能有
这类 bug 的形状上，比如用一张点名文件类型的白名单，代替对文件内容的猜测。
四个编队靠自己走到了这一步：一个 PR 连续四轮各撞上一条新的双重发送路径；
一个跑了五轮 /gstack-ship 才在重建为白名单后一轮通过；一个在每轮都发现新
误触发后，放弃模式匹配型 PR 换成重建；还有一个在读取端不断发现绕过之后，
干脆删掉了豁免。

要收窄一条抓得过宽的安全或防护性守卫时，车道保留宽匹配、加一条由测试证明
的豁免，而不是换成更窄的替换匹配。靠匹配命令文本来做判断的守卫，可以被
引号、环境变量、重定向、`xargs` 或改个程序名绕过；所以当评审不断发现某条
豁免被绕过时，应删掉豁免，改成换调用方或直接移除该能力。三个编队撞上过
这个坑：同一 PR 上的三个评审阻塞项都来自"把宽匹配换成窄匹配"；一条收窄的
命令禁令被三种方式绕过；一个直接封禁某条迁移命令的包装器把每次升级都弄坏了。

## 车道上下文

车道走的每一步都要重读自己的整段对话。距上一步约五分钟内的那一步从提示词
缓存里读；闲置五分钟后缓存就没了，下一步贵约八倍。如今车道自身的支出大头
不是检查，而是固定的指令文本与闲置重启，所以车道要让自己的上下文便宜下来：

- **热等待。** 当车道预期一段约 30 分钟以内的等待（一次 CI 运行、一层测试、
  一个后台构建），它每 240 秒签到一次：在 Capy 上，对操作调用 `wait`、传
  `duration_seconds: 240`，定时唤醒若没带来任何新东西，就静默重发同一条
  等待，不带消息。热等待累计约 30 分钟、或越过车道预期的终点之后，车道
  停止重发定时器，只靠操作或 PR 侦听入睡。`gstack-runaway scan` 把这类签到
  排除在空唤醒率之外：在首次等待后 30 分钟内，唯一动作是对同一操作重发
  等待的轮次，以及其上的 240 秒定时器或空定时器。中间夹一次状态读取算数，
  且不会重置那 30 分钟。预期更久的等待只靠操作入睡。对短车道等待而言，
  本条覆盖"等待走操作，绝不停轮询唤醒"那条规则
  （[unattended.md](https://github.com/garrytan/gstack/blob/main/docs/unattended.md#report-length)）。
  控制器从不热等待；跑 /gstack-ship 的车道遵循 `ship/DRIVER.md` 里的等待
  （[车道 READY 前的 /gstack-ship 序列](#the-lanes-gstack-ship-sequence-before-ready)）。
- **批量读取。** 相互独立的读取（文件、grep、PR 与线程状态）放进一个并行
  程序，而不是一次一个调用。每个调用至多返回 4k 字符；长输出（日志、测试
  输出、diff）落到 `~/.capy/work` 下的文件里，车道再用 `grep` 或分页读取
  取需要的部分。
- **起步卡。** 安装检查一通过，车道就读
  [lane-card.md](https://github.com/garrytan/gstack/blob/main/capy/skill/gstack/lane-card.md)，
  而不是通读 gstack 技能的 SKILL.md 其余部分。发布前它仍会读 SKILL.md 里
  关于 /gstack-ship 的章节。

- **尾检与一次性总预算。** 给每条车道布置一笔覆盖建造、评审/验证、收尾与
  重启的一次性总预算，而不是那些会引发中途成本失控的零碎子上限。当一条
  车道的支出超过编队每合并 PR 车道支出中位数的两倍时，它在控制器的 Drive
  里写 `handoffs/<code>/next.md`（完成了什么、剩什么、收尾要多少），审计
  已有回执、既往发现（含分诊笔记）和 CI，然后用一行话告诉控制器。控制器
  决定：车道继续、在编队份额内上调其内部上限、从该文件起换一条新车道，或
  挂起。这条线位于编队硬性支出止损（控制器规则里的每 PR 金额）之下：触发
  止损时，车道审计支出买到了什么、诊断浪费或缺陷（需要更多预算的修复推迟
  到获准恢复再做），并请示控制器（份额缺口则找工作流/组织编排器），绝不找
  所有者拍板；只有明确的所有者设定上限、外部支出或单线程预警金额才升级到
  所有者。支出按线程的标价计费表算，绝不做 token 计数。
- **把 PR 坚持到底。** 车道守着自己的 PR 直到合并或关闭，只在这个边界交接，
  绝不在 PR 中途按 token 数交接。自己的 token 超过 500M 时与控制器签到一次，
  然后照常推进，除非另有指示。靠事件唤醒的常驻线程（合并车道、侦听器、
  自动化的常驻线程）在自用 token 到 250M 或满 3 天时轮换。子 agent 超过 50M
  就看一眼，且绝不跨 PR 复用
  ([/runaway-stopper](https://github.com/garrytan/gstack/blob/main/runaway-stopper/SKILL.md)）。
  这些数字在 2026-11-15 之前取其一半，因为从那以后 Capy 对同样工作读出的
  token 数约为原先的一半。为什么：每次交接都会唤醒控制器，其 token 成本约
  是车道的 1.7 倍，而孤儿 PR 正是从交接里来的。有一个 PR 八小时内换了四条
  线程（约 103k credits），按每线程 token 停点各停一次，最后还是个草稿。
- **子 agent 得挣回自己的上下文。** 车道只在三种情况下起子 agent：上下文
  用完即扔的并行工作、一双新眼睛的评审、或另一个家族的模型。绝不为了跑
  自己规程的一步（一次测试、一次 rebase、一份报告）而起子 agent，因为子
  agent 每一步都要重读自己的简报和上下文，且它那棵树的支出加进车道：
  子 agent 树约占某个编队一天支出的四分之一。简报写明子 agent 返回的紧凑
  结果——一行判定、一个文件路径或一张短清单——除此之外什么都不回传。
  /gstack-ship 是车道自己的规程，所以在自己的线程里跑；只有 /gstack-ship 的
  评审者是子 agent。
- **按任务类别路由，以及互补的并行工作。** 例行 Capy 车道跑在
  `google/gemini-4-neon`（`xhigh`）上。带清晰复现测试的有界 bug，在确实有
  Codex 执行宿主时路由到 **Codex** 里的 `openai/gpt-6.3-astra`（`high`）
  （Codex 是执行宿主，不只是个模型标签；宿主不可用时保持现行可用路由并
  记下宿主缺口，而不是悄悄换路由）。把 Astra 与 Neon 配对攻坚的难题，拆成
  互补的两份工作——一份实现修复，另一份独立地设法破坏它（对抗性复现、
  验证或评审）——绝不做两份重复实现，也绝不在运行中途换模型（有界的升级
  交接除外）。保留难任务预检与升级、互斥的文件所有权、UX/UI 专家路由
  （`claude-fable-5-2`）、跨模型家族的 /gstack-ship 家族无关交叉评审、评测
  对象、冻结的工作以及现行支出限额
  （[model-policy.md](https://github.com/garrytan/gstack/blob/main/docs/model-policy.md#task-class-routing-defaults)）。

## 新线程加入编队

编队线程从不自己创建线程。它请示自己的 Captain，由 Captain 创建线程，这样
线程从一开始就在编队里：Captain 给它布置简报、读它的报告、在其工作完结时
归档它。如果编队线程已经创建了一条线程，它要在同一轮向 Captain 报告新线程
的代码，Captain 用（Capy 上的 `crew.add`）把它加进编队。

别的项目里的线程走 Captain 对 Captain 的通路，因为 `crew.add` 会拒绝来自
其他项目的线程，而 Captain 只在自己的项目里创建线程。编队线程请示自己的
Captain，Captain 再请那个项目的 Captain 创建并持有这条线程，结果沿原路返回。
对接受方的 Captain 来说，这个请示就是工作：它把线程建进自己的编队、布置
简报并返回结果。只有当那个项目没有 Captain 时，编队线程才自己创建线程，并
把新线程的代码记在这项工作的 issue 上，让线程仍然找得到。编队线程之前已在
其他项目创建的线程也走同样的路：它把代码报告给自己的 Captain，Captain 请
那个项目的 Captain 收养这条线程，代码记到工作的 issue 上。

为什么：曾有一条编队线程直接在别的项目里创建了线程。那条线程游离于所有
编队之外，没有 Captain 给它布置简报、跟踪它或归档它。

**先收尾再开工。** 只要一个仓库的队列里还坐着超过 10 个已完工的 PR（绿灯、
已评审、只等合并），Captain 就不在该仓库启动新的修复线程。它先合并或关闭
它们，关闭只按已落地、已被取代或已放弃三种口径
（[不留孤儿工作](#no-orphaned-work)）。严重热修不受此限：安全、数据丢失、
main 变红或安装损坏。为什么：等待中的完工 PR 会过期、会冲突，而每条新修复
线程都往一个没人清的队列里添数。

## 不留孤儿工作

一条所属线程已被归档的 PR 或 issue，就没人能被它唤醒了。CI、评审和合并只
唤醒开出 PR 的那条线程，而笔记里"等 X 发生就启动后继"兑现时也没有任何机制
唤醒任何人。2026 年 11 月，gbrain 的队列部分因此涨到 220 个 open PR：八列
列车和一个已完工的特性干等了 1 到 8 天没人管，过期、冲突，渐渐像一堆垃圾。

- **绝不归档持有 open PR 的线程（R91）。** 线程留下——哪怕闲置——直到它
  开出或携带的每条 PR 都合并或关闭。必须推进的工作先把后继启动起来，后继
  订阅每一条 open PR（[/runaway-stopper 的后继简报](https://github.com/garrytan/gstack/blob/main/runaway-stopper/templates/successor-brief.md)
  在轮换时就是这么做的），旧线程同时保留：后继的存在绝不构成"归档一条带着
  open PR 的线程"的理由。暂时不需要后继时，Captain 自己接手这项工作，在
  分配给活跃线程的 issue 上写明触发条件。
- **时钟跟着工作走。** 后继简报要列全旧线程持有的每一项等待、侦听、webhook
  和自动化，而不只是它的 PR；旧线程取消自己的那些之前，后继要逐项注册并
  确认，因为归档线程可能暂停它的自动化。持有截止期限的线程每次唤醒都检查
  自己的等待，因为别的唤醒可能永久终结一次定时等待；无人值守机器上的付费
  运行要在链条末尾自己收集结果，而不是指望之后的某次唤醒。三个编队这样
  丢过工作：一次归档暂停了一个一次性自动化；被其他唤醒终结的定时等待再没
  回来；一次迟到了约七小时的唤醒让 VM 回收器收走了一次运行的台账。
- **归档走检查。** 归档任何编队线程之前，把它持有的每个 open issue 转派给
  活跃线程或关闭，然后用下面这段程序归档。它读线程及其 open issue，运行
  `gstack-archive-check thread`，只在退出码 0（`ARCHIVE_CHECK: clean`）时
  归档。检查会从 GitHub 重读线程持有的每条 PR，任何一条还开着、或有一个
  处于工作状态的 issue（除 Backlog 或 Needs you 之外一切打开状态）仍挂在
  线程上，它都拒绝。它失败即关闭：过期、截断或不可读的读取、失败的 gh 读取、
  以及 `OPEN`、`CLOSED`、`MERGED` 之外的 PR 状态都一样拒绝
  （[troubleshooting](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#archive-reads-stale））。
  每次运行都会打印一份交接存根（每条 open PR 的分支、head 及该 head 的 CI，
  加上 open issue 清单），可直接贴进后继简报。issue 清单超过一页时，把每页
  都读进 `issues`。

  ```js
  const code = "PROJ-123";
  const [thread, issues] = await Promise.all([
    tools.thread.get({ thread_id: code }),
    tools.issue.read({ assignee: code, status: "open" }),
  ]);
  const file = `.gstack/tmp/archive-check-${code}.json`;
  await tools.capy.write({ path: file, content: JSON.stringify({ read_at: new Date(await now()).toISOString(), thread, issues: issues.text }) });
  const check = await tools.capy.bash({ command: `. <GSTACK_LAUNCH_FILE> && gstack-archive-check thread --thread ${code} --reads ${file}`, description: "Checking the thread before archiving" });
  if (check.exit_code !== 0) return check.output;
  await tools.thread.archive({ threads: [code] });
  return check.output;
  ```
- **触发条件绝不只活在笔记里。** "X 发生时后继接槽"这样的行要写在活跃线程
  持有的 issue 上，绝不能只写在 NOTES.md 里。
- **扫孤儿。** 每次 Captain 读取编队的唤醒，加上下面的每日 issue 清扫，都
  要列出所属线程已归档的 open PR、没有活跃所有者的 issue、以及 5 天没有
  结论的外部 PR，并逐条重新指派。没有任何东西因为"老了"而被关闭。
- **关闭只按已落地、已被取代或已放弃。** 编队 PR 的关闭只有三种口径：已
  落地（链接合并提交）、已被取代（链接替代品）、已放弃（引用决定，尝试被
  搁置时链接记录：[先写下来再搁置](#write-it-up-before-you-shelve-it)）。
  其他一切都算待抢救：由活跃所有者把它重建到当前 main 上，队列长时排在该
  区域的下一波。"又旧又冲突"是所有者离开后完工工作的常态模样，不是关闭
  它的理由。PR 的年龄按 `createdAt` 算：机器人会碰每条 PR，"最近更新"
  说明不了任何事。

## 先写下来再搁置

当一次尝试以失败、搁置、砍掉、null 或"现在不做"收场（一个实验、一条评测
分支、一个原型、一条被放弃的 PR），车道要先写一份简短记录，格式出自
[docs/shelved-attempt.md](https://github.com/garrytan/gstack/blob/main/docs/shelved-attempt.md)：
收获、什么管用、什么没用（带数字）、为什么搁置、什么会让它重开、数据在哪、
哪些没做、我们这边哪里出了错，以及成本。每一次关闭都链接它：issue 的
Canceled 评论、PR 的关闭评论、车道的报告，以及"Why null?"判定。归档前，
`gstack-archive-check thread` 会为每条未经合并就关闭的 PR 打印一行 `NOTE:`；
当那次关闭是一次搁置时，核对记录是否已链接。

## 保持 issue 整洁

issue 展示编队真正在做什么，所以让它们保持真实：

- 归档线程之前，把它持有的每个 open issue 转派给后继或 Captain，只关闭
  已完成的；只要还有一个处于工作状态的 issue 挂在线程上，
  `gstack-archive-check thread` 就拒绝归档，并把 Backlog 与 Needs you 的
  issue 列成备注供你转派（[不留孤儿工作](#no-orphaned-work)）。
- 每次唤醒，让你碰过的每个 issue 保持准确：状态、指派人和链接。
- 没人会去做的未指派 Todo 进 Backlog。
- 评审或 /gstack-ship 遗留的推迟发现绝不开 issue：它们留在 PR 的发现清单
  或其 `## Deferred findings` 小节里，PR 合并时仍未处理的随之关闭。真有人
  会做的后续工作，开一条 issue 并指名所有者。
- 每日清扫把 Backlog 之外、指派人已归档的 open issue 转派给活跃所有者
  （[不留孤儿工作](#no-orphaned-work)），并把无人碰过 2 天、指派人闲置且
  没有 open PR 的 issue 关闭、转派或挪进 Backlog。所属线程已归档的 open PR
  也一并重新指派，且绝不因"老了"而关闭。
- 清扫会跳过指派给人的 issue（比如一件在等所有者的请示），以及一个 Waiting
  状态、且用 blocked-by 链接或带日期的评论写明自己在等什么、而那件事仍开着
  的 issue。

目标：Overview 的 In progress 计数约等于工作线程数加上等待合并的 PR 数。

## 先规划再建造

要建造东西的车道先规划。会话开始安装检查之后的第一个动作、在任何产品代码
之前，是对其简报跑一次 `/autoplan`，规模按工作量定。全新应用是例外：它跳过
`/autoplan` 的评审链，改用一份获批的单页计划，写明所有者第一天会做的头五件
事，并在展开成更大的多线程建造之前，先用至多 $250 和 3 条线程证明其中一段
能跑的切片
（[first-use-check.md](https://github.com/garrytan/gstack/blob/main/docs/first-use-check.md#new-app-slice)），
并在所有者试用之前用 `gstack-first-use` 检验（见下）。bug 修复不需要计划。
完整运行按顺序过各阶段：先 CEO，再设计，再 DX，再工程；设计和 DX 只在范围
包含它们时出现。bug 修复没有计划评审，特性走精简运行（都在下文）。在 Capy
上，无人值守循环是 gstack 检出里的 `autoplan/DRIVER.md`。车道中途接手简报
未点名的新功能时，先给它单独做规划和单独请示，然后才建造。在规则文件里，
这是[模板](https://github.com/garrytan/gstack/blob/main/captain/templates/CREW.md)的第 24 条；在该规则上线前自家规则已占用了 24 的编队，
按名字引用本节。

**车道送什么。** 计划与其门禁用项目外的人也能跟上的大白话写：改什么、为何
是现在、这次变更做什么、花多少钱、车道选哪个，以及带字母编号的请示行列出
选项（[请示格式](#the-ask-format)）。`gstack-owner-brief render --captain --out <run dir>`
从计划的 `## ELI5`、`## Before → after`、`## Why it matters`、
`## What caused this work` 和 `## Big decisions` 各节打出这些（同时存进
`gate.json` 的 `eli5`，这样 `gstack-gate render` 开场就是它们），附成本行
（`GATE_SPEND:`、`GATE_REC_COST:`）和给控制器的最后一行；缺任何一节的计划
以 `CAPTAIN_BRIEF_INCOMPLETE` 退出，车道补上该节重新渲染
（[capy/skill/gstack/captain.md](https://github.com/garrytan/gstack/blob/main/capy/skill/gstack/captain.md)
§ 3 列了清单）；答案会重开评审的门禁（`GATE_WILL_REOPEN_REVIEW: yes`）以
`CAPTAIN_BRIEF_WILL_REOPEN` 退出，车道先改计划，只有真正的产品分叉才传
`--allow-reopen`。车道把它整份送出，作为 needs-you 报告，此时什么都不建。

**控制器中转什么。** 一条以下文形状 B 发给所有者的请示，选项用[请示格式](#the-ask-format)："do it"（采纳全部推荐，含计划变更、全范围、含后续项）
是默认值；点名选项（如 "A2"）则改选该项。按初稿原样执行的计划永远不是
默认值。

**建造门禁。** 只有当所有者的话经控制器返回、并被应答进运行记录
（`gstack-autoplan answer --out <run dir> --gate-rev <n> --reply <tokens> --by agent:<thread> --owner-reply "<their words>"`）、
每条已接受的计划变更都已并入（`revise`）、每个重开的阶段都已完结、运行报告
`APPROVED`（`export` 后 `status=complete`）之后，车道才开始建造。一个应答
过的门禁若仍打印 `PLAN_AMEND_PENDING` 或 `REOPENED:`，就不是一份完成的计划；
一条单独导入的审批行也不算完成。之后某次门禁修订若无新增问题，用所有者
已记录的原话应答并标注 `CARRIED:`；那是所有者的话，不是新的请示
（[carry-forward](https://github.com/garrytan/gstack/blob/main/docs/unattended.md#carry-forward)）。

**记录。** `gstack-approvals import --autoplan <run dir> --by "<owner>"`
（PR 叠放时加 `--stack <b1,b2,...>`）写入审批行（日期、请示内容、所有者
原话、作为中转方应答的车道、覆盖范围；用 `--words-by agent:<id>` 应答的
门禁，在该 agent 名下列为它自己的决定，不算所有者原话）；`gstack-approvals render`
把它放进报告和 PR 正文。在给 PR 编组之前，控制器把该行的原话与 `gate_rev`
同自己中转的请示、带回来的回答对照；对不上的行不算 READY（形状 A）。简报
的完结行写明该行。READY 块以 `PLAN:` 行携带已解析的计划；
[READY 模板](https://github.com/garrytan/gstack/blob/main/captain/templates/READY.md)
在该行缺失、写着 `warn`、或指向的不是简报 `Plan:` 行那份计划时拒绝。

**豁免。** 只读车道（分诊、研究、测量、一个评审声音）、每日不稳定修复轮的
修复、槽位打戳、只涉及 CHANGELOG 的冲突解决，以及在控制器书面授权下重新
钉定的规模或预算上限，都不需要计划。两类修复同样豁免：S1 紧急（安装或升级
损坏、main 变红、安全漏洞），以及来自一份已诊断且已审计的问题清单的修复
——那份清单就是计划。其他任何 bug 修复也豁免（R65；简报原因写
`bug fix (R65)`）：`gstack-autoplan next --kind fix` 打印
`AUTOPLAN: not needed (bug fix; R65)` 且不写任何东西，PR 携带 bug 的证据
——当前 main 上的复现，或先写出的失败测试。特性走精简运行 `--kind feature`：
一位评审者对照简短的 CEO 与工程检查清单（范围包含时加设计和 DX），把计划
与草稿代码放在一起读，而不是用那些评审技能自己的方法；一次门禁修订，无
carry 检查（docs/unattended.md）。`--full` 按区域恢复阶段、每阶段两个声音，
各自仍从一份简短简报出发（原生那个还会拿到该阶段的检查清单）。

**何时升级到 `--full` 或先讨论。** 例行特性走 `--kind feature`（Capy 默认）。
计划触及高风险区域（钱、计费或支出上限；认证或权限；机密或凭据；安全边界；
用户数据、存储或迁移；合并或发布门禁——对应
[review-policy.md](https://github.com/garrytan/gstack/blob/main/docs/review-policy.md)
里的风险类别）、横跨多区域的架构重写、或引入单向门（默认值翻转或信任姿态
变更）时，升级到 `--full`。控制器在简报里点名 `--full`（例如
`Plan: required (--full)`）；车道在通读代码库时自己撞上这类触发条件的，就
自行升级到 `--full`；若 `--out` 里已初始化了精简运行，就用 `--full` 另起一个
新的 `--out` 目录（给已有的精简 `--out` 传 `--full` 仍是那条精简运行，因为
`gstack-autoplan next` 只在新建 `run.json` 时才应用 `--full`），并在接受其
门禁前确认替换运行确是 full。从 `--full` 降回 `--kind feature` 需要控制器。
在 Capy 之外，`gstack-autoplan next` 在未传 kind 时默认 `--full`，例行特性
要显式传 `--kind feature`（bug 修复传 `--kind fix`；全文档计划自动检测
`--docs-only`）。当问题陈述、目标用户或产品方向仍悬而未决——一个有多种
合理解释的模糊需求、一个策略分叉、或一个尚无明确目标的新产品区域——先和
所有者交互式开局（用 [`/office-hours`](/skills/#office-hours) 框定问题、挑战
前提，或用 [`/plan-ceo-review`](/skills/#plan-ceo-review) 锁定范围与产品
方向），再写车道简报、派出无人值守的 `/autoplan`。编队可以在自己的规则
文件里附带所有者原话与日期增加豁免；不能删这些。简报写明适用哪一种：
`Plan: required | approved: <run id or approval row id> | exempt: <reason>`，
这样已批的计划不会被规划两遍，豁免工作也不必干等请示。车道把该行抄进
PR 正文（`gstack-approvals render --plan "<line>"`，放在 `## Approvals`
之下），`gstack-ship-queue ready` 打印 `PLAN:` 并记录进 READY 笔记
（[docs/ship-policy.md](https://github.com/garrytan/gstack/blob/main/docs/ship-policy.md#plan-record)）：
`approved:` 的 run id 或行 id 必须能解析到所有者原话，绝不能是车道自己应答的
门禁；`exempt:` 的理由必须出自这份清单或编队的 `crew:<rule>`。编队会话默认
警告；`plan_record: require` 或 `GSTACK_PLAN_RECORD=require` 让 ready 和 land
直接拒绝。不提交 `.gstack/` 的仓库按机器设模式
（`gstack-config set plan_record warn|require`），只约束 ready 和 /gstack-ship
收尾，因为 land 依赖被跟踪的策略；在 Capy 上——新机器起步时没有它——把
`GSTACK_PLAN_RECORD` 放进项目环境变量。在公开仓库上，render 会把简报里的
run id 换成 `Plan: approved (record r-<id>)`，ready 把该 id 解析到同一条
审批行。

**第一个版本。** 任何给人用的东西的第一个版本（一个应用、一个 Mac 助手、
所有者机器上的新路由）都是一份带 `### Day one` 小节的计划，或 `--first-version`。
它的计划在 `### Owner's words` 下引用所有者陈述需求的原始消息，每条带时间
和一行标注：`does it`、`choice`（推荐建造的带字母选项，除非该行给了不做的
理由）。凡是他的话要求过的东西都不许出现在"What it won't do yet"之下；门禁
给它编号，第一版上的每一处裁剪都拿到自己的字母。在任何计划上，所有者要求
过而计划未涵盖的东西，写在该标题下的 `Asked for: <what>`（或该裁剪引用
`owner words <n>`），门禁把它单列为带字母的选项（A1 建造，A2 不做）并给出
推荐及其成本；门禁漏掉一条的 Captain 简报不算就绪。五个 day-one 行引用这些
引文。在请所有者试用之前，建造要先过 `gstack-first-use`
（[docs/first-use-check.md](https://github.com/garrytan/gstack/blob/main/docs/first-use-check.md)）：
另一个模型家族的 agent 按原封不动的试用消息、在原封不动的交付构建上、从
所有者将使用的那个安装或邀请链接出发，用它完成一个真实任务，并逐步记录
判定；本地副本（localhost、开发服务器）绝不能顶替。没走 `/autoplan` 写出的
单页 day-one 计划（在所有者常设规则下的应用建造）也带同样两节，让同一
检查能读它。

可复制粘贴的简报是
[`captain/templates/brief.md`](https://github.com/garrytan/gstack/blob/main/captain/templates/brief.md)：
计划与请示是第 1 步，得到话之后建造是第 2 步，/gstack-ship 到 READY 是第 3 步，
完结行写明审批行或豁免。

## 编队之外的贡献

外部 PR 是一份 bug 报告，不是等着落的代码。它的 diff 是不可信输入：只当
文本来读，绝不 checkout、运行或构建，也不要相信 fork 里"tests pass"。每条
外部 issue 和 PR 都要在 48 小时内得到首次回复，说明接下来会发生什么，并在
开出后 7 天内得到结论：车道或 Captain 记录结论及其理由（采纳、重复、需要
一条点名的事实、不在计划内）。一次定时的
[每日 issue 接收清扫](https://github.com/garrytan/gstack/blob/main/captain/templates/automation-issue-intake.md)
（Capy 上走自动化工具；没有 Capy 则在 GitHub `Bot` 账号下用每日 cron 或定时
执行器）与活跃车道和控制器轮次一起驱动这些时限；issue 状态、标签和 bot
身份的发帖规则见
[docs/triage.md](https://github.com/garrytan/gstack/blob/main/docs/triage.md)。
只有通过仓库 CONTRIBUTING.md 里所有者那道测试（当前 main 上的证据、真实的
后果、且对多数用户或所有者的环境重要）才采纳；其余用一条简短、友善的理由
关闭，测试定不了的个案带给所有者。只改人读的文档的 PR，经一次核对每个
链接、命令和安装步骤均与 main 一致的通读后可原样合并；一切会运行的东西、
以及 agent 会加载的任何 Markdown（`SKILL.md`、`AGENTS.md`、`CREW.md`、
提示词）都不算这里的文档。其余一切，编队车道都从当前 main 重写，配上自己
的评审与测试；一笔 plainly 正确、约 40 行以内的修复（只算修复本身，不算
测试）即使收益很小也照收，每个仓库每天至多一笔这样的 PR。PR 正文和
CHANGELOG 片段署名致谢贡献者，`Co-authored-by` 只放在原样保留其行的提交上。
除纯文档情形外，任何贡献者的提交都不进入树。重写落地时，在他的 PR 上致谢
并附链接，然后关闭 PR；以 `capy-ai[bot]` 经 `tools.pr.comment` 发帖，绝不
用 `gh pr comment`、`gh issue comment` 或 `gh api`（`gh` 以所有者身份运行）。
不落地就关闭外部贡献不需要请示：上面那道测试说了算，只有测试定不了的个案
才去找所有者。只有惯犯作者才被限制 3 条 open PR：30 天内 3 条或更多 PR
未被采纳即关闭、四条里采纳不足一条、且最近 90 天没有任何一条被采纳（合并
或重建）；关闭超额 PR 的备注写明，只要有一条被采纳限额即解除。这套步骤在
仓库里的正式表述是
[CONTRIBUTING.md](/contributing/#how-a-contributors-pr-lands)。

为什么：所有者，2026-11："i want us to rewrite / run our own review on all
bug fixes because i don't trust contributor code!"

## READY 契约

字段表在 `/captain` 技能里；块的形状、可选行和拒绝清单在
[READY 模板](https://github.com/garrytan/gstack/blob/main/captain/templates/READY.md)。
简版：pin 是完整的 40 字符 head SHA；每项必需检查在该 head 上绿灯；预门禁
对该树通过；`SHIP_RECEIPT: pr=<n> head=<pin>` 由 /gstack-ship 写在该 pin 上；
筛检选择连同理由一并写明；不稳定用例已在台账里；CHANGELOG 条目在
`## [Unreleased]` 之下、版本文件与 base 的版本一致；车道声明 head 已冻结；
`Unverified:` 行列出车道没有亲自核验的每一条声明（一次超时的本地测试、一次
跳过的付费运行、一个模型报出的数字、一条建立在没人测过的假设上被搁置的
评审发现），或写 `none`。`Failed or skipped:` 与 `Also changed:` 行逐一
点名失败或未运行的每项检查、用例或步骤，以及 PR 触及的每份配置、CI 或
范围外文件，或写 `none`。绿的 PR 页面不是 READY。廉价的测试层不是合并
证据。控制器拒绝缺任何一项的块，把车道打回去，绝不进列车。契约变更时
（新的必需行、新的检查名、新的回执），变更之前取的每份 READY 都算过期：
车道在同一 pin 上重跑 `ready` 并送出新块；控制器不给早于变更的任何东西
编组。`Unverified:` 行是唯一例外：缺了它，控制器在后续消息里索要，绝不
因此拒绝或作废 READY，车道也既不重跑 `ready` 也不重跑 /gstack-ship。同样
的例外覆盖缺失的 `Failed or skipped:` 或 `Also changed:` 行：控制器在后续
消息里索要，绝不因此拒绝或作废 READY。

### 车道 READY 前的 /gstack-ship 序列

每份 READY 都来自对分支在待 READY head 上的一次 /gstack-ship 运行，推送之后
也要重新 READY。在 Capy 上无人值守跑得通的序列（第 3 到 8 步在 /gstack-ship
内进行；第 1、2、9、10 步是车道自己的）：

1. 以 ship 用途安装（在项目目录执行 `bash scripts/install.sh --for ship`；
   只为规划的安装不放行 /gstack-ship）。
2. 先推送最终 head。下文一切绑定到它；之后再推送会让回执、预门禁记录和
   评审绑定全部过期。
3. 用打印出的 `GSTACK_LAUNCH` 环境变量（无人值守会话种类、状态根目录、
   Capy 旗标）启动，按 Capy 适配跟随 ship/SKILL.md：接受每个推荐选项，
   让同意与门禁保持待定，绝不在运行内推送或合并。
4. 在未动的树上预门禁：先 preflight，机器小就把测试层放到远程执行器；
   用这个 head 自己的绿 CI 运行 URL 清掉 macOS 和 Windows 车道。此后绝不
   再跑裸的 pregate（它会重置 regen 检查）。
5. 评审：铸造 token，只读跑完两轮，把两轮 finish 掉，让评审日志绑定当前树。
6. 文档审计：只读快照文档候选，记录已审定的章节。
7. 正文与回执：撰写 PR 正文（What changed、Why、Blast radius、Approvals
   在 Capy 上置顶），把 ship 回执写进去，发布正文与标题。
8. 终端行：`gstack-ship-receipt result --pr <n>` 打印
   `GSTACK_RESULT: skill=ship status=complete`。`SHIP_PAUSED: base-red …`
   加 `status=incomplete` 意味着第 5 步已证明那些失败是 base 自己的
   （[base_red](https://github.com/garrytan/gstack/blob/main/docs/ship-policy.md#base-red)）：
   车道在等待，不是失败。它把 `gstack-base-red wait --pause <file>` 注册为
   后台操作，告诉控制器是哪些用例挂住了它，`BASE_GREEN` 后运行
   `/gstack-ship --resume <record>`；条件回执上不发 READY，带 `gates` 的
   列车除外（[其他仓库的合并列车](#merge-trains-for-other-repos)）。
9. READY：`gstack-ship-queue ready --pr <n> --pregate <pregate.json> --screen|--no-screen`；
   送出打印的块。/gstack-ship 打印出回执后车道就运行这一步，见下。
10. 槽位召唤之后，打戳提交保留 pin 的回执；用同一份回执重新 READY，不跑
    第二次 /gstack-ship。

车道在自己的线程里自己跑 /gstack-ship：按 `ship/DRIVER.md` 的阶段一次一个
调用，每位评审者都作为车道自己的子 agent 启动。它绝不把 /gstack-ship 交给
子 agent。gstack 对"没有车道级线程的 /gstack-ship"的试用（GST-3003，30 组
全新线程上的配对运行，只测评审与修复阶段）没有发现成本或捕获率上的明显
差异；其结论建立在一个评分裁定上，所有者选择去掉这一层（A1，2026-11-22）。
带着大上下文进入 /gstack-ship 的车道未被测量。每项 READY 职责都有唯一
责任方，`train build` 才不会因为没人跑某一步而以 `QUEUE_NOT_READY` 拒绝
pin：

| READY 职责 | 责任方 |
|---|---|
| ship 回执（`SHIP_RECEIPT:`）与 `PREGATE:` 行背后的预门禁记录（第 4、7、8 步） | /gstack-ship |
| 在该 pin 上运行 `gstack-ship-queue ready --pr <n> --pregate <pregate.json> --screen\|--no-screen`，其笔记推到 origin `refs/notes/gstack-trains`（第 9 步，在车道机器上、即 /gstack-ship 跑过的那台） | 车道 |
| 决策轨迹审计与 READY 的 `Attention` 小节（编队保存轨迹时）（[unattended.md](https://github.com/garrytan/gstack/blob/main/docs/unattended.md#the-decision-trail)） | 车道 |

/gstack-ship 打印出回执后，车道把 PR 的检查与评论读一遍，运行 `ready`、
审计自己的轨迹、写好 `Attention` 并送出 READY。以 `SHIP_PAUSED: base-red`
收尾的运行改走第 8 步：车道注册 base-red 等待、告知控制器、不发 READY。
从那时起车道照旧处理 PR 的事件：红检查、人工评审、第 10 步的槽位打戳与
重新 READY，以及任何回执沿用。/gstack-ship 运行期间落下的红检查，等
/gstack-ship 跑完再处理，不在运行中途修。Capy 上的操作细节在
[gstack 技能](https://github.com/garrytan/gstack/blob/main/capy/skill/gstack/SKILL.md#plan-approve-ship)里。

已评审分支之下 base 移动时，把它 merge 进来；绝不 rebase。一次 merge 若让
分支自己的行、文件模式与符号链接目标逐字节不变，视为已评审，回执经
`gstack-ship-receipt carry` 沿用（HEAD 处预门禁，不重跑评审；合并后 head
上的 CI 就是检查）。一次把 main 的改动拼进已评审 hunk、或在同一位置重排了
分支插入行相对 main 顺序的 merge，要接受 `RECEIPT_CARRY_SCOPED_REVIEW` 要求
的那一位定点评审者——直接执行、不算一轮评审；一次其解决改动改了分支自己的
行、文件模式或符号链接目标的 merge，需要全新的 /gstack-ship。rebase 只有
落到回执已覆盖、且产品 diff 相同的树上才能沿用；其余 rebase 都是完整
/gstack-ship
（[ship-policy.md](https://github.com/garrytan/gstack/blob/main/docs/ship-policy.md#receipt-carry)）。
控制器绝不要求车道 rebase 一条已评审的分支。

## 清空队列

完工却没合并的 PR 会过期：main 从它下面移走、冲突出现、它的车道闲置。
2026-11-22 那天，gbrain 有 22 个在等、gstack 有 21 个，gstack 的一批被一个
过期的 land 锁拖了几个小时。仓库所有者当天的裁定：现在就修，并建立常设
流程让它不再积压——这个项目如此，每个其他编队也如此。所以每个落 PR 的
Captain 都在每次唤醒时清点自己的队列，并在积压之前清掉。

**每次清扫和常驻唤醒都清点。** 在你落 PR 的每个仓库、从其检出里运行
`gstack-ship-queue count`。它打一个 gh 调用，打印一行 `QUEUE_COUNT:`（多少
PR 已完工、多少已等 24 小时以上、最久的等了多久），然后每条 PR 一行
`FINISHED:`，最久的在前。一条 PR 算完工的条件：由我们自己的人开出
（garrytan、capy-ai 或 garrytan-agents；别的仓库用 `--authors a,b`）、指向
base、不是草稿、GitHub 未报告冲突、且最新提交上的检查全绿。它的等待从该
提交算起。

**`DRAIN:` 行意味着本轮就清。** 完工 PR 超过 6 条、或有 PR 已等 24 小时
以上时，count 打印它。先清队再开新活：

1. 落掉每条已有已验证 READY 的 PR（[direct land](#direct-land-merge-direct)）。
2. 其余的分流进下面两条车道。
3. 给每个闲置所有者一行话的下一步：在 head 上跑 /gstack-ship、`ready`、
   合并 main 并解决冲突，或"进第 N 批"。线程已消失的 PR 换新所有者
   （[不留孤儿工作](#no-orphaned-work)）。

**车道 1：低风险 PR 独自落地，用它自己的绿 head。** main 移动时既不重
merge 也不重测，前提是仓库已通过一次计时的
[回滚演练](https://github.com/garrytan/gstack/blob/main/docs/ship-policy.md#revert-drill)。
此后 main 若变红，30 分钟内回滚元凶。低风险指不触及：迁移、依赖、CI、
安全、用户数据、钱，或任何会翻转的默认值。演练通过之前，仓库继续在过期
base 上重测（`land.merged_checks`、`land.merged_ci`）。

**车道 2：高风险 PR 按 3 到 6 条打包落地。** 从同一区域挑 PR。一条集成者
车道把它们的分支从 main 合并成一个 bundle 分支，开一条 PR 点名每一条；该
PR 得到一次 /gstack-ship（一轮评审）、一次完整 CI 和一次落地。某一部分
失败的 PR 退出打包、回到其所有者手里，其余落地。每条被打包的 PR 以"已在
bundle 落地"口径关闭。bundle 活到落地为止：绝不要常设的合并分支——一条
坏 PR 就能毒死它。

**廉价层的绿永远不是落地证据。** 只有每项必需检查都在精确 head 上通过
（CREW.md 的 `REQUIRED_CHECKS`）才落地，与任何一次落地相同。

**过期的 land 锁不再卡住队列。** `land --pin` 会接管 land 已退出或已过期的
锁并记录在案
（[land 锁不会过期](https://github.com/garrytan/gstack/blob/main/docs/ship-policy.md#land-lock)）。
一条说 land 仍在运行的 `QUEUE_LAND_LOCKED` 意味着等它。

## Direct land（`merge: direct`）

base 策略设为 `"merge": "direct"` 时，没有列车、槽位召唤和打戳提交。每条
PR 在它自己的绿 head 上合并，版本在发布时设定
（[ship-policy.md](https://github.com/garrytan/gstack/blob/main/docs/ship-policy.md#land-direct)）：

1. 车道：/gstack-ship，然后在钉定的 head 上 `gstack-ship-queue ready --pr <n> --no-screen`，
   再向 Captain 发带该 pin 的 READY。PR 携带 `changelog.d` 片段，不动
   VERSION、`package.json` 版本和 CHANGELOG.md。
2. Captain：`gstack-ship-queue land --pr <n> --pin <sha>`（base 策略列出
   `land.merged_checks` 时加 `--allow-repo-commands`，让过期 base 能跑它们）。
   它用 `--match-head-commit` 合并、检查 main 的树并写一条 land 笔记。同一
   段程序里，`MERGED` 之后在仓库根目录运行 `gstack-archive-check landed --pr <n>`
   （`.gstack/plain-titles.json` 缺失、无效或为空时以 `ARCHIVE_POLICY_UNREADABLE`
   拒绝，什么都不关）。对每行 `ISSUE_CLOSE: <code>`，用 `tools.issue.read`
   读该 issue。仅当该评论链接本 PR、不链接其他 open PR、且没有 open 的子
   issue 时，才带评论移入 Done；已 Done 的跳过；否则保持打开并评论原因。
   报告已关闭、跳过和失败的代码。部分运行之后，用 `tools.issue.read` 对账
   并重跑：已 Done 的代码会被跳过。已落地 PR 的线程在其 PR 全部不再 open
   之前保持不归档（R91）；届时经[该检查](#no-orphaned-work)归档。
3. 发布：每次常规 stable 切版之前（周一与周四，14:00 UTC），以及落地一条
   片段带 `important:` 的 PR 的同一轮（READY 写着 `rides the daily cut`；
   [release-cut.md](https://github.com/garrytan/gstack/blob/main/crew/docs/release-cut.md#the-daily-check)），
   Captain 运行 `gstack-release-stamp open`，等发布 PR 的检查，然后用
   `gstack-ship-queue land --pr <n> --pin <head>` 落地它（`release/<version>`
   head 不需要 /gstack-ship 回执或 READY 笔记）。切版随后给新版本打标
   （[ship-policy.md](https://github.com/garrytan/gstack/blob/main/docs/ship-policy.md#release-stamp)）。

每个拒绝码怎么办（除非码本身说明，否则什么都没被合并）：

| 码 | 谁处理 | 动作 |
|---|---|---|
| `QUEUE_LAND_STAMPED` | 车道 | 运行打印出的 `git checkout $(git merge-base origin/main HEAD) -- …`，保留片段，提交，/gstack-ship 并重新 `ready` |
| `QUEUE_LAND_PIN_MOVED` | 车道 | 在新 head 上 /gstack-ship 和 `ready`，新 READY |
| `QUEUE_RECEIPT_MISSING` / `QUEUE_RECEIPT_STALE` | 车道 | 在 pin 上 /gstack-ship |
| `QUEUE_NOT_READY` | 车道，或 Captain | 无 READY 笔记：在 pin 上 `ready --pr <n> --no-screen`；`merge: train`：走列车；PR 已关闭或改靶：照说明办 |
| `QUEUE_LAND_CHECKS` | Captain，然后车道 | pending：`gstack-pr-wait <n> --until green` 后重跑；red：退回车道（不稳定用例按第 16 条重跑）；missing：在该分支上触发工作流 |
| `QUEUE_LAND_MERGED_CHECKS` | Captain，然后车道 | 消息说这些检查改的文件是 land 的 git/gh 调用读过的：挂起，先什么都别退回车道；把每个点名的路径从可信副本恢复，用 `land --pr <n> --pin <sha>`（不带 `--allow-repo-commands`）释放锁，并查明检查为何往那里写。否则是 `land.merged_checks` 的命令失败，或 `land.merged_ci` 的运行变红，发生在 pin 合上 main 之后：不稳定用例重跑一次（第 16 条；红的 `land.merged_ci` 运行是 `gh run rerun <id>` 然后落地，因为 land 复用那次运行），否则退回车道，由它合并 main（第 19 条）、修复、/gstack-ship、`ready`、新 READY（[troubleshooting](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#queue-land-merged-checks)） |
| `QUEUE_LAND_NOT_CLEAN` | 车道，或 Captain | `CONFLICTING`，或 pin 在过期 base 上与 main 顶端冲突：车道合并 main（第 19 条）、/gstack-ship、`ready`；`UNKNOWN`：过一分钟重跑 |
| `QUEUE_TRAIN_FROZEN` / `QUEUE_LAND_LOCKED` | Captain | 先完成修复或等持锁者。land 已退出或过期的锁会被它自行接管；它拒绝的锁会说明原因：land 仍在运行（等待；卡死则停掉它点名的进程）、别的机器的 land（按它打印的过期时间重跑，或确认那台 land 已停止后 `--break-lock`）、或一次刻意保留（按 `LOCK:` 行的说明释放） |
| `QUEUE_TRAIN_UNTRUSTED` | Captain | 一个 fork head；在编队分支上重写 |
| `QUEUE_LAND_UNVERIFIED` | Captain | 已合并，但 main 不是其父提交上的 pin，或 land 检查后 main 又动了、且 `land.merged_checks` 在落地树上失败或缺失：回滚杂散改动或向前修复，并报告 |
| `RELEASE_STAMP_INVALID` | Captain | `release/<version>` head 超出了它的打戳：关闭它，重新 `gstack-release-stamp open` |
| `RELEASE_STAMP_EMPTY` | Captain | 上次发布以来没有片段落地：无物可发 |

## 合并列车

仓库的 `.gstack/ship-policy.json` 带 `train` 块时，gstack 的队列工具驱动列车
（[ship-policy.md](https://github.com/garrytan/gstack/blob/main/docs/ship-policy.md#run-a-merge-train)）。
控制器每列列车走一遍这个循环：

1. `train build --prs <pins> --dry-run`，然后去掉 `--dry-run`：记录、列车
   分支、免费测试、一整轮门禁。
2. `train verdict`：GREEN（运行内重跑救回用例时带 `FLAKY N`）、RED（失败
   两次的用例）或 INCOMPLETE（从未变绿）。
3. 逐槽位按顺序：向车道发[槽位召唤](https://github.com/garrytan/gstack/blob/main/captain/templates/slot-call.md)；
   车道只推送 base 合并与打戳文件；`verify --train`；
   `gh pr merge --match-head-commit`；再 `verify --train`。
4. 每个槽位都合并完后 `train prune`。

在 `changelog_fragments` 之下
（[ship-policy.md](https://github.com/garrytan/gstack/blob/main/docs/ship-policy.md#train-land)），
车道带片段（`changelog.d/<slug>.md`）READY 而非 `[Unreleased]` 小节，没有
槽位召唤、也没有车道打戳，第 3 步是每槽一条命令：`train land --train <nonce> --pr
<n>` 在 [pin, main] 上提交打了戳的前缀 S_i，推送、等检查、合并，并确认 main
恰为 S_i。列车之外，`gstack-ship-queue land --pr <n>` 对单条 PR 是同一个
步骤（[ship-policy.md](https://github.com/garrytan/gstack/blob/main/docs/ship-policy.md#land)）。

红列车：`train bisect` 按红用例对每个前缀二分。被定责的 PR 退出列车、回到
其车道；base 分支本身的红经一次紧急的单 PR 列车向前修复（队列冻结期间用
`train build --repair`，它拒绝 `--urgent`）；全部前缀变绿只换得恰一次原样
重建；其余交给修复车道。一次纯基础设施的普查换得一次重新派发。每个推到
base 分支上的推送都跑一次兜底门禁，发现没有绿列车覆盖的树就冻结队列；一条
精确 head 上的修复 PR 解除冻结。带 `release_gate` 块的策略把每推送兜底换成
每 8 小时对 main 的一整轮门禁，其红色判定扣住 stable 发布而不是冻结队列
（[ship-policy.md#release-gate](https://github.com/garrytan/gstack/blob/main/docs/ship-policy.md#release-gate)）。

**队列长时按波发 PR。** 每个槽位都要付自己的打戳、自己一轮必需检查和自己
的版本，一个接一个。READY 超过 6 条时，`gstack-ship-queue wave plan` 打印
`WAVE_ADVISED` 和按区域建议的 3 到 6 条分组（`train build` 收到超过 6 个
pin 时打印同一行）。控制器请每组最大 PR 的所有者做集成：`wave build` 建出
每条成分原样并入的 wave 分支，集成者跑一次 /gstack-ship 并 READY 这条 wave
PR，它随后只占一个槽位、领一个版本。成分 head 一旦入列即冻结；修复走
集成者，必须改动的成分被剔除（`wave build --wave <nonce> --drop <pr>`）
并回到其所有者手里。wave 落地后，`wave settle` 附链接关闭每条成分。队列
持续很长时，新工作按区域波启动。完整流程见
[ship-policy.md](https://github.com/garrytan/gstack/blob/main/docs/ship-policy.md#wave-prs)。

**每条车道队列里至多一条 open PR。** 一条车道同一时刻在队列里至多一条
open PR。评审跟进或推迟发现搭它那条 PR 或该区域的下一波，绝不另开 PR，
因为每条 PR 都要花一个完整槽位。波开满一天或满员就切，先到先算：等上好几
天的波和一切冲突、并作为整体失败。热修、门禁后的特性、信任或默认值变更
单独发布。这条车道规则在 `merge: direct` 下同样成立。当 PR 开出的速度快于
direct 落地的清队速度、持续一天两天以上时（按日统计开出与合并的 PR 数），
转用波——波需要策略里的 `train` 块。

**槽位 2 及之后。** base 分支已带着早先槽位的戳，在裸 pin 上打戳会让 PR
在 CHANGELOG 上冲突。车道先把 base 合进自己的 pin（预期一个只涉 CHANGELOG
的冲突；用
[ship-policy.md](https://github.com/garrytan/gstack/blob/main/docs/ship-policy.md#run-a-merge-train)
里的 `bun -e` 单行命令 `lib/changelog-check.ts` 的 `mergeChangelogs` 解决，
绝不手解，打戳前 grep 冲突标记），然后重新打戳（restamp 会 stage 它写下的
打戳文件，所以 `--no-commit` 合并后直接 `git commit` 就能保住它们），然后
只提交这次合并与打戳文件。实践中，base 在 pin 取定之后移动过的话，槽位 1
同样需要这次合并。一个多出一个字节的打戳提交，会把它身后每条车道都冻结
在队列里。

槽位打戳 = base 合并、`mergeChangelogs`，以及槽位召唤点名的打戳文件
（CREW.md 的 `STAMP_FILES`；gstack 的是 `CHANGELOG.md`、`VERSION`、
`package.json` 和 `agents-digest/gstack-AGENTS.md`，外加携带该 PR 引入的
`*_KEY_VERSION` 的那个文件——召唤点名时，restamp 把它挪到 PR 自己的行上），
绝不会有第五个：restamp 列出而召唤未点名的文件不算打戳，车道把它留在
外面并在 READY 里说明。restamp 本身绝不动 base 自 pin 的分叉点以来新增的
行——base 合并无论已提交还是已 staged。一条叠在早已 squash 合并的父 PR
上的 pin，在父的 squash 碰过 pin 的行的地方，会在 CHANGELOG 之外冲突，所以
车道对这些文件取自己 pin 的字节（`verify` 按 T<i> 检查树，T<i> 已带着父
提交），而 `mergeChangelogs` 把 pin 对父条目的修改作为门禁完整性修正搬进
pin 自己的条目、对父条目如今已发布的部分。合并后的 `verify` 用与合并前相同
的规则评判 CHANGELOG，所以获接受的 head 绝不会在合并之后又把队列冻结
（[ship-policy.md](https://github.com/garrytan/gstack/blob/main/docs/ship-policy.md#run-a-merge-train)）。

控制器写进 CREW.md 而不是默认继承的选项：squash 还是 merge 提交；车道打戳
还是控制器打戳；门禁前移（槽位 i+1 在槽位 i 合并时对 i 的 head 做门禁）；
严重竞争（同时告诉几条严重车道下一列紧急列车归它，第一个完成的 READY 得到
它；建成的列车内部绝不为槽位竞争）；READY 是否还携带门禁 run id 与树哈希。

### 其他仓库的合并列车

没有 gstack 评测工作流的仓库在自己的 train 块里声明 `gates`
（[ship-policy.md](https://github.com/garrytan/gstack/blob/main/docs/ship-policy.md#train-gates)）：
它自己的 CI 工作流、一台 Ubicloud VM 上的测试命令，或两者。每个前缀都被
门禁把守，红列车无需二分、无需重建即可点名元凶。开启方法：在一次检出里
运行 `train init`，把打印出的块（和工作流片段）经一条 PR 提交到 base 分支，
然后运行 `train doctor` 直到它报告没有发现。

控制器的循环缩短为 `train build --prs <pins>`，然后
`train watch --train <nonce> --land`——它等每个前缀的运行、读判定、按顺序
落地每个可落槽位。车道用 `ready --pr <n> --no-screen` READY；没有筛检、
也没有槽位召唤。因红 base 暂停 /gstack-ship 的车道用 `--base-red --fixer <pr>`
READY，其修复者用 `--fixes-base-red <cases>`，列车把修复者安排在槽位 1。
`train land` 推到 PR 分支（[pin, main] 上的被门禁树）的那次 `update` 提交，
是 CREW 第 14 条"绝不把 base 合进 PR"的唯一例外：它由工具生成、推送前已有
记录、并在 pin 的租约下推送，如同打了戳的列车的打戳提交。同行编队采用此法
从
[captain/templates/merge-train-peer.md](https://github.com/garrytan/gstack/blob/main/captain/templates/merge-train-peer.md)
起步。

## 审批：三种形状

**A. 记录。** 每条车道在自己的报告和 PR 正文里维护一张 `## Approvals` 表，
由 `gstack-approvals render` 渲染：日期、请示内容、所有者原话、谁中转的、
回答覆盖什么、什么还挂着。常设审批按其规则引用；所有者专属保留项永远需要
一次新的所有者请示：产品、UX 或行为决策，明确的所有者设定上限或限制，外部
支出或购买，抬高所有者账户额度，必需的访问权限或凭据，一切发布到仓库之外
的东西，评测/测试通过阈值，评测/测试门禁预算、试用次数或用例种类的变更，
关闭所有者自己的 issue 或 PR，以及一切破坏性或不可逆的操作。把例内工程成本
上不必要的所有者打扰当作工作流缺陷。每条车道配一笔一次性总预算，停下或
请示前审计已有回执、既往发现（含分诊笔记）、CI 和剩余承诺；编队份额内的
例行内部 token/美元调整路由给控制器（份额缺口给工作流/组织编排器），绝不
找所有者拍板。外部 issue 与 PR 到达即分诊、无需请示（见编队之外的贡献一节）。
常设支出是最常见的常设审批：CREW.md 的 `SPEND` 以所有者的日期与原话写明
所有者预先批准了什么（列车门禁、筛检、二分、兜底、聚焦付费用例）及每次
重跑的明确外部/评测上限；越过这条明确的所有者设定上限是一次新的所有者
请示。一条分支的两轮评审之后（`PR_ROUND_CAP`），不再有轮数或修复检查的
授权（GST-3562 第 4 部分），也绝不为再评一轮去找所有者：耐久的分支派发门禁
会机械式拒绝跨 pre-PR 与重试/恢复运行的第三次自动整轮评审
（`HUMAN_DISPOSITION_REQUIRED`）。干净的第 2 轮——或被 `gstack-review-log`
记为 `status: 'clean'`、带有效精确修订证据且规范化的 notes-only 第 2 轮——
正常发布、无需裁定；未解决阻塞发现出现在第 2 轮及之后、第 2 轮之后的代码
改动（`RULED_EDIT`）、或在非 `clean` head 上尝试第三次自动轮（包括未规范
的 `issues_found` 行，如阻塞性推迟或缺 `blocking: false` 的笔记——它们会
挡住回执的 `write`/`verify` 和 `queue ready`，直到处置完成，因为
`buildExactEvidence` 要求 `status === 'clean'`）都需要明确的 Captain/所有者
处置（或挂起）
（[每 PR 的轮数](https://github.com/garrytan/gstack/blob/main/docs/review-policy.md#rounds-per-pull-request)）。
任何未决的非门禁阻塞发现仍需经 `gstack-approvals rule` 记一条 ruled note
（[ship-policy.md](https://github.com/garrytan/gstack/blob/main/docs/ship-policy.md#ruled-notes)；
带 `gate_id` 的门禁发现绝不由 `rule` 关闭，须经 `gstack-approvals gate`
以所有者原话处置，
[门禁处置](https://github.com/garrytan/gstack/blob/main/docs/ship-policy.md#gate-dispositions)）：
按策略，控制器只有在仓库或编队策略明确把裁决委托出去、且不越过所有者专属
边界时才能直接裁定；而越过真实阻塞发现发布是一次引用的所有者审批，以
`--words`、`--by` 和 `--owner-ref` 中转。就今天的 CLI 而言，检出上有
/gstack-ship 运行处于打开状态时（含 `stopped`、`legacy` 与 `unreadable`
的运行记录；
[troubleshooting](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#approval-ruling-run-open)），
`gstack-approvals rule` 强制 `--owner-ref`；运行结束后（`finished` 或
`abandoned`）则不再强制，接受非 gstack 的任意 `--by` 配 `--words`。但控制器
与车道在中转一次引用的所有者审批、以越过真实阻塞项时，即便运行已结束，
仍应传 `--owner-ref`。

**B. 计划请示**（[模板](https://github.com/garrytan/gstack/blob/main/captain/templates/plan-ask.md)）：
前后对比、为何重要、是什么让我们做这件事、几个大决定，以及以下方请示格式
写的"我们需要你做什么"，以"do it"结尾——它按全范围采纳全部推荐。

`gstack-owner-brief render --captain --captain-name "<Captain name>"` 从
autoplan 运行打出它。

**C. 合并请示**（[模板](https://github.com/garrytan/gstack/blob/main/captain/templates/merge-ask.md)）：
带说明的前后对比图、为什么、影响面、Approvals 表，以及证据。Capy 上
/gstack-ship 按这个形状写 PR 正文；控制器的合并报告把关键图内嵌显示。

## 请示格式

给所有者的每一条请示——从计划门禁到合并问题再到摘要——都写得一个五岁孩子
也能跟上：Captain 的名字开头，然后每个决定一行字母项，字母在整张清单内
唯一。

```text
<Captain name>
- A: <code> hit problem <p>, which happens when <h>. We could fix it in these ways: 1) <x>; 2) <y>; 3) <z>. Recommendation: <x> because <why>. A1 to take recommendation.
- B: …
```

推荐永远是选项 1。"do it" 采纳上一张清单里的全部推荐；点名选项（"A2"）
则改选该项。过了 Z，字母往下排 AA、AB，如同表格列名，任何写法都要能读。
`<code>` 是决定所涉及的 issue、PR 或线程。一条没法按此格式表达的请示，还
没到能送出的状态。

字母在不同请示间会重复，所以每条请示的回答行都以自己的选项 id 开头
（`ui-craft-7f2a: do it`、`ui-craft-7f2a: A2`）；携带别的请示 id 的行会被
拒绝，而不是被执行（[choice pages](https://github.com/garrytan/gstack/blob/main/docs/choice-pages.md#choice-pages)）。
对计划门禁，`gstack-owner-brief render --html <file> --out <run dir>` 把
请示写成带"Copy choices"栏的单页；经本人的 Drive 或已发布的预览分享，把他
粘贴的行按原样传给 `gstack-autoplan answer --reply`。

**当所有者必须亲自动手时**（创建 token、批准一次部署、接受邀请、改一个
设置），该行要带事情发生页面的精确链接——一个完整 URL，绝不是
"Settings → Tokens"这种菜单路径——然后是最简措辞的编号步骤：点什么、输什么、
命名成什么、做完回一个什么词。Capy 应用内的页面是唯一例外，因为它没有
稳定链接：改为点名精确路径与字段（"Settings → Integrations → Slack，Channel
字段"）。

```text
<Captain name>
- A: <code> needs you to <action>, because <why>. Open <exact URL>, then:
  1. Click <button>.
  2. Type <value> in <field> and name it <name>.
  3. Reply **done**.
```

## 摘要

`DIGEST.md` 在控制器的每一轮重写：**需要你**（只有所有者能做的决定，按
[请示格式](#the-ask-format)；空着是目标）、**新进展**（落了什么、改了什么，
新的在前）、**进行中**（每条车道、它持有什么、状态、上一份报告的年龄）。
年龄把停滞变成控制器的下一个动作。控制器归档一条线程时，同一轮就把它从
**进行中**移除。

## 每日不稳定修复轮

一次定时自动化每天用
[flaky-pass 提示词](https://github.com/garrytan/gstack/blob/main/captain/templates/automation-flaky-pass.md)
启动一条车道。它读门禁运行的 flake-records 产物和免费套件里重跑过的用例，
每个事件写一行台账，按用例分组，最先修最严重的惯犯，配一条先红后绿的 PR。
它绝不重跑门禁，也绝不碰阈值、试用次数或用例种类。仓库运行 `gstack-flaky`
时，该车道还会读
`gstack-flaky quarantine report --ledger <downloaded ledgers>`，先修即将
过期的隔离条目
（[flaky.md](https://github.com/garrytan/gstack/blob/main/docs/flaky.md#the-daily-flaky-pass)）。
Capy 上用自动化工具创建，按所有者所在时区定时，作为编队内的一条线程运行，
让报告落进 `reports/`。

同一条规则的车道侧：CI 里门禁对凭自身判定失败的用例在同一次运行里重跑
一次（[TESTING_INTERNALS.md](https://github.com/garrytan/gstack/blob/main/docs/TESTING_INTERNALS.md#flaky-reruns)）；
通过记为带 `FLAKY N` 的绿，失败两次的用例是没人会手动重跑的真红。车道自己
的聚焦付费运行里，只重跑失败的那个用例、一次、同一棵树：通过进台账（用例、
PR、head、两次运行、一行症状）并在 READY 里点名；第二次失败就是真的。
harness、基础设施或不完整的红绝不算不稳定。`KNOWN_INFRA_FLAKES` 点名的
失败每个 PR 可重跑一次，并在 READY 里说明。红列车归控制器（二分、重建
一次），每次重跑都报告支出。

## 支出上限与自我纠错扫描

一周结束后才算总账的编队，发现浪费时已经晚了一周。三个常设习惯能在还来得
及停的时候抓住它：一条每周上限、一次带停滞检查的每日支出审计，以及一次由
其他模型家族执行的盲审。线程跑在哪个模型上是最大的单杠杆；
[model-policy.md](https://github.com/garrytan/gstack/blob/main/docs/model-policy.md#task-class-routing-defaults)
存有按任务类别的路由默认值，
[何时为前沿层级付费](https://github.com/garrytan/gstack/blob/main/docs/model-policy.md#when-to-pay-for-the-frontier-tier)
有盈亏平衡检查。

**每周上限。** 所有者为账户设一条每周上限，并按编队分份额。每个控制器把
[支出上限模板](https://github.com/garrytan/gstack/blob/main/captain/templates/spend-ceiling.md)
拷进自己的 Drive，并在 `CREW.md` 的 `SPEND` 参数里点名它。

- 按宿主的标价成本逐线程计数，已归档线程也算（Capy 上是 `cost.dollars`），
  绝不用计费或扣款数字：自带 key 或订阅通道几乎不出账，会掩盖真实支出。
- 每条车道配一笔一次性总预算（建造、评审/验证、收尾与重启），不要零碎
  子上限；提出任何停下或预算请示之前，先审计已有回执、既往发现（含分诊
  笔记）、CI 和剩余工作。编队份额内的例行内部 token/美元调整由控制器
  拍板，绝不用所有者决策提示。
- 到编队份额的 75% 和 100% 时，把状态和任何零和份额请求路由给工作流/组织
  编排器（没有编排器时找所有者，为知情，而非让所有者为例行支出拍板）。
  到 100% 时，编队收尾手头的 open PR，本周重置之前不再开新线程。严重热修
  （安全、数据丢失、main 变红、安装损坏）豁免。
- 份额只在编队之间经工作流/组织编排器零和移动（没有编排器时经所有者）：
  一个编队的份额上调，必有另一编队等量下调；账户上限只在所有者开口时
  上调。
- 任一线程越过模板的单线程金额之前，给所有者一个预警（或越过明确的所有者
  设定上限/外部支出限制之前）；线以下，例行的内部工程成本没人去烦所有者。
- 绊线：团队预期跑在席位套餐（而非按 token 的 key）上的模型出现在任何其他
  通道上，当天上报，因为这意味着某个设置被动了。

gstack 读不到宿主的成本数据，所以上限是一条规则加模板里一段可复制的检查，
不是计米器。

**每日支出审计。** 每天一次，控制器或编队内的一条自动化线程运行
[支出审计模板](https://github.com/garrytan/gstack/blob/main/captain/templates/spend-audit.md)
里的程序，把填好的模板存为 `reports/spend-audit-<date>.md`：

1. 最近 24 小时花得最多的五条线程，各给一个强制判定（`waste`、`fair price`
   或 `expensive result`）和一个动作。"Fine"不是判定。
2. 复读检查：窗口内未缓存输入（缓存写入加未缓存读取）超过其输出 100 倍的
   线程，标记为需要全新上下文重启。缓存读取单列一旁，绝不折算进去，因为
   缓存重的 agent 线程一旦过了线，几乎个个都超 100 倍。这个比率只是起点：
   动手前先拿编队自己一周的线程校准。
3. 常驻线程在自用 token 到 250M 或满 3 天时轮换，如[车道上下文](#lane-context)
   所述；审计列出越过任一条的线程。
4. 停滞检查：闲置 8 小时以上的每条线程贴一个标签：本应继续（送出下一步）、
   在等人（点名谁、等什么）或有意挂起（点名什么会唤醒它）。持有 open PR
   的线程绝不被标记待归档（[不留孤儿工作](#no-orphaned-work)）。

每周一次，审计加三行把支出和用户所得连起来：自我管道占比（只改了团队自己
工具的已合并 PR，占全部已合并 PR）、当周交付的每样东西首次使用时所有者的
反应，以及当周发布的产品成果。编队汇报和每周复盘还跟踪四个观察性的运行
指标——**审批等待时长**、**重复缺陷**、**首个可用结果耗时**和**所有者
打扰次数**——用来暴露工作流阻力，不新增任何强制门禁或后台守护进程。

### CI 与执行器成本审计

合并工作流或临时 VM 变更之前，编队用 `/ci-audit`（`gstack-ci-audit static`
和 `gstack-ci-audit diff --base origin/main`）离线抓出执行器定价回归、缺失的
`cancel-in-progress` 并发控制、未分页的 CI 历史脚本和过大的 VM 默认值。把
服务商支出告警的验证记录在 `.gstack/ci-audit.json`（`billing_alert.verified_at`），
并至少每 90 天刷新一次。

**盲审。** 按编队自定的节奏，以及任何一轮回滚或红 main 之后，控制器运行
[自审模板](https://github.com/garrytan/gstack/blob/main/captain/templates/self-audit.md)：
两三个模型家族、只读、互不看见，读编队的工作流规则、CI 配置和记分卡，列出
损坏、浪费或自相矛盾之处，每次审计不到 $15。控制器对每条头条发现先对照
来源核实再行动，确定性问题（错路径、过期数字、死链）立刻落地修复，一切
策略取舍合并成一条带字母的请示交给所有者（[请示格式](#the-ask-format)）。

## 所有者的设备

有些动作只存在于所有者已登录的浏览器或所有者的机器上：批准一次部署评审、
更换一次运行用过的 GitHub 账号、一次仅限本地的构建。需要它们的车道请示
控制器；控制器经所有者的设备（Capy 上是配对设备加所有者的浏览器）执行并
记录自己做了什么。批准部署之前，先看该运行的 pending deployments 清单；
只批准车道点名的那次运行。

## 经验回路

每份报告都以一行 Lesson 结尾。控制器在聊天之前先读经验，每一条要么变成
CREW.md 里的一条规则、AGENTS.md 里的一行，要么变成一个带所有者的 issue 形式
的工具修复；没有哪条经验能停留太久。规则携带产出它的线程，让新车道能读到
规则背后的那起事故。

编队 PR 被回滚或被 S1 修复时，除经验外还要一份复盘。修复简报发出的那一刻
控制器启动它，用
[复盘模板](https://github.com/garrytan/gstack/blob/main/captain/templates/postmortem.md)，
存为 `reports/postmortem-<n>.md` 并从修复 PR 链接。它的根因章节问的是：
车道和每一位评审当时为何相信这个变更是对的；答案取自评审输出、回执、决策
轨迹和审批，而不是 diff。它点名的每条规则变更都作为 gstack PR 发布，因为
gstack 持有"活怎么干"；只留在编队文件里的规则是一个缺口。

当所有者说出一条面向每位 Captain 的规则时，同一轮转发给保管账户共享规则的
那条线程，让每个编队都收到。

## 在 Capy 上搭起来

1. 创建 Captain，给它上面的 Drive 布局；贴入填好的 `CREW.md` 和一份空的
   `DIGEST.md`。
2. 在仓库的 `.gstack/ship-policy.json` 里加 `train` 块，并在 `CREW.md` 里
   点名同样的检查名。
3. 在所有者的用户作用域安装 gstack Capy 技能，让每条线程都跑会话开始检查
   （[capy-install.md](https://github.com/garrytan/gstack/blob/main/docs/capy-install.md)）。
4. 创建每日不稳定修复自动化。
5. 用[简报](https://github.com/garrytan/gstack/blob/main/captain/templates/brief.md)
   启动车道：它们拥有的文件、规则文件、是否需要计划，以及 READY 契约。
   读它们的报告，再看聊天。

















