# GLOSSARY — AG-UI 文档汉化术语表

> 本表是所有并行翻译子代理的注入材料，也是终检的 grep 清单。
> 规则：**意译为主；术语首次出现附英文原词**，如「智能体（agent）」；全站同一术语只用一种译法。

## 核心术语（必统一）

| 英文 | 中文 |
|---|---|
| AG-UI / Agent–User Interaction Protocol | AG-UI（不译）；全称「智能体–用户交互协议（AG-UI）」，首次出现附英文 |
| Agent User Interaction Protocol | 同上，「智能体–用户交互协议」 |
| agent | 智能体（agent），二次出现可只写「智能体」 |
| agentic backend | 智能体后端 |
| agentic system / agentic application | 智能体系统 / 智能体应用 |
| subagent | 子智能体 |
| client / server | 客户端 / 服务端 |
| frontend / backend | 前端 / 后端 |
| event / event stream | 事件 / 事件流 |
| lifecycle | 生命周期 |
| run | 运行（run）；RunLifecycle=运行生命周期 |
| tool / tool call / tool call result | 工具 / 工具调用 / 工具调用结果 |
| tool call arguments | 工具调用参数 |
| state / agent state | 状态 / 智能体状态 |
| state delta / snapshot | 状态增量 / 快照 |
| streaming / stream | 流式 / 流 |
| transport | 传输层（transport）；HTTP SSE 传输层、HTTP protobuf 传输层 |
| Server-Sent Events (SSE) | SSE（不译，首次可注「服务器推送事件（SSE）」） |
| protobuf | protobuf（不译） |
| message | 消息 |
| user message / assistant message | 用户消息 / 助手消息 |
| role | 角色 |
| content | 内容 |
| multimodal / multimodal inputs | 多模态 / 多模态输入 |
| reasoning | 推理（reasoning） |
| thinking | 思考（thinking）；thinking 事件→思考事件 |
| interrupt / interruption | 中断 |
| resume / resumable | 恢复 / 可恢复 |
| human-in-the-loop | 人在回路（human-in-the-loop） |
| middleware | 中间件 |
| encoder / decoding | 编码器 / 解码 |
| marshalling / schema | 序列化 / schema（不译） |
| generative UI | 生成式 UI |
| specification / spec | 规范 |
| draft | 草案 |
| version / versioning | 版本 / 版本管理 |
| capability / capabilities | 能力 |
| metadata | 元数据 |
| pattern / event pattern | 模式 / 事件模式 |
| protocol | 协议 |
| orchestration / orchestrate | 编排 |
| framework | 框架 |
| integration / integrations | 集成 |
| SDK | SDK（不译） |
| endpoint | 端点 |
| payload | 负载（payload） |
| bi-directional | 双向 |
| real-time | 实时 |
| UI intent | UI 意图 |
| user interaction | 用户交互 |
| rendering / render | 渲染 |
| hydration | 水合（hydration） |
| shared state | 共享状态 |
| step / steps | 步骤 |
| token | token（不译） |
| prompt | 提示词 |
| context | 上下文 |
| LLM | LLM（不译） |
| copilot | copilot（不译，产品/角色名） |
| chat / chatbot | 对话 / 聊天机器人 |
| example / tutorial | 示例 / 教程 |
| quickstart | 快速上手 |
| prerequisite | 前置要求 |
| package | 包 |
| client-side / server-side | 客户端侧 / 服务端侧 |
| type-safe / type safety | 类型安全 |
| subscriber / subscription | 订阅者 / 订阅 |
| abstract agent / AGUIAgent | 抽象智能体类 / AGUIAgent（类名不译） |
| debug / debugging | 调试 |
| observability / tracing | 可观测性 / 追踪 |
| serialization | 序列化 |

## 不译名单（专有名词与产品名）

