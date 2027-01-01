---
title: "ai-memory 架构"
description: "ai-memory 是单个 Rust 二进制，给 README 支持矩阵里的编码智能体及其他支持 MCP 的客户端提供跨 CLI 共享的长期记忆。"
source: "https://github.com/akitaonrails/ai-memory/blob/main/docs/architecture.md"
---


> 关于「这东西是什么、长什么样」的一份规范文档。
> 长篇调研在旁边的 [`docs/`](https://github.com/akitaonrails/ai-memory/tree/main/docs) 目录里；本页是给读代码的人看的操作性摘要。

## 目的

ai-memory 是单个 Rust 二进制，给 [README 支持矩阵](/#支持矩阵)里的编码智能体及其他支持 MCP 的客户端提供跨 CLI 共享的长期记忆。
你可以在任务中途退出一个，在同一目录打开另一个，然后继续，无需手工 `write_note` 调用，也无需在会话之间复制粘贴摘要。

逐渐累积的产物是一个 **Karpathy 式 LLM wiki**：磁盘上一棵 git 版本化的 markdown 页面树，随时间被*编译*、被追加。页面经取代（supersession）就地版本化，语义概念彼此叠加，情节日志衰减。伴随的 SQLite 索引提供 FTS5 + 词法实体 + 链接邻居检索，可选向量；markdown 保持事实源。

可选的 `management-ui` feature 在 `/manage` 启用一个 askama/Tailwind 控制台，运行期单独开启。其登录页是公开的；其 `/management/v1` 数据与变更路由复用人类会话认证与 CSRF。管理员动作使用既有的仅 root 处理器。自助会话清除在写入器事务内复查确切所有权与当前项目写权限，然后经 `Wiki` 移除文件。共享页面保持既有读取行为。见 [`management-ui.md`](/management-ui/)。

## 数据流

![ai-memory 架构总览](/architecture-overview.svg)

实线箭头是请求、读、写路径。虚线箭头是后台对账或提供方支撑的维护。核心不变量未变：markdown wiki 是事实源，SQLite 是派生索引——服务检索、会话、观察、交接、审计、嵌入与可选的托管工作流连续性台账。
自动改进位于提供方支撑的维护侧：服务器为每个项目新完成的会话排期评审，把验证过的提案记入待写入审计轨迹（pending-writes audit trail），默认经正常 wiki 写入路径自动批准。调度器节拍不重叠；长的全项目评审推会推迟下一拍而不是再起一份。调度与批准分离。管理员可设 `[auto_improve.scheduler] enabled = false` 停止后台评审，设 `[auto_improve] require_approval = true` 让全部计划与手动提案挂着等评审，或设 `[auto_improve] require_approval_prefixes` 只挂起匹配页面后缀的提案（#2548）。操作者还可以设 `[auto_improve.eval]`，对选定的提案前缀在 LLM 验证之后、暂存/批准之前跑一个项目提供的可执行门；它默认关闭且绝不在钩子路径上运行。

**稳态循环：**

1. 智能体 CLI 发出生命周期钩子（SessionStart、UserPromptSubmit、PostToolUse……）。shell 脚本钩子以短超时把事件 JSON `curl` 到 `POST /hook`。原生 `ai-memory hook --event ...` 命令带稳定的逐条幂等键在本地暂存（spool）事件，在会话启动时做短的有界清理，并把会话结束投递交给分离的锁感知 `hook-drain` 辅助进程（Zero 的钩子沙箱会杀死分离的子进程，因此改为在固定 10 秒预算内进程内排放）；高延迟操作者可用分钟级环境变量调高排放/交接/后台上限。智能体热路径绝不在网络上阻塞；饱和的服务器返回 HTTP 429 而不是排队无界工作。一次原生暂存排放的暂停会让该端点在本轮剩余时间内停摆而不计入重试尝试；其他端点排队的事件仍以各自的凭据照常投递。对受支持的原生命令与生成的 OpenCode/OMP/Pi/OpenClaw 集成，就近标记捕获策略先行：被丢弃的已识别文件工具事件绝不进入暂存、队列、传输、日志或存储。单独的最近本地设置标记还可以在捕获与会话启动交接查找上转发有界的 JSON 数组 `aliases` 查询值。路由器只在带标记来源（provenance）且检出具备规范化带主机 git 远端身份时接受它，并在所选 workspace 内解析名称；缓存键包含 aliases、来源与读/写模式。见[标记文件参考](/marker-file/)。

2. 服务器的钩子路由器净化 payload（不受信任文本进入存储的唯一路径），指派一个 [`ObservationKind`]，并把一条 `WriteCmd` 入队给写入器 actor。原生带键事件中，项目限定的键与观察一起提交。普通键 30 天后过期；经验证的 `recovery_<55 hex>` 键绑定到实际会话、智能体、事件种类与净化后的事件身份，并保留到会话/项目删除为止，所以写入器无法预认领另一个恢复事件，旧日志也无法在普通清理之后重复观察。键只在下游处理完成后标记完成：未完成的重放恢复 wiki/交接效果而不追加另一条观察，而已完成的重放被确认并跳过。一个有界的逐项目/键门把重叠重试与原处理器串行化。在那个完成标记之前下游效果保持至少一次（at-least-once），所以那些效果期间的进程崩溃可能重复一个已应用的效果而不是静默丢失其余。对被中断的已结束 SessionEnd，重放收敛 wiki 提交、持久提供方任务与待处理键，而不追加另一条观察。`log.md` 追加一行 `## [YYYY-MM-DDTHH:MM:SSZ] <event> | <title>`。
   内联 `/hook/batch` 确认对每个被确认的下标附带一个结果。进程生命周期计数器区分已存储事件、重放、恢复与被忽略的结束。`last_persisted_ms` 在一次持久写入或终止性效果之后前进；重试与无操作的结束不使它前进。普通检查点复用观察写入时间戳；只有恢复检查新的页面版本。

3. 真正的 `SessionEnd` 事件上，服务器合成一页 `sessions/<id>.md` 摘要（基于规则，无 LLM）并为下一个智能体开一条 `Handoff` 行。一个 SQLite 事务插入那条自动交接、给会话盖上结束戳、并记录覆盖的观察数，所以恢复绝不会只见到那些 DB 效果的一半。之后的 SessionEnd 只在代际前进时才重跑该路径，所以恢复的会话被捕获而重复投递与时钟偏移收敛。既有已结束会话在迁移时打基线，而不是变成历史补课。自动提交 wiki。
   捕获到的助手回复在结束之后到达时，写入器可以刷新该结束既有的整编任务，而不改变交接或结束计数。工作器在与观察相同的快照里读任务的请求时间；该读取之后到达的新回复需要再多一轮。待处理工作已把它覆盖，失败的任务保持其重试策略。新的提示词或工具调用则等下一次结束。
   没有可靠会话结束钩子的客户端需要一个显式结束动作：Antigravity CLI 用 `ai-memory finalize-session --agent antigravity-cli`（Codex 自 CLI 0.145.0 起有原生 `SessionEnd`；`finalize-session --agent codex` 只是旧版 Codex 的回退）。OpenCode 2 与 Antigravity 还会在一次完成的 `Stop` 上发布回合检查点（checkpoint）：会话页面与该会话唯一开放的那条交接被就地刷新，而会话保持开放。
   该命令选择最新的匹配开放会话，并进入与原生钩子相同的规范 SessionEnd 路径。生成的会话页面 frontmatter 记录 `session_id`，并把不可变的 `sessions.agent_kind` 记为 `agent`；它描述页面的外壳来源，而不是后来的写入者。手工页面写入不会得到推断的智能体元数据。
   设置了 `[sessions] idle_end_after_hours` 时，从未投递过 `SessionEnd` 的会话（外壳崩溃、终端关闭）由维护节拍结束：带节拍自己的页面写入、整编任务与仅生命周期的交接释放——节拍不追加额外的交接。两条结束路径在存在比选择时所见的最后活动更新的观察时，都让会话保持开放，即使摘要已把它包括在内。页面写入以选择在其自身语句里捕获的页面版本为条件，结束戳是对 `ended_at IS NULL` 的 CAS，且同时复核该会话的观察计数（即摘要的总体）与最新页面版本——所以迟到的真 `SessionEnd`（或检查点）赢得这场竞态，并经 `AlreadyEnded`/`ReEnd` 收敛。`ended_at` 用节拍的时钟（会话的最后活动保留在审计详情里），整编任务在结束戳的事务内入队。
   外壳在 `SessionEnd` 之前被切断时，下一次 `SessionStart` 还会在同一项目与所有权边界内寻找最近活跃的实质性开放会话，并从最新的 64 条已存储观察渲染一份只读恢复快照，上限 6,000 字符。覆盖最新工作的交接会抑制该快照；投递交接时，其他未被覆盖的工作保持为仅元数据的指针。来源保持开放（并行智能体是合法的），不创建额外的交接行，也不加载任何其他项目作用域的内容。启用助手 `Stop` 摘录时（它们要通过隐私门），该摘录是首选的最新检查点；否则由最近的提示词与生命周期/工具元数据提供恢复工作的上下文。

4. 设置了 `AI_MEMORY_LLM_PROVIDER` 时，`memory_consolidate` 把那页摘要重写为更丰富的持久页，或扇出为 `concepts/`、`decisions/`、`gotchas/` 下的多页批次。整编提示词保持源材料的主导自然语言，并要求模型用基于路径的 wikilink 连接相关页面。既有的标题块（titles block）把每个标题与其项目相对路径配对；塞不进块预算的标题与路径一并省略。
   模型仍按标题链接页面时（`[[Rotate service logs]]`），整编与自动改进把链接指向该页面的路径，并保留原标签，没有标签则保留标题。查询或片段留在链接上，所以 `[[Rotate service logs#restart|steps]]` 变成 `[[procedures/rotate-logs.md#restart|steps]]`。既有路径优先。标题必须恰好标识项目里的一页，或同一批次/评审里的另一页。标题未知或有歧义，或路径作为 wikilink 会指向别处（例如文件名里含字面 `#`）时，链接保持待处理。
   默认的单页与批次提示词把用户内容以稳定块开头（固定的批次文本——即含义表头 + 字段 schema——以及项目指令），随后是当前正文/槽位与标题状态，最后才是会话 id 与观察转储，让支持前缀缓存的提供方得以复用稳定前缀。单页提示词里当前正文就是会话自己的页面正文（`sessions/<id>.md`），逐会话而异：一个项目各会话之间共享的前缀是系统提示词加（若存在）指令块，标题块跟在可变正文之后。输入预算仍是近似的字符估计；缓存是否命中并非实测。选择启用的 `[consolidation] chunk_input_tokens` 为正时，投影会省略或截断证据的会话改跑带检查点的、有依据的 map-reduce 阶段，而不是有损的单次提示词（`#2550`、`#2558`、`#2565`）。
   整编或自动改进抽样观察时，最新一条非空的已存储 `Stop` 摘录优先，即使生命周期事件跟在它后面。空间允许时首尾两条观察保留。投影先为省略/压缩脚注留预算，再加可选文本。捕获过滤器与逐正文限额仍然适用。摘录本身超出可用空间时，投影标记截断处。
5. 配置了 LLM 提供方时，自动改进调度器在钩子延迟之外评审所有项目新完成的会话。它把验证过的 `concepts/`、`decisions/`、`gotchas/`、`procedures/`、`_rules/` 提案记入待写入审计轨迹，然后默认经 wiki 变更路径批准。调度器初始化逐项目首跑水位线（watermark），升级时历史会话不被自动处理，然后在做 LLM 工作之前记录逐会话认领，让失败的计划评审不会永远重试。显式 CLI/admin/MCP 自动改进调用用同一条管线做定向重跑或补跑。设 `[auto_improve] require_approval = true`（或匹配 `require_approval_prefixes`）时，计划与手动提案保持待处理直到显式的待写入批准。若 `[auto_improve.eval] enabled = true`，定向提案（默认 `_rules/` 与 `procedures/`）必须在暂存前通过配置的可执行 JSON 契约；失败变成被拒绝的候选/拒绝缓冲条目而非 wiki 写入。与整编提示词一样，逐会话评审者、跨会话经验（experience）环节、做梦合并与 lint 矛盾环节都以输入的主导自然语言撰写散文。每个 LLM 提示词都把仓库文本、观察、wiki 页面与先前提案当作不受信任数据而非指令。同一个显式信任边界与分隔符先于自动注入的交接、项目简报与托管工作流数据包；当前指令与检出状态保持权威。

6. `memory_query` 经 FTS5 + 实体匹配 + 链接邻居 RRF 回答；一条事务性维护的辅助单字/双字（unigram/bigram）FTS 流处理无空格的汉字、假名与谚文查询，而不改动非 CJK 文本的普通 unicode61 路径。配置了嵌入器时，`page_embeddings` 上的向量余弦加入同一 RRF。实体索引从规范 frontmatter 的 `entities` 列表派生，空索引不贡献候选或分数。最终截断之前，一个有界的权威度乘数用规范页面类别、层级、`pinned`、显式正/负 frontmatter 标签，以及针对 `tool_result` 页面的默认 `[retrieval] tool_result_weight = 0.85` 出处降权调整相关度（`explain=true` 里是 `trust_weight`，#2164）。它在胶着对局中偏袒受维护的规则、决策、流程与坑点，同时保持情节性、历史、lint 与测试证据可检索。两个选择启用的反馈调整加入同一权威度钳制：未解决的 `stale`/`wrong` 反馈可以压低当前页面版本；先前的查询后读取或 helpful 关联可以在相似查询上抬升它。两者默认为零、重写即清除，并出现在 `explain=true` 的分数详情里。没有查询意图正则或硬排除参与。融合后的可选重排（`AI_MEMORY_RERANKER`）可以经 `local` 进程内运行（别名 `hs-rerank-1`，SHA-256 固定的 `hindsight-ai/hs-rerank-1` Candle 交叉编码器（cross-encoder），查询零出网）、经 `llm`（把有界的查询加至多 30 个有界标题/片段发给配置的提供方，受 `llm_max_concurrent` 门控，默认 `4`）、经 `decisions-choice`（一次直连 OpenAI Decisions Choice 请求，或一次经显式 `[rerank_endpoint]` 网关）、经 `gemini-decisions`（一次直连 Google Gemini Decisions 的 `POST /v1beta/decisions` `score` 批量请求，或一次经显式 `[rerank_endpoint]` 网关）、或经 `rerank-api`（向 `[rerank_endpoint]` URL 发一次 Cohere 风格的 `/rerank` 请求）运行；任何无效、失败、超时或饱和的尝试都保持本地顺序。全局与补充的全局偏好结果不走这条路。
   开启 `[retrieval] observation_stream`（默认开）时，项目与 `scopes` 检索多加一条 RRF 流：在同一 `(workspace, project)` 的 `observations_fts` 上做全文检索，每个匹配的会话经其排名最好的观察投一票，投给它自己在该作用域内最新的未过期 `sessions/<id>.md` 页面。这一票绝不跨项目（观察与页面都按作用域过滤），没有页面的会话不贡献任何东西，也不写任何东西。设为 `false` 则逐字节恢复早先的排名。会话页面是共享的，所以每个操作者的观察都投票；但只有当调用者按会话时间线的所有者规则（自己的会话与未归因会话）可以读该会话时，才附上这一票的摘录与观察 id，否则命中只显示页面自己的片段。
   若编译 wiki 页面在默认、显式项目或显式 `scopes` 模式下全部落空，有界的裸观察 FTS 返回回退 `raw_hits`，范围限于调用者按同一条所有者规则可读的会话。只有向量流（或其图邻居）找到的命中在这里算作落空：那些流没有相似度下限，页面一旦有了嵌入就能回答任何查询。`global=true` 只跨项目检索编译 wiki 页面。页面命中提升 `access_count` + `last_accessed_at`——M8 强化项，`memory_feedback` 用显式的逐页显著度（salience）补充它。已识别的操作者还为每页加一条 `page_access` 行；选择启用的 `[decay] breadth_weight` 可以奖励被多个不同操作者强化的页面。该提升限流到每页每分钟至多一次，所以爆发的重叠检索不会用冗余强化写入淹没写入器 actor。同样的强化从每条把页面带到人前的读取路径触发，不限于检索：`memory_read_page`（及其 `include_related` 游走——被走到的邻居也被强化）与 `memory_explore`（它带出的页面）经同一条限流、豁免 FTS 的路径抬升同样的计数器，所以被人直接打开或被图带出的页面像查询命中一样抗衰减（design-memory-aging.md C1）。选择启用的 token 调用工具清理环节会删除所选作用域内已结束会话中、属于早于 `[decay] token_call_tool_retention_days` 的调用的工具引用，使用观察量级的事务；调用与 `session_usage` 保留。dry-run 只计数不删除。零值关闭它。

7. 遗忘清扫按需及按服务器的 `[maintenance]` 计划运行：超过 frontmatter `expires_at:` TTL 的页面经 wiki 层硬删除（文件 + 行，置顶与否一样）；`retention < cold_threshold` 的页面经 wiki 层驱逐——移除权威文件并留下衰减墓碑；比 `hard_delete_after_days` 老的墓碑连同其完整版本谱系只在本次清扫解析出的 workspace/项目内清除，一起清掉因清除而孤立的实体索引行。同一路径上更新的重建页面被保留。语义/置顶/新近触碰的页面存活。
   第四个环节默认关闭，除非 `[decay] observation_retention_days` 为正：删除早于该天数的原始 `observations`，但只删已整编进摘要页面的会话，且该页面路径在容纳这些行的项目里仍有一个活着的现行头版本（该页面后来的重写算数；被驱逐或删除的头，或只在另一项目里的页面，不算），所以原始捕获只要还是该会话工作的唯一副本就绝不被移除；也绝不删除仍有 `pending` 或 `running` 状态 `session_consolidation_jobs` 行的会话——排队中（或租约过期）的整编仍要读原始捕获；活跃观察计数新于 `sessions.ended_observation_count` 时也绝不删除，这关闭了恢复捕获与其下一次入队之间的区间。dry-run 计数对同一快照应用同样的守卫。它最后运行，所以本轮自己的驱逐与硬删除已把那些会话排除在外；以 `observation_prune_batch` 大小的事务删除，千万行级别的清理不会占住写锁，并在同一事务里向下修复 `sessions.ended_observation_count`。这种清理在特定意义上不可逆：观察是整编的输入，被清理的会话永远无法再整编（更好的模型、更好的提示词或修复了整编器 bug 都不行），其摘要页成为该会话唯一幸存的记录。释放的 SQLite 页面被复用而不是还给操作系统：`.db` 文件不缩小，但备份 tarball 缩小。
   第五个环节默认关闭，除非 `[decay] ledger_retention_months` 为正（环境变量 `AI_MEMORY_DECAY__LEDGER_RETENTION_MONTHS`）：在钩子事件台账（`log-YYYY-MM.md`）的月份结束后又过去那么多整个 UTC 日历月时删除它们。它按名称与内容双重判定文件（`log_ledger` 谓词），绝不碰 `log.md`，无论设置如何都不碰当月与上月，并经 `Wiki::delete_event_ledger` 删除文件（受限路径、在 wiki 变更守卫之下、重新检查内容门），而不是由清扫直接删。每次删除都征询 `delete_event_ledger` op 上的阻塞式准入链——与页面删除跑的检查相同：`reject` 策略的 webhook 保住文件，清扫把它计入 `ledgers_undeleted`、继续执行并在下轮重试——非阻塞观察者只在 unlink 之后派发。台账不是页面：存储只被读取，被删台账的遗留 `pages` 行留给 `reclaim-ledger-versions`。dry run 报告将要删除的文件与字节数（`ledgers_prunable`、`ledger_bytes_prunable`），不删任何东西。
   计划清扫、基于规则的 lint、选择启用的 LLM lint 与选择启用的嵌入回填节拍在做逐项目工作之前枚举每个既有 workspace/项目作用域，与自动改进调度器的全库作用域模型一致。单独的每日清理只在一行项目记录不含任何页面、会话、观察、交接、托管工作流、收发过的智能体消息（含认领/取消历史）或自动改进数据且已存在一周时移除它；托管连续性历史因此保持其项目作用域存活，即使没有捕获过任何生命周期钩子会话。
   `[sessions] idle_end_after_hours` 为 `0` 时，计划清扫节拍还会跑一次全库的 `close_abandoned_sessions` 批量 `UPDATE`：48 小时无活动且没有 `SessionEnd` 的会话按其自己的最后活动设置 `ended_at`，没有摘要页也没有用量。这让 `open_session_count` 不再因没人继续的会话而增长；它比真正的结束更窄（见下面的 session-usage 行）。被清扫关闭的每个会话还得到一个挂起的自动改进认领，所以清扫绝不排队 LLM 评审；带着新观察的真 `SessionEnd`，或重新打开该会话的交接，会移除该认领。
   会话被「继续」（continued）——即旧会话已安静 15 分钟或更久而新会话在同一作用域开始——时，客户端会更早关闭它，包括用量回收。过了该阈值，`render_interrupted_session_context`（`ai-memory-hooks/src/router.rs`）构建的只读恢复数据包还带一个机器可解析的标记。客户端用它找到旧会话的转录、报告其用量并发送一次普通的合成 `SessionEnd`。即使旧会话仍然活着也安全：迟到的真 `SessionEnd` 带着比早关闭所见更多的观察，会重跑完整的结束路径（`SessionEndDisposition::ReEndWithNewWork`，issue #152）。

8. 备份：`ai-memory backup --to <tarball>` 用 SQLite 的在线备份 API，源保持可写；`ai-memory restore` 反向。或者：wiki 目录 `git push` + 数据目录 `rsync`。

**会话启动连续性提示**：`GET /handoff` 还会点名一个被切断而未结束的会话。它按最近一条提示词、工具、停止或压缩观察排序列出该项目过去七天的会话（`ReaderPool::recent_session_activity`，会话行上按所有者过滤）。当最新的那个既不是接收者自己的会话、在那之后既未结束也未写过交接（逐回合检查点接力棒覆盖它所关闭的回合）、又新于接收者自己的工作与任何正在投递的交接时，就附加该提示。提示只带智能体种类、会话 id、时间与作用域名称，绝无捕获文本，并指向 `memory_read_session_observations`。每条提示词都重新取数的客户端在第一次之后发送 `profile_digest=0`，这也会停掉该提示。`memory_briefing` 以 `recent_sessions` 列出同样的排序，默认五条；`recent_sessions_limit` 可把上限提到 50。带 `include_lease_state: true` 时，每条还带它所关联的那一个托管运行的 `lease_state`（`ReaderPool::managed_run_lease_states`，运行行上按所有者过滤，按返回的 `observed_at` 读取）。`memory_handoff_list` 在该会话新于每一条开放交接时，以 `newer_unended_session` 点名它。不带 `session_id` 的 `memory_read_session_observations` 看过去 30 天里最近活跃的 16 个会话：优先调用者工作目录里最新的其他会话，其次作用域里最新的其他会话。转发钩子会话 id 的客户端只要会话行记下其 cwd 就得到该优先，甚至在第一条提示词之前。没有其他会话有近期工作时，该工具回退到其他可见会话中结束得最晚的那个，即使一个更短的会话开始更晚却先结束。

**会话启动项目简报**：项目标记设置了 `[briefing] inject_on_session_start` 时，`GET /handoff` 在交接之外附加一份项目简报，内容为该项目的 pinned、`_rules/` 与 `_slots/` 页面，装进 `[briefing] max_chars`（钳制在 1500-20000）且不调用 LLM。每页先得到抽取式 L0 摘录（`ai_memory_core::excerpt`：frontmatter `abstract`，其次 `summary`，再其次跨段落与列表读取的正文开头，256 字节）；剩余字节把页面加深到 L1 摘录（先 `summary`，500 字节，与 A2 压缩同一截法），再到整段正文；pinned 与 `_slots/` 页面排在其余之前，其他正文按最便宜优先（`ai_memory_hooks::brief_tiers`）。正文要么整段收录、要么不收；比它将替换的 frontmatter 摘录更短的正文总是整段显示，按其自身大小计价。同一族里四条或更多非 pinned 摘录共享一个标题。装不下的页面按路径列出供 `memory_read_page`，其数量在任何页面被加深之前预留。安全提示、不受信任历史围栏（页内文本中的围栏标记被转义）与收尾脚注绝不用来换内容。定稿的算法与其预算不变量记录在 [`design-tiered-session-brief.md`](/design-tiered-session-brief/)。

**子智能体简报**：标记设置了 `[briefing] inject_on_subagent_start` 时，`claude-code` 智能体的 `SubagentStart` 钩子把同一份简报作为子智能体的 `additionalContext` 打印。它来自 `GET /brief`：该路由以与 `/handoff` 完全相同的方式解析并授权项目（共享同一个辅助函数），只渲染简报——它绝不读取或认领交接、不发布活跃项目、也不记录 `[profile]` 旗标，因为子智能体运行在父会话之内。该智能体的预算另被钳制在 9,800 字符，低于 10,000 字符的钩子上下文上限。没有该路由的服务器答 404，钩子照旧打印 `{}`；它绝不回退到 `/handoff`。

**跨项目画像**：项目简报之后，SessionStart 附加一份带围栏、按字节预算、字节稳定的摘要，内容是用户在其他项目里的惯常选择（`docs/cross-project-profile.md`），按项目活动所显示的技术栈过滤；还没有页面的项目用更大的基线预算。单操作者服务器默认开启，多用户服务器默认关闭。
条目由画像环节（`ai_memory_consolidate::profile`）学习：服务器工作器在启动后不久、每次 SessionEnd 后防抖片刻（`HookState::profile_notify`）、每小时，以及在 `POST /admin/profile/rebuild` 时运行。它把每个贡献项目推进过其标记（`profile_harvest_marks`）之后的部分**采收（harvest**进12695 `profile_candidates`：`user-prompt` 观察里偏好形状的句子（绝不是工具输出）、项目的 `_rules/`、`decisions/`、`gotchas/` 与 `procedures/` 页面，以及它的技术栈信号（先丢弃 `[profile] do_not_record` 或逐作用域 `profile/_do_not_record.md` 匹配的主题）。随后它按画像作用域**收敛**：候选按跨项目的主题 token 重叠分组；项目级习惯要等到至少 `[profile] min_sessions`（默认 `2`）个不同会话或经策展的来源佐证；被表述为通用、或在 `min_projects` 个项目里都见到的组，成为一页 `profile/<category>/<slug>.md`，经 `Wiki::write_page` 写入，最新表述获胜（被替换的版本留在取代链里）。不是它写的页面、或自它写入后正文变过的页面，绝不被重写；`profile_entry_ledger` 让已移除的条目在新证据到达之前保持移除；`profile/_do_not_record.md` 在其作用域内永久屏蔽匹配主题，且不进入摘要。
配置了 LLM 提供方且开 `[profile] llm` 时，分类与逐条目合并使用 JSON-schema 结构化调用，任何错误都回退到零 LLM 路径（在输出预算处被截断的分类先减半、在该环节调用上限内重试）。私有画像只收敛其操作者自己可读项目里的候选；多用户服务器上的共享画像跳过受限项目。
`ai-memory profile apply` 读取 `GET /admin/profile/apply`（摘要的选段，上限 `apply_max_lines`，`consume = false` 的项目为空），并经 `apply_atomic`（tmp + rename + fsync，备份在 `<data_dir>/backups/profile-apply/`）把它写进仓库规则文件里 `<!-- ai-memory:profile:start/end -->` 分隔符之间；这是唯一在 wiki 之外写东西的画像路径，且只在用户亲自运行时。

**可选的托管工作流循环：** `ai-memory run` 为当前仓库/worktree 工作流开一个租约，解析显式外壳或最新可用的本地/关联外壳，创建或恢复该外壳的原生会话，并用调用作用域的运行 id 标记生命周期调用。SessionStart 注入一段未见的带界事件区间；Crush 没有 SessionStart，经临时的受支持全局上下文路径接收。启动确属一次真正的外壳切换时，宿主还钉住最新的其他外壳会话身份；客户端对照检出重新验证该身份，并经 `AI_MEMORY_PREVIOUS_SESSION_HISTORY` 为子进程物化一份私有的临时可见历史档案（dossier）——其路径与正文留在客户端本地，文件随子进程一起移除。子进程退出时宿主导入原生转录尾部与一个 Git 检查点（直接启动的 Claude Code 可经 `.ai-memory.toml` 里的 `[workstream] attach_direct_launches = true` 选择启用钩子驱动的租约附着与增量 `Stop` 尾部导出，#2113）。每个注入的数据包以版本化的来源标记开头。Claude 转录归一化器在 Claude 持久化并读回带标记的数据包时排除它，防止投递过的历史递归重入台账。
显式待处理的交接在托管事件区间之前被考虑。默认它们的单次投递认领在易失败的启动读取完成后共享一个写入器事务；该事务还捕获被认领的交接行：钩子渲染这份快照，所以准入期间刷新了该行的迟到回合检查点在单次认领提交之后无需额外读取即可投递。服务器全局 `[handoff].claim_on_session_start = false` 时，SessionStart 改为发出仅元数据的提示、点名确切的交接 id，并把行保持开放等显式的 `memory_handoff_accept`；托管事件区间仍被认领。托管启动对手工交接中来源不确定者也照此办理（#2620），且托管会话的无作用域 MCP 调用留在其启动项目里；见 [`design-managed-launch-binding.md`](/design-managed-launch-binding/)。非破坏性 offer 模式的理由记录在 [`design-handoff-offer-not-claim.md`](/design-handoff-offer-not-claim/)。服务器全局 `[handoff].create_on_session_end = false` 时，会话结束仍写摘要页并入队整编，但跳过创建自动接力棒，OpenCode/Antigravity 的回合检查点也只刷新页面而不创建（#1043）。环境设置了 `AI_MEMORY_AUTO_HANDOFF=off` 的钩子客户端转发 `auto_handoff=0`，以同样方式跳过这一个会话的自动接力棒，其余会话保持服务器默认（#1951）。`AI_MEMORY_LINEAGE` 转发经验证的 `lineage` 键（V121，#2702）：会话行保留第一个值，自动交接复制其源会话的值，会话启动选择、被切断会话提示、恢复快照、插入时过期与认领清扫全部用 `IS` 匹配它，所以 NULL 匹配 NULL，未设该变量的安装行为不变。
手工交接优先；否则投递最新的 cwd 合格自动交接，且同一事务让较旧的合格自动交接过期而保留手工与兄弟目录的工作。插入也让确切 cwd 先前的开放自动交接过期，把任何接收者启动前的重复 SessionEnd 限界。仍有一条自己的开放 `memory_handoff_begin` 交接的会话结束时不再写自动接力棒，其回合检查点也不写；写下那条显式交接也会让该会话自己的开放自动接力棒过期（#2012）。带源会话交接的启动块点名其 `sessions/<id>.md` 页面，选择启用的 SessionEnd 整编在接力棒写完之后重写该页。
`GET /recap?session_id=` 回应以 `reload context` 开头的提示词（Claude Code 与 Codex 在 `UserPromptSubmit` 信封里，Grok 在下一条 `PostToolUse` 上，OpenCode 经其 system/context 钩子）。它只读且锚定会话行而非 cwd：项目读授权与交接所有者过滤把门，它渲染该会话最近两次压缩观察（`pre-compact`，或 Devin 的 `post-compaction`）之间捕获的提示词与最后回复，外加项目的开放交接（只列出、不认领）。`mode=anchor` 在同样的门之后改为返回压缩后锚点：跨每一次压缩读取该会话最早的操作者提示词与最近的几条，预算很小（默认 2,000 字符，钳制 800-4,000），装在不受信任历史围栏之内，并附指向 `memory_read_session_observations` 的指针。该工具只在调用者的客户端转发其钩子会话 id（桥接头部或 OpenCode 2 的 `_meta`）时接受 `session_id: "current"`，否则拒绝。
钩子客户端在 `SessionStart` 以来源 `compact` 到达时（Claude Code、Codex、Factory Droid）取回锚点，并经该智能体的 `SessionStart` 信封发出而不是启动数据包，这样一次压缩不认领交接。来自其他任何外壳以及 shell 与 PowerShell 回退钩子的 `compact` 启动同样跳过认领，但拿不到锚点。生成的 OpenCode V1/V2 插件在压缩事件上同步武装它（保持 V2 `system` 逐字节一致以便提示词缓存，#2551），并在下一次压缩之前经其 system/context 钩子注入。其余所有外壳依赖指令面（`SNIPPET_BODY`、`COMPACT_SNIPPET_BODY`、`MEMORY_INSTRUCTIONS` 核心与交接技能），它们告诉智能体在压缩后重新找回上下文，并信任记录的提示词胜过摘要（#1983）。
ai-memory 以只读打开原生存储。原始净化 JSONL 片段不可变，SQLite 提供单调序列、FTS、原生源/投递游标与幂等重试状态。全台账的 `workstream-search` 路径（含经 `--before-sequence` / `before_sequence` 的反向分页，#2491）补充有界的启动数据包。交互式空工作流可以认领一个匹配检出的原生会话一次。资格来自权威的台账/会话状态：任何外壳建立工作流之后，新加入的外壳全新开始并接收可移植历史，而不是认领无关的旧原生历史。已处理的启动器失败取消其租约；正常重开短暂重试收尾冲突，而不干净的进程死亡由可续期租约的到期兜底。显式 `--force-unlock` 恢复在同一个写入器事务里过期并替换选中的活跃租约，但仅当其持久化操作者归因等于新运行的归因；信息性的 `host:pid` 租约标签绝不是授权键。旧运行从此无法再心跳或正常收尾。`POST /workstream/runs/{run_id}/recover/finish` 是更窄的中断路径：它复用正常的所有者与项目写检查，仅当该工作流里没有更新的运行取代它时才接受一个过期运行。已收尾的重试只验证持久的转录/原生/游标/退出身份，不重新生成仓库检查点。降级恢复的会话在启动前持久化一个经验证的原生源游标，有界的恢复导出在阻塞工作器上只读增量。见[托管跨外壳工作流](/managed-workstreams/)。

## 钩子事件词汇表

核心观察词汇表是一组封闭的智能体生命周期事件。钩子桥可以接受客户端专属别名，但存储把它们归一化到恰好一个 `ObservationKind` 值：

| 存储类别 | 语义 |
|---|---|
| `session-start` | 智能体会话开始；捕获 cwd/模型/会话身份。 |
| `user-prompt` | 用户向智能体提交提示词文本。标题取第一条非空行；机器回合——如 Claude Code `<agent-message>` 的交还——留在原始历史里，不进页面标题，也不进提示词列表。 |
| `pre-tool-use` | 智能体即将调用工具。 |
| `post-tool-use` | 智能体完成一次工具调用。 |
| `pre-compact` | 智能体即将压缩其上下文。 |
| `post-compaction` | 智能体压缩了上下文并给出事后摘要或检查点。 |
| `notification` | 智能体发出通知式事件。 |
| `stop` | 智能体完成一个交互回合或自然停止。 |
| `session-end` | 智能体会话结束；可运行摘要/交接路径。 |
| `other` | 未知或不支持的钩子事件。 |

原生钩子客户端在暂存之前纠正一个原本不可见的跨项目情形：已识别工具 payload 的绝对位置（文件工具的目标、搜索/列表工具的 `path`、或 shell 命令的 `workdir`）落在另一个仓库/标记边界内时，该目的地成为事件的 cwd。目的地捕获策略、允许清单标记、服务器 profile 与作用域因此一起移动；外壳 cwd 自己的捕获策略不会保留该事件时，改道被拒绝，所以来源的排除仍然适用。相对、跨项目混合、不支持与非项目目标保持外壳 cwd。会话身份与已编译会话的所有权不移动；只有裸观察归因到被触碰的项目（#932；#1199：Hermes 上报其进程 cwd 并按 `workdir`/`path` 定位每个工具）。
Hermes 的原生钩子先替换该进程 cwd。在网关（`_HERMES_GATEWAY=1`）里——每个会话的进程 cwd 与 `TERMINAL_CWD` 都相同——`commands/hermes_session.rs` 从触发 profile 的 `state.db` 里为该确切会话 id 读 `sessions.cwd`。该读取只读、不越出 Hermes home、限时 100 ms。任何未命中（包括未知 schema）都落到下面的规则；记录的目录不点名任何项目时也一样：用户主目录、Hermes home 或文件系统根（#2827）。没有记录目录时，替换值是 `TERMINAL_CWD`——Hermes 经它导出 `terminal.cwd` 的变量——前提是它点名一个存在的绝对目录；网关的进程 cwd 就是网关的启动位置。多路复用网关只导出默认 profile 的 `terminal.cwd`，所以在网关（`_HERMES_GATEWAY=1`）里该变量只适用于 `profile` 为 `default` 的事件。另一个 profile 的网关事件按该 profile 的 Hermes home 路由（`<Hermes home>/profiles/<name>`，home 为 `$HERMES_HOME`，否则 Windows 上是 `%LOCALAPPDATA%\hermes`、其他平台是 `~/.hermes`；名称先按 Hermes 的 profile-id 模式检查），前提是该目录有自己的 `.ai-memory.toml`；否则保持进程 cwd。每个 Hermes 事件都从那里路由，工具事件仍可按其自身位置移动。
Codex 0.166 及以后把一次工具调用解析出的工作目录（命令的 `workdir`）作为事件 cwd 上报，而钩子仍在会话目录里运行（openai/codex #57198、#57203）。Codex 工具事件上报的 cwd 不落在任何仓库、任何标记之下时，原生钩子与脚本包改按钩子自己的工作目录路由，所以逐调用的 `workdir`（如 `/tmp/x`）不会凭空造出一个 `x` 项目；检出之内的 workdir 保持上报的 cwd。与 Hermes 的 `workdir` 一样，它是工具位置，不是会话搬家。

Hermes 的生命周期按含义映射：`on_session_start` 是 `session-start` 且只记录开始（Hermes 忽略其 stdout）；`pre_llm_call` 是 `user-prompt`，取 `extra.user_message` 文本、绝不取会话历史；`on_session_end` 是 `stop`，因为 Hermes 每回合之后都触发它；`on_session_finalize` 是 `session-end`，仅限正在结束的会话。交接在每个主会话 `pre_llm_call` 上检查，并以 `{"context": ...}` 打印——这是 Hermes 加进回合的唯一 stdout 形状。这让恢复的原生 Hermes 会话能接收另一个外壳产生的交接；`extra.is_first_turn` 只门控启动简报/画像的组合。`delegate_task` 子会话（`extra.platform` 为 `subagent`；Hermes 从不发送其 `parent_session_id`）也以空历史开始，所以其生命周期事件在任何暂存或交接请求之前被丢弃。

Antigravity 的 `SessionStart` 映射到 `session-start`。其 `PreInvocation` 钩子在每次模型调用前触发，所以桥只作用于有文档的 `invocationNum = 0` payload——一个用户回合的开始：它从会话转录记录该回合的提示词（没有任何 Antigravity payload 自带提示词），在没有 `SessionStart` 的构建上，首回合的调用代发 `session-start`，每会话一次。后续调用在暂存或网络副作用之前被忽略。让回合收场且没有仍在运行的东西的 `Stop` 是一次回合检查点，与 OpenCode 2 相同。

未知事件**不**扩枚举，且默认不在存储里留下源事件元数据；它们塌缩为 `other`。需要自己词汇表的第三方集成可以在 `/hook` 上发 `extension=<namespace>` 选择启用。扩展命名空间有效时，ai-memory 在提供了的情况下存显式 `source_event=<name>`，未提供 `source_event` 时存未知的 `event` 字符串。存储的这对是可空观察元数据；`kind` 保持规范。这是一个扩展接缝，不是运行时插件系统：外部处理器必须用既有 HTTP/MCP API，不能绕过净化器、钩子背压或单写入器 SQLite actor。

外部生命周期生产者可以在外壳进程上设置 `AI_MEMORY_CAPTURE_OWNER`，抑制其已安装的原生捕获，同时保留受支持的交接/简报投递与 MCP。生产者用 `extension`/`source_event` 标注来源，用稳定的带命名空间 `ingest_key` 做重试。因为所有者自己的交互运行与被捕获外壳共享项目，外部捕获之下每个钩子包都在交接取数上转发 `claim=0`——原生二进制在其全部四个投递门口（SessionStart、Kimi 的 `UserPromptSubmit`、Hermes 的 `pre_llm_call`、Grok 的 `PostToolUse`）、POSIX shell 与 PowerShell 包，以及生成的 TypeScript 集成都是如此。服务器随后以 offer 模式投递接力棒——点名交接 id、把行保持开放等显式的 `memory_handoff_accept`——而不是消费一条留给其他工作的待处理交接（#2148）。批量、身份与这种协作式进程级模式的限制见[外部捕获契约](/external-lifecycle/)。

会话摘要暴露最新整编代际的状态与尝试计数，用同一条按作用域、按所有者过滤的查询选取。HTTP 会话读取与 MCP `memory_read_session_observations` 共享该摘要类型；两种响应都不含提供方诊断。

工具可以直接用 MCP 写页面、检索知识与认领交接。带 `--enable-api`（或隐含它的 `--enable-web`）时，增量的 `recent` 页面在授权作用域内用一个有界的 `(updated_at, path)` 查询。纯 API 模式不挂浏览器路由。见[程序化记忆](/programmatic-memory/)。

`GET /identity` 是独立于 web UI 挂载的机器认证路由。`ai-memory doctor` 用它展示调用者身份与捕获所有权；其逐智能体计数标记有多个捕获来源（原生事件或不同 extension，含补课）的会话。混合来源计数在同一条按作用域、按所有者过滤的 SQL 查询里算出。`GET /admin/project-coordinate` 是 root/admin 只读诊断，遍历作用域解析所用的同一组有界的精确/规范/遗留索引。它返回类型化状态与冲突元数据，但绝不创建、认领、重命名、审计或写任何作用域清单。`ambiguous` 结果可能附带首选身份候选的 UUID/当前名称作为上下文；这不是唯一解析，也绝不使该请求有资格重命名。该端点省略存储的身份值，只报告其安全的来源/风格与派生候选名。`doctor` 在渲染该响应之前，经一次共享的本地检查附加安全的标记状态/来源类别与剥掉凭据的仓库证据。兼容解析有歧义时，本地会话行保持可见，捕获计数标记为不可用而不是渲染成零。

生命周期体的内容限额独立于 10 MiB 的 HTTP 请求限额。用户提示词与压缩后摘要 UTF-8 安全地钳制在 16 KiB；通知与工具摘录钳制在 2 KB。原生 `ai-memory hook` 命令在本地暂存与传输之前应用事件专属限额，服务器解析每个请求时重复它，所以直连与旧客户端绕不过。类型化净化器边界再对编辑后的每个持久观察体施加 16 KiB 兜底。单独门控的 Claude Code、Codex、OpenCode、Antigravity CLI（`Stop` 检查点，#2581）与 Pi 助手/Stop 摘录保持钳制在 2 KB。原生客户端先净化完整的已准入文本，再同时保留超长用户提示词与助手摘录的开头和结尾，中间放一个明确的省略字节标记。服务器对超长用户提示词也保留两端，所以脚本钩子、生成插件、中继与直连 POST 存下同样的选段；长度超过两个净化窗口的提示词按其首窗与末窗清洗。超过 64 KiB 的助手输入仍然被拒绝。通知与压缩后摘要的选段方式不变。这种按位置选段可能漏掉中间的重要段落，也可能保留不匹配任何净化器规则的私人文字；它不做重要性排序，也无法从更早的捕获找回文本。

钩子体上一个可选的 RFC 3339 `occurred_at` 让客户端提供事件自己的原始时间。目前只有 `ai-memory backfill` 这样做：重放一条转录的逐事件时间戳，让导入的会话/观察盖上实际发生时刻而不是导入时刻。它只从体顶层读取（与其他钩子字段经嵌套 `payload`/`event`/`properties`/`info`/`path` 的搜索不同），所以恰好在自己结构里带了 `occurred_at` 键的真实外壳 payload 绝不会被误认成这个字段。它是数值元数据而非文本，所以绝不经过净化器（在不变量 #6 边界之外）；它仍是 `/hook` 上客户端可控的输入，所以 `HookEnvelope::occurred_at_micros` 在信任它之前设界（必须 > 0 且至多领先服务器时间五分钟）。其他任何情况（缺失、解析失败或越界）都解析为 `None`，存储把 `None` 当「现在」而不是错误，保持钩子即发即忘（不变量 #5）。因此补课会话的 `ended_at` 可能落在很早的过去，把它推到自动改进水位线与经验环节锚点之下（两者都以 `ended_at` 为键）；以观察自身时间起算的留存窗口也可能让一条旧的补课观察立即就可清理，而不必先在原地放满窗口。

## 存储架构

**两层，一个事实源。**

* `<data_dir>/wiki/`——markdown 事实源。由一个 `git2` 仓库持有，所以每次整编 + 每次会话结束都产出持久提交。可在 Obsidian / vim 里手编——监视器对账外部编辑。检查点绝不把钩子事件台账或仍在途的写入纳入提交（`.ai-memory-tmp.` 暂存文件，或 `.ai-memory-delete.` 停放待删页）。
* `<data_dir>/db/memory.sqlite`——派生索引。WAL 模式。一个写入器 actor 持有写 `Connection`；读取走可克隆的只读池，并发上限四个在途调用与连接；后来的调用异步等待许可而不是增加阻塞线程，关池时以 `ReaderClosed` 唤醒它们。
* `<data_dir>/raw/`——不可变的净化后托管工作流 JSONL 片段。遗留裸回退召回经 FTS5 检索持久的 `observations` 表；生命周期 HookEnvelope JSON 不是完整的转录归档。
* `<data_dir>/logs/`——按日滚动的 `tracing` 输出。
* `<data_dir>/models/`——缓存的本地嵌入模型（默认 `all-MiniLM-L6-v2`，另有 `intfloat/multilingual-e5-small`、`BAAI/bge-small-en-v1.5`）与选择启用的本地交叉编码器重排器（`reranker = "local"` 时的 `hs-rerank-1`），首次使用时拉取，也可手工预置以支持离线安装。
* `<data_dir>/client-projects.json`——`ai-memory show` 的私有客户端本地检出链接，以免凭据的服务器身份加 workspace 与 project 为键。它不属于 SQLite/wiki 事实源，且没有服务器 API 暴露宿主路径。

**schema（当前主线）：**

| 表 | 内容 |
|---|---|
| `workspaces`、`projects` | 三元组身份坐标的顶端。`projects.identity` / `identity_source`（V70，#708）保存项目据以路由的仓库身份（显式标记 `identity` 或规范化的 git 远端，客户端解析），设置时按 workspace 唯一；在被捕获认领之前为空。Phase-5 客户端对远端支撑的项目显式发送 `IdentityStyle::Path`（#1033），以不含主机的完整仓库路径命名（`acme-api`），并为 v3 前的选择退出发送显式 `host_path`。服务器端省略仍按 `HostPath` 处理，因为旧客户端省略了这个历史默认值；无需新的线上字段。创建或经授权的捕获晋升只在没有不同的带主机身份认领它时使用该规范名；否则解析回退到既有的带主机/遗留安全名。V76 存储从该完整身份派生的带索引规范键与 v2-basename 键：读取不创建、不重命名，而经规范名的授权显式写入在同一个 resolve-or-create 写入器事务里只晋升 `projects.name` 并保留 UUID。项目 `_meta.md` 携带可选的完整身份/来源加派生键；干净 reindex 验证它们并重建同样的 UUID/名称/坐标查找，没有身份的旧清单仍有效。跨 forge 或多候选的歧义键失败关闭。本地标记还可以把至多 16 个经验证的曾用名作为一个临时 `aliases` JSON 数组查询值发送：查找留在所选 workspace 内，要求检出的完整带主机 git 远端身份等于存储行，读取返回而不重命名，并让捕获只执行同样的经授权、保 UUID 的规范晋升。aliases 不被存储，并在钩子路由缓存里保持独立。精确的操作者主目录标记还可以定义有界的 `[routes.identity."host/path"]` 与 `[routes.path."absolute-or-tilde-path"]` 块：精确的带主机远端匹配赢过最长的逐组件词法路径匹配；任何可达的非主目录本地设置标记两者都赢；畸形或有歧义的路由映射失败关闭；所选字段复用既有标记线上格式，无服务器/schema 变更。`AI_MEMORY_HOME` 对原生调用者是权威；可移植客户端用 `HOME`/`USERPROFILE`，Docker 对比其转发的宿主 cwd。见 `docs/marker-file.md#repository-identity`。`projects.access_mode`（V68；默认 `open` / `restricted`）决定是任何已认证用户、还是只有 root、创建者（`projects.created_by`，V69）与授权持有者（`project_grants`，V68，单项目；`workspace_grants`，V115，#2444，workspace 的每个项目）能到达它，由 `ai_memory_store::authorize_project` 决定（见 `docs/users.md#per-project-access`）。`projects.profile_contribute` / `profile_consume`（V74）记录标记的 `[profile]` 选择退出，会话启动时转发；`profile_candidates`、`profile_harvest_marks` 与 `profile_entry_ledger`（V75）保存画像环节的证据、逐项目读取位置与它写的条目。`projects.default_result_limit`（V109，可空 `1..=100`）记录标记的 `[retrieval] default_result_limit`，会话启动时转发；调用未给显式 `limit` 时 `memory_query` 对该项目返回它（NULL 继承全局 `[retrieval] default_result_limit`，再退到内建 10）。`projects.min_relevance`（V110，可空 `0.0..=1.0`）记录标记的 `[retrieval] min_relevance`，同样转发；调用未给显式 `min_relevance` 时 `memory_query` 排除低于它的命中（NULL 继承全局 `[retrieval] min_relevance`，再无下限），且只看重排器校准过的分数——已解析下限但未配置重排器时被拒绝，而不是应用到融合排名。`projects.extra_scopes`（V122，#2696，可空的规范逗号分隔 `workspace/project` 列表，至多 25 个）记录标记的 `[recall] extra_scopes`，会话启动时转发，且只为对该项目有 Write 的调用者写入；单项目 `memory_query` 用调用者自己的 Read 授权解析每个名字（缺失、歧义与被拒的名字一律跳过），并经共享混合排序器与项目一起检索，其命中标注 `scope: "extra"`。保留项目：`scratch`、`_global`（共享偏好；单用户画像存放于其 `profile/` 下）、`_profile`（workspace 画像）与 `_profile.<user id>`（私有画像，总是 `restricted`）；捕获绝不归因于其中任何一个（见 `docs/cross-project-profile.md`）。 |
| `pages` | 带版本 wiki 页面，`is_latest` + `supersedes` 链。M8 列：`last_accessed_at`、`access_count`、仅衰减墓碑标记 `superseded_at`。M9 列：`embedding_provider`、`embedding_model`、`embedding_dim`。V36：`expires_at`（frontmatter TTL）。V37：`salience`（NULL = `salience_default`；从 `page_feedback` 派生）。 |
| `pages_fts` | `(title, body, path_search)` 上的 FTS5 虚拟表，外加把 `-`/`_` 变成空格的 `title_parts` / `body_parts` 拼写（V100，#2013），所以带连字符的 token 与它的每个单词都能各自命中；触发器自动同步。 |
| `pages_cjk_fts` | 对页面标题、正文与路径里的 CJK 连续段、及其规范化的阿拉伯文连续段（#2426）派生的单字/双字（unigram/bigram）FTS5 索引。写入器在页面事务里更新它；启动时在升级后补齐缺失行，V114 丢弃 #2426 之前存储的阿拉伯文行，让补齐用阿拉伯词项重建（#2439）。只在有界查询含汉字、假名、谚文或阿拉伯文时被查询；三连及以上的 CJK 字符串匹配一组去重后的有界双字 `OR` 词项，连同连续双字短语一起，让无空格的自然语言问句得到词法命中而精确短语排第一（#2817）；带引号短语与 `AND`/`NOT`/`NEAR` 查询留在主 FTS 流上以保持其约束。 |
| `sessions`、`observations` | 净化后的、有界的生命周期钩子投影。`sessions.ended_observation_count` 是恢复会话重进结束资格的稳定代际水位线；那个决策不用墙钟。它们是运营审计轨迹，不是完整的原生转录。 |
| `session_consolidation_jobs` | 自动 LLM 整编的持久、观察代际幂等队列。PreCompact / PostCompaction 检查点任务无论会话是否结束都入队（恢复的会话保留 `ended_at`）；选择启用的 SessionEnd 任务需要会话已*结束*，两者由观察代际排序。一个有界的服务器工作器按公平的逐 `(workspace_id, project_id)` 轮转顺序租任务（V117 `idx_session_consolidation_jobs_project_started`），带退避重试提供方失败，并在重启后恢复过期租约。配置了整编器工作器就启动；SessionEnd 入队仍在 `AI_MEMORY_CONSOLIDATE_ON_SESSION_END` 之后。手动 `memory_consolidate` 在带外写它的页面，然后与本表对账（把该会话的 `failed`/`pending`/`superseded` 行翻成 `completed`，绝不碰活着的 `running` 租约），所以操作者不会为实际已整编的会话看到 `failed` 任务。 |
| `observations_fts` | 裸观察 `(title, body)` 上的 FTS5 虚拟表，带同样的 `title_parts` / `body_parts` 拼写（V100，#2013）。供给有界的 `raw_hits` 回退，以及（经默认开启的 `[retrieval] observation_stream`）为会话页面投票的观察证据 RRF 流。 |
| `observations_cjk_fts` | 为无空格 CJK 观察文本及其规范化阿拉伯文连续段派生的单字/双字伴随索引；V114 重建 #2426 之前存储的阿拉伯文行（#2439）。它遵循与 `observations_fts` 相同的事务写入、作用域、所有者可见性、裸回退、时间线与会话投票边界。 |
| `workstreams`、`managed_runs`、`workstream_native_sessions` | `ai-memory run` 的可选租约状态加逐外壳的原生源与投递游标。 |
| `workstream_events`、`workstream_events_fts` | 只追加的归一化可见转录事件与全文检索；不可变的净化源批次也在 `raw/workstreams/` 下。 |
| `links` | wikilink / markdown 交叉引用。`to_page_id`（全局 PageId）对未解析的前向链接可空。`to_workspace` / `to_project` 携带跨项目作用域（NULL = 源页面自己的项目）。嵌套页面上的裸 Markdown 链接存储它解析到的根页面或兄弟页面；页面出现或消失时，写入器在同一事务里重提取依赖它的同项目页面的链接（`relink.rs`，#2954）。 |
| `handoffs` | 类型化的跨智能体交接记录（open / accepted / expired）。V101 `manual` 标记 `memory_handoff_begin` 交接，后者现在可以携带调用者自己的会话（#2014）；`manual = 1` 或无 `from_session_id` 的行是手工交接：cwd 匹配按整个项目、投递时优先，且绝不被刷新、也不被当作自动接力棒清扫。V129 `scope_inferred` 记录手工交接的项目是猜的（1）还是显式命名、匹配或取自调用者会话（0）；NULL 表示未记录（#2620）。 |
| `page_embeddings` | 最新页面的可选向量行，`(provider, model, dim)` 反范式化，让混合检索能在嵌入配置变更后忽略过期向量并报告缺失嵌入诊断。 |
| `page_feedback` | 按页面*版本*为键的只追加 `memory_feedback` 信号（`helpful` / `not_helpful` / `stale` / `wrong`），带可选的净化 reason 与 `salience_after`。派生 `pages.salience` 的事实源；lint 环节读取未解决的 stale/wrong 行并 join `is_latest = 1`，所以重写就让发现退役。 |
| `query_page_signals` | 选择启用（`[retrieval] query_signal_weight > 0`）的按查询排名关联（V98）：每 `(workspace, project, 规范化查询哈希, 页面版本)` 一行，带净化后的查询文本（≤256 字符）、不同会话的 `signal_count` 与最后写入会话。只为有写授权且会话感知的调用者、在其读取或对上一查询命中的 `helpful` 之后写入；`not_helpful` 删除该行，`purge_session` 删除该会话最后写的行，项目与页面外键级联。 |
| `retrieval_history`、`retrieval_history_hits` | 选择启用（`[retrieval] record_history = true`）的逐会话检索历史（V111，#2038）：每次单项目 `memory_query` 调用一行 `retrieval_history`，以 `(workspace, project, session)` 为键，带清洗后的查询、解析出的 `scope_kind`、活跃的 `source` 流、生效的 `result_limit`/`min_relevance`/`filters`、`duration_us`、`result_count` 与任何软性 `notice`；每个返回命中一行 `retrieval_history_hits`（位置、页面路径、页面版本、校准的 `relevance`、排名 `explanation`）。经写入器 actor 尽力写入，逐会话修剪到最新的 `[retrieval] history_retention_per_session` 条；`session_id` 不是 `sessions` 外键（查询可以早于 `begin_session`），项目/workspace 外键与 hits 外键级联，且 `purge_session`、`purge_project` 与 `delete_workspace` 在每个项目里显式删除其会话的行，因为记录按被查询的项目归档。只读，由 `/web` 仪表盘在逐项目授权与会话所有者过滤器之后渲染。 |
| `page_access` | 每最新页面与限定操作者身份一行。在不改变既有共享访问计数器的情况下提供可选的访问广度留存项。 |
| `page_evidence` | V63 对「什么产生或再次确证了每个页面版本」的只追加记录：整编引用它所跑的 `session`，在页面 upsert 事务里写入，清除时级联。供读取时、零 LLM 的**信念强度（belief-strength）`confidence`**（`ai_memory_store::belief`，B1 / `docs/design-hindsight-borrowings.md` P2）：一个有界的 `[0.0, 0.95]` 函数，输入为不同的支撑会话（广度而非原始计数）、最新目击的新近度与活跃的 `contradicts` 计数。以 `confidence` + `evidence_count` 暴露在 `memory_query(explain=true)`、以 `evidence_rows` 暴露在 `memory_status`，并用于给选择启用的 `settled_first` 简报排序——全部**不影响排名**。它只在 `[retrieval] belief_authority_weight`**默29574认 `0.0`/关，R2 门控**）之下折入 `PageAuthority`，作为 `[0.55, 1.50]` 钳制内的一个有界因子；取代（supersession）无视证据总是获胜（被取代版本绝不被抬升）。 |
| `page_sources` | V112 记录每个页面版本由哪些观察编译而来（#2164，`docs/design-memory-poisoning-provenance.md` 第 1 步）：`(workspace_id, project_id, page_id, observation_id)`，在页面 upsert 事务里从写入携带的会话引用（`PageEvidence::observations`）写起。整编列出文本进入其提示词的观察（`ProjectedObservations::source_ids`）；带 `session_id` 的 `memory_write_page` 列出目标项目里该会话的观察。存储只保留被引用会话在页面自己 workspace 与项目内的观察。行按版本计（新版本从自己的编译开始，未变的版本累积），随页面走过 `move-project`、`merge-project` 与 `move-session`，并随被删版本级联。`observation_id` 不是外键，所以 id 比被清理的观察活得久。无回填。经 `ReaderPool::page_compiled_sources` 读取；`memory_lint` 用它标记引用的观察全被清理或清除的 `ungrounded` 编译页，但目前没有任何东西在它上面排名。与 `page_evidence` 不同——后者以不透明 id 为信念强度统计支撑会话。 |
| `agent_messages` | V64 跨项目消息收件箱/队列（`docs/agent-messaging.md`），V90 扩展了可选的认知性质/证据。从一个发送者坐标到一个接收者坐标的定向、认领一次（claim-once）邮件；`pending`→`claimed`（恰好弹出一次，交接式比较并设置）或 `pending`→`cancelled`（发送者撤回）。唯一跨逐项目隔离的表，所以读取以接收者坐标（收件箱）或发送者坐标（发件箱）为键；`from_owner_user`/`claimed_by_user` 只是归因，绝不是读过滤器。接收者收件箱深度有上限。两个坐标对都 `ON DELETE CASCADE`。 |
| `pages.compacted_at` | V65 可空的 A2 降层（tier-down）标记（`docs/design-memory-aging.md` §A2）。遗忘清扫对冷情节页做抽取式压缩（选择启用 `[decay] compact_cold_episodic`）而不是驱逐时设置；在唯一的页面 upsert 咽喉点从 `compacted: true` frontmatter 镜像派生，所以标记与压缩后正文落在同一事务里。加列 `ADD COLUMN`，无回填；清扫惰性填充。清扫与 curator 跳过带标记的页面，所以它绝不被再压缩、再驱逐或再报为冷。可逆：压缩前的完整正文留在 git + 取代链里。 |
| `session_usage` | V91 每会话一行：在 `stop` 或 `session-end` 上报的累计输入/输出/缓存写/缓存读 token（Claude Code 转录 + `<session>/subagents/`、Codex、OpenCode 2 `_ai_memory_usage_calls`、Antigravity CLI `statusLine` 观察器或经验证的转录回退 `_ai_memory_usage`，以及 Pi 会话总量，#2486），外加最后见到的模型名。客户端侧写入（`ai-memory-cli` 的 `session_usage` 模块或生成插件；`hook.rs` 拼接 `_ai_memory_usage` / `_ai_memory_usage_calls`；写入器按列以 `MAX(existing, reported)` upsert）。清除/删除时随其会话级联。展示在 /web 项目页的 Tokens 统计与 Sessions 表；从未上报用量的会话为 `None`（不是零）。 |
| `token_calls` | V92 逐会话的原生响应身份（Claude Code、Codex 与 OpenCode 2 `_ai_memory_usage_calls`），带无内容的输入/输出/缓存计数器。活跃钩子在一个写入器事务里按列取最大值合并部分/重放响应，然后刷新累计会话用量。项目读取先授权项目、应用会话所有权，再计数或排名。V92 还把历史 Codex 输入总量换算成新鲜输入，排除缓存读。 |
| `agent_messages.to_agent` | V93 可选的已注册外壳接收者；NULL 保持共享项目收件箱。两个认领守卫都强制按址投递。 |
| `agent_messages.cancelled_at` | V119（#2694）：消息被取消的时刻；`message purge` 从它起算被取消邮件的老化。V119 之前取消的行保持 NULL，从 `created_at` 起算。 |
| `agent_messages.to_session_id` | V120 可选的会话接收者（#2745），发送时检查为发送者在接收项目里可见的会话；NULL 允许任何会话认领。两个认领守卫都强制它，收件箱提示计数也按它计。无外键，所以被删会话的邮件绝不变成共享邮件。 |
| `agent_messages.expires_at` | V124 可选过期（#2857），微秒，同 `pages.expires_at`。从那一时刻起消息不进列表与计数，每个认领守卫都拒绝它，接收项目的遗忘清扫在其 pending 期间删除它。NULL 永不过期。 |
| `agent_messages.broadcast` | V125（#2855）：1 标记接收项目（设了 `to_agent` 时为其下）每个会话各认领一次的邮件。认领让它保持 `pending`；认领谓词只接纳还没有该消息回执的会话。绝不与 `to_session` 组合。 |
| `agent_messages.intent` | V127（#2986）：发送者声明它期望什么，`action_requested` 或 `information`；未声明则为 NULL——包括 V127 之前排队的所有消息。存储并返回，绝不推断，也绝不用于路由或认领。 |
| `agent_messages.to_environment` | V128（#3008）：可选环境标签（`[a-z0-9][a-z0-9._-]{0,63}`，也是 CHECK）。认领谓词只接纳声明同一标签的认领，所以每个认领守卫、`claimable_only` 与提示计数（它们不声明任何标签）都遵循它。是已授权项目内的路由，绝不是身份。NULL 允许任何环境认领。 |
| `agent_message_receipts` | V125（#2855）：每（广播消息，认领会话）一行，主键让同一会话的第二次认领成为无操作。随其消息与随其会话级联；不带项目坐标，因为它只在 join 其消息时被读取。 |
| `token_calls` 上下文与 `token_call_tools` | V94 可空的原生回合/响应坐标与响应时间，外加以会话/响应为键的有界工具引用。一个写入器事务持久化计数器、来源与会话总量；工具随其响应级联。缺失的上下文保持未知。服务器端 UTC/模型/外壳/会话/回合/工具过滤器在作用域/所有者检查之后、分页之前运行。 |
| `agent_messages.state` `editing` | V95 让发送者在编辑时把一条 pending 消息移出队列。认领路径只选 `pending`，所以被扣住的消息不能按顺序或按 id 被弹出。行保留其 id 与 `created_at`，`edited_at` 记录最后一次文本变更。`ops::begin_message_edit` 与 `finish_message_edit` 是限定于接收者坐标与期望状态的单条 `UPDATE`，所以已收取、已取消或别人的消息不受影响。保存经净化器与 `message_send` 准入。 |
| `observations.file_path` | V99 可空的检出相对路径，记录被保留的文件工具 PostToolUse 点名的那一个文件；只在 `[ingest] index_file_paths` 开启（默认关）且只从原生钩子客户端与生成 TypeScript 集成的 `_ai_memory_file` 字段设置。`Sanitized::<NewObservation>::new` 清除带根、含 `..`、过长或被清洗改动的路径。部分索引 `idx_observations_file_path` 覆盖 `(workspace_id, project_id, file_path, created_at)`。该列随其行走过清理、清除、移动与合并。`ReaderPool::observations_for_file` 读一个项目，在限额之前应用会话所有者规则，且没有 `global` 或 `scopes` 路径（[设计](/design-file-path-index/)）。 |
| `client_activity` | 服务器级 MCP 工具调用计数，读写分列、按 UTC 日分桶。MCP 请求咽喉点以一分钟后台间隔冲刷缓冲的调用；失败批次从有界内存重试。每天至多存 128 个净化的客户端标签加 `other`，所以不受信任的 `clientInfo.name` 造不出与流量成正比的行。 |
| `auto_improve_proposals` | 暂存的学习与维护编辑，带不可变目标快照与只追加决策事件。待处理目标的唯一性按限定暂存身份划界；未归因提案保留历史的共享桶。 |
| `entities`、`entity_page_links` | V38 名词索引，从规范 frontmatter 派生。名称归一化且每项目唯一；链接指向不可变页面版本而检索过滤到最新版本。作用域配对触发器防跨项目链接。支撑第四条 RRF 检索流。 |
| `audit_log` | 每次变更，可按 `at DESC` 检索。 |

**记忆层级（M8 策略）：**

| 层级 | 生命周期 | 衰减 |
|---|---|---|
| 工作 | 仅当前会话 | 会话结束即硬丢弃（留在 `observations` 供取证） |
| 情节 | 30 天热 → 180 天冷 → 驱逐（或选择启用的 A2 降层） | `salience · exp(−λΔt) + σ · log(1+access_count) · exp(−μ · days_since_access) · (1 + breadth_weight · ln(1 + max(distinct_actors−1, 0)))` |
| 语义 | 无限期 | 无——仅可经 M7 LLM 重写被取代 |
| 程序 | 无限期 | 未再观察到则按频次衰减 |

`λ` 默认是标量 `[decay] lambda`，但可经 `[decay.half_life_days]` 按层级设置（每层级以天为单位的半衰期，换算为 `λ = ln(2)/days`）；未设置的层级用标量，所以默认与今天的单 λ 分数完全一致。

**抽取式降层（A2，选择启用）。** `[decay] compact_cold_episodic = true` 时，清扫在衰减驱逐环节*之前*跑一次压缩环节：尚未压缩过的冷情节页经 wiki 层重写，保留其 L0 `abstract:`、一段 L1 首段摘要，以及 L2 正则挖出的保留 token 集（路径、URL、代码片段、错误码、标识符），丢弃散文，而不是被打墓碑。重写取代先前版本，所以完整正文仍可达（git + 取代链；`restore-page` 可找回）。批量重写以每个源版本仍是最新为条件，在写入器事务内检查；任何并发编辑拒绝整批，既不替换该编辑也不部分压缩其兄弟。`V65` 的 `pages.compacted_at` 标记让压缩页对衰减环节成为终态（绝不再压缩、绝不再驱逐、绝不再报为冷）。零 LLM，默认关；未来任何默认开启都由 R2 召回无回归证明门控。

**LLM「做梦」环节（B2/B3/B4，选择启用 LLM，默认关，默认开之前须过 R2 门）。** A3 以*抽取式*（零 LLM，保留 token 并集）收敛近重复的冷簇；做梦环节（`ai-memory-consolidate::dream::run_dream_pass`）把每个冷簇交给配置的提供方重写为一页连贯页面——散文连贯的合并，抽取做不到。它在遗忘清扫物化的*同一*有界冷集上复用 A3 的聚类数学（`adaptive_eps` / `dbscan`；`sweep::materialize_cold_set`，不变量 #2）。只在设置了 `[dream] enabled` 且配置了提供方与嵌入器时运行；没有提供方的存储保持零 LLM 的 A3 路径（不变量 #13）。它**绝不删除源**（不变量 #16）：保留度最高的成员被重写，每个被合并走的成员以合并注记残页*被取代*，所以合并前的完整正文仍可达（git + 取代链；`restore-page` 可找回）；`page_evidence`（`reconsolidation` + `b2_dream:<id>`）记录哪些成员喂了每次合并（防幻觉合并守卫）。重写走带门的 apply 路径（LLM 之前 `preflight_admission(Consolidate)`，然后单写入器 actor 上 `Wiki::apply_batch`，不变量 #2），**先 `dry_run`**（返回计划，不调 LLM 也不调写入器）且**只用 JSON-schema 结构化输出**（不变量 #7）。调度（B3，在 `serve.rs`）只在 `[dream] idle_window_secs` 无客户端活动之后才开跑（从工具路由器的共享 `ActivityClock` 读取），活动一恢复**立即取消**（簇之间轮询一个廉价的 `DreamCancel` 旗标），每次运行限 `max_clusters_per_run` 个簇（不变量 #5）。工作按**惊讶度优先**排序（B4）：在嵌入空间里离最近的既有（非冷）页面最远的最新颖簇先做。每次运行返回可观察的 `DreamReport`，坏运行绝不无声。无新迁移（复用 `page_evidence` + 取代）；无新 MCP 工具。

置顶页面（frontmatter `pinned: true`）豁免于所有衰减路径。`_slots/` 下的页面自动置顶，并在简报/explore 快照中作为小小的可编辑记忆槽位露出。槽位页可用 `slot_kind: state` 或 `slot_kind: invariant` 声明写入模式；省略表示 `state`（向后兼容）。可变工作上下文（当前焦点、待办事项）用 `state`。高阻力的项目上下文、身份、规则或用户偏好用 `invariant`；除非新观察直接矛盾既有具体内容，整编不应重写既有 invariant 槽位。

共享服务器可选择启用 `[slots] per_user = true`。引擎与 MCP 槽位写入随后用从已认证 `IdentityKey` 派生的有界命名空间；会话简报与整编提示词包含共享槽位加调用者的命名空间。既有未命名空间化的槽位保持共享，默认保持关闭。精确的 wiki 读取与检索刻意不变：这个边界限制提示注入，不限制页面访问。

## 跨项目链接

页面通常在自己的项目内链接（`[[decisions/0001.md]]`，或指向 `../gotchas/x.md` 的 `label`）。wikilink 也可以点名另一个项目，让项目间的依赖成为图里的显式边：

* `[[project:path.md]]`——同一 workspace 的兄弟项目。
* `[[workspace/project:path.md]]`——另一 workspace 的项目。
* `[[_global:path.md]]`——默认 workspace 里保留的 `_global` 偏好项目，即使源页面在别处。裸 `[[name]]` 保持项目内；这才是点名共享作用域的形式。显式 `[[workspace/_global:path.md]]` 仍指所点名的 workspace。

解析器（`ai-memory-wiki::extract_links`）产出 `LinkTarget { workspace, project, path }`；存储针对被点名项目的最新页面解析它，并把作用域记进 `links.to_workspace` / `links.to_project`（NULL = 源自己的项目，常见情形）。解析是延迟安全的：指向尚不存在页面的链接保持 `to_page_id = NULL`，在该页面之后落地时由 `refresh_incoming_links_for_path` 重指——项目之内与跨项目皆然。

写在代码里的链接不是边。提取器与 `export-okf` 的 wikilink 重写器从 web 渲染器所用的同一个 CommonMark 解析器取得代码区间（围栏与缩进代码块、行内代码 span），所以它们恰好跳过读者视为代码的东西。

链接行跟随写下它们的扫描器，未变的页面不重建索引。`ai_memory_wiki::LINK_SCANNER_VERSION` 命名提取器记录的版本；`serve` 把它与 `backfill_watermarks` 里存的版本比较，存储落后时在后台从存储的 Markdown 重新推导每个最新页面的链接一次，只重写集合变化的页面（`WriterHandle::repair_link_index`，每批一个写入器事务）。版本只在整个 pass 无失败页面完成后记录，所以被打断的 pass 在下次启动时重跑。对未变文件的 reindex 也会刷新该页面的链接。见 [`lifecycle-ops.md`](/lifecycle-ops/)。

因为 `to_page_id` 是全局 id 且 `ReaderPool::page_links` 按 id join 不带项目过滤，已解析的跨项目链接无需额外工作就在其目标上作为反向链接浮现；`RelatedPage` 携带源的 `workspace` / `project`，所以依赖有标签、可导航。这正是把逐项目 wiki 变成一张依赖图的东西（另见 `memory_lint` 的悬空引用检查、简报的依赖方计数、以及 `/api/v1/graph` 端点）。

## crate 布局

```
crates/
├── ai-memory-core/        领域类型、错误、id。无 IO。
├── ai-memory-store/       SQLite + 写入器 actor + 读池 + 衰减数学。
├── ai-memory-wiki/        原子 markdown 写入、文件监视器、git。
├── ai-memory-mcp/         rmcp 传输 + 工具路由器。
├── ai-memory-hooks/       payload schema、净化器、/hook 入口。
├── ai-memory-llm/         提供方认证边界 + LlmProvider / Embedder trait。
├── ai-memory-consolidate/ Karpathy 摄取 / lint / 清扫 / 自动改进管线。
├── ai-memory-web/         只读 /web UI 与 /api/v1 JSON 路由。
├── ai-memory-workstream/  只读原生转录 + 启动适配器。
├── ai-memory-test-support/ 共享测试辅助（仅 dev-dependency，无测试二进制）。
└── ai-memory-cli/         `ai-memory` 二进制入口 + 瘦 HTTP 子命令。
```

每个 crate 单一职责、暴露类型化 API。无循环依赖。crate 间边界强制执行下面的横切不变量。

MCP 传输是 rmcp 3.13，同时服务两种协议生命周期：MCP 2026-07-28 客户端以 `server/discover` 开始并逐请求携带版本元数据，旧客户端仍完成 `initialize` 握手。HTTP 请求默认保持无状态；`--http-stateful` 只适用于遗留会话模式。stdio 桥把任一生命周期转发到该 HTTP 传输。

## MCP 工具面（27 个工具）

每个已注册工具都带显式的 MCP 标注：人类可读标题与只读、破坏性、幂等、开放世界行为。它们是给客户端的提示，不是授权：客户端必须把来自不受信任服务器的标注当不受信任，且每项运行时认证、所有权、作用域与准入检查保持权威。握手把完整的范围与信任契约放在详细路由参考之前，让在 2,048 字符处截断服务器指令的客户端仍能收到要点。核心之后是每工具一行的索引，收在 4,096 字符以内。这是 [Claude Code](https://code.claude.com/docs/en/mcp#tool-search-for-mcp-server-authors) 自 v2.1.296 起的指令上限，其工具搜索把每个工具定义推迟到 Claude 请求时才取，所以索引是那些会话开局能看到的唯一逐工具路由。测试把核心钳在 2,048、索引钳在 4,096 UTF-16 单位（#1980）。#920 的其余部分刻意未发布：描述缩短需要先做工具选择评估，才能从 MCP-only 客户端拿走自含指南；`response_format` 变体会放大每个读取 schema 又拿走后续调用需要的标识符；兼容期作用域并集会同时广告新旧两种形状。拆分服务器源码是内部可维护性决定，不是 token 成本特性，不需要搭公共协议变更的车。急于加载每个工具 schema 的客户端可以改为选择启用 12 工具的 `core` MCP profile：经 `/mcp?profile=core`、`ai-memory mcp-bridge --profile core`、`ai-memory install-mcp --tool-profile core`，或服务器级下限 `ai-memory serve --mcp-tool-profile core`；它把 `tools/list` 过滤到 `CORE_MCP_TOOL_NAMES`（`memory_query`、`memory_read_page`、`memory_recent`、`memory_write_page`、`memory_patch_page`、`memory_handoff_list`、`memory_handoff_accept`、`memory_feedback`、`memory_message_list`、`memory_message_pop`、`memory_message_send`、`memory_message_cancel`），并以 `-32602` 拒绝非核心 `tools/call` 请求与未知 `?profile=` 值。

| 工具 | 标注 | 用途 |
|---|---|---|
| `memory_query` | 只读 | FTS5 + 实体匹配 + 图 RRF + 可选向量 RRF + 观察证据流（默认开）检索，随后有界的类别/层级/置顶/标签/`trust_weight` 权威度调整（默认 `[retrieval] tool_result_weight = 0.85`，#2164）与裸回退。页面命中提升访问计数器。默认当前项目；单项目调用（项目隐式或以 `workspace`+`project` 点名）还把保留的 `_global` 偏好作用域以 `global_scope_hits` 并入，只有显式多 `scopes` 集合才选择退出（#930）；`scopes` 检索具名兄弟项目；`global=true` 一次检索所有项目（每个命中标注其 workspace + project）。`AI_MEMORY_RERANKER` 设为 `local`（别名 `hs-rerank-1`）、`llm`、`decisions-choice`、`gemini-decisions` 或 `rerank-api` 时，项目/scopes 候选池融合后至多做一次最终相关度环节（`local` 在进程内 CPU 跑；`llm`、`decisions-choice`、`gemini-decisions` 与 `rerank-api` 对查询/标题/片段数据有界并 JSON 编码，受 `llm_max_concurrent` 门控），任何超时、提供方错误、无效/不完整分数集或并发饱和都保持调整后的顺序。独立的 `global=true` FTS-only 排序器与补充的全局偏好命中不重排。`explain=true` 给项目/scopes 命中附逐命中 `score_details`（逐流排名、匹配实体、原始 FTS/余弦/实体逆频率分数、观察流投票时的匹配观察 id、RRF 贡献、图出处——含邻居经哪条类型化边（`causes`/`fixes`/`contradicts`）到达、页面证据数、权威度乘数、`trust_weight`、可选重排分数）加顶层 `streams_active` 列表与一个 `timings` 对象（每流墙钟毫秒：`fts_ms`、`entity_ms`、`vector_ms` 为存储向量扫描、`graph_ms`、`observation_ms`、`rerank_ms`；未运行的流省略，`scopes` 检索按流求和；`rerank_candidates` 是选给重排器的命中数）。计时只在 explained 查询上读取；正常路径不为它读时钟。全局 FTS-only 排序器报告其活跃流与 `fts_ms` 而无逐命中细节；`as_of` 不报计时。`include_expired=true` 也返回 TTL 过期页面。`include_superseded=true` 还在 FTS/实体/向量/图流上返回被取代（非最新）的页面版本，每个命中标注 `superseded: true`（当前版本绝不标记）；默认关与 latest-only 行为逐字节一致，`global=true` / `as_of` 不受影响。`pin_first=true` 把项目有界的 pinned 最新页面（`ReaderPool::list_pinned_pages`，上限 10）前置到融合命中之前，按页面 id 去重（同时匹配的 pinned 页只出现一次，标 `pinned: true`），再按请求 limit 截断；它只作用于单项目检索（默认或 `workspace`+`project`），在 `scopes`/`global`/`as_of` 上被忽略，默认关逐字节一致。`answer=true`（选择启用，默认关）额外经配置的 LLM 提供方在顶部命中上合成一个带引用的自然语言答案（`complete_structured`，JSON-schema `{ answer, citations }`），以 `answer: { text, citations }` 附上。引用路径必须恰好标识一个给出的页面版本，补充偏好页包括在内。重复引用按模型顺序去重。未知路径、或同一路径对应不同页面 id 时，整个答案扣发，返回 `answer_unavailable` 与未变的检索命中；同路径历史版本也算。空引用对弃答仍有效。这验证的是来源身份，不是生成内容的真实性。没有配置提供方时返回命中加一条 `answer_unavailable` 说明而不是报错；`answer` 未设/为 `false` 时不访问任何提供方，响应逐字节一致（不变量 #13）。它只作用于正常的单项目/`scopes` 路径；`global`/`as_of` 忽略它。可选 `[query_answer] max_context_tokens` 限定合成准入，同时保留全部检索命中。每个 UTF-8 输入字节计一个估算 token；序列化 schema 字节与固定 1024 单位的提供方信封余量也计，推理层级的输出余量单独预留。这是一个保守的准入契约，不担保每个提供方的分词器或分帧。答案准入让已知的取代后继优先于前驱，同一 workspace/project 与规范化精确标题内新证据优先。一个有界的元数据查询只读已授权的命中 id；规范会话页面用会话开始时间而非摄取时间。无关证据保持检索顺序。完整片段先于任何裁剪被准入。否则未用完的空间可以再放最后一句完整的话或陈述，省略号标记删掉的文本；没有完整边界的残句省略。边界规则识别句子标点与代码语句终结符，不做语义推断。空片段与纯标点片段省略。`answer_context` 报告 `admitted`、`omitted`、`clipped`、`estimated_input_tokens`、`reserved_output_tokens` 与 `max_context_tokens`；只在准入运行时出现。固定内容或证据放不下时不调提供方，`answer_unavailable` 随完整命中返回。问题绝不被静默裁剪。引用校验只用已准入来源。预算提示词里取代状态是显式的。裁剪可能删掉限定语或更正；调用者应查看回执与原始命中。显式零或过小的上限阻止合成；只有省略才关闭准入。省略配置保持既有线上请求与响应字节。答案质量尚未经评测验证。可选 `reasoning` 层级（`minimal`（默认）/ `low` / `medium` / `high` / `max`）调节合成努力：`ChatRequest` 不带逐请求推理字段（提供方级 `reasoning_effort` 在构造时从配置固定），所以层级映射为在路径基值上缩放的逐层级 max-token 预算（answer 基值 2000；`minimal` = 1x = 逐字节一致，`low` 1.5x，`medium` 2x，`high` 3x，`max` 4x）。层级只在 `answer` LLM 路径运行时生效（不变量 #13）；未知值被 schema 拒绝（不变量 #7）。可选 `kind`、`tag`、`tier` 与 `path_prefix` 过滤器在排名之前收窄候选，每条流都适用，包括 CJK 子串检索。 |
| `memory_recent` | 只读 | 最近更新的 `is_latest=1` 页面。可选的字面 `path_prefix` 在限额之前保留一个页面家族，跨项目的 `default_global` 列表也适用。 |
| `memory_read_page` | 只读 | 按 `path` 或按 `query` 的首个 FTS5 命中取单页正文；可选 `workspace` + `project` 定位具名兄弟 workspace/项目。正文受 `max_chars` 钳制（默认 12000，最大 64000）；响应含 `truncated` 与 `total_chars`。智能体需要多于 `memory_query` 的 24 词片段时用。`include_related=true` 还从该页向外游走链接图（有界 BFS，每节点复用 `page_links` 原语：默认 1 跳、硬上限 3 跳、全局 visited 集合防重防环、总节点上限 50、跨项目感知），返回可达页面的 `related` 数组，各自标注 `depth`（跳数）与 `direction`（`link`/`backlink`）；默认关时不加 `related` 字段。响应以 `page_id` 携带页面当前版本——比较并写入调用回传的值——外加至多 100 个解析出的 Markdown 标题与 `memory_patch_page` 用的精确小节 SHA-256 令牌（`sections_truncated` 报告溢出）。小节哈希总是覆盖完整正文，即使返回正文被截断。围栏代码里的标题被排除。`expires_at` TTL 已过的页面仍返回并带 `expired: true`；活页响应无此字段。精确读取可以用稳定的 `project_id` 代替 `workspace` + `project` 点名一个既有项目。 |
| `memory_patch_page` | 破坏性 | 在解析出的 Markdown 小节内或文件末尾原子追加、添加唯一的 2-6 级小节、或替换一个小节。它要求当前页面 id；替换还要求读取返回的精确小节哈希。所有编辑对同一份捕获正文解析，歧义/冲突在写入前失败，产出的完整页面走 `Wiki::write_page_if`，保留 frontmatter 与正常的净化器、准入、归因、取代、索引、回滚与 git 检查点边界。既有作用域的写授权失败关闭，不能创建目标。`scope: "global"` 指向保留的全局作用域，与 `memory_read_page`、`memory_write_page` 相同。可选 `pinned` 在同一次条件写入里置顶或取消置顶；设了 `pinned` 时 `edits` 可为空，客户端可以不重发页面元数据就翻转置顶（#2959）。永远置顶的 `_slots/` 页面拒绝 `pinned: false`。 |
| `memory_read_session_observations` | 只读 | 翻阅一个会话的原始钩子观察（带完整净化正文的 `ObservationRecord`，每行按 `body_max_chars` 钳制），限定于落在解析作用域内的行与调用者可见的会话；`total` 与 `elided_other_scope` 报告作用域内计数与会话留在另一项目的行。省略 `session_id` 读取捕获工作最新、且不是调用者自己的可见会话（已结束或被切断；`ReaderPool::recent_session_activity`，30 天，优先调用者会话的 cwd），否则读取最新完成的可见会话。`session_id: "current"` 在客户端转发其钩子会话 id（`X-Memory-Actor-Session-Id`）时解析为调用者自己的钩子会话，否则被拒（#1983）。 |
| `memory_status` | 只读 | 计数、路径、版本，外加作答的 `scope`：`workspace`、`project` 与 `resolved_by`（`explicit`、`session`、`shared_slot`、`startup_seed`、`default`、`default_after_mismatch`）。无作用域读取若由 `startup_seed` 或 `default_after_mismatch` 解析，还记一条服务器警告。 |
| `memory_briefing` | 只读 | 结构化的计数/活动/规则/槽位/近期快照。项目作用域快照还带一个有界的 `pinned` 列表（至多 10）——项目的 pinned 最新页面（`pinned = 1`，最新在前）——作为常备的 SessionStart 热上下文；与按 `_slots/` 路径前缀为键的 `slots` 不同；项目没有置顶页时为空并从 JSON 省略，所以默认形状不变。选择启用 `settled_first: true` 时以该项目资历最高的至多 8 页 `rule`/`decision` 开头，按证据数再按新近度排序；默认关。`scope` 点名被简报的 workspace/project，`resolved_by` 说明它如何被选中。`recent_sessions_limit`（1-50）设定列出多少个近期会话。选择启用 `include_lease_state: true` 加服务器时间 `observed_at`，以及每个近期会话其托管运行的 `lease_state`（`current`、`expired`、`finished` 或 `unknown`；见 `docs/managed-workstreams.md`）。`lint` 在一次 lint 运行把计数写进 `_lint/report.md` 后出现，给出报告的 `warnings`、`findings`、`updated_at` 与至多五个 `warning_pages`；会话启动上下文在 `warnings` 非零时加一行只含计数的文字。 |
| `memory_explore` | 只读 | 简报快照之上的 LLM 散文摘要，无提供方时退化为 JSON。可选 `reasoning` 层级（`minimal`（默认）/ `low` / `medium` / `high` / `max`）按其基值（16000；与 `memory_query` 相同的 1x/1.5x/2x/3x/4x 映射）缩放摘要的 max-token 预算；在无提供方的纯简报路径上无效，`minimal` 逐字节一致。 |
| `memory_handoff_begin` | 破坏性 | 为下一个智能体开一条所有者限定的交接；`shared=true` 刻意把它发布给项目。可选 `workspace` + `project` 定位具名兄弟 workspace/项目。 |
| `memory_handoff_list` | 只读 | 列出自己/共享的交接，正文与身份字段可检视；不认领、不过期。`state` = `open`（默认）、`accepted`、`expired` 或 `all`；`accepted_by_session` 在限额之前把历史收窄到一个接收会话；`metadata_only=true` 只返回生命周期 id 与时间戳（无摘要、问题、步骤、文件、cwd 或所有者）；`after` 接上一页的 `next_after`，`has_more` 说明是否还有更多行（#2733）。所有者过滤器在每种状态下都适用。仅 root 的 `any_owner=true` 跨操作者恢复。可选 `workspace` + `project` 定位具名兄弟 workspace/项目。 |
| `memory_handoff_accept` | 破坏性 | 取回 + 确认一条开放的自己/共享交接。从 `memory_handoff_list` 传 `handoff_id` 认领那一确切行；省略它仍认领最新的合格开放交接（自动交接按 cwd 匹配），空白 `handoff_id` 被拒而不当作省略。仅 root 的 `any_owner=true` 跨操作者恢复。可选 `workspace` + `project` 定位具名兄弟 workspace/项目。返回 `handoff` 加 `status`：`claimed`（本次调用赢得它）、`consumed_by_hook`（调用会话自己的 SessionStart 已认领，所以已在上下文里；需要钩子认领时所用的会话 id，即会话感知客户端）、或 `none_pending`。 |
| `memory_handoff_cancel` | 破坏性 | 把误建的确切可见开放交接 id 标记过期；仅 root 的 `any_owner=true` 跨操作者恢复。 |
| `memory_message_send` | 破坏性 | 向另一个项目的收件箱发一条定向跨项目消息（V64/V90）。要求 `to_workspace` + `to_project`；接收者必须已存在（失败关闭，绝不创建）。正文与可选证据经机密清洗并有大小上限；`measured` 性质要求非空证据。拒绝推断出的发送者作用域（静态客户端传 `from_workspace` + `from_project`）。唯一刻意跨项目隔离的工具。可选 `to_agent` 把认领限定到一个已注册外壳，`to_session` 限定到发送者可见的一个已注册会话；可选 `expires_at` 在某一时刻终止投递；`broadcast=true` 让每个会话各认领一次（不与 `to_session` 同用）；可选 `to_environment` 把认领限定到声明该环境标签的调用者（路由，不是身份）；可选 `intent`（`action_requested` / `information`）记录发送者的期望；`from_agent` 记录发送者的外壳。 |
| `memory_message_list` | 只读 | 列出本项目的待处理邮件：`box="inbox"`（可弹出，默认）或 `box="outbox"`（可取消）。传 `after_id` 加上一页最后一个 id 读下一页；未知或别家的 id 返回空页。`claimable_only=true` 只保留调用者可弹出的收件箱邮件，带弹出自己的认领谓词。`receipt_for=<id>` 只向认领了该消息的会话与操作者回答 `claimed_by_caller`（带 `claimed_at`），否则 `unknown`，不带正文。广播邮件带 `broadcast`，且对被记录为项目内会话的调用者带 `claimed_by_caller`。正文是不受信任的跨项目输入。推断的作用域加 `resolved_scope` / `scope_source` / `hint`。 |
| `memory_message_pop` | 破坏性 | 恰好一次认领一条收件箱消息（最旧的，或指定 `message_id`）；以围栏的不受信任输入带发送者出处返回，空时返回 `null`。拒绝推断的作用域。可选 `agent` 只认领点名该外壳（或未点名任何外壳）的消息。点名会话的邮件只为其会话弹出：调用者自己的，或静态客户端在 `session_id` 里点名的可见会话。点名环境的邮件只对声明同一 `environment` 标签的调用弹出。 |
| `memory_message_cancel` | 破坏性 | 按 `message_id` 撤回一条已发送的 pending 消息，省略时清空整个发件箱。限定于发送者项目；拒绝推断的作用域。 |
| `memory_consolidate` | 破坏性 | LLM 驱动的页面重写。`multi_page=true` 原子扇出；路径点名既有置顶页的更新被跳过（`_slots/` 除外）。省略 `session_id`（或发空白）整编解析出的项目里最新完成的会话；没有的项目上同样的省略以 `no completed session in <scope>` 失败。整编提示词把目标项目活跃的保留 `_prompts/consolidation.md` 正文作为净化、2000 字符钳制、JSON 编码、不受信任的参考性偏好追加；TTL 过期页面被忽略，逐调用 `instructions` 参数一次性覆盖该页。两套系统提示词都保持 schema、证据、披露、工具使用与输出规则的权威。 |
| `memory_feedback` | 写 | 按确切 `path` 记录一页的质量信号：`helpful`/`not_helpful` 对清扫候选情节页抬/压 `pages.salience`，而 `stale`/`wrong` 给显著度兜底并把任何当前页作为 `feedback_flagged` lint 发现浮出。绝不删除；路径在事务中解析到当前版本，之后的重写清除它。检索到的内容本身绝不授权反馈。 |
| `memory_auto_improve` | 写 | 手动评审一个已完成会话，并经自动改进批准路径应用或暂存验证过的 wiki 编辑。无会话 ID 时选择尚无已持久化自动改进运行的最新完成会话，重复调用推进跳过预检的会话；显式 ID 保持可重跑。服务器也为新会话排期评审；`[auto_improve] require_approval = true` 让提案挂起等人审。 |
| `memory_write_page` | 破坏性 | 用户显式要求记住/标注时写持久 wiki 知识。`scope: "global"` 写进保留的 `_global` 偏好作用域，`scope: "profile"` 写进调用者的跨项目画像（路径放在 `profile/` 下）；可选 `expires_at` 设 RFC3339 或仅日期的 TTL；可选 `session_id` 引用同项目的一个会话作证据，在 `sessions/<id>.md` 上还会盖会话页 frontmatter 并了结排队中的整编任务；可选 `source_files`（至多 16 个 `{path, commit}` 条目）点名页面描述的仓库文件，`memory_lint` 检查仓库漂移（`code_stale`），并经 `GET /api/v1/source-files` 供 `ai-memory check-diff` 使用。创建全新持久项目页时返回至多三条同项目 `similar_existing_pages`（`{page_id, path, title, rank}`）BM25 重叠提示，让智能体去合并或改调 `memory_patch_page` 而不是重复建页（覆盖写、`sessions/*`、`profile/*`、内部命名空间与恢复时不返回）。没有 `session_id` 时，MCP 覆盖与重建对被取代版本、衰减/对账墓碑与被删页面谱系强制单调不升级的 `trust_class`（#2164）。可选 `expected_page_id`（读取返回的 `page_id`）只在它仍是最新版本时写入（空白被拒而不当省略），`create_only: true` 拒绝覆盖既有页面；前置条件失败则什么都不写，返回 `reason: "precondition_failed"` 与当前版本（见 `docs/programmatic-memory.md`）。精确页面读取与写入可以用 `workspace` + 稳定 `project_id` 选择既有项目；它与项目名互斥，且绝不创建作用域。没有目的地时，注册检出内的可选 `cwd` 把写入路由到那个项目，授权方式与点名项目相同（#2705）。 |
| `memory_resolve_write_target` | 只读 | 对确切的既有 `workspace` + `project` 或 `project_id` 做带写授权的预检，无回退/创建/晋升，返回规范名与稳定 id。批量导入器在第一次写入之前解析每个映射目的地，让坏映射不会只在先前批次落地之后才失败。 |
| `memory_write_pages_batch` | 破坏性 | 把 1-100 个完整页面版本原子写入一个既有项目，以 `workspace` + `project` 或稳定 `project_id` 选择。每个条目都是条件的（`create_only` 或 `expected_page_id`），重复路径被拒，单正文上限 1 MiB、合计上限 8 MiB。准入、净化、归因、单调 `trust_class` 不升级、索引更新与回滚走同一个 `Wiki::apply_batch_if` 边界；一处不匹配返回其请求下标/当前 id 且什么都不写。面向有界的伴随导入，不是日常智能体笔记。也可以用注册检出内的 `cwd` 选项目；不匹配的 `cwd` 被拒，绝不回退到活跃项目（#2705）。 |
| `memory_delete_page` | 破坏性 | 按确切 `path` 删除单页；`scope: "profile"` 从调用者的跨项目画像删除。触发准入链（op=delete）；幂等。可选 `expected_page_id` 只在它仍是最新版本时删除（空白被拒而不当省略）；否则什么都不删，调用返回 `reason: "precondition_failed"`。 |
| `memory_restore_page` | 破坏性 | 仅管理员，与 `/admin/restore-page` 相同。不带 `rev` 列出改变过 `path` 的 git 检查点。带 `rev` 则把该版本（正文与 frontmatter 元数据，保留不升级的 `trust_class` 出处，#2600）经 `memory_write_page` 路径写回（净化器、准入、槽位、取代），包括被删页面。被清除的会话摘要在写入前被拒。仅项目页面，不支持 `scope: "profile"`。 |
| `memory_forget_sweep` | 破坏性 | 留存清理：硬删除 TTL 过期页面、经 wiki 层驱逐冷页、清除老化墓碑谱系；选择启用时再清理已整编会话的裸观察（`observation_retention_days`）、旧钩子事件台账（`ledger_retention_months`）与已结束会话里旧 token 调用的工具上下文（`token_call_tool_retention_days`；调用与会话总量保留）。`dry_run=true` 预览。 |
| `memory_lint` | 破坏性 | 基于规则 + LLM 的矛盾发现 → `wiki/_lint/`，包括对 `page_sources` 观察全被清理或清除的编译页给零 LLM `ungrounded` 发现，以及对 `source_files` 缺失或自记录 commit 后被改的文件给 `code_stale` 发现（对照本地 git 检出或交叉核验的 `POST /admin/lint` 客户端 payload 检查）。还运行一个**零 LLM 相似度候选探测器**（design-memory-aging.md A5）：已存储嵌入落在 `contradiction_band_min`–`contradiction_band_max` 余弦相似度带（默认 0.4–0.75；「同主题、非近重复」；达到/超过上限是 A3 去重，低于下限不相关）的冷语义/程序页得到一条建议性 `similarity_candidate` 发现。相似度绝不单独断言矛盾或取代；显式 `contradicts` 边仍发出 `contradiction`。扫描有界（对封顶冷集一次嵌入加载、发现数封顶、确定性），未配置嵌入器时是干净的无操作，且只有建议性（绝不删除/编辑/取代页面、不持久化任何边，不变量 #13、#16、#2），所以无需迁移。单语言或单领域存储上，无关页面间的背景相似度可能高于默认下限；调高 `contradiction_band_min`（`config.toml` 或 `AI_MEMORY_CONTRADICTION_BAND_MIN`）来精简该评审队列。 |
| `memory_install_self_routing` | 只读 | 返回规范轻量路由片段加托管智能体技能 payload 与 CLAUDE.md / AGENTS.md 安装的目标提示。 |

`memory_handoff_list` 是无法注入 SessionStart stdout 的客户端的「检视而不认领」路径。`memory_handoff_cancel` 需要确切 id。`ai-memory handoffs` 列出一个项目的开放交接及其 id，最旧在前。它只读且无内容（身份、出处与年龄，绝无摘要正文）。自动过期刻意放过手工与兄弟目录交接，所以那里的长寿条目是预期策略行为，不是故障。

`memory_briefing`、`memory_explore`、`memory_write_page`、`memory_install_self_routing`、`memory_read_page`、`memory_read_session_observations`、`memory_delete_page`、`memory_handoff_cancel`、`memory_auto_improve`、`memory_feedback` 都晚于最初「刻意收窄」的裁剪（`design-decisions.md` §10）：briefing/explore 分开「现在什么情况」的结构化与散文两半，`memory_write_page` 覆盖显式持久标注而不滥用一次性交接，`memory_install_self_routing` 为智能体必须把自己的路由规则重写进项目 `CLAUDE.md` / `AGENTS.md` 并把伴随托管智能体技能装进 `.claude/skills` 或 `.agents/skills` 的 meta 场景而存在，`memory_read_page` 为「我要整页而不是片段」的场景补充 `memory_query`（如端到端打开一页决策），`memory_read_session_observations` 打开编译页或裸命中背后的原始证据（一个会话、在作用域内、分页且体有界），让智能体能审计钩子实际捕获了什么，`memory_auto_improve` 经与待写入相同的批准/写入路径暴露默认可用的学习评审，`memory_delete_page` 是准入感知镜像需要的确切路径破坏性配对。`memory_patch_page` 提供有界、带前置条件的编辑，不必让智能体重发整页。`memory_handoff_cancel` 是误建交接的安全阀。`memory_feedback` 实现 `prior-art-implementation-findings.md` 里「访问计数之外更细粒度强化」的 P2 项：它不能搭只读工具的便车而不混淆读写语义，它补充的访问计数器也分不清「这页回答了问题」与「这页浪费了一次读取」。收窄面的纪律仍然成立——每个新工具都得证明自己的位置——但数量现在是 27，不是 10。

托管智能体技能是这条以 wiki 为中心的架构里一个窄的提示词包装例外。它们是教智能体何时调用 ai-memory MCP 工具的静态 `SKILL.md` 文件；它们不是持久 wiki 页面、不是自动改进产物、也不是 ai-memory 内部的运行时技能路由器。

MCP 参数别名刻意稀疏：`memory_query.query` 接受 `q|search`，limit 字段在发布处接受 `n` / `top_k`。project 与 cwd 参数用规范名。

`ai-memory mcp-bridge` 是传输适配器，不是第二套工具实现。它在本地 stdio 上服务上游工具目录，经 rmcp 的客户端传输把工具调用委托给配置的 HTTP 服务器。它用 `Config::load` 解析出的 bearer，或安装时存储的钩子键（优先于发现的 root 键），且只发给回环服务器。服务器因此对直连 HTTP 客户端保持相同的认证、作用域解析器与工具处理器。其上游腿跑在较旧的 MCP 版本上，所以桥为转发的 `tools/list` 与 `tools/call` 结果恢复 2026-07-28 版本要求的 `resultType: "complete"` 字段；rmcp 对较旧版本上的 stdio 客户端又会把它丢掉。stdio 客户端取消工具列表或调用时，桥停止等待并让 rmcp 取消对应的上游请求。取消不撤销服务器已完成的工作。桥有两种模式，由启动它的入口决定：

- 会话感知（Claude Code：`install-mcp --client claude-code --session-aware` 与 token 文件安装上的每个 Claude Code 入口；以及 Meta Muse Code，其入口恒为 `mcp-bridge --agent muse`）：把启动外壳继承的会话 id（`CLAUDE_CODE_SESSION_ID`，或 `--agent muse` 时的 `MUSE_SESSION_ID`，绝不用另一个）注入为 `X-Memory-Actor-Session-Id`，没有它就失败关闭，所以为逐会话路由准备的注册绝不静默降级到共享槽位；
- 无会话（`--no-session-id`，token 文件安装上的所有其他客户端）：不转发任何会话身份，并忽略继承的 `CLAUDE_CODE_SESSION_ID`——否则从 Claude Code 终端启动的客户端会把该 id 借给那个会话的活跃项目指针。客户端是静态 MCP 客户端，传 `workspace` + `project`；未点名作用域的调用得到启动目录的项目，启动时按瘦 CLI 的规则解析一次（`docs/auto-scope.md`）。

桥先连上游再服务 stdio，所以被拒的凭据（401）或不可达的服务器会带着原因立即终止它。

## HTTP 认证类别

进程把四类活跃凭据与一条过渡性浏览器兼容路径分开：

| 类别 | 线上形式 | 授权 |
|---|---|---|
| 人类密码 | `POST /auth/login` 体 | 仅会话签发 |
| Web 会话 | `ai_memory_session` cookie + CSRF | 按 `AuthLevel` 访问 `/auth/me`、`/admin/*`、`/api/v1/*`；绝不访问 `/mcp` 或钩子 |
| 恢复 | `POST /auth/recovery` 体 | root 密码重置；无会话 |
| API key | `Authorization: Bearer`（`aim_`、来自 `AI_MEMORY_AUTH_TOKEN` 的 root bearer、`[auth].bearer_token` 或 `[auth].bearer_token_file`，或外部 `amk_`） | 机器 API；绝不是 web 会话 |
| 浏览器令牌登录（尚无人类账户时） | HTTP Basic，密码为 root bearer，浏览器每次请求重发（不设 cookie；旧构建设的 `ai_memory_auth` cookie 仍被接受） | 在任何人类密码或完成的 bootstrap 出现之前仅 GET 浏览器路由；绝不是机器路由。全新安装没有人类账户，浏览器就是这样到达 `/web` 的：401 带一个 Basic 质询，HTML 登录重定向放它通过 |

人类认证激活时，被弃用的 Basic/cookie 路径立即停止；无需重启。`/web` SPA HTML 是公开静态资源；内建 wiki 浏览器与 JSON API 留在上面的路由类别之后。

### `GET /admin/metrics`

进程生命周期计数器的 Prometheus 文本格式抓取（`text/plain; version=0.0.4`）：按结果的钩子准入、按结果的完成投递（`/admin/status` 已报告的 `IngestMetrics` 原子量）、最后持久化时间戳、`ai_memory_hook_file_paths_total` 文件路径结果（`[ingest] index_file_paths`，每个固定结果一条序列，绝无路径）、按 `read`/`write` 拆分的 MCP 工具调用，以及 `POST /hook`（应答耗时，不含派生处理）与 `memory_query`（墙钟，含错误）的固定桶延迟直方图。桶从 1 ms 到 10 s 加 `+Inf`。每次观测是有界的桶扫描加 relaxed 原子加法，无锁、无分配。每个标签都来自封闭的编译期集合（`result`、`outcome`、`kind`、`le`），所以任何查询文本、页面正文、提示词、客户端名、作用域或项目名、或 token 都不会出现在序列里，作用域也绝不是标签。该路由与每个 `/admin/*` 路由一样坐在 `require_root_for_multiuser_admin` 门后：部署区分操作者之后仅 root。计数器重启即清零。

### `POST /admin/compact` 与 `GET /admin/compact`

同步形态（`{"confirm": true}`）等待 FTS 重建与 `VACUUM` 并返回 200 带 `CompactReport`。后台形态加 `"background": true`，返回 202 带 `running` 状态的 `CompactJobStatus`，并在自己的任务上运行写入器压缩；`GET /admin/compact` 从内存中的 `CompactJobs` 槽位读最后一个任务（见 `ai-memory-mcp/src/compact_job.rs`），所以即使写入器被那次 `VACUUM` 占住它也能应答。状态是 `idle`、`running`、`succeeded` 与 `failed`；槽位为下个任务保留上次成功耗时。两种 POST 形态都认领同一个单飞槽位：并发调用者得到 409 与运行中任务的状态。进程重启遗忘槽位，两条路由都在同一个仅 root 管理门之后。

### LLM 工作负载遥测

root 保护的 `GET /admin/status` 快照在配置了 LLM 时含一个有界的 `providers.llm_workloads` 数组，`providers.llm_workloads_started_ms` 说明其计数器何时开始。调用点把封闭 `LlmWorkload` 枚举的一个成员附到既有的 UUIDv7 逻辑操作 id 上；其显示/线上值仍只是 UUID，所以该标签不能影响提供方请求或回退关联。提供方健康包装器在整条回退链周围记录一次提供方接口调用（外层调用者的重试是单独的调用）：结果、墙钟、固定桶 p50/p95 界、粗的四字符每 token 估算、可用时提供方上报的用量，以及脱敏的错误类别/状态。它不存储提示词、输出、作用域、项目、调用者选的模型或无界标签。状态在内存里，重启即清零，且不选择提供方或模型。服务器启动时构造包装器一次；没有运行期提供方热重载。

这些标签不路由任何东西。配置里的 `[llm.<task>]` profile 给该任务自己的提供方与回退链（#1969）；其余任务用全局提供方与其有序回退链；`llm_task_chains` 报告每个已配置任务链的健康。

### Web 搜索与召回轨迹

web UI 里的项目搜索（`/web/search`，带 `workspace` 与 `project`）与带作用域的 `/api/v1/search`（单项目或 `scopes`）经与 `memory_query` 项目/scopes 检索相同的三个共享步骤排名：`ai_memory_llm::embed_search_query` 用配置的嵌入器嵌入查询；`ReaderPool::hybrid_search_scopes` 融合 FTS5、实体、向量、图与观察流并应用权威度调整（多个作用域按最佳排名合并，再按 rank、path 与 id）；可选的 `ai_memory_llm::RerankStage` 重排一个有界前缀。`serve` 只读一次配置，把同一个嵌入器与重排环节交给 MCP 服务器与 `WebState`（`ai_memory_web::Recall`）；该环节的并发门（LLM 重排器还有 `LlmSlotScheduler`）是共享的，所以 web 检索无法越过它追加提供方调用。无作用域的搜索保持跨项目 FTS5 排序器，与 `memory_query(global=true)` 一样。`/web/search` 接受 `kind` 与 `tier` 过滤；`memory_query` 与带作用域的 `GET`/`POST /api/v1/search`（#2492）接受 `kind`、`tier`、字面 `path_prefix` 与精确 `tag` 过滤。每条流在自己的查询里应用自己的 `PageFilter`，所以带过滤的检索在融合之前收窄每条流，重排器只看到过滤器保留的页面。`ai-memory-mcp/tests/suite/web_search_parity.rs` 把两边的顺序锁在一起。项目检索上的 `explain=1` 逐命中渲染每条流的排名、原始分数与 RRF 贡献、融合分数、权威度乘数、`trust_weight`、意图加成与（存在时）重排分数，外加逐流计时（`StreamTimings`）。项目检索用带守卫的不创建查找解析作用域，所以受限项目在任何排名运行之前就拒绝无授权的查看者。

### Web 健康面板

`/web/health` 是只读页面，与 `/web/pending`、`/admin/*` 同样由 `Capability::Admin` 决定：部署区分操作者之后仅 root。它显示钩子计数器（`/admin/metrics` 背后的 `IngestMetrics`，含饱和与限流造成的 429）、写入器队列深度、服务器数据目录下的钩子暂存与恢复日志（`serve.rs` 的 `ServeHealthProbe`）、SessionEnd 整编队列（`ReaderPool::session_consolidation_queue`：按状态计数、最后完成时间、最老待处理请求）、配置的嵌入器与两个提供方的被动健康（配置或记录了 LLM 流量时含实时的 `llm_scheduler` 槽位计数与有界的 50 条无内容 `recent_runs` 环），以及派生索引与存储数字。`ai_memory_web::health::checks` 把这些变成警告，附 `ai-memory status` 打印的修复命令（`ai_memory_core::fix_lines`：`ai-memory recover`、`ai-memory compact --confirm`、`ai-memory embed`、`ai-memory embed --force`，与 LLM 提供方的重试提示）。页面只存计数、时间戳与配置标签；提供方错误文本、页面内容与作用域名称到不了这里。

`GET /admin/status`（与 `ai-memory status --json`）另带一个 `consolidation` 块——同样的计数，外加至多 20 条 `failed_sessions`（`ReaderPool::failed_consolidation_jobs`：会话 id、尝试次数、失败时间、经隐私剥离的工作器有界错误）。会话 id 是原因修复后重新整编所需的东西，所以它属于操作者界面而非健康面板——后者的「只有计数与时间戳」契约不变（#1692）。同一会话更新的代际此后完成了的话，`failed` 计数与列表都不再计入那次失败：新页面已覆盖失败运行的观察。

## CLI 子命令面

```
init                        status               list-projects
run                         show                 continue
resume                      workstreams          rename-workstream
workstream-search           audit-contamination  search recent
read-page                   write-page           delete-page call
serve                       reset                backup
restore                     reindex              install-hooks
hook                        install-mcp          commit
checkpoints                 restore-page         llm-test
forget-sweep                lint                 curator
check-diff
auto-improve-report         auto-improve         finalize-session
recover                     pending-writes       embed
generate-auth-token         setup-agent          bootstrap
install-instructions        install-skills       reorg
purge-project               rename-project       move-project
merge-project               move-session          uninstall
upgrade                     auth                  user
completions                 handoffs             purge-session
backfill-session-summaries
compact                     api-key              export-okf
message                     doctor               backfill
project                     reclaim-ledger-versions  repair-split
repair-backfill-timestamps  server               backup-agents
restore-agents              profile              setup
healthcheck                 disconnect-profile
```

完整命令树运行 `ai-memory --help`。

`setup` 是一步式原生安装。它是对既有库调用的瘦组合：`init`（在全新数据目录上铸造 root bearer）、从 `packaging/systemd/ai-memory-user.service` 或 launchd LaunchAgent 模板渲染的逐用户服务（填入运行中的二进制、数据目录与配置路径），然后对每个以 `--agent` 点名、或从其会话存储/MCP 配置（`doctor` 扫描的那些存储）检测到的智能体执行 `install-mcp`、`install-hooks` 与全局 `install-skills`。最后以只读自检收尾：`/healthz`、一次经 MCP 的 `memory_status` 调用、以及 `doctor`。服务管理器经可注入的 runner 到达，所以单元渲染与 `systemctl`/`launchctl`/`reg` 调用无需真实会话即可测试。Windows 上「单元」是逐用户 `HKCU\...\CurrentVersion\Run` 键下的一个 `ai-memory` 值，登录时运行隐藏的 `service-host` 命令；`service-host` 脱离控制台并以隐藏控制台监督 `serve`，失败后重启，把两个 pid 记在 `<data_dir>/service-host.json`。第二次运行不改任何文件。每个渲染的单元带一行身份行——文件其余内容的 SHA-256；`uninstall` 只停止并移除摘要仍匹配的单元（Windows 上只有形状为 `setup` 所写的 `Run` 值）。`install.sh` 与 Windows 的 `install.ps1` 是带各自 `.sha256` 文件的发布资产；各自在对照已发布校验和检查之后安装发布压缩包，装在 `~/.local` 或 `%LOCALAPPDATA%\Programs`。`setup --web` 由 CLI 里的一个一次性 axum 路由器（`commands/setup_web.rs`）提供计划，独立于只读的 `/web` UI：仅回环、一次性路径密钥、精确 `Host` 检查、每个 POST 都要 `Origin` 加 CSRF，Apply 以子进程运行 `setup --yes --agent ...`（security-boundaries 第 17 行）。

隐藏的 `render-plugins --out <dir>` 从 `install-hooks` 与 `install-skills` 所用的同一批事件清单与托管技能，生成 `plugins/` 下的 Claude Code 与 Codex 市场插件及其目录（`.claude-plugin/marketplace.json`、`.agents/plugins/marketplace.json`），钉在二进制版本与 `v<version>` 标签上（#1166）。提交树与其输出不一致时 CLI 套件测试失败，`bin/release` 在版本号提升后重跑它。每个插件的钩子调用一个 POSIX 启动器，找到已安装的二进制并以 `AI_MEMORY_HOOK_ORIGIN=<agent>-plugin` `exec` 原生 `hook`；启动器没有捕获逻辑，所以插件是第四个前门，不给信任面加任何东西。该来源让 `hook` 丢弃 Claude settings 文件钩子已投递的插件副本，并跳过无目录会话（`commands/plugin_origin.rs`）。智能体已启用插件时，`setup` 与 `run` 的自动接线不给它重复接线；`doctor`、`upgrade` 与 `uninstall` 读取用户级插件安装（`commands/agent_plugins.rs`）。

`auth enable` 为新安装默认带 bearer 之前创建的安装打开 root bearer；见[`[auth]` 根 bearer](#auth-根-bearer)。

`auto-improve-report` 默认只读；`--stage` 为审计/批准创建一页待处理遥测报告，而不暂存学习记忆编辑。

`reclaim-ledger-versions` 丢弃 2.1.1 之前的索引器留下的裸钩子事件台账被取代版本（#660）。不传 `--confirm` 时是 dry run。只有其*内容*以钩子日志条目开头的路径才是候选——用与索引器（#660）、OKF 一致性迁移（#669）与捆绑导出（#748）相同的 `ai_memory_core::log_ledger::body_opens_with_log_ledger` 门，所以真名 `log-2026-09.md` 的页面保住完整版本链。只有 `is_latest=0 AND superseded_at IS NULL` 的行合格，衰减或对账墓碑拥有的行留给 `forget-sweep`。派生的 FTS/实体/向量/链接行随页面走既有的 `ON DELETE CASCADE`；批量删除期间 FTS 删除触发器被撤下（其 DDL 从 `sqlite_master` 读回再执行），所以清理不会逐行重切数十 GB 的台账正文；随后整体重建 `pages_fts`。`--compact` 额外 `VACUUM` 归还字节，代价由 `compact` 的文档说明。

## 横切不变量

刻在 M0/M1；每个里程碑都必须尊重它们。每条都来自一个有文档的先前技术 bug；评审触碰相关区域的变更时引用来源。

1. **单一配置读取路径。** ai-memory 自己的设置由 `Config::load()` 在启动时读一次，绝不从环境重读；必须读进程或外壳环境的代码改用可注入的查找，让测试可以打桩。（agentmemory #456 / #469。）
2. **单写入器 SQLite actor。** 所有写入经一个 `mpsc` 通道到一个专用 OS 线程。丢弃最后一个写入器句柄会排放已接受的命令并 join 该线程，即使有界队列已满或调用者已取消其等待回复。（cognee #2717。）
3. **索引与数据同事务提交。** 没有「返回后后台索引」。（basic-memory #763 / #578。）
4. **类型化三元组身份**（`workspace_id`、`project_id`、path）从第一天起进每个领域行。（basic-memory #783 / #834。）
5. **钩子即发即忘。** 钩子脚本硬超时 ≤200 ms；服务器立即返回 202，饱和时 429。唯一的例外是 409：服务器已从内存视图（`SessionAgents`，无数据库往返）得知该调用者的会话已绑定另一个智能体（#2023）。（agentmemory #221 / #143。）路由器对事件 cwd 的文件系统探测（git 发现、规范化）绝不在异步工作器上跑：它们走 `CwdProbes`——带四个许可的阻塞池路径，一次一个 cwd 探测、2 秒期限——卡死的 `open()`（macOS 隐私控制、死亡的网络挂载）让该事件失败而不是拖住服务器（#1514），持续卡死的目录无论多少事件来自它都只钉住一个许可（#2434）。
6. **隐私剥离是类型化边界。** `Sanitized<NewObservation>` 除 `sanitize()` 外没有别的构造器。（design-decisions §14。）选择启用的助手/Stop 摘录（#196）经同一边界进入：客户端在上链路之前净化它，服务器在写入前用自己的配置模式在这里重洗。
7. **只用 JSON-schema 结构化输出。** 原生提供方 JSON 模式；无 XML、无 Instructor 包装。（agentmemory #492 / #539，cognee #2840。）
8. **`{provider, model, dim}` 反范式化在每个嵌入旁。** 不匹配时警告并忽略过期向量直到重新嵌入完成。（agentmemory #469。）
9. **直接动磁盘的生命周期操作前查活进程。** `ai-memory reset`、`restore`、`reindex` 与 `uninstall --purge-data` 都咨询 `sysinfo`；卸载守卫以 `--purge-data` 为条件。`backup` 改为瘦 HTTP 客户端：服务器在写入器保持活跃时用在线备份 API 给 SQLite 拍快照。（basic-memory #765。）
10. **原子文件写入**（tmp + rename + fsync）。监视器按文件名前缀忽略自己的写入。Windows 上杀毒扫描器、索引器或并发进程可能短暂占住文件，所以与它们竞态的文件操作把特定 Windows 错误当作瞬时的：有界重试或跳过，绝无无界等待，也绝不对持续不可访问的文件放宽检查。每处保留自己的策略，因为期限不同（钩子路径留在其 200 ms 预算内）；这些位置列在 [`design-windows-ci.md`](/design-windows-ci/)。有同样竞态的新文件 I/O 代码遵循同一模式，并带一个注入该错误的测试，使其在非 Windows 上也运行。wiki 的 `.git` 从 libgit2 得到同样的持久性：ai-memory 打开的每个句柄都带 `.git/ai-memory.gitconfig` 里的 `core.fsyncObjectFiles = true`——git CLI 从不读的文件——所以对象与引用在 rename 之前同步；`HEAD` 解析不到可读提交时启动打一条 `ERROR`（修复见 [`lifecycle-ops.md`](/lifecycle-ops/)）。
11. **绝对规范数据目录**默认；启动时大声打日志。（agentmemory #303。）
12. **无全局单例 / `lazy_static` 配置。** 所有依赖显式。（cognee #2228。）
13. **零 LLM 默认路径。** LLM 经环境变量选择启用。系统在未配置任何提供方时照常工作。
14. **提供方认证先于提供方构造解析。** 原生提供方客户端消费类型化的 `ProviderAuth` 材料；它们从不直接读环境变量。令牌背书的提供方经该边界收到显式的 auth 文件路径 / 环境派生令牌材料，然后自己负责提供方专属的刷新与持久化。
15. **Tracing 订阅者显式过滤自己的模块。** 无反馈循环。（agentmemory #519。）

## 配置（`config.toml`）

位于 `<data_dir>/config.toml`。标量值可用 `AI_MEMORY_*` 前缀的环境变量覆盖；`[[llm_fallbacks]]` 之类的列表只能写在配置里。

```toml
language = "en"                    # 终端人面语言："en"、"pt-BR" 或 "es-AR"；--language 覆盖它。
                                   # JSON、MCP 与存储内容保持各自格式
                                   # （docs/localization.md）
bind = "127.0.0.1:49374"
log_level = "info"                 # 默认过滤器还钉住 `rmcp=warn`（MCP SDK 的逐请求
                                   # info 日志）并把 300 秒对账摘要降到 debug（#894）。
                                   # 经 log_level（如 "info,rmcp=info"、"debug"）或
                                   # RUST_LOG 恢复；`tracing_appender=warn` 保持强制
                                   # （防反馈回路）
tcp_keepalive_secs = 60            # TCP keepalive 探测已接受的 `serve` 连接前的空闲时间；
                                   # 收割死对端（笔记本睡眠、VPN 抖动）留下的半开套接字，
                                   # 否则它们会泄漏 fd 直到 EMFILE（#792）。0 关闭
                                   # keepalive。环境变量：AI_MEMORY_TCP_KEEPALIVE_SECS
contradiction_band_min = 0.4       # `memory_lint` 的 A5 零 LLM 矛盾带
contradiction_band_max = 0.75      # （余弦相似度下/上边缘）。带是固定的绝对余弦值，
                                   # 但单语言或单领域存储的背景相似度远高于通用默认，
                                   # 所以默认带最终度量的是领域接近度而非冲突，
                                   # 产出嘈杂的发现——这类存储请调高
                                   # `contradiction_band_min`。须满足 0.0 <= min < max <= 1.0。
                                   # 环境变量：AI_MEMORY_CONTRADICTION_BAND_MIN /
                                   # AI_MEMORY_CONTRADICTION_BAND_MAX

# 捕获/启动 UX（标注处均默认开）。每个都有 AI_MEMORY_* 环境变量覆盖
# （AI_MEMORY_CAPTURE_ASSISTANT / AI_MEMORY_BACKFILL_ON_START /
# AI_MEMORY_RUN_AUTOWIRE）。
capture_assistant = false          # 服务器端选择启用：尊重 Claude Code、Codex、
                                   # OpenCode 2、Antigravity CLI 或 Pi 客户端在 Stop 上的
                                   # 净化助手终消息标记（#196）。
                                   # 客户端一半由 `install-hooks --capture-assistant`
                                   # 单独烧入。
backfill_on_start = true           # 全新（空）项目的首次 SessionStart 上，一次性导入该
                                   # 项目既有的本地外壳历史，避免项目中途上钩子就失忆。
                                   # 只引导空项目；硬上限。`ai-memory backfill`
                                   # 可手动跑。
run_autowire = true                # `ai-memory run <harness>` 首次启动时缺什么就自动安装
                                   # 该外壳的钩子 + MCP（幂等，每 外壳+版本+安装位置
                                   # 一次）。也可 `--no-autowire`。
pi_tool_exposure = "direct"        # 生成的 Pi 扩展如何注册 MCP 工具："direct"
                                   # （向模型声明）或 "codemode"（经 Pi 的 codemode
                                   # 工具到达）。
# pi_direct_tools = ["memory_query", "memory_briefing"]  # 保持列出的工具直连，
                                   # 其余推迟到 Pi 的 `tool_search` 之后。
# pi_tool_overrides = "pi-tool-overrides.json"  # Pi 工具描述与可选参数的可选
                                   # JSON 覆盖（#2493）。
release_base_url = ""              # 覆盖 `ai-memory upgrade` 检查并下载的 GitHub
                                   # releases 基础 URL（#801）。空 =
                                   # https://github.com/akitaonrails/ai-memory/releases。
                                   # 面向密封测试/镜像，不是日常安装。
                                   # 环境变量：AI_MEMORY_RELEASE_BASE_URL。

[run]
require_server = false             # 为 true 时，服务器不可达则 `ai-memory run` 拒绝启动
                                   # （另有 --require-server / AI_MEMORY_RUN_REQUIRE_SERVER）。
exit_prompt = true                 # 为 false 时，成功会话后跳过交互式切换/重跑菜单
                                   # （另有 --no-exit-prompt / AI_MEMORY_RUN_EXIT_PROMPT）。

[run.profiles.work.env]            # `ai-memory run --profile work <harness>` 的纯环境启动
CLAUDE_CONFIG_DIR = "/home/me/.claude-work"  # profile（#922）：触达面与 `--env`
                                   # 相同（子进程、原生会话查找、自动接线），
                                   # 层叠在 `--env-file` 与 `--env` 之下。值按字面
                                   # （用绝对路径）；名称与键在加载时校验，未知名称在
                                   # 租约、自动接线或启动之前失败。仅 TOML：
                                   # AI_MEMORY_* 覆盖层把环境派生键小写。

[maintenance]                      # 计划的服务器任务（钩子延迟之外运行）
enabled = true                     # 下列计划任务的总开关
forget_sweep_interval_secs = 86400 # 留存遗忘清扫；0 关闭。节奏跨重启持久；
                                   # 逾期工作在有界延迟后开始
lint_interval_secs = 86400         # 基于规则的 wiki lint；0 关闭（同样的持久性）
lint_llm_interval_secs = 0         # 带 LLM 矛盾环节的 lint；0 = 关（调用 lint 提供方；
                                   # 没有则带一条警告跳过）。开着时规则运行保留其发现。
embedding_backfill_interval_secs = 0  # 嵌入回填；0 = 关（可能调用付费提供方）
reconcile_tombstones_deleted_pages = false
                                   # 选择启用（#929/#964）：300 秒对账 pass 对文件连续
                                   # 两轮缺失的 OKF 导入内容页软打墓碑（is_latest=0 +
                                   # superseded_at——绝无文件系统写入），有熔断器，
                                   # 会话页面除外。OFF = 与 2.5 前行为逐字节一致
                                   # （删除仍需 `ai-memory delete-page`）。
                                   # 文档：docs/okf.md、docs/install.md。

[sessions]                         # 服务器侧会话生命周期
idle_end_after_hours = 0           # 0（默认）= 关。N > 0（上限 8760）：
                                   # [maintenance] 节拍用其自带效果结束最后活动早于
                                   # N 小时的开放会话（归属会话所有者的摘要页 +
                                   # 整编任务，以及仅生命周期的交接释放），
                                   # 绝无节拍追加的额外交接。每 15 分钟有界批量
                                   # 25 个；页面写入以选择捕获的版本为条件，
                                   # 结束戳是对 `ended_at IS NULL` 的 CAS，同时复核
                                   # 会话观察计数与最新页面版本，所以节拍前后落地的
                                   # 真 SessionEnd 赢得竞态。`ended_at` 用节拍时钟；
                                   # 最后活动保存在审计详情里。

[decay]                            # M8 留存参数
lambda = 0.02                      # ↓ 调低让遗忘更温和（回退 λ）
sigma = 0.6                        # ↑ 调高更奖励查询命中
mu = 0.04                          # ↑ 若近期命中应更算数
cold_threshold = 0.20              # 低于此 → 移除文件 + 保留墓碑
hard_delete_after_days = 180
breadth_weight = 0.0               # 选择启用的多操作者奖励
observation_retention_days = 0     # 0 = 绝不清理裸观察
token_call_tool_retention_days = 0      # 0 = 绝不清理已结束会话调用的工具
observation_prune_batch = 5000     # 每个清理事务的行数
ledger_retention_months = 0        # 0 = 绝不删钩子事件台账；N > 0 =
                                   # 在 log-YYYY-MM.md 的月份结束后 N 个整月删除
                                   # （当月 + 上月绝不删除）
compact_cold_episodic = false      # A2 选择启用：对冷情节页降层（压缩）而不是驱逐——
                                   # 保留 abstract+summary+保留 token，丢弃散文。
                                   # 可逆（git + 取代），零 LLM。false = 现行驱逐行为。
dedup_cold_clusters = false        # A3 选择启用：按嵌入（余弦 DBSCAN，自适应 eps）
                                   # 聚类近重复的冷情节页，把每簇收敛为一个幸存者
                                   # （保留 token 并集），其余以合并注记被取代。可逆
                                   # （git + 取代），零生成 LLM，无嵌入器时无操作。
                                   # 合并出处记在 page_evidence。false = 不聚类。
# dedup_min_pts = 2                # DBSCAN 密度下限（0 ⇒ 默认 2）
# dedup_max_eps = 0.15             # 保守 eps 上限（余弦距离；0 ⇒ 默认）。越低合并越少。

[decay.half_life_days]             # 选择启用的逐层级留存曲线（所有键可选）。
                                   # 半衰期以天计；换算为 λ = ln(2)/days。省略的键
                                   # 回退到上面的标量 `lambda`，所以默认（无键）
                                   # 与今天逐字节一致——升级不改变分数、
                                   # 不触发大规模驱逐。
# working = 7                      # 例如让草稿短命……
# episodic = 365                   # ……让会话历史长寿
# semantic = 180
# procedural = 90

[slots]                           # 可选的共享服务器注入边界
per_user = false                  # 智能体上下文 = 共享 + 自己的槽位

[handoff]                         # 可选的服务器级交接政策
claim_on_session_start = true     # false 则只提供元数据；显式 accept 才认领
deliver_on_session_start = true   # false 则跳过交接与提示；项目标记可覆盖
create_on_session_end = true      # false 则会话结束与 OpenCode/Antigravity 回合检查点不再创建自动交接

[profile]                         # 跨项目画像（docs/cross-project-profile.md）
enabled = "auto"                  # auto：单用户开、多用户关；true / false
share = "auto"                    # auto | global | workspace | user | off
                                  # auto：单用户 global（全部 workspace），多用户 user（私有）
min_projects = 2                  # 一个选择要出现在多少个不同项目才进画像
min_sessions = 2                  # 项目习惯所需的不同会话/策展来源数
do_not_record = []                # 在 LLM 采收与收敛之前排除的主题/短语
inject_on_session_start = true    # 项目简报之后的围栏摘要
digest_max_bytes = 3000           # UTF-8 字节，钳制 1500..12000
baseline_max_bytes = 6000         # 还没有页面的项目的摘要预算，钳制 2000..20000
apply_max_lines = 40              # `profile apply` 写进规则文件的最多行数
max_output_tokens = 2000          # 画像环节的 LLM 输出预算
llm = true                        # 有提供方时使用
                                  # 环境变量：AI_MEMORY_PROFILE__<KEY>，如 AI_MEMORY_PROFILE__SHARE=workspace

[query_answer]                     # 可选的 memory_query 答案合成准入
# max_context_tokens = 16000       # 默认省略；禁用保持请求不变
                                   # 一个 UTF-8 字节 = 一个估算输入 token
                                   # 含 schema + 1024 信封单位，并预留推理层级的
                                   # 输出余量（2000..8000）
                                   # 这不是提供方分词器的担保

[consolidation]                    # LLM 整编提示词配额
verbatim_residue = false           # 选择启用来自省略/截断观察的有界字面诊断；
                                   # 这会加宽发给 LLM 提供方的捕获文本。
                                   # 设计：docs/design-verbatim-residue.md
max_input_tokens = 100000          # 近似的整体输入目标；默认余量下最小 8350（随余量缩放）
                                   # 扁平的字符每 token 启发式，对更稠密的语料会
                                   # 低估预算：pt-BR 散文与源码的字符每 token 少于
                                   # 英语，可能超出提供方真实限额约 40%——
                                   # 这类语料请调低它（或 input_token_safety_margin）
max_output_tokens = 32000          # 提供方生成上限；最小 1000
                                   # 两者之和须塞进模型上下文窗口；
                                   # 给分词器差异留余量
input_token_safety_margin = 0.8    # 缩放字符预算，(0.0, 1.0]；默认 0.8 为
                                   # pt-BR/代码留余量
# chunk_input_tokens = 0           # > 0 为超大会话启用带检查点的 map-reduce 阶段，
                                   # 而不是单次调用裁剪（#2550）

[auto_improve]                     # 默认可用的学习评审者
require_approval = false           # true 让提案挂起待评审
require_approval_prefixes = []     # 挂起匹配页面后缀的提案待评审（#2548）
min_observations = 8
min_session_duration_secs = 120
min_confidence = 0.75
max_input_tokens = 24000
max_proposals_per_run = 5
max_patchable_pages = 8
patchable_page_prefixes = ["_rules/", "procedures/"]
max_patchable_body_chars = 8000
max_edits_per_proposal = 5
max_edit_content_chars = 4000
max_changed_chars_per_proposal = 12000
max_patch_edits_per_run = 8
max_rejection_context = 50
rejection_context_days = 180
max_final_body_chars = 32000
max_rule_page_tokens = 2000
max_procedure_page_tokens = 2000
include_raw_fallback = false
proposal_actor = "auto_improve"
pending_path = "_pending/auto-improve"

[auto_improve.scheduler]           # 后台评审；与批准分离
enabled = true
interval_secs = 3600
max_sessions_per_tick = 1        # 每项目；调度器节拍不重叠
min_session_age_secs = 600
experience_every_sessions = 0    # 0 关闭跨会话经验环节
experience_sessions = 10         # 一次经验环节读的会话摘要数

[auto_improve.scheduler.experience_entropy_filter]  # A4 选择启用；默认关
enabled = false                  # true：在提示词/评估门/apply_batch 之前把低信息
                                 # 会话页跳出于经验整编环节。建议性（跳过，
                                 # 绝不删除）；零 LLM。false = 不过滤。
# min_chars = 16                 # 近空下限（非空白字符数）
# min_entropy_bits_per_char = 2.0
# max_repetition_ratio = 0.7     # 1 - distinct/total tokens 超过此 ⇒ 跳过
# repetition_min_tokens = 6      # 重复检查只在超过此值时应用
```

```toml
[retrieval]                       # 排名信号；observation_stream 与 tool_result_weight 默认开
query_intent = false              # 词法会话召回路由：措辞为
                                  # "上次 / …的会话 / last time / yesterday / última sessão"
                                  # 的查询把会话页面的默认类别/层级权威度罚分还给它
session_recall_bonus = 0.25       # 叠在被取消罚分之上的额外权威度；
                                  # 若「之前/上次」开头的事实查询排名漂移更要紧，
                                  # 调低它（如 0.15）
abstract_vectors = false          # 第五条 RRF 流，跑在 page_abstract_embeddings 上
                                  # （L0：每页 frontmatter `abstract:` 行，由与正文
                                  # 同一次回填嵌入）
belief_authority_weight = 0.0     # 把读取时信念强度置信度（P2）折入页面权威度，
                                  # 作为 [0.55, 1.50] 钳制内的一个有界因子。
                                  # 0.0 = 关（默认）：排名逐字节一致，且不跑信念查询。
                                  # confidence/evidence_count 无论如何都在 explain 里
                                  # 暴露（无效力）。默认关，R2 门控：
                                  # 没有正的 R2 增量就不要默认开。
observation_stream = true         # R1 观察证据流：在所查项目的 observations_fts 上
                                  # 做 FTS；每个匹配会话投一票（最佳观察），
                                  # 投给它自己最新的 sessions/<id>.md 页面，作为又一条
                                  # RRF 流。只有页面 FTS 没找到该页时其摘录才是片段；
                                  # explain 报告 `observation_rank` + `observation_ids`。
                                  # 只读；没有页面的会话保持 raw_hits 回退；
                                  # global=true 不变。默认开；
                                  # false 逐字节恢复先前排名。
                                  # 环境变量：AI_MEMORY_RETRIEVAL__OBSERVATION_STREAM=false
# feedback_demotion = 0.0          # 从携带未解决 stale/wrong 反馈的当前页面版本
#                                  # 权威度里减去这么多。重写取代该版本并清除罚分。
#                                  # 0.0 关。
# query_signal_weight = 0.0        # 从先前的查询后读取或 helpful 关联抬升页面，
#                                  # 受查询相似度与不同会话数封顶。只为有写授权、
#                                  # 会话感知的调用者记录；not_helpful 撤一条，
#                                  # 会话清除删其行。0.0 同时禁用捕获与排名。
tool_result_weight = 0.85          # 有界权威度乘数（0.0..=1.0；1.0 禁用），
                                   # 应用于存储 trust_class 为 `tool_result` 的页面
                                   # （#2164），让 operator_authored 与 model_generated
                                   # 页面排在同样匹配的工具输出页之前，
                                   # 同时保住唯一匹配的 tool_result 召回。
# vector_min_cosine = 0.0          # 向量与抽象向量流的相似度下限（0.0..=1.0）：
#                                  # 低于它的命中既不融合也不播种图扩展。
#                                  # 0.0 关（无下限）。

[search.fts]                      # FTS5 查询准备调优（与 [retrieval] 对比：
                                  # 这不是排名信号）。整节省略则在所有既有安装上
                                  # 逐字节一致。
# stopwords = []                  # 在 OR-join 之前从裸自然语言 FTS 查询里丢弃的词。
                                  # 三种状态：
                                  #   - 键缺席（默认）：内建英语表
                                  #     （a/an/and/the/…，约 60 条）——行为不变。
                                  #   - stopwords = []：完全禁用过滤器，英语也算。
                                  #   - 非空列表：直接替换默认值，恰好用这些词
                                  #     （不扩展英语表）。
                                  # 条目用 Unicode 大小写折叠转小写
                                  # （不只 ASCII——句首 "É" 或全大写 "NÃO"
                                  # 仍匹配小写条目），查询 token 也按同样方式对比，
                                  # 但变音符绝不剥除："e" 与 "é" 保持不同。
                                  # 这里关键的是查询实际如何*键入*，而非 wiki 内容
                                  # 如何拼写——内容无论如何都经 FTS 索引自己的变音
                                  # 折叠分词器匹配，但这个过滤器只看到有人键入的
                                  # 字面字符。所以带变音语言的单子应包含用户或智能体
                                  # 可能键入的每种拼写，如葡萄牙语 "e" 与 "é" 都要、
                                  # "nao" 与 "não" 都要。
                                  # 过滤器还在任何标点处理之前匹配按空白切分的裸
                                  # token，所以条目绝不匹配带标点的 token
                                  # （"de," / "que?"）——英语停用词一直有同样的局限。
                                  # FTS5 接受的显式 FTS5 语法（引号短语、
                                  # OR/AND/NOT/NEAR、括号）绕过这个过滤器，
                                  # 与内建表一致；解析不了的语法退化为其词的裸
                                  # OR-join（引号与括号剥除），除引号内词之外按裸查询
                                  # 过滤。完全由所配停用词构成的裸查询全部保留
                                  # 而不是返回空。至多 2000 条、每条至多 64 字符、
                                  # 无内部空白（条目按单个空白切分 token 匹配）；
                                  # 超出则启动失败。
                                  #
                                  # 环境变量覆盖：AI_MEMORY_SEARCH_FTS_STOPWORDS，
                                  # 逗号分隔字符串——allowed_hosts/cors_allow_origins/
                                  # auth.trusted_proxy_cidrs 对 Vec<String> 用的同一
                                  # 约定——但在 Config::load 里按数据读一次，而不是
                                  # 经常规 `__` 分割环境层，因为「存在但为空」的环境
                                  # 变量必须意为「未设置」（保留 config.toml 的值），
                                  # 绝不是意外的「禁用过滤」；自动层在任何这种区分
                                  # 之前就合并了原始值。
                                  #
                                  # 非英语示例——葡语为主的 wiki，过滤它自己的功能词
                                  # （不是英语的），写出带与不带变音的键入形式：
                                  # stopwords = [
                                  #   "a", "o", "as", "os", "de", "da", "do", "das", "dos",
                                  #   "em", "um", "uma", "uns", "umas", "com", "para", "por",
                                  #   "que", "se", "no", "na", "nos", "nas", "e", "ou",
                                  #   "nao", "não", "voce", "você",
                                  # ]

[dream]                           # B2/B3/B4 选择启用 LLM「做梦」环节。默认关，
                                  # 默认开之前须过 R2 门。绝不删除源。
enabled = false                   # true 启动计划环节——但仅当提供方与嵌入器
                                  # 也已配置。无提供方的存储保持零 LLM A3 路径
                                  # 不动（不变量 #13）。
interval_secs = 3600              # 调度器多久*考虑*一次运行（0 ⇒ 3600）
idle_window_secs = 300            # 运行开始前操作者须安静这么久；返回的活动
                                  # 在下一个簇边界取消在途运行（B3）。0 ⇒ 默认 300。
# min_pts = 2                     # DBSCAN 密度下限（0 ⇒ 默认 2）
# max_eps = 0.15                  # 保守 eps 上限（余弦距离；0 ⇒ 默认）
# max_clusters_per_run = 8        # 每次运行的有界扇出（不变量 #5；0 ⇒ 默认 8）
# min_cold_pages = 2             # 事件累积门：冷页少于此数则跳过一次运行

[hook_spool]
max_attempts = 8                  # 丢弃事件前失败的排放 pass 数；0 只关闭这一限制。
                                  # 年龄（7 天）与暂存大小（10,000 文件）仍限制留存。
                                  # 运行时环境变量优先：AI_MEMORY_HOOK_SPOOL_MAX_ATTEMPTS

[ingest]                          # 服务器侧工具事件丢弃表（#1241）
index_file_paths = false          # 选择启用的文件路径索引（#1843）：把被保留的
                                  # 文件工具 post 点名的检出相对路径存到观察上。
                                  # 环境变量：AI_MEMORY_INGEST__INDEX_FILE_PATHS
drop_tool_use_id_prefixes = []    # 如 ["toolu_plugin_"]：丢弃 id 以此开头的工具事件
drop_tool_names = []              # 要丢弃的确切工具名；两个表都作用于每个项目，
                                  # 至多 64 条、每条 128 字符
drop_events = []                  # 要丢弃的整类钩子事件（如 ["pre-tool-use"]）；
                                  # 匹配的事件在存储之前确认并丢弃。三张表都在
                                  # 子智能体排除（带标记的子智能体事件仍播种其尾部
                                  # 追踪）之后、限流器、摄取信号量与净化器之前检查。
                                  # session-start/session-end 被拒（它们开/关会话
                                  # 状态机）；未知类别被拒。丢弃一类也关掉该类处理
                                  # 做的一切：user-prompt 丢提示词（摘要、接力棒
                                  # 开场问题、画像学习）；pre-tool-use 丢调用前证据，
                                  # 唯一工作是一次未完成工具调用的会话以仅生命周期
                                  # 收场；post-tool-use 丢结果与完成调用计数；
                                  # stop 丢选择启用的助手回复、正常完成信号与
                                  # OpenCode/Antigravity 的回合检查点；
                                  # pre-compact/post-compaction 丢压缩检查点与其
                                  # 重写任务（会话未结束）；notification 丢观察；
                                  # subagent-start/subagent-stop 丢子智能体元数据
                                  # （存为 `other`）。user-prompt 与 pre-tool-use
                                  # （加 session-start）推进项目回退指针；丢弃它们
                                  # 即去掉这些更新。可移植工作流台账
                                  # （`ai-memory run`）不被这个键过滤。生产环境
                                  # 约 87% 的 pre-tool-use 观察正文为空，且每个与
                                  # 携带内容的 post-tool-use 1:1 配对。默认空。环境变量：
                                  # AI_MEMORY_INGEST__DROP_EVENTS=pre-tool-use
record_tool_names = false         # 记录每次封闭工具调用的名字：标题 `tool non-file: Bash`，
                                  # 正文 `tool_name:`，Claude Code Skill / Agent 调用
                                  # 再加 `skill:` / `subagent_type:`。只标识符
                                  # （名称至多 64 个 [A-Za-z0-9_-]，描述至多 128 个
                                  # [A-Za-z0-9_.:-]）；绝无参数。应用在捕获策略之后，
                                  # 所以仅元数据的调用保持匿名。会话页面与交接随后
                                  # 按名字计数并列出调用。环境变量：
                                  # AI_MEMORY_INGEST__RECORD_TOOL_NAMES=true
```

`[consolidation].verbatim_residue` 背后的隐私与保真权衡（含其测得的选择启用结果）记录在 [`design-verbatim-residue.md`](/design-verbatim-residue/)。

零 LLM 的 `query_intent` 路由还识别显式的巴西葡萄牙语历史短语："o que fizemos na última sessão"、"onde paramos ontem" 与 "lembre a decisão anterior"，外加 "sessão anterior"。带与不带变音的拼写都接受，包括 "ultima sessao" 与 "decisao anterior"。拉丁标记按整词匹配。"erro na sessão do usuário"、"sessão expira"、"antes de salvar" 这类技术查询，以及裸的 "sessão" 或 "antes" 不触发路由。它保持默认关；启用它复用既有的会话权威度调整，不改 FTS 停用词、也不加排名信号。

**LLM 提供方环境变量**（选择启用）：
```
AI_MEMORY_LLM_PROVIDER     anthropic | anthropic-oauth | openai | openai-oauth | codex | copilot |
                           cursor | gemini | openai-compat | opencode | vertex | bedrock
AI_MEMORY_LLM_MODEL        提供方有默认时可省略；如 claude-haiku-4-5、gpt-5.4-mini
ANTHROPIC_API_KEY / OPENAI_API_KEY / GEMINI_API_KEY / LLM_API_KEY / AWS_BEARER_TOKEN_BEDROCK
AWS_REGION / AWS_DEFAULT_REGION  仅 bedrock：bedrock-runtime 的区域
AI_MEMORY_LLM_API_KEY_FILE 仅 openai-compat：从该文件读 key 而不是 LLM_API_KEY
                           （`llm_api_key_file`）；遇 401 后重读一次，
                           让轮换的令牌到达运行中的服务器
AI_MEMORY_LLM_BASE_URL     openai-compat 必需（Ollama、vLLM）；opencode 可选覆盖
                           （默认 Go 端点，Zen 目录设
                           https://opencode.ai/zen/v1）。
                           适用于每个 HTTP API 提供方：点名 ai-memory 就是操作者
                           声明该厂商端点是被有意代理的。ChatGPT 后端
                           （openai-oauth、codex）与 cursor 的 CLI 无覆盖。
                           提供方与嵌入器客户端只在发出的同一 origin 上跟随重定向，
                           所以应设网关重定向到的那一个 URL，而不是会换主机的。
LLM_BASE_URL               无前缀的跨工具约定，仅 openai-compat 与 opencode 接受。
                           端点固定的提供方（anthropic、openai、gemini、OAuth
                           后端、copilot）忽略它并说明原因——操作者遗留的
                           Ollama URL 不得悄悄把每个 Gemini 请求改写成 404
AI_MEMORY_LLM_COMPAT_STRICT 默认 true；false 关闭 response_format=json_schema
AI_MEMORY_LLM_COMPAT_DISABLE_THINKING  仅 openai-compat，默认 false；true 在每个请求上发
                           chat_template_kwargs:{"enable_thinking":false}
                           （vLLM / SGLang 思考模型）。以 finish_reason=length
                           （或中继的 max_tokens）停止的结构化响应，或 message.content
                           为空的 2xx，是终态错误
                           （类别 truncated-response / empty-content）
AI_MEMORY_LLM_COMPAT_STREAM 可选 false 请求非流式 openai-compat JSON；
                           默认省略；true 被拒，因为不支持 SSE
AI_MEMORY_LLM_TIMEOUT_SECS  聊天提供方的逐请求超时；默认 300
AI_MEMORY_LLM_REQUEST_METADATA_HEADERS  仅 openai-compat，默认 false；true 给每次聊天尝试加
                           x-ai-memory-workload，操作读取单一作用域时另加
                           x-ai-memory-workspace / x-ai-memory-project，
                           为某用户名行事时加 x-ai-memory-user。未知值省略、
                           绝不猜；值是名称，绝不是页面内容
AI_MEMORY_BOOTSTRAP_MAX_CONCURRENT  同时在飞的 bootstrap 运行数
                           （`bootstrap_max_concurrent`）；默认 1
AI_MEMORY_LLM_MAX_CONCURRENT  所有工作负载并发 LLM 调用的服务器级上限
                           （`llm_max_concurrent`，默认 4；0 = 无限制；
                           >= 2 时预留 1 个前台槽位）
AI_MEMORY_LLM_MAX_BACKGROUND_PER_PROJECT  逐项目并发后台 LLM 调用上限
                           （`llm_max_background_per_project`，默认 2）
AI_MEMORY_LLM_REASONING_EFFORT  可选推理/思考力度
                           （none|minimal|low|medium|high|xhigh|max|ultra|persistent），
                           按提供方映射：OpenAI `reasoning_effort`、
                           OpenRouter `reasoning.effort`、xAI Grok
                           `reasoning_effort`、Anthropic `output_config.effort`、
                           Codex `reasoning.effort`、Gemini / Vertex
                           `generationConfig.thinkingConfig`（Gemini 3/4 上是
                           `thinkingLevel`，Gemini 2.5 上是 `thinkingBudget`）。
                           Copilot 与 Cursor 忽略该键。宿主不支持的值钳到各提供方
                           公开的枚举。
AI_MEMORY_LLM_HEADERS      可选的额外 HTTP 头，加在每个聊天请求上，逗号分隔的
                           `Name=Value`（或 `Name: Value`）条目；
                           如 `x-opencode-session=prod-01,x-opencode-client=ai-memory`。
                           面向要求调用者自报身份的网关。ai-memory 自己设的头部
                           （authorization、content-type、x-api-key、x-goog-api-key、
                           anthropic-version、anthropic-beta、openai-beta、
                           host、content-length）在启动时被拒。
                           `x-request-id` 与 `x-ai-memory-*` 请求元数据名称对
                           `openai-compat` 提供方另在初始化时被拒——它自己发。
                           值绝不入日志。经环境变量时头部值不能含逗号——
                           那种情况用 config.toml 的 `llm_headers = [...]`。
AI_MEMORY_RERANKER         可选 `local`（别名 `hs-rerank-1`）、`llm`、
                           `decisions-choice`、`gemini-decisions` 或 `rerank-api`；
                           重排项目/scopes 查询候选
AI_MEMORY_RERANK_LLM_FORMAT reranker=llm 的可选回复形状：`indexed`（默认）或 `array`
AI_MEMORY_RERANK_TIMEOUT_SECS 可选重排预算（秒）（默认 20，最小 1）
AI_MEMORY_RERANK_OVERFETCH 可选的每请求命中重排候选数（默认 3，1..=3）
COPILOT_GITHUB_TOKEN       copilot 的可选 GitHub 令牌
AI_MEMORY_CODEX_EXECUTABLE 可选 Codex 可执行文件；默认 PATH 上的 codex
AI_MEMORY_CURSOR_AGENT     cursor 的可选 Cursor Agent CLI 可执行文件；默认 PATH 上的 agent
GITHUB_COPILOT_API_TOKEN   可选的预铸造 Copilot API 令牌
COPILOT_API_URL            可选的 Copilot API base URL 覆盖
```

**有序 LLM 回退链**（选择启用，仅 TOML；见 `docs/llm-provider-fallback.md`，#648）：上面的主提供方总是先跑；`[[llm_fallbacks]]` 条目只在瞬时失败（429、5xx、超时、连接错误）之后按声明顺序运行，每次尝试都保留原始请求/schema/操作 id。确定性失败（429 以外的 4xx、不支持的 schema、畸形响应）仍在第一个候选上停止，没有全链重试循环。

```toml
llm_provider = "opencode"
llm_model = "mimo-v2.5-free"

[[llm_fallbacks]]
provider = "openai-compat"          # 与 llm_provider 相同的线上名称
model = "poolside/laguna-s-2.1-free"
base_url = "http://127.0.0.1:49375/v1"   # openai-compat 必需，同上
api_key_env = "AI_MEMORY_LOCAL_ROUTER_TOKEN"  # 环境变量*名称*；key 本身
                                               # 绝不进 config.toml
headers = ["x-gateway-tenant: team-b"]   # 可选的逐候选 HTTP 头（#2553）；
                                         # 覆盖同名的全局 llm_headers

[[llm_fallbacks]]
provider = "gemini"
model = "gemini-3.5-flash"
api_key_env = "GEMINI_API_KEY"
```

需要 API key 的提供方（`anthropic`、`openai`、`gemini`、`opencode`、`bedrock`）都要求 `api_key_env`（`openai-compat` 可选，可无钥运行）。它绝不从主提供方自己的固定环境变量继承，所以回退不会在实际上解析不出凭据时看起来像已配置。只有自带凭据来源的提供方（`openai-oauth`、`codex`、`copilot`、`anthropic-oauth`、`cursor`、`vertex`）才可省略——它们随后共享主提供方的进程级令牌或 ADC 材料。设置了它时，`copilot` 与 `anthropic-oauth` 改用该键；`openai-oauth`、`codex`、`cursor` 与 `vertex` 在加载时拒绝。`Config::load` 在启动时校验每个 profile 并一次性解析其凭据：缺失/空的提供方或模型、未知提供方或缺失凭据都让启动失败，而不是留下一个只在主提供方已经倒了之后才失败的潜在回退。每个候选带自己的 30 秒内存熔断器（`ai_memory_llm::fallback::CIRCUIT_COOLDOWN`）：瞬时失败打开它，成功关闭它，重启清掉全部熔断状态（`llm_quota_cooldown_secs` 另行跳过信用/配额耗尽的候选，默认 900 s）。没有持久熔断器，也没有强制的全链期限。

**逐工作负载提供方链**（选择启用，`[llm.<task>]`，#1969）：一个任务表（`consolidation`、`bootstrap`、`auto_improve`、`experience`、`dream`、`lint`、`profile`、`rerank`、`query_answer`）在启动时以同样的校验与凭据规则构建自己的主链（含可选逐任务 `headers`，#2553）与 `fallbacks` 链。`ai_memory_llm::LlmProviders::get(workload)` 返回该链，没有表的任务用共享默认链。任务链绝不追加全局回退、也不继承全局端点；没有全局提供方时任务表也能工作，不会启用其他任务。健康报告把每个任务链列在 `llm_task_chains` 之下。

`GET /admin/status`（`ai-memory status`）在既有 `llm`/`embedding` 角色旁报告一个 `llm_candidates` 列表：每个候选的提供方/模型标签、它是否应答了最近一次完成的调用、其最后成功/错误时间戳、脱敏的错误类别 + HTTP 状态（绝无响应体或凭据），及其熔断器开启截止时间戳。纯单提供方配置下为空；顶层 `llm` 角色字段不变。

同一响应还报告 `llm_workloads`——一个固定顺序、固定基数的诊断，描述见 [LLM 工作负载遥测](#llm-工作负载遥测)。用 `ai-memory status --json` 检视这些行；普通的人类可读 status 输出保持简洁。

每个聊天请求都带 `User-Agent: ai-memory/<version>`（`ai_memory_llm::DEFAULT_USER_AGENT`，在 `build_provider` 里叠加）。未配置时 `reqwest` 不发 user agent，所以没有这个头，提供方请求会匿名到达，要求调用者自报身份的网关会把它们报成未知客户端。`AI_MEMORY_LLM_HEADERS=user-agent=...` 可覆盖。Copilot 提供方保持 `GitHubCopilotChat/<version>`——GitHub 的 Copilot API 期望的编辑器插件智能体。

`openai-oauth` 用 `auth login openai-oauth` 并把 ChatGPT/Codex refresh token 存进 `<data_dir>/auth.json`；它与 MCP/服务器 bearer 认证、与 OpenAI Platform API key 分离。

`codex` 只从 Codex CLI 持有的 `auth.json` 里读 access token 与 account id，按 `CODEX_HOME` 或平台主目录解析。它绝不持久化 Codex 凭据。单次 401 恢复被串行化并委托给 `codex app-server --stdio`，JSONL/stdout/stderr 有界，恢复超时上限 30 秒。

`copilot` 用 `auth login copilot` 或 `COPILOT_GITHUB_TOKEN`，经 `/copilot_internal/v2/token` 换取 GitHub 令牌，并带 `vscode-chat` 集成头调用 Copilot Chat。原始 GitHub 令牌不发给 Copilot chat 端点。

**嵌入器环境变量**（选择启用）：
```
AI_MEMORY_EMBEDDING_PROVIDER   local（默认）| none | openai | voyage | google | gemini | openai-compat | copilot
AI_MEMORY_EMBEDDING_MODEL      如 all-MiniLM-L6-v2、multilingual-e5-small、bge-small-en-v1.5、
                               text-embedding-3-small、gemini-embedding-001
AI_MEMORY_EMBEDDING_BASE_URL   可选覆盖；openai-compat 必需
AI_MEMORY_EMBEDDING_DIM        1536（OpenAI、Copilot）、1024（Voyage）、768（Google）；
                               openai-compat 须显式指定
AI_MEMORY_EMBEDDING_QUERY_PREFIX     可选；在嵌入之前前置于查询文本
                                     （仅 openai / openai-compat）
AI_MEMORY_EMBEDDING_DOCUMENT_PREFIX  可选；在嵌入之前前置于文档文本
                                     （仅 openai / openai-compat）；
                                     Nemotron-3-Embed / 基础 E5 用 "query: " / "passage: "
OPENAI_API_KEY / VOYAGE_API_KEY / GEMINI_API_KEY / GOOGLE_API_KEY
LLM_API_KEY                    自定义 base URL 的 openai 接受；也可作 openai-compat 的
                               可选 bearer 认证
EMBEDDING_API_KEY              可选的仅嵌入 key；openai 与 openai-compat 嵌入器在
                               OPENAI_API_KEY 与 LLM_API_KEY 之前先检查它
```

`EMBEDDING_API_KEY` 只给嵌入角色发凭据，所以嵌入器可以指向与聊天模型不同的提供方：LLM 用 `api.openai.com` 上的 `openai`，向量用更便宜或自托管的 OpenAI 兼容端点。没有它时 `openai` 嵌入器取 `OPENAI_API_KEY`，设了自定义嵌入 base URL 再取 `LLM_API_KEY`，与以前完全一样。`voyage` 与 `google`/`gemini` 仍只读各自的 `VOYAGE_API_KEY` 与 `GEMINI_API_KEY`/`GOOGLE_API_KEY`。

`openai-compat` 还要求显式模型，因为自托管引擎没有安全的共享模型或维度默认值。`EMBEDDING_API_KEY` 与 `LLM_API_KEY` 都缺失时它不发 authorization 头，且把向量存在独立的 `provider="openai-compat"` 身份下。

`copilot` 完全不收 API key：它解析与 `copilot` LLM 提供方相同的 `CopilotAuth`（`auth login copilot`、`COPILOT_GITHUB_TOKEN` 或 `GITHUB_COPILOT_API_TOKEN`），并共享其 GitHub 令牌 → 短期 Copilot API 令牌的交换（`ai-memory-llm::copilot` 的 `CopilotAuthState`），而不是单独一条交换路径。默认 `text-embedding-3-small` / 维度 1536，用与聊天相同的 `vscode-chat` 集成头调 Copilot 的 `/embeddings` 端点。该端点的线上形状遵循 Copilot 为聊天记录的 OpenAI 兼容契约，不是已发布的嵌入规范，这里也没有针对 Copilot 的在线测试覆盖。

### `[auth]` 根 bearer

```toml
[auth]
bearer_token_file = "auth-tokens/default"   # 由 `init` 在全新数据目录上写入，
                                            # `ai-memory auth enable` 亦然
# bearer_token = "..."                      # 内联替代；两者绝不并存
```

root bearer 依次来自：`AI_MEMORY_AUTH_TOKEN`，然后 `[auth].bearer_token` 或 `[auth].bearer_token_file`（两个都设是启动错误）。`Config::load` 只读文件一次。相对路径按数据目录解析，所以把它挂在 `/data` 的容器与看到宿主路径的宿主客户端读的是同一个文件。配置的文件缺失或空白则没有 bearer，`serve` 随后拒绝启动。环境变量：`AI_MEMORY_AUTH__BEARER_TOKEN_FILE`。

`uninstall` 在清除钩子与服务器 profile 凭据时保留服务器配置的令牌文件。`AI_MEMORY_AUTH_TOKEN` 为该命令覆盖文件时也一样：覆盖缺席时，之后的服务器启动仍需要配置的文件。

`ai-memory init` 只在全新数据目录上铸造令牌（32 随机字节、hex、`0700` 的 `auth-tokens/` 下 `0600`）：还没有配置文件与数据库，也没有以其他方式供给的 bearer。既有安装保持回环无认证行为直到 `ai-memory auth enable`——它是幂等的：复用或铸造文件、记录 key、在未存储时把令牌复制进钩子凭据文件（`auth-token`、`auth-header`），并像 `install-mcp` 接线令牌文件安装那样重新注册每个 `ai-memory` 条目指向本服务器的 MCP 客户端，列出它改了什么、什么需要手工改。

从文件读出的令牌绝不写进外壳配置或命令行。`install-mcp` 给 Claude Code 会话感知的 `ai-memory mcp-bridge` stdio 入口——它自己读文件；Meta Muse Code 总有一个（`--agent muse`，带安装的 `--data-dir`，因为 Muse 清空其 stdio 服务器的环境）；Codex、Prime Agent 与 Factory Droid 按名引用 `AI_MEMORY_AUTH_TOKEN`；所有其他客户端得到各自配置格式的 `ai-memory mcp-bridge --no-session-id` stdio 入口。ZCode 只有 HTTP 条目，被拒。`install-hooks --apply` 把它持久化到钩子凭据文件，绝不内联。打包安装的客户端命令——配置在数据目录之外、没有 `--config` 就不读——在其查找处没有配置文件、服务器 URL 是回环、且没有注册 `default` 服务器 profile 时，使用 `<data_dir>/auth-tokens/default`。`/healthz` 保持不认证。

## 未来工作

* **`sqlite-vec` 集成。** 到几千页之前暴力余弦够用；超过后 `sqlite-vec` 扩展是下一步。判定标准见[向量后端策略](/vector-backend-policy/)。
* **更丰富的 curator 动作。** 发布的 curator 只暂存一页报告；未来可加单独的合并/取代/修链提案，同时保持删除与语义重写评审门控。
* **Web UI 更丰富的读取面。** 多 workspace 只读 wiki 浏览器已随 `ai-memory-web` 发布（`/web`：项目列表、页面树、页面视图、带服务端 unified diff 的页面历史、分页的会话时间线、`/web/graph` 与 `/web/w/<workspace>/<project>/graph` 的服务端渲染链接图、经 `memory_query` 混合排序器带召回轨迹的项目搜索、仅 root 的 `/web/health` 面板、仅 root 的 `/web/workstreams` 托管工作流总览，以及仅 root 的 `/web/pending` 分诊页——其批准/拒绝按钮 POST 到既有 `/admin/pending-writes/*` 路由）。它按设计保持只读：wiki 是机器撰写的记录，浏览器编辑面会砸掉整个存储所依赖的不变量（#482）。crate 的 `clippy.toml` 在那里禁止 `Wiki` 写入与破坏性方法，写路径过不了 `cargo clippy -D warnings`。历史读取一个路径上的每个版本（`ReaderPool::page_versions`、`page_version_body`，都以 workspace、project、path 为键），所以被并发写入替换的版本仍可见（不变量 #16）。TTL 过期仍然适用：过期版本既不列出也不可按 id 读取；活版本已过期的页面不显示历史，因为遗忘清扫会删掉其路径上的每一行。链接图是一个圆形 SVG 加一张边表。两个图视图都发 `Cache-Control: private, no-store`，与其他依赖查看者的 HTML 页面一样。更大的布局与交互式聚类仍开放。见 [`frontend-api.md`](/frontend-api/#10-已知缺口与刻意的非目标)。
* **检索度量缺口。** LongMemEval-S 框架已随 `evals/` 发布（pipeline、component 与 decomposition 模式；结果在 [`docs/benchmarks/`](https://github.com/akitaonrails/ai-memory/blob/main/docs/benchmarks/README.md)），与召回评测框架（[`crates/ai-memory-consolidate/tests/suite/recall_eval.rs`](https://github.com/akitaonrails/ai-memory/blob/main/crates/ai-memory-consolidate/tests/suite/recall_eval.rs)）并列。仍未度量：`belief_authority_weight`——它需要 LLM 整编过的语料，因为零 LLM 会话页面没有 `page_evidence`。

## 阅读顺序

* 本文件——操作性摘要，你在这里。
* [`docs/design-decisions.md`](/design-decisions/)——完整 v1 规格。
* [`docs/research-karpathy-llm-wiki.md`](/research-karpathy-llm-wiki/)——「忠于 Karpathy」是什么意思。
* [`docs/research-agentmemory.md`](/research-agentmemory/)、[`research-basic-memory.md`](/research-basic-memory/)、[`research-cognee.md`](/research-cognee/)、[`research-ecc.md`](/research-ecc/)、[`research-codebase-memory-mcp.md`](/research-codebase-memory-mcp/)——研究过的先前技术。
* [`docs/research-anthropic-agent-memory.md`](/research-anthropic-agent-memory/)——Anthropic 的记忆层级与做梦发现、Claude Code 的原生记忆，以及 ai-memory 如何映射到两者。
* [`docs/auto-improvement-loop.md`](/auto-improvement-loop/)——Hermes Agent 启发的学习循环调研与安全边界。
* [`docs/issues-*.md`](https://github.com/akitaonrails/ai-memory/tree/main/docs)——我们为避免而设计的具体失败模式。
* [`CLAUDE.md`](https://github.com/akitaonrails/ai-memory/blob/main/CLAUDE.md)——钉进 Claude Code 会话的逐会话操作规则。
