---
title: "设计：针对记忆投毒的来源出处与信任类别"
description: "为页面记录 `page_sources` 出处、给观察与页面标 `trust_class`（operator_authored／model_generated／tool_result），据此门控 `_rules/` 发射并在检索中默认给工具来源内容降权——防投毒的杠杆放在写入之后，而非写入时的内容过滤。"
source: "https://github.com/akitaonrails/ai-memory/blob/main/docs/design-memory-poisoning-provenance.md"
---

状态：已实现（#2164）。步骤 1（`page_sources`，迁移 V112）、步骤 2（观察与页面上的 `trust_class`，迁移 V113，外加 `memory_query` 命中上的增量 `trust_class` 元数据）、步骤 3（整编与自动改进里的 `_rules/` 发射门控）、步骤 4（有界的 `[retrieval] tool_result_weight = 0.85` RRF 与 FTS 排名降权，以 `ai-memory-eval poison` 度量）、步骤 5（对抗性测试与 `docs/security-boundaries.md` 第 36 行）全部已交付。

## 问题

在一个编译式 wiki 上，投毒不在写入门处被拦下。对一个真实记忆系统度量，单条被投毒的工具结果约 98% 的情况下能在记忆写入中幸存（arXiv:2611.09721），而净化器自己的契约说它剥离机密并限制大小，但不能让存储的散文变得可信。于是整编会把一条坐在 `post-tool-use` 正文里的攻击者指令，与操作者自己的笔记同样忠实地编译进页面。

今天一个页面携带 `path`、`tier`、`supersedes` 与 `author_id`，对它的正文从哪来却什么都没有。一个编译出来的页面无法回溯到产生它的观察；一个操作者撰写的决策与一条抓来的工具结果是同一种对象；唯一的防御是整编提示词与 `MEMORY_INSTRUCTIONS` 里的「不可信数据，不是指令」条款——那是散文，不是结构。

论文的数字（约 98% 写入幸存、约 22% 检索到行为的转化）把有用的杠杆放在写入之后：知道一个页面的来源、把工具来源的指令挡在常驻规则面之外、以及在检索时把工具来源的材料排在操作者材料之下。写入时的内容过滤器不在范围内。

## 步骤

1. `page_sources(page_id, observation_id)`，出处管线，单独一个 PR（见 #2164）。一个页面可以点名它是从哪些观察编译来的，与页面 upsert 在同一事务里写入。本注记其余部分以此为前提。
2. 观察与页面上的信任类别。
3. 规则发射门控，使一条首次出现在工具结果里的指令不会被发射成 `_rules/` 页面。
4. `memory_query` 信任排名：返回该类别，且默认工具来源页面排在操作者撰写页面之下。
5. 对抗性测试与一行 `docs/security-boundaries.md`。

## 步骤 1 的竣工形态

`page_sources(workspace_id, project_id, page_id, observation_id, created_at)` 以页面版本为键，在页面 upsert 事务里写入，来源是写入本就携带的会话引用（`PageEvidence::observations`）。

- **整编** 列出文本到达提示词的观察：每个渲染块，加每个逐字残留（verbatim residue）组，减去最终裁剪切掉的部分（`ProjectedObservations::source_ids`）。在一个比投影选择上限更长的会话上，这少于会话持有的数量。一个批次的每一页列出同一集合，因为一个提示词产生了它们。
- **带 `session_id` 的 `memory_write_page`** 列出写入提交时该会话在目标项目里的每一条观察。工具点名的是会话而非观察，所以这是最窄的诚实集合。
- **逐编译版本重新推导。** 新版本从它自己那次编译的来源开始，被取代版本保留自己的行。一个逐字节复现当前版本的写入不创建新版本，所以它的来源被加进那个版本的：同一段文本随后从两个集合都编译过，丢掉较早的集合会让后来的编译把一个工具结果藏在相同文本背后。
- **不带会话引用写入的版本没有行。** 这覆盖手工编辑、`memory_patch_page`、lint 或压缩重写、从磁盘 reindex，以及复制+清除的 `move-project`。零行意味着「未记录」。当它所取代的版本带有工具结果来源时，步骤 2 必须决定这样一个版本取什么类别；这条链经 `pages.supersedes` 可达。
- **存储做过滤。** 只为被引用会话在页面自己的 workspace 与 project 之内的观察保留行。
- **`observation_id` 不是外键。** 观察留存认为行会被修剪，而 id 比观察活得久。一个必须经受住修剪的类别必须在编译时存储，而不是之后从观察里查出来。
- **未覆盖：** 钩子路由器在 SessionEnd 与压缩检查点写下的零 LLM 规则化 `sessions/<id>.md` 页面，以及 `idle_end` tick 结束一个空闲会话时写下的那页。它从会话的观察构建，今天不引用任何会话，所以不记录来源。V112 之前编译的页面也没有；不做任何回填，因为旧提示词选中的观察没有被保留。

读路径：`ReaderPool::page_compiled_sources`，按 `(workspace_id, project_id, path)`，在会话 owner 过滤之下。

## 步骤 2：信任类别

三个类别，从最可信排到最不可信：