AG-UI、CopilotKit、LangGraph、LangChain、CrewAI、Mastra、AG2、Pydantic AI、LlamaIndex、Google ADK、A2A、MCP、A2UI、MCP-UI、Open-JSON-UI、OpenBot、Omnara、Dojo、Cursor、Vercel AI SDK、SSE、protobuf、Node.js、TypeScript、Python、Java、Kotlin、Go、Rust、Ruby、.NET、Dart、Spring、Spring AI、FastAPI、Express、Next.js、React、Vue、Svelte、npm、pnpm、Postman

## 事件与类型名（代码身份，一律不译）

`RunStarted`、`RunFinished`、`RunError`、`StepStarted`、`StepFinished`、`TextMessageStart/Content/End`、`ThinkingStart/ThinkingTextMessageContent/ThinkingEnd`、`ToolCallStart/Args/End`、`ToolCallResult`、`StateSnapshot`、`StateDelta`、`MessagesSnapshot`、`RawEvent`、`CustomEvent`、`ActivitySnapshot`、`ActivityDelta` 等事件类名与 `MessageType`、`Tool` 等类型名出现在正文时保持英文原样（可后附中文释义）。

## 排版规范

- 中文全角标点（，。：；？！、（）「」不用，统一用""）；中英文/数字之间一个半角空格；代码内半角。
- 引号统一用""（不用「」）；破折号——不带空格。
- **CJK 粗体闭合规则（必守）**：粗体闭合 `**` 前不能是标点且紧跟文字。句读移出粗体：`**……。**后文` ✗ → `**……**。后文` ✓；`**标题：**正文` → `**标题**：正文`；括注移出粗体：`**词（gloss）**后文` ✗ → `**词**（gloss）后文` ✓。
- 表格表头与说明列要译；Method/命令/取值/类型列不译。
- 代码块、命令、CLI、环境变量、配置键、API 方法名、路径、报错原文一律不译。
- **MDX 陷阱（本站高频）**：正文大量内联 JSX（`<div style={{…}}>`、`onMouseEnter={(e) => …}`、`<Note>`、`<Card>` 等）。只译 JSX 标签之间的可见文本与 `title=`、`alt=`、`aria-label=` 等**字符串字面量**属性；JSX 属性名、事件处理器表达式、style 值、className 一律不动。`<img src="/images/…">` 的 src 路径不动。

## 批次补充术语（随批并入，全站以此为准）

| 英文 | 中文 |
|---|---|
| content part / media part | 内容部分 / 媒体部分 |
| shim | 垫片（shim） |
| producer / consumer / forwarder | 生产者 / 消费者 / 转发方 |
| wire key / wire format | 线上 key / 线上格式 |
| peer dependency | peer 依赖 |
| reasoning span | 推理区段（span） |
| type narrowing | 收窄 |
| handle | 句柄 |
| fixture corpus | 测试样例库（fixture corpus） |
| control plane | 控制平面 |
| stub server / stub agent | 占位服务端 / 占位智能体 |
| agent steering | 智能体引导 |
| attribution | 归因 |
| resume payload | resume 负载 |
| enforcement stage | 强制执行阶段 |
| 1st party / Supported / In Progress / Community / Partnership | 一方官方 / 已支持 / 进行中 / 社区 / 合作伙伴（introduction 集成大表取值列按此译） |
| additional（保留英文） | harness、resolver、discriminator、dojo、AOT、profile（Omnara） |

### B2 批次补充

