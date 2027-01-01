---
title: "功能与开启方式"
description: "已发布功能的先决条件、开启方式与验证路径；配置示例写入 `<data_dir>/config.toml`（除非小节另指 `.ai-memory.toml`），改动服务器配置后需重启。"
source: "https://github.com/akitaonrails/ai-memory/blob/main/docs/features.md"
---


本指南涵盖已发布功能的先决条件、开启方式与验证。完整选项请循各处链接的指南。配置示例写入 `<data_dir>/config.toml`，除非相应小节点名 `.ai-memory.toml`。改动服务器配置后请重启服务器。

## 从这里开始

本指南的 web 版包含 "Effective installation state and next steps"（当前生效的安装状态与后续步骤）一节，按当前调用者评估。经认证的 `GET /api/v1/docs/features/status` 端点暴露同样的安全事实。设置取自服务器的启动快照，而权限则在每次请求时检查。改动服务器配置后请重启。已配置的提供方仍可能不健康，请用 Health 排查。服务器无法验证远程钩子、客户端版本、标记文件或浏览器偏好。缺失主机接线显示为 "Not reported"；缺少所需能力时，管理员设置显示为 "Restricted"。Markdown 版是一份与构建相匹配的参考，不是实时配置转储。

内建仪表盘与本文档需要启用 web 面：

```bash
ai-memory serve --transport http --enable-web
```

打开 `/web/docs`，或你配置的 base path 与 web slug 之下的对应路径。文档内嵌在二进制里，Docker 镜像也不例外；阅读它不需要 checkout、联网、LLM 或数据库迁移。它与 web 服务器共用认证。它描述的是能力，而不是某一台运行中的服务器开启了哪些可选功能。

在每台智能体机器上安装原生客户端，并按[安装指南](/install/)配置服务器 URL 与凭据。更新服务器容器不会更新另一台机器上的客户端或钩子。

## 捕获与智能体集成

生命周期钩子从智能体捕获有界、净化后的观察。它们要求一台可达的服务器与一个本地安装的受支持外壳（harness）。

托管启动器可以在首次启动时为受支持的集成接线：

```bash
ai-memory run codex
```

要为直接启动的客户端接线，先预览、再应用其集成：

```bash
ai-memory install-mcp --client codex
ai-memory install-mcp --client codex --apply
ai-memory install-hooks --agent codex
ai-memory install-hooks --agent codex --apply
```