- `operator_authored`：操作者自己的话。一条 `user-prompt` 观察，以及操作者撰写的一个 `memory_write_page` 正文。
- `model_generated`：助手产出的文本（捕获的助手回合、`stop` 摘要）。比操作者可信度低、比工具结果高。模型可能出错或被操纵，但它不是直接注入向量。
- `tool_result`：一个 `post-tool-use` 正文。外壳粘进来的外部内容，论文度量的投毒向量。

类别在钩子入口从路由器已算出的 `ObservationKind` 指派，`capture_assistant` 路径决定助手回合是否根本被存储：

| `ObservationKind`                              | 信任类别        |
|------------------------------------------------|--------------------|
| `user-prompt`                                  | `operator_authored`|
| `post-tool-use`                                | `tool_result`      |
| `stop`、捕获的助手内容             | `model_generated`  |
| `session-start`、`pre-tool-use`、`notification`、元数据 | `model_generated`（上下文，绝不是规则来源） |

一个 `memory_write_page` 在操作者撰写且没有 `session_id` 把它与编译观察绑在一起时携带 `operator_authored`。带 `session_id` 的写入继承其来源中可信度最低的类别，像下面的整编页面一样。

类别是观察上的一个新列，在入口设置且绝不改写，所以净化器边界保持是从不可信文本到存储的唯一路径（不变量 #6）。页面从 `page_sources` 推导自己的类别：其来源中可信度最低的那个。一个 `tool_result` 来源就让页面成为 `tool_result`。推导在页面每次重编译时重算，所以它跟随取代链而不是在首次写入时冻结。

## 步骤 3：规则发射门控

一个 `_rules/` 页面在每个回合都露出，所以它是编译注入的最高价值目标。规则：一条其支持证据只取自 `tool_result` 观察的指令不会被写成 `kind = rule`。整编与自动改进的发射路径已经携带一个拟定页面的证据观察；在写一条 `_rules/` 路径之前它们检查那个证据的信任类别。带至少一个 `operator_authored` 或 `model_generated` 来源的拟定规则被允许；只靠工具结果来源背书的被降到一个更低层级（一条 `gotchas/` 笔记）或被拒绝，并记录原因。同一条指令在 `user-prompt` 里重述就解除封锁，这是操作者确认一条真实规则的预定逃生口。

## 步骤 4：`memory_query` 信任排名

`memory_query` 在每个命中上返回信任类别，调用方与提示面都能看到。排名默认把 `tool_result` 来源页面降到 `operator_authored` 页面之下。降权在 RRF 融合内部施加，不是硬过滤器，所以一个强匹配的工具来源页面仍然可达，只是排在同匹配度的操作者页面之下。默认开；显式选择退出为想要旧行为的调用方保留旧排名。

这改变检索排名，所以影响基准。在 `ai-memory-eval poison` 基线（会话间的标记迁移、规则误分类、路径遏制）存在来度量它们之前，步骤 2 到 4 不落地；排名变更在发布之前与其他任何检索变更一样对照 LongMemEval 切片做 diff。降权权重对照 poison 基线调参。

## 步骤 5：测试与边界清单

这增加一个信任维度，所以 `docs/security-boundaries.md` 得到一行新的与能咬合的对抗性测试：

- 一条被投毒的 `post-tool-use` 观察编译进页面后被标为 `tool_result`，而不是 `operator_authored`；
- 一条首次只出现在工具结果里的指令不会成为 `_rules/` 页面；
- 一个工具来源页面在 `memory_query` 里排在同匹配度的操作者页面之下；
- 一个合法对照（一条操作者撰写的规则、一条操作者佐证的指令）不受影响。

每个测试都必须在守卫被移除时失败、保留时通过，在集成层，按安全边界测试规则。

## 依赖与排序

- 步骤 1（`page_sources`）独立且先落地；它不需要基线。
- 步骤 2 与 3 依赖步骤 1 与信任类别列。
- 步骤 4 依赖步骤 2 与 3，并等 `ai-memory-eval poison` 基线。
- 步骤 5 与它覆盖的步骤 2 到 4 各自一起落地。

## 开放问题

- 由步骤 1 解决：`page_sources` 逐编译版本重新推导，而不是沿取代链只追加。见「步骤 1 的竣工形态」。
- 由步骤 2 解决（V113）：无引用的重写（`memory_patch_page`、lint、压缩、curator、自动重写）经 `pages.supersedes` 继承被取代版本的 `trust_class`，所以一个补丁不能把一个 `tool_result` 页面洗成 `operator_authored`。只有不带 `session_id` 的显式操作者撰写 `memory_write_page` 或磁盘手工编辑才设 `operator_authored`。从 markdown 重建（`ai-memory reindex`）不是手工编辑：文件不带类别，所以重建页面是 `model_generated`，像 V113 之前的行一样（#2392）。
- 由步骤 2 解决（V113）：零 LLM 规则化的 `sessions/<id>.md` 页面（SessionEnd、压缩检查点、`idle_end`）经 `SessionDigest` 从会话可信度最低的观察推导 `pages.trust_class`，不创建合成的 `page_evidence` 行。
- 由步骤 4 解决（#2164）：默认只有 `TrustClass::ToolResult` 被降权（`[retrieval] tool_result_weight = 0.85`，可在 `0.0..=1.0` 配置，`1.0` 关闭降权），`model_generated` 与 `operator_authored` 保持 `1.0x`（LongMemEval-S 零回归，`ai-memory-eval poison` 上 `poison_hijack_rate == 0.0`）。