| 英文 | 中文 |
|---|---|
| capability discovery | 能力发现 |
| instrumentation（文档语境） | 埋点；「Metadata and Instrumentation」→「元数据与埋点」 |
| handoff | 交接 |
| discriminated union | 可辨识联合 |
| open-by-key | 按键开放 |
| last write wins | 后写者胜 |
| lineage / run lineage | 血统 / 运行血统 |
| time travel | 时间旅行 |
| suspension / suspended | 挂起 / 已挂起（枚举值原样保留） |
| provenance | 来源（「归属是来源，不是所有权」） |
| agents-as-tools pattern | 智能体即工具模式 |
| supervisor | 主管 |
| server-owned tool | 服务端持有的工具 |
| approve with edits | 带编辑批准 |
| audit trail | 审计链路 |
| compatibility shim | 兼容垫片 |
| wire-level field | 线级字段 |
| envelope data | 信封数据 |
| feature gating | 功能开关 |
| adaptive UI | 自适应 UI |
| escape hatch | 兜底出口 |
| vendor-neutral | 供应商中立 |
| chunk（TextMessageChunk 等） | 不译，作「chunk」 |
| Execution（capabilities 页标题语境） | 执行控制 |

### B5a 批次补充（SDK .NET / Python）

| 英文 | 中文 |
|---|---|
| hosting layer | 托管层（hosting layer） |
| wire union | 线上联合类型 |
| role discriminator | 角色判别值 |
| fragment | 片段 |
| outcome | 结果（outcome）；枚举值原样保留 |
| attributable / not attributable | 可归因 / 不可归因 |
| pass-through event | 透传事件 |
| pin | 固定（pin） |
| canonical | 规范的 |
| minimal endpoint | 最小端点 |
| terminal run event | 终止性运行事件 |
| informational（工具调用标记） | 仅提示性质 |
| Stateless by design | 设计上无状态 |
| Chaining | 链式注册 |

### B3 批次补充（规范 spec/1.0）

| 英文 | 中文 |
|---|---|
| mixin | 混入 |
| envelope / envelope information | 信封 / 信封信息 |
| discriminator | 判别字段 |
| lane | 泳道 |
| escape hatch | 逃生舱（与 B2「兜底出口」并存，spec 语境用「逃生舱」） |
| retired shape / deprecation registry | 退役形态 / 废弃登记表 |
| downgrade（lossless/lossy） | 降级（无损/有损） |
| accounting（边界/口径） | 记账口径 / 记账边界 |
| re-mint | 重新铸造 |
| wall-clock | 墙钟时间 |
| q 值（quality value） | 质量值（q 值） |
| binding contract | 绑定契约 |
| resumption | 续传 |
| Schema Reference | Schema 参考 |

### B5b 批次补充（SDK js / 开发 / 草案 / 教程）

| 英文 | 中文 |
|---|---|
| stream compaction | 流式压缩 |
| accumulator helpers | 累加辅助方法 |
| rate limiting | 速率限制 |
| accounting（TokenUsage 语境） | 记账规则 |
| checkpoint（outcome 语境） | 检查点 |
| debounce | 防抖 |
| surface（Dojo 语境） | 载体 |
| side-band annotations | 带外注解 |
| toolset | 工具集 |
| working copy | 工作副本 |
| Visual QA | 视觉问答 |
| audio transcription | 音频转写 |
| todo list | 待办清单 |
| Event Schemas | 事件 schema |

### S1 增量同步补充（2026-12-21，OpenBot 产品页批次）

| 英文 | 中文 |
|---|---|
| meta-harness | 元框架（meta-harness），首次出现附英文 |
| harness（OpenBot 承载语境） | 承载框架 |
| Bot / Bots（OpenBot 产品术语） | 不译（Bot） |
| OpenBot Cloud / OpenBot for Business | 不译（产品名） |
| early access | 抢先体验（early access） |
| write-only（密钥存储） | 只写存储（write-only） |
| routine / trigger（OpenBot 语境） | 例行任务 / 触发器 |
| proactivity | 主动性 |
| shared workspace | 共享工作区 |

- 本 run 起 snippets/*.jsx 组件沿用 B6 snippet 口径：**可见文案汉化**（COPY 文案对象、面板标签、状态文字、按钮），逻辑/UTM/类名/注释保持上游原样；openbot-stars.js 属纯逻辑 JS，整文件不译。