Claude Code 用 `claude-code`，或用[安装指南](/install/#配置其他智能体-cli)里确切受支持的名称。MCP 提供工具；钩子提供捕获。只装其一不会配置另一个。

验证：开一个会话并实际做些工作。在仪表盘里打开它的项目；已注册会话数与已捕获事件数应当增长。如果没有，用[诊断](/diagnostics/)排查，并检查客户端可执行文件、URL 与凭据。

## token 用量的记账与排查

仪表盘展示单条模型响应的用量，以及按会话与智能体类型的合计。按上文方式更新原生 Claude Code 或 Codex 客户端并重装其钩子，即可启用捕获。没有单独的仪表盘 token 开关。服务器在报告到达时就记录，会话不必结束。一个 Claude Code 会话的响应包含其子智能体的响应——Claude Code 把它们保存在会话转录旁边各自的转录里；它们随主对话的下一条响应一起到达。Pi 也经其更新后的生成式扩展上报累计会话总量，但不上报单条响应记录。OpenCode 2 经其更新后的生成式插件按原生消息 ID 为键上报实测响应用量；Antigravity CLI 经其 `statusLine` 观察者上报累计会话总量（保留既有用户 `statusLine` 命令），或在 `statusLine` 不运行时（例如 `agy acp`）从对话转录读取。设置、包含的历史与 fork 行为见[捕获与记账细节](/usage/#在仪表盘里排查-token-用量)。

"Token usage" 表单先在服务器上过滤完整的已授权响应台账（ledger），再选出 50 行的一页。From 含端点；Until 不含；两者均按 UTC，纯日期 URL 表示 UTC 午夜。模型名与工具名精确匹配。外壳、会话与原生回合过滤器与当前项目、会话及所有权边界求交集。分页与刷新保留全部过滤器。匹配 token 的合计覆盖过滤后的台账，而摘要卡片保留整个已授权范围以便对比。上报了响应时间就用响应时间；较旧的行回退到捕获时间。

在一条响应上打开 "Turn & tools" 可查看原生响应 ID、回合、时间戳基准、会话与有界的工具引用。其链接把台账收窄到该回合或该工具。Claude 的工具请求与结果使用显式 ID。Codex 的工具名被标记为同回合关联。关联不会把 token 成本分摊到各工具，也不显示因果。参数、输出与提示词被排除。要捕获这些元数据，得更新每台智能体机器上的原生二进制，因为只更新服务器容器无法更新远程客户端。除非原生客户端重放其原始转录，既有行保持未知。抽取器遵循 [Claude 工具调用 schema](https://platform.claude.com/docs/en/agents-and-tools/tool-use/handle-tool-calls) 与 [Codex 会话用量记录](https://github.com/openai/codex/blob/main/codex-rs/core/src/state/session.rs)。

验证：打开项目，再打开智能体，再打开会话，查看 "Token usage"。项目与会话用量面板每十秒刷新一次。搜索、信号过滤与排序覆盖所有已捕获响应，分页控件一次显示五十条。输入、输出与缓存分列，同一条响应的重复报告被去重。智能体卡片显示覆盖情况。

缺报告即用量未知。不受支持的外壳、较旧的钩子，以及被删除或不受支持的转录记录都可能留下空档。更新后的钩子会在后续事件里分批补读可读的历史，所以大积压可能要等几次钩子事件，全部响应才会出现。大上下文、长输出与高于平均值的信号是排查线索，不是已确认的异常或货币成本。见[仪表盘用量](/usage/#在仪表盘里排查-token-用量)。

智能体的 Sessions 表在有名称时会在短 ID 旁显示外壳名；生成的 `sessions/<id>.md` wiki 页面在标题与行首 `# ` 标题上也优先使用该带作用域的名称——规则式整编（consolidation）与 LLM 会话整编皆是——以便在 Search memory 里按客户端线程名找到会话。回合结束时，原生 Codex 钩子检查其会话索引的最后 64 KiB，寻找该线程的最新名称。其他适配器可在既有事件上发送 `"_ai_memory_session_name": {"name": "Fix webhook retries", "updated_at": "2026-01-02T12:00:00Z"}`。请使用该名称原始的 RFC 3339 时间戳。省略名称或更旧的修订都不动已存储的标签；更新的修订还会刷新已生成的 `sessions/<id>.md` 标题，同时保留已编译的 LLM 文字与引用，且不碰智能体自写（`consolidated_by: "agent"`）的页面。未命名会话保留按提示词推导的回退规则。会话移入另一个项目或工作区时，其原作用域的标签被清除。

项目里另一页已占用同一标题时，会话页把会话 ID 的前八个字符加进标题，并配一个对应的行首标题。该标题也被占用时，页面改用完整会话 ID；只有完整 ID 仍然重复时才追加编号。

## 主题与响应式导航

在页头选择 "Light"、"Dark" 或 "System"。浏览器把偏好保存在本地。不需要服务器设置，也不需要重启。小屏幕上打开菜单可访问项目、收件箱、搜索与文档。

项目内的 "Overview"、"Agents"、"Token usage"、"Sessions" 与 "Knowledge" 是独立标签页：只显示所选分区。Overview 包含摘要与待处理消息；其余标签页各放自己的卡片、响应诊断、会话列表与已编译页面。URL 保留所选标签，便于分享、刷新与浏览器前进/后退。焦点在标签上时，用 Left/Right、Home 或 End 以键盘导航。"Inbox" 与 "Link graph" 打开各自的独立页面。标签在移动端折行，不会把目的地藏在屏幕外。

## wiki 页面中的 Mermaid 图

在内建浏览器中打开既有 wiki 页面，或向页面添加一个围栏 `mermaid` 块。例如，下面这段画出一个流程图。

```mermaid
flowchart LR
  Agent --> Memory
  Memory --> SQLite
  Memory --> Wiki
```

服务器用 `mermaid-rs-renderer` 在本地绘制静态图片。不需要 JavaScript、向图表服务发出的网络请求或迁移。展开 **View Mermaid source** 可复制代码。页面下载保留原始 Markdown。

查看器支持 Mermaid 流程图、时序图、类图与状态图的一个子集。不受支持的块、检出的语法错误，以及带自定义样式、初始化指令或可点击节点的图，都保留为代码。含非 ASCII 文本（例如带变音符的字母）的图也保留为代码，因为测量这类文本会让渲染器在页面被浏览时读取系统字体并写入字体缓存。两个渲染槽位都忙时，应用同样的回退。每页最多尝试八张图，每张图限源码 8 KiB、128 行、32 个 & 符号、64 个节点、96 条边与 12 个子图。SVG 每个轴必须能装进 8192 像素，且不超过 256 KiB。

## 智能体收件箱与定向消息

为一个项目排队一条请求，可选指定外壳，例如 Codex 或 Claude Code。收件人必须在该项目里有已捕获的会话，才会出现在浏览器选择器里。

打开 "Inbox" 可查看按工作区与项目分组的排队计数，每个邮箱都有直达链接。URL 里没有项目时，优先选中一个有等待消息的邮箱。标题写明当前打开的邮箱，而打开它不会收取消息。页面可见期间，侧栏立即检查待收消息，并每十秒检查一次。只有当有邮件等待某个智能体时，才显示计数与至多五个项目链接；收取之后它们消失。每个链接打开 "Awaiting collection"，因此较早的待收邮件不会被埋进已收取历史之下。用 "Message state" 切回全部消息或其他状态。

撰写时先选 "From project"。"To project" 默认为同一项目；跨项目发送请显式更改。"To agent" 只列出在该目的地注册的外壳，改动任一项目都会清空所选智能体。没有已捕获会话的项目显示空状态并禁用发送。写好请求并选择 "Queue message"。发送要求对两个项目都有写权限。人类登录使用其浏览器会话与 CSRF 保护。较旧的仅 GET 登录方式则要求每次发送显式输入写 token；撰写器在请求之后即清除它，不做持久化。

验证：查看 "Sent"。"Queued" 表示待收取；"Collected" 表示某个智能体已认领该消息，不代表它完成了工作。在 web 收件箱里阅读绝不会认领邮件或启动智能体。

要修改仍在队列中的消息，在 "Received" 里打开它并选择 "Edit"。编辑期间消息离开队列，任何智能体都无法收取。"Save and requeue" 把新文本放回原位；"Discard changes" 放回旧文本。被扣下的消息显示为 "Editing"，并在列表上方计数。智能体已收取的消息不可编辑。

静态 MCP 客户端显式写出项目与接收外壳：

```json
{"workspace":"team","project":"app","agent":"codex"}
```

把这些参数传给 `memory_message_pop`，使用你实际注册的作用域名。会话感知客户端可以使用其记录的身份。终端客户端可以接收同一条请求：

```bash
ai-memory message pop --workspace team --project app --agent codex
```

消息被认领一次。共享队列、取消、发送者来源（provenance）与不可信消息处理见[智能体消息](/agent-messaging/)。

## 交接与压缩恢复

安装生命周期钩子，把有用的上下文带进下一个会话或外壳。交接捕获与恢复遵循配置的生命周期策略；确定性路径不需要 LLM。跨外壳的托管续接用 `ai-memory run`。

验证：检查下一个会话的启动上下文与交接状态。被打断的会话可能在没有会话结束事件的情况下保持开启；仅凭这一点不能证明有进程仍在运行。见[交接与恢复](/usage/)。

## 托管会话与工作流

用 `ai-memory run <harness>` 启动受支持的外壳，即可为该次启动启用托管会话。直接启动保持非托管，除非仓库标记在 `.ai-memory.toml` 里用 `[workstream] attach_direct_launches = true` 让直接启动的 Claude Code 也加入。账户专属配置请用有文档记载的 resume 与 launch-profile 选项。root 可以在 "Workstreams" 里检视已记录的生命周期元数据。

验证：打开该工作流（workstream）及其关联会话。仪表盘报告的是已记录的状态；它不会从提示词文本推断实时进程状态。见[托管工作流](/managed-workstreams/)。

## 召回、项目路由与记忆页面

每个被查阅的页面都带 "Knowledge evidence and validity"，对应其被索引的版本。可读的来源会话链接到各自的时间线，观察（observation）引用在其来源内定位该观察。来源作用域与会话所有权，同共享页面访问分开检查。不透明的反馈与改写 ID 不会获得凭空编造的来源链接。引用缺失让证据保持未知；它并不能证明该页面没有支撑。过期页面仍可通过显式 URL 访问，但退出常规检索。已声明的矛盾只包含仍然存在且可读的远端，它们不裁决哪句话正确。证据页持有二十条引用。

项目搜索接受规范键与遗留项目键；其结果链接、面包屑与作用域选择器使用当前存储的名称。搜索不会重命名项目。

搜索结果链接携带查询、过滤器、结果上限与项目或全局模式。"Recompute explanation" 按需运行同一个已授权排序器，并在页面旁显示各流排名、RRF 贡献、权威度、`trust_weight` 与可选重排。它可能联络已配置的嵌入或重排提供方。结果是新的计算，不是原始搜索的快照。跨项目搜索报告其仅 FTS 的流；直接页面 URL 则没有推断出的检索理由。

默认：词法检索与基于规则的摘要无需 LLM 即可工作。接好 MCP，然后使用已安装的检索技能与 `memory_query`。项目记忆与这份产品文档彼此独立。

要显式声明项目身份，使用 `.ai-memory.toml` 里注册的名称：

```toml
workspace = "team"
project = "app"
```

这些是示例名。真实名称请从服务器或运营者处获取；不要从目录推断。静态 MCP 客户端发送两个作用域字段；会话感知客户端可用自动路由。

验证：写入前检查解析出的作用域，并确认预期项目的页面出现。见[标记文件](/marker-file/)、[日常使用](/usage/)与[配置参考](/architecture/#配置configtoml)。

## 嵌入与重排

要做语义检索与可选的候选重排，按 [LLM 提供方](/llm-providers/)与[配置参考](/architecture/#配置configtoml)的说明配置嵌入提供方、模型与凭据。可用性与默认值取决于提供方配置与构建。要零 API 的本地交叉编码器（cross-encoder）重排、且无出站数据外流，设 `reranker = "local"`（`AI_MEMORY_RERANKER=local`，别名 `hs-rerank-1`）：它在 CPU 上运行以 SHA-256 固定的 `hindsight-ai/hs-rerank-1`，产出经校准、与 `min_relevance` 兼容的 `[0, 1]` 相关性分数。LLM 重排另行选择启用：`AI_MEMORY_RERANKER=llm`，并要求配置了合适的 LLM 提供方。`AI_MEMORY_RERANKER=decisions-choice` 直接使用 OpenAI Decisions，配 `OPENAI_API_KEY` 与显式 `llm_model`，不需要生成式提供方；`[rerank_endpoint]` 表则改为把它经命名网关发送，只带该表点名的凭据。选择概率相对于候选池，请保持 `min_relevance` 不设。`AI_MEMORY_RERANKER=gemini-decisions` 调用 Google 的 Gemini Decisions API（`POST /v1beta/decisions`、`gemini-decision-1`），配 `GEMINI_API_KEY` 或 `GOOGLE_API_KEY`（或显式 `[rerank_endpoint]` 网关），不需要生成式提供方；其按候选归一化的 `[0, 1]` `score` 可与 `min_relevance` 配合。`AI_MEMORY_RERANKER=rerank-api` 向 `[rerank_endpoint]` 点名的 URL、模型与凭据发送 Cohere 风格的 `/rerank` 请求（Cohere、Jina、vLLM、OpenRouter）；其归一化的 `[0, 1]` 分数可与 `min_relevance` 配合。

验证：用查询解释与诊断检查活跃的排序流。保持提供方/模型/维度与已存储的嵌入对齐；过期向量会被忽略。没有它们时，普通词法召回仍然可用。

## LLM 整编与提供方回退

要用可选的模型提供方把已捕获的证据编译成被维护的知识，按 [LLM 提供方](/llm-providers/)配置 `llm_provider`、模型与该提供方的凭据流程。提供方支持与凭据类型在该指南里有文档；不要把凭据粘进页面。

没有 LLM 时，捕获、词法召回与确定性摘要照样工作。提供方调用与智能体外壳自己的模型调用是分开的。会话结束时的提供方整编是选择启用的；`AI_MEMORY_CONSOLIDATE_ON_SESSION_END` 与检查点（checkpoint）行为见提供方指南。

验证：在一段有文档记载的整编触发之后检查已编译页面、任务与诊断。只在确有需要时配置有序回退；[提供方指南](/llm-providers/)链接了回退参考。

## 学习与提案评审

先决条件：已配置的 LLM 提供方与符合条件的已完成会话。存在提供方时，学习调度器默认启用；节奏与预检过滤器可以推迟工作。要强制人工评审：

```toml
[auto_improve]
require_approval = true
# 或者只扣住匹配的前缀，其余自动批准：
# require_approval_prefixes = ["_rules/"]
```

要停用排期评审但保留手工操作：

```toml
[auto_improve.scheduler]
enabled = false
```

验证：以 root 检视 "Learning review" 与待写入审计轨迹（pending-writes audit trail）。不要求审批时，提案默认自动批准。在应用其历史设计小节里的示例之前，先读[自动改进](/auto-improvement-loop/)的「当前行为」一节。

## 捕获排除与助手文本

启用排除：在最近的项目标记里加一个 `[capture]` 节，路径模式见[标记文件](/marker-file/#捕获排除capture-exclusions)的文档。被排除的已识别文件工具事件在传输与存储之前就被丢弃。对被接受的内容，净化仍然生效。

助手文本捕获是另一个选择启用项：服务器的 `capture_assistant` 设置与以 `--capture-assistant` 安装的客户端钩子必须一致。见[安装](/install/#捕获策略能力与刷新)。

验证：使用合成的、非机密的测试内容，检查被排除内容不出现在对应作用域的时间线里。不要用真实机密做测试。

## 认证、团队访问与管理控制台

启用：按[认证设置](/install/#人类密码引导与恢复)与[安全指引](/security/)操作。保留既有的 root/user 能力边界，并显式授予项目访问。向回环之外提供服务需要相应的认证、主机与传输配置。

管理控制台另需一个启用该 feature 的构建与一个运行期旗标：

```bash
cargo build --locked --release -p ai-memory-cli --features management-ui
./target/release/ai-memory serve --transport http --enable-management-ui
```

标准镜像不含这个可选控制台。源码构建的 Docker 镜像请用 `--build-arg AI_MEMORY_FEATURES=management-ui`，并启用[管理控制台](/management-ui/)里描述的运行期设置。会话管理与自助密钥 API 也有独立的构建/运行期开关；那些选项请循该指南的链接。

验证：root 能访问操作员页面；普通用户只见其获准的项目与自己拥有的会话数据。原生 API key 与人类浏览器会话能力不同。OIDC 设备身份见 [SSO](/sso/)。

## 外部客户端与生命周期捕获

启用：按客户端选择合适的集成路径。应用可经[程序化指南](/programmatic-memory/)使用公共 MCP 工具。拥有生命周期事件的编排器（orchestrator）可使用[外部生命周期](/external-lifecycle/)描述的外部捕获路径与可选中继（relay）。这些伴随组件与核心服务器分开安装。

验证：以相同事件身份重试不会重复捕获；项目坐标保持正确；原生与外部捕获不会同时拥有同一进程的生命周期。

## 备份、留存与部署

启用：按你的安装方式使用有文档记载的部署与维护设置。备份是显式的在线操作；恢复与破坏性命令对在运行进程与确认有不同的要求。

```bash
ai-memory backup --to /path/to/private-backups/memory.tar.gz
```

验证：把归档保留在可丢弃的容器层之外，并在测试恢复之前先读[生命周期操作](/lifecycle-ops/)。升级时保留服务器卷、凭据与客户端安装。见[部署](/deploy/)、[HTTPS](/https-via-proxy/)与[诊断](/diagnostics/)。

## 面向智能体的文档与变更日志访问

经认证的 JSON 端点是只读的产品参考：

```text
GET /api/v1/docs?q=token
GET /api/v1/docs/features
GET /api/v1/docs/features/status
GET /api/v1/docs/changelog?release=Unreleased
```

目录返回文档 ID、标题、类别、描述与源路径。单个文档响应附加 Markdown、该构建的包版本，以及适用时的发布选项。它不含项目/会话数据或实时配置机密。使用你配置的服务器前缀与凭据。

要 Markdown，用 `/web/docs/features.md` 或 `/web/docs/changelog.md?release=Unreleased`。把 `/web` 换成你配置的 web slug。变更日志默认一个发布；请求 `release=all` 可取整个大版本系列，或在目录中选择一个已归档系列。

在 web 变更日志里，选择一个发布会立即加载其说明，并更新可分享的 URL、大纲与 Markdown 链接。没有 JavaScript 时，用 "Show release" 提交选择。

[变更日志](https://github.com/akitaonrails/ai-memory/blob/main/CHANGELOG.md)把 Unreleased 的工作与打标的发布分开。指南与说明随这个二进制一起打包；内嵌目录之外的引用会在 GitHub 上打开其仓库源并需要联网。文档查询不会启用某项功能，也不会执行其示例。
