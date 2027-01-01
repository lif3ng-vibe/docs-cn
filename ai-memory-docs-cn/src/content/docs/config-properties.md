---
title: "配置属性"
description: "ai-memory 在 `config.toml` 里接受的全部键：每个小节一张表，给出代码随附的默认值、等价环境变量与一行用途。"
source: "https://github.com/akitaonrails/ai-memory/blob/main/docs/config-properties.md"
---

ai-memory 在 `config.toml` 里接受的每一个键，每个小节一张表。每行给出代码随附的默认值、设置同一键的环境变量，以及一行用途。带注释的示例与更长的解释见 `crates/ai-memory-cli/templates/config.default.toml`，`ai-memory init` 会把它写进新的数据目录。逐仓库的 `.ai-memory.toml` 标记键（例如 `[workstream] attach_direct_launches`、`[briefing]` 与 `[capture] ignore_paths`）放在仓库里而不是 `config.toml` 里，文档见[标记文件](/marker-file/)。

环境变量使用 `AI_MEMORY_` 前缀。顶层键 `bind` 对应 `AI_MEMORY_BIND`，小节内的键用双下划线，因此 `decay.lambda` 对应 `AI_MEMORY_DECAY__LAMBDA`。列表从环境以数组形式设置，例如 `["a","b"]`。键 `allowed_hosts`、`cors_allow_origins`、`ingest.drop_events` 与 `auth.trusted_proxy_cidrs` 也接受逗号分隔的字符串。某键读取别的变量时，Env 列会点名它。Env 列里的 `-` 表示该键没有环境变量形式。优先级顺序：内置默认值，然后 `config.toml`，然后环境，最后命令行标志。

来自具名常量或另一个 crate 的默认值会在 Default 单元格里注明。仅以环境变量存在的设置不是键，因此不列入。

## 顶层键

| 键 | Default | 等价环境变量 | 用途 |
| --- | --- | --- | --- |
| `data_dir` | Platform local data directory + `ai-memory` (`dirs::data_local_dir()`) | `AI_MEMORY_DATA_DIR` | 存放 `wiki/`、`raw/`、`db/`、`models/` 与 `logs/` 的根目录。配置文件就在其中，因此 `config.default.toml` 有意省略该键；`--data-dir` 也能设置它。 |
| `language` | `"en"` | `AI_MEMORY_LANGUAGE` | 面向人的 CLI 语言（`en`、`pt-BR` 或 `es-AR`）；被 `--language` 覆盖。浏览器语言按请求单独决定。 |
| `bind` | `127.0.0.1:49374` (`DEFAULT_BIND`) | `AI_MEMORY_BIND` | `ai-memory serve` 使用的 HTTP 绑定地址。 |
| `tcp_keepalive_secs` | `60` (`DEFAULT_TCP_KEEPALIVE_SECS`) | `AI_MEMORY_TCP_KEEPALIVE_SECS` | 已接受的连接上 TCP keepalive 探测开始之前的空闲秒数。0 关闭 keepalive。 |
| `server_url` | Derived from `bind`; `http://127.0.0.1:49374` for the default bind (`DEFAULT_SERVER_URL`) | `AI_MEMORY_SERVER_URL` | 瘦客户端（thin CLI）命令访问服务器用的基础 URL。 |
| `release_base_url` | unset (the GitHub Releases page of `akitaonrails/ai-memory`) | `AI_MEMORY_RELEASE_BASE_URL` | `ai-memory upgrade` 从中解析最新 tag 并下载的 Releases URL，用于 fork、镜像与封闭测试。 |
| `base_path` | empty | `AI_MEMORY_BASE_PATH` | 服务器挂载其下的 URL 子路径，瘦客户端命令会把它前缀到 `/admin/*` 请求上。 |
| `log_level` | `info` | `AI_MEMORY_LOG_LEVEL` | 默认 tracing 过滤器。`RUST_LOG` 覆盖它。 |
| `allowed_hosts` | `["localhost", "127.0.0.1", "::1"]` | `AI_MEMORY_ALLOWED_HOSTS` | HTTP 服务器的 Host 头允许列表（DNS 重绑定防御）。 |
| `cors_allow_origins` | `[]` | `AI_MEMORY_CORS_ALLOW_ORIGINS` | 允许向 `/api/v1` 发起跨源请求的 origin。为空表示仅同源。 |
| `hook_rate_per_sec` | `0.0` | `AI_MEMORY_HOOK_RATE_PER_SEC` | 每个行为者与会话来源每秒的钩子摄取令牌数。0 关闭限流器。 |
| `hook_rate_burst` | `0.0` (falls back to the rate, minimum one token, when the limiter is on) | `AI_MEMORY_HOOK_RATE_BURST` | 钩子摄取限流器的突发容量。 |
| `capture_assistant` | `false` | `AI_MEMORY_CAPTURE_ASSISTANT` | 原生 `Stop` 事件上助手回合捕获选择启用的服务器侧一半（Claude Code、Codex、OpenCode 2、Antigravity CLI、Junie、Pi 与 OMP）。 |
| `assistant_excerpt_max_bytes` | `2000` | `AI_MEMORY_ASSISTANT_EXCERPT_MAX_BYTES` | `capture_assistant` 开启时所存助手摘录的字节上限。被钳制到 16 KiB。 |
| `consolidate_on_session_end` | `false` | `AI_MEMORY_CONSOLIDATE_ON_SESSION_END` | 配置了 LLM 提供方时，在 SessionEnd 上排队 LLM 整编（consolidation）。 |
| `backfill_on_start` | `true` | `AI_MEMORY_BACKFILL_ON_START` | SessionStart 发现某项目存储为空时，一次性导入该项目既有的本地外壳（harness）历史。 |
| `run_autowire` | `true` | `AI_MEMORY_RUN_AUTOWIRE` | 首次 `ai-memory run` 启动时，若外壳的钩子与 MCP 服务器缺失则安装它们。 |
| `claude_true_yolo` | `false` | `AI_MEMORY_CLAUDE_TRUE_YOLO` | 自 3.4.3 起弃用并被忽略：Claude 上的 `ai-memory run --yolo` 现在总是强制 `bypassPermissions`。仍可加载；`ai-memory run` 会要求你移除它。 |
| `pi_tool_exposure` | `"direct"` | `AI_MEMORY_PI_TOOL_EXPOSURE` | 生成的 Pi extension 如何注册 ai-memory 的 MCP 工具：`direct`（向模型声明）或 `codemode`（经 Pi 的 codemode 工具触达）。 |
| `pi_direct_tools` | unset | `AI_MEMORY_PI_DIRECT_TOOLS` | 可选列表：在生成的 Pi extension 里保持 `direct` 的 ai-memory MCP 工具名，同时推迟所有其他工具（`exposure: "deferred"`）并在 `session_start` 上激活 Pi 的 `tool_search`。`[]` 推迟全部工具。与 `pi_tool_exposure = "codemode"` 互斥。 |
| `pi_tool_overrides` | unset | `AI_MEMORY_PI_TOOL_OVERRIDES` | 可选：config 目录内的相对路径，指向一个 JSON 文件（至多 64 KiB），为生成的 Pi extension 中选定的 ai-memory 工具缩短声明的 `description` 和/或过滤声明的 `params`。离线对照编译好的 MCP 工具目录校验。与 `pi_tool_exposure` 和 `pi_direct_tools` 正交。 |
| `strip_root_combinators` | `false` | `AI_MEMORY_STRIP_ROOT_COMBINATORS` | 在每次 `tools/list` 上从 MCP 工具输入 schema 里剥掉根级 `anyOf`、`oneOf` 与 `allOf`。 |
| `gemini_safe_schemas` | `false` | `AI_MEMORY_GEMINI_SAFE_SCHEMAS` | 以 Vertex 与 Gemini 接受的子集提供 MCP 工具 schema。蕴含 `strip_root_combinators`。 |
| `reranker` | unset | `AI_MEMORY_RERANKER` | `memory_query` 的融合后重排器（reranker）：`local`（别名 `hs-rerank-1`）在进程内以 CPU 运行 SHA-256 钉住的 `hindsight-ai/hs-rerank-1` 交叉编码器（cross-encoder）（约 250 MB，一次性取入 `<data_dir>/models/hs-rerank-1/`，校准的 `[0, 1]` 分数，无需 API key 或出网流量）；`llm` 需要生成式提供方；`decisions-choice` 需要 `OPENAI_API_KEY` 与显式 `llm_model`，不需要生成式提供方（choice 概率是相对的，所以让 `min_relevance` 保持未设置），或调用 [`[rerank_endpoint]`](#rerank_endpoint) 表指名的网关；`gemini-decisions` 以 `GEMINI_API_KEY` 或 `GOOGLE_API_KEY`（放在 `x-goog-api-key` 里）调用 Google 的 Gemini Decisions API（`POST /v1beta/decisions`、`gemini-decision-1`），不需要生成式提供方（也可改用 [`[rerank_endpoint]`](#rerank_endpoint) 网关），返回与 `min_relevance` 兼容的校准 `[0, 1]` 分数；`rerank-api` 向 `[rerank_endpoint]` URL POST 一个 Cohere 风格的 `/rerank` 请求，需要归一化的 `[0, 1]` 分数。大小写不敏感；其他值拒绝启动。 |
| `rerank_llm_format` | `"indexed"` | `AI_MEMORY_RERANK_LLM_FORMAT` | 重排器 `reranker = "llm"` 要求的应答形状：`indexed`（每个候选一个 `{candidate, relevance}` 对象）或 `array`（按提示词顺序每个候选一个数字，生成的 token 更少；数量错误或取值越界的应答保持重排前顺序）。其他值拒绝启动；其他重排器忽略它。 |
| `rerank_timeout_secs` | `20` (`ai_memory_llm::reranker::RERANK_TIMEOUT`) | `AI_MEMORY_RERANK_TIMEOUT_SECS` | 一次重排调用允许花的秒数，超过后 `memory_query` 保持重排前顺序。至少为 1。 |
| `rerank_overfetch` | `3` (`ai_memory_llm::reranker::RERANK_OVERFETCH`) | `AI_MEMORY_RERANK_OVERFETCH` | 每个请求命中取回并打分的候选数，`1` 到 `3`，至多打分 30 个。更低的值缩短重排调用，但收窄相关页面可被提升的候选池。返回的命中数不变。其他值拒绝启动。 |
| `rerank_candidate_chars` | unset | `AI_MEMORY_RERANK_CANDIDATE_CHARS` | 每个候选页面正文的字符数（`1` 到 `8000`），供 `reranker = "llm"` 或 `"rerank-api"` 评判，替代 600 字节的 FTS 片段。该预算覆盖整个候选文本，`rerank_candidate_window` 开启时含片段。更大的值让每次重排调用更大更慢（每次调用至多 30 个候选）。客户端可见的 `hit.snippet` 取值不变；其他重排器忽略它并给一条启动警告。其他值拒绝启动。 |
| `rerank_candidate_window` | `false` | `AI_MEMORY_RERANK_CANDIDATE_WINDOW` | 与 `rerank_candidate_chars` 同开为 `true` 时，候选文本以 FTS 片段开头，随后一个空行，再是页面正文。只设 `true` 而没有 `rerank_candidate_chars` 会拒绝启动。 |
| `llm_provider` | unset | `AI_MEMORY_LLM_PROVIDER` | LLM 提供方（provider）：`anthropic`、`openai`、`gemini`、`openai-compat`、`openai-oauth`、`anthropic-oauth`、`codex`、`copilot`、`opencode`、`cursor`、`vertex` 或 `bedrock`。 |
| `llm_model` | unset | `AI_MEMORY_LLM_MODEL` | LLM 提供方的模型覆盖；`decisions-choice` 显式要求它，除非 `[rerank_endpoint]` 指名了网关。 |
| `llm_base_url` | unset | `AI_MEMORY_LLM_BASE_URL` | LLM 提供方的端点覆盖。`openai-compat` 必需；`decisions-choice` 只接受规范的 OpenAI origin 或免凭据的 HTTP 环回 IP origin；网关请改放 `[rerank_endpoint]`。 |
| `llm_compat_strict` | `true` | `AI_MEMORY_LLM_COMPAT_STRICT` | 向 `openai-compat` 提供方发送 `response_format=json_schema`（strict）。 |
| `llm_compat_disable_thinking` | `false` | `AI_MEMORY_LLM_COMPAT_DISABLE_THINKING` | 在每个 `openai-compat` 聊天请求上发送 `chat_template_kwargs: {"enable_thinking": false}`。 |
| `llm_compat_stream` | unset | `AI_MEMORY_LLM_COMPAT_STREAM` | 设 `false` 从 `openai-compat` 请求非流式 JSON；`true` 会被拒绝，因为不支持 SSE。 |
| `llm_timeout_secs` | `300` (`ai_memory_llm::DEFAULT_REQUEST_TIMEOUT_SECS`) | `AI_MEMORY_LLM_TIMEOUT_SECS` | 聊天补全与 Copilot token 交换的逐请求超时。openai-oauth 的 token 刷新保持自己的上限。 |
| `llm_request_metadata_headers` | `false` | `AI_MEMORY_LLM_REQUEST_METADATA_HEADERS` | 向每个 `openai-compat` 聊天尝试附加 `x-ai-memory-workload`（`consolidation`、`profile`、`dream`、`lint` 等）；当操作读取单个作用域或为单个用户执行时，另加 `x-ai-memory-workspace`、`x-ai-memory-project` 与 `x-ai-memory-user`。值都是名字，绝不是页面内容。其他提供方从不发送它们。 |
| `bootstrap_max_concurrent` | `1` | `AI_MEMORY_BOOTSTRAP_MAX_CONCURRENT` | 跨项目同时允许多少个活跃 `bootstrap` 运行调用 LLM。同一项目的运行总是彼此等待。至少为 1。 |
| `llm_max_concurrent` | `4` (`ai_memory_llm::DEFAULT_LLM_MAX_CONCURRENT`) | `AI_MEMORY_LLM_MAX_CONCURRENT` | 全服务器对全部工作负载并发 LLM 调用的上限（`0` 关闭门控）。`>= 2` 时，一个槽位保留给前台交互调用（`query_answer`、`rerank`），且排队的前台调用先于后台调用唤醒。 |
| `llm_max_background_per_project` | `2` (`ai_memory_llm::DEFAULT_LLM_MAX_BACKGROUND_PER_PROJECT`) | `AI_MEMORY_LLM_MAX_BACKGROUND_PER_PROJECT` | 单个 `(workspace, project)` 作用域的最大并发后台 LLM 调用数（`consolidation`、`auto_improve`、`bootstrap`、`lint`、`profile`、`dream`、`experience`）。`llm_max_concurrent > 0` 时至少为 1。 |
| `llm_reasoning_effort` | unset (the model default applies; Gemini/Vertex keep `thinkingBudget: 0` on 2.5/3.5/3.8 Flash non-lite) | `AI_MEMORY_LLM_REASONING_EFFORT` | 推理力度（reasoning effort）：`none`、`minimal`、`low`、`medium`、`high`、`xhigh`、`max`、`ultra` 或 `persistent`。按提供方映射（包括 Gemini 3/4 上的 Gemini / Vertex `thinkingLevel` 与 Gemini 2.5 上的 `thinkingBudget`）。 |
| `llm_temperature` | unset (each workload keeps its own value: 0.2 for consolidation/bootstrap, 0.1 for auto-improvement) | `AI_MEMORY_LLM_TEMPERATURE` | 钉在每个 LLM 聊天请求上的采样温度，介于 `0.0` 与 `2.0` 之间。用于只接受自身默认温度（通常 `1.0`）的提供方。提供方本就不发送温度的模型保持原样。 |
| `llm_api_key_file` | unset | `AI_MEMORY_LLM_API_KEY_FILE` | 仅 `openai-compat`：首次使用时、以及在收到一次 `401` 后再读一次，从该文件读取 API key 而不是 `LLM_API_KEY`，让轮换后的 token 能到达运行中的服务器。相对路径相对数据目录解析。优先于环境里已有的 `LLM_API_KEY`。 |
| `llm_headers` | `[]` | `AI_MEMORY_LLM_HEADERS` | 每个 LLM 聊天请求上的额外 HTTP 头，以 `Name: Value` 或 `Name=Value` 条目给出。 |
| `llm_quota_cooldown_secs` | `900` (`ai_memory_llm::DEFAULT_QUOTA_COOLDOWN`) | `AI_MEMORY_LLM_QUOTA_COOLDOWN_SECS` | 回退链（`[[llm_fallbacks]]` 或某任务的 `[[llm.<task>.fallbacks]]`）跳过一个报告额度、配额或计费耗尽的候选多久，之后下一次调用才会再试它。接受范围 30 到 86400。 |
| `embedding_provider` | unset (in-process local embeddings) | `AI_MEMORY_EMBEDDING_PROVIDER` | 嵌入提供方（embedding provider）：`local`、`none`、`openai`、`voyage`、`google` 或 `gemini`、`openai-compat`，或 `copilot`。 |
| `embedding_model` | unset | `AI_MEMORY_EMBEDDING_MODEL` | 提供方特定的嵌入模型覆盖。`local` 接受 `all-MiniLM-L6-v2`（默认）、`intfloat/multilingual-e5-small`（别名 `multilingual-e5-small`）或 `BAAI/bge-small-en-v1.5`（别名 `bge-small-en-v1.5`）。未设置 `embedding_provider` 时，其他任何名字都会被忽略并给一条启动警告，默认本地模型照常运行。 |
| `embedding_dim` | unset | `AI_MEMORY_EMBEDDING_DIM` | 嵌入维度覆盖。必须与模型匹配。 |
| `embedding_base_url` | unset | `AI_MEMORY_EMBEDDING_BASE_URL` | 嵌入端点覆盖。`embedding_provider` 为 `openai-compat` 时必需。 |
| `embedding_query_prefix` | unset | `AI_MEMORY_EMBEDDING_QUERY_PREFIX` | 为 `openai` 与 `openai-compat` 嵌入器（embedder）前缀到每个嵌入查询的文本。原样保留。 |
| `embedding_document_prefix` | unset | `AI_MEMORY_EMBEDDING_DOCUMENT_PREFIX` | 嵌入之前缀到每个页面的文本。是所存嵌入身份的一部分。 |
| `embedding_timeout_secs` | unset (120 s; 300 s for `copilot`) | `AI_MEMORY_EMBEDDING_TIMEOUT_SECS` | HTTP 嵌入器的逐请求超时。搜索等待其查询向量这么久，之后回退到 FTS5。至少为 1。 |
| `embedding_fallback_api_key_envs` | `[]` | - | 存放同一嵌入提供方备用 API key 的环境变量名，某个 key 报告额度、配额耗尽或被限流时按顺序尝试。见[嵌入 API key 回退](/llm-provider-fallback/#嵌入-api-key-回退)。 |
| `contradiction_band_min` | `0.4` (`DEFAULT_CONTRADICTION_SIM_LOW`) | `AI_MEMORY_CONTRADICTION_BAND_MIN` | `memory_lint` 用来标记疑似矛盾的余弦带的下边缘（含）。 |
| `contradiction_band_max` | `0.75` (`DEFAULT_CONTRADICTION_SIM_HIGH`) | `AI_MEMORY_CONTRADICTION_BAND_MAX` | 该带的上边缘（不含）。达到或超过它时，两个页面计作近似重复。 |

## `[[llm_fallbacks]]`

数组表。主提供方之后按顺序尝试每个条目，且仅在调用瞬时失败或提供方报告额度、配额或计费耗尽时（见[额度与配额耗尽](/llm-provider-fallback/#额度与配额耗尽)）。默认是空列表。配置加载会拒绝没有 provider 或 model 的条目。该列表没有环境变量形式。

| 键 | Default | 等价环境变量 | 用途 |
| --- | --- | --- | --- |
| `provider` | empty (required) | - | 该候选的提供方，名字与 `llm_provider` 相同。 |
| `model` | empty (required) | - | 该候选的模型 id。 |
| `base_url` | unset | - | 该候选的端点覆盖。`openai-compat` 必需。 |
| `api_key_env` | unset | - | 存放该候选 key 的环境变量名。提供方有原生凭据来源时可不填。`copilot` 与 `anthropic-oauth` 会用指名的 key 替代其原生 token；`openai-oauth`、`codex`、`cursor` 与 `vertex` 拒绝它。 |
| `headers` | `[]` | - | 仅该候选的额外 HTTP 头，格式同 `llm_headers`。它们叠加在 `llm_headers` 之上，两处都点名的头取本条目的值（名字比较不区分大小写）。校验方式同 `llm_headers`，且值绝不入日志。 |

## `[llm.<task>]`

每个可选任务 profile 选择一条独立的提供方链。任务键是
`consolidation`、`bootstrap`、`auto_improve`、`experience`、`dream`、`lint`、
`profile`、`rerank` 与 `query_answer`。最后一个同时覆盖
`memory_query(answer=true)` 与 `memory_explore`。排程 lint 在
`[maintenance] lint_llm_interval_secs` 开启 LLM 环节之前只有规则环节，那个环节使用 `lint` 提供方。

| 键 | Default | 等价环境变量 | 用途 |
| --- | --- | --- | --- |
| `provider` | required, nonblank | `AI_MEMORY_LLM__<TASK>__PROVIDER` | 提供方名，名字与 `llm_provider` 相同。 |
| `model` | selected provider's default | `AI_MEMORY_LLM__<TASK>__MODEL` | 该任务的模型覆盖；`openai-compat` 必需。 |
| `base_url` | selected provider's default | `AI_MEMORY_LLM__<TASK>__BASE_URL` | 端点覆盖；`openai-compat` 必需。不继承全局端点。 |
| `api_key_env` | provider's normal credential source | `AI_MEMORY_LLM__<TASK>__API_KEY_ENV` | 存放凭据的环境变量名，绝不是凭据本身。 |
| `headers` | `[]` | - | 该任务主调用的额外 HTTP 头，像回退条目的 `headers` 一样叠加在 `llm_headers` 之上。 |
| `fallbacks` | `[]` | - | 有序回退 profile，字段与要求同 `[[llm_fallbacks]]`。 |

把 `<TASK>` 换成大写的任务键，例如
`AI_MEMORY_LLM__BOOTSTRAP__PROVIDER`。回退列表只能写在配置里。
`openai-compat` 同时需要 `model` 与 `base_url`。OpenAI OAuth、Codex、
Cursor 与 Vertex 使用各自原生的登录文件、CLI 或 ADC，并拒绝
`api_key_env`。
未设置的任务共享同一个默认提供方实例与链；没有默认
时它就没有提供方。全局提供方未设置时，任务 profile 也能独立工作。
它的链只含其主调用与自己的回退；
不会追加全局回退。显式点名的凭据缺失会让
`ai-memory serve` 启动失败，而不是继承默认凭据。超时、
兼容性设置与推理力度保持全局，而全局
`llm_headers` 叠加在逐任务与逐回退 `headers` 之下。示例见
[LLM 提供方回退链](/llm-provider-fallback/)。

## `[rerank_endpoint]`

`reranker = "rerank-api"` 的显式目的地，也是 `reranker = "decisions-choice"` 与 `reranker = "gemini-decisions"` 的选择启用网关。默认未设置。其他重排器忽略它并给一条启动警告。其中任何东西都不会从其他提供方的设置里推断：表一旦设置，缺 `url` 或 `model` 就会让 `ai-memory serve` 拒绝启动，且只有 `api_key_env` 点名时才会发送凭据。

| 键 | Default | 等价环境变量 | 用途 |
| --- | --- | --- | --- |
| `url` | unset (required once the table is set) | `AI_MEMORY_RERANK_ENDPOINT__URL` | 完整端点 URL，按原样连同其路径使用（例如 `https://api.cohere.com/v2/rerank`）。必须是 `https`，或指向环回 IP 字面量的 `http`；userinfo、查询或片段会拒绝启动。 |
| `model` | unset (required once the table is set) | `AI_MEMORY_RERANK_ENDPOINT__MODEL` | 随每个请求发送的模型。对 `decisions-choice` 网关可以是别名；响应里出现不同的模型名也接受并记录。 |
| `api_key_env` | unset | `AI_MEMORY_RERANK_ENDPOINT__API_KEY_ENV` | 存放凭据的环境变量名，绝不是凭据本身（`rerank-api` 与 `decisions-choice` 以 `Authorization: Bearer` 发送，`gemini-decisions` 以 `x-goog-api-key` 发送）。除非 `url` 是环回 IP，否则必需。点名的变量缺失或为空会拒绝启动。 |

`rerank-api` 发送 `{"model", "query", "documents", "top_n"}` 并读取 `results[].index` 与 `results[].relevance_score`——即 Cohere v2 rerank API 的形状，Jina、vLLM 与 OpenRouter 的 `/api/v1/rerank` 也提供同形状。Voyage 自有 API 与 Text Embeddings Inference 的原生 `/rerank` 用别的字段名。分数必须落在 `[0, 1]`（Cohere 文档称其为归一化的），因此 `min_relevance` 可以使用它们；原始 logits 的应答、缺失、重复或越界的索引都保持融合后顺序。

## `[[admission_webhooks]]`

数组表，由 `ai-memory-wiki` 里的 `WebhookConfig` 定义。默认是空列表，即不挂接任何链。

| 键 | Default | 等价环境变量 | 用途 |
| --- | --- | --- | --- |
| `name` | required | `AI_MEMORY_ADMISSION_WEBHOOKS_JSON` | 用于防环跳过列表与日志字段的稳定标识。 |
| `url` | required | `AI_MEMORY_ADMISSION_WEBHOOKS_JSON` | payload 被 POST 到的 HTTP 端点。 |
| `timeout_ms` | `2000` | `AI_MEMORY_ADMISSION_WEBHOOKS_JSON` | 逐请求超时，毫秒。 |
| `failure_policy` | `ignore` | `AI_MEMORY_ADMISSION_WEBHOOKS_JSON` | `ignore` 记一条警告并继续。`reject` 中止写入。 |
| `events` | required | `AI_MEMORY_ADMISSION_WEBHOOKS_JSON` | 该准入 webhook（admission webhook）订阅的操作。空列表意味着永不触发。 |
| `blocking` | `true` | `AI_MEMORY_ADMISSION_WEBHOOKS_JSON` | `true` 在写入路径内运行，可以修改页面。`false` 在页面落定之后触发并忽略响应。 |
| `projects` | `[]` (every project) | `AI_MEMORY_ADMISSION_WEBHOOKS_JSON` | 告知该 webhook 的 `workspace/project` 条目。工作区级事件按 workspace 匹配。格式错误的条目会让服务器停机。 |
| `headers` | `[]` | `AI_MEMORY_ADMISSION_WEBHOOKS_JSON` | 额外请求头，每个形如 `{ name, value_file }`。文件在服务器启动时读一次（相对路径相对数据目录解析），其值绝不入日志。保留名（`Content-Type`、`Content-Length`、`Host`、`X-Memory-Op`）以及缺失或空文件都会让服务器停机。 |

`AI_MEMORY_ADMISSION_WEBHOOKS_JSON` 接受这些条目的 JSON 数组并替换来自文件的列表。有效的 `events` 是 `write_page`、`consolidate`、`delete`、`delete_event_ledger`、`purge_project`、`purge_session`、`purge_workspace`、`move_project`、`move_session`、`handoff_begin`、`handoff_accept`、`handoff_cancel`、`message_send`、`message_pop` 与 `message_cancel`。

## `[run]`

| 键 | Default | 等价环境变量 | 用途 |
| --- | --- | --- | --- |
| `require_server` | `false` | `AI_MEMORY_RUN_REQUIRE_SERVER` | 服务器不可达时让托管启动（managed launch）失败。该变量只能开启它。 |
| `exit_prompt` | `true` | `AI_MEMORY_RUN_EXIT_PROMPT` | 成功的交互会话之后提供切换与重跑菜单。`ai-memory run --no-exit-prompt` 对一次启动跳过它。 |
| `profiles.<name>.env` | none | - | 具名表，内容为字符串环境覆盖，用 `ai-memory run --profile <name>` 选择。 |

profile 名使用 1 到 64 个 ASCII 字母、数字、`.`、`_` 或 `-`。一份配置至多容纳 128 个 profile，每个至多 128 个条目。键至多 256 字节，值至多 64 KiB。

## `[sessions]`

| 键 | Default | 等价环境变量 | 用途 |
| --- | --- | --- | --- |
| `idle_end_after_hours` | `0` (off) | `AI_MEMORY_SESSIONS__IDLE_END_AFTER_HOURS` | 静默多少小时之后，维护 tick 会结束一个从未收到 SessionEnd 的开放会话。非零值取代遗忘清扫（forget sweep）的 48 小时会话关闭。取 0 或 1 到 8760。 |

## `[decay]`

`lambda` 到 `hard_delete_after_days` 的默认值来自 `ai_memory_store::DecayParams::default()`。

| 键 | Default | 等价环境变量 | 用途 |
| --- | --- | --- | --- |
| `lambda` | `0.02` | `AI_MEMORY_DECAY__LAMBDA` | 页面留存的逐日衰减率。 |
| `sigma` | `0.6` | `AI_MEMORY_DECAY__SIGMA` | 访问强化的幅度。 |
| `mu` | `0.04` | `AI_MEMORY_DECAY__MU` | 访问强化的逐日衰减。 |
| `salience_default` | `1.0` | `AI_MEMORY_DECAY__SALIENCE_DEFAULT` | 默认页面显著度（salience）。 |
| `cold_threshold` | `0.20` | `AI_MEMORY_DECAY__COLD_THRESHOLD` | 留存分数低于该值的页面被逐出。 |
| `hard_delete_after_days` | `180` | `AI_MEMORY_DECAY__HARD_DELETE_AFTER_DAYS` | 被逐出的版本链被永久删除之前的宽限期。 |
| `breadth_weight` | `0.0` | `AI_MEMORY_DECAY__BREADTH_WEIGHT` | 页面不同已认证读者数量的权重。 |
| `observation_retention_days` | `0` (off) | `AI_MEMORY_DECAY__OBSERVATION_RETENTION_DAYS` | 超过该年龄后，已整编会话的原始观察（observation）可被修剪；每个项目仅在其仍持有该会话的活跃页面时执行。不可逆。 |
| `token_call_tool_retention_days` | `0` (off) | `AI_MEMORY_DECAY__TOKEN_CALL_TOOL_RETENTION_DAYS` | 超过该年龄后，关闭会话内调用的工具引用在项目内被修剪。调用与会话总数保留。 |
| `observation_prune_batch` | `5000` (`DEFAULT_OBSERVATION_PRUNE_BATCH`) | `AI_MEMORY_DECAY__OBSERVATION_PRUNE_BATCH` | 每个修剪事务删除的观察行数。 |
| `ledger_retention_months` | `0` (off) | `AI_MEMORY_DECAY__LEDGER_RETENTION_MONTHS` | 一个月结束后再过多少个完整 UTC 月，清扫才会删除其 `log-YYYY-MM.md` 台账（ledger）。 |
| `compact_cold_episodic` | `false` | `AI_MEMORY_DECAY__COMPACT_COLD_EPISODIC` | 把冷的情节性（episodic）页面压缩成其摘要（abstract）、总结与保留 token 集合，而不是逐出它。 |
| `dedup_cold_clusters` | `false` | `AI_MEMORY_DECAY__DEDUP_COLD_CLUSTERS` | 把近似重复的冷情节性页面折叠成一个幸存者。需要嵌入器（embedder）。 |
| `dedup_min_pts` | `0` (uses 2, `DEFAULT_DEDUP_MIN_PTS`) | `AI_MEMORY_DECAY__DEDUP_MIN_PTS` | 去重环节的 DBSCAN 密度下限。 |
| `dedup_max_eps` | `0.0` (uses 0.15, `DEFAULT_DEDUP_MAX_EPS`) | `AI_MEMORY_DECAY__DEDUP_MAX_EPS` | 自适应 eps 的上限，以余弦距离计。越低合并越少。 |

## `[decay.half_life_days]`

各层级的半衰期（half-life），以天计。设置了半衰期的层级按 `ln(2) / days` 衰减。未设置的层级保持 `decay.lambda`。每个值必须有限且大于零。

| 键 | Default | 等价环境变量 | 用途 |
| --- | --- | --- | --- |
| `working` | unset | `AI_MEMORY_DECAY__HALF_LIFE_DAYS__WORKING` | `working` 层级页面的半衰期。 |
| `episodic` | unset | `AI_MEMORY_DECAY__HALF_LIFE_DAYS__EPISODIC` | `episodic` 层级页面的半衰期。 |
| `semantic` | unset | `AI_MEMORY_DECAY__HALF_LIFE_DAYS__SEMANTIC` | `semantic` 层级页面的半衰期。 |
| `procedural` | unset | `AI_MEMORY_DECAY__HALF_LIFE_DAYS__PROCEDURAL` | `procedural` 层级页面的半衰期。 |

## `[maintenance]`

| 键 | Default | 等价环境变量 | 用途 |
| --- | --- | --- | --- |
| `enabled` | `true` | `AI_MEMORY_MAINTENANCE__ENABLED` | 服务器排程作业的总开关。 |
| `forget_sweep_interval_secs` | `86400` | `AI_MEMORY_MAINTENANCE__FORGET_SWEEP_INTERVAL_SECS` | 留存遗忘清扫（forget sweep）的间隔。0 关闭该作业。 |
| `lint_interval_secs` | `86400` | `AI_MEMORY_MAINTENANCE__LINT_INTERVAL_SECS` | 基于规则的 wiki lint 的间隔。0 关闭该作业。 |
| `lint_llm_interval_secs` | `0` (off) | `AI_MEMORY_MAINTENANCE__LINT_LLM_INTERVAL_SECS` | 跨全部项目、带 LLM 矛盾环节的 lint 的间隔。默认关闭，因为它会调用 `lint` 提供方；未配置提供方时跳过并给一条警告。 |
| `embedding_backfill_interval_secs` | `0` (off) | `AI_MEMORY_MAINTENANCE__EMBEDDING_BACKFILL_INTERVAL_SECS` | 周期性嵌入补跑（backfill）之间的延迟。第一次延迟在启动补跑完成之后开始计时。周期补跑默认关闭，因为它可能调用付费提供方。 |
| `reconcile_tombstones_deleted_pages` | `false` | `AI_MEMORY_MAINTENANCE__RECONCILE_TOMBSTONES_DELETED_PAGES` | 允许监视器对连续两轮文件都缺席的 OKF 导入页面立墓碑（tombstone）。 |

## `[dream]`

数值键取 0 表示选用 Default 单元格里注明的内置默认值。

| 键 | Default | 等价环境变量 | 用途 |
| --- | --- | --- | --- |
| `enabled` | `false` | `AI_MEMORY_DREAM__ENABLED` | 重写并合并冷页面簇的 LLM 环节的总开关。 |
| `interval_secs` | `3600` | `AI_MEMORY_DREAM__INTERVAL_SECS` | 调度器多久考虑一次运行。0 取 3600。 |
| `idle_window_secs` | `0` (uses 300, `DEFAULT_DREAM_IDLE_WINDOW_SECS`) | `AI_MEMORY_DREAM__IDLE_WINDOW_SECS` | 运行开始前需要的安静秒数；安静被打破、活动重新出现后取消运行。 |
| `min_pts` | `0` (uses 2, `DEFAULT_DEDUP_MIN_PTS`) | `AI_MEMORY_DREAM__MIN_PTS` | DBSCAN 密度下限。 |
| `max_eps` | `0.0` (uses 0.15, `DEFAULT_DEDUP_MAX_EPS`) | `AI_MEMORY_DREAM__MAX_EPS` | eps 的上限，以余弦距离计。越低合并越少。 |
| `max_clusters_per_run` | `0` (uses 8, `DEFAULT_DREAM_MAX_CLUSTERS_PER_RUN`) | `AI_MEMORY_DREAM__MAX_CLUSTERS_PER_RUN` | 一次运行重写的簇数。 |
| `min_cold_pages` | `0` (uses 2, `DEFAULT_DREAM_MIN_COLD_PAGES`) | `AI_MEMORY_DREAM__MIN_COLD_PAGES` | 一次运行动手之前需要的冷页面数。 |

## `[retrieval]`

默认值来自 `ai_memory_store::RetrievalTuning::default()`。

| 键 | Default | 等价环境变量 | 用途 |
| --- | --- | --- | --- |
| `query_intent` | `false` | `AI_MEMORY_RETRIEVAL__QUERY_INTENT` | 为询问过去会话的查询改道，让会话页面免于支付它们通常要付的 kind 与 tier 权威度惩罚。 |
| `session_recall_bonus` | `0.25` | `AI_MEMORY_RETRIEVAL__SESSION_RECALL_BONUS` | 该路由触发时给会话页面的额外权威度，在取消那项惩罚之外。 |
| `abstract_vectors` | `false` | `AI_MEMORY_RETRIEVAL__ABSTRACT_VECTORS` | 把 L0 摘要嵌入流加入排序融合。只有 frontmatter 带 `abstract:` 的页面喂养它，且该行只有智能体会写（`memory_write_page`/`memory_patch_page` 的可选 `abstract` 字段）；整编、做梦环节与遗忘清扫从不添加它，因此在默认安装上该流只对手写摘要排序。 |
| `belief_authority_weight` | `0.0` | `AI_MEMORY_RETRIEVAL__BELIEF_AUTHORITY_WEIGHT` | 页面由证据推导的置信度在其权威度中的权重。0 不起作用，负值钳制到 0。 |
| `observation_stream` | `true` | `AI_MEMORY_RETRIEVAL__OBSERVATION_STREAM` | 加入观察证据流：匹配的观察正文为它们所属会话的页面投票。 |
| `feedback_demotion` | `0.0` | `AI_MEMORY_RETRIEVAL__FEEDBACK_DEMOTION` | 从当前版本带着未决 `stale`/`wrong` 反馈的页面扣除的权威度，直到重写清除它。0 不起作用，负值钳制到 0。 |
| `query_signal_weight` | `0.0` | `AI_MEMORY_RETRIEVAL__QUERY_SIGNAL_WEIGHT` | 来自（查询 → 页面）关联、按相似度封顶的权威度提升；关联在拥有写权限的会话感知调用者读取一个查询命中或把它标为有用时捕获；`not_helpful` 撤回一条，会话清除会删掉它的行。0 同时关闭捕获与提升。 |
| `tool_result_weight` | `0.85` | `AI_MEMORY_RETRIEVAL__TOOL_RESULT_WEIGHT` | 作用于所存 `trust_class` 为 `tool_result` 页面的有界权威度乘数（`0.0..=1.0`；越界在启动时被拒绝），让 `operator_authored` 与 `model_generated` 页面排在同等匹配的工具输出页面之前，同时保持唯一匹配的 `tool_result` 页面可达。`1.0` 关闭降权。 |
| `vector_min_cosine` | `0.0` | `AI_MEMORY_RETRIEVAL__VECTOR_MIN_COSINE` | 向量流命中要参与 RRF 融合所需的最小余弦相似度（`0.0..=1.0`；越界在启动时被拒绝）。`0.0` 关闭下限并保持既有行为（只要任何页面有嵌入，向量流就应答每个查询）。正值会丢弃不相似的向量命中；合适的值随语料与模型而定，因此在实测之前出厂即不启用。 |
| `default_result_limit` | _unset_ | `AI_MEMORY_RETRIEVAL__DEFAULT_RESULT_LIMIT` | 调用未给显式 `limit` 时 `memory_query` 返回的默认命中数。`1..=100`；越界在启动时被拒绝。未设置保持内置的 10。项目自身的 `[retrieval] default_result_limit` 标记值覆盖它，显式的逐调用 `limit` 又覆盖两者。 |
| `min_relevance` | _unset_ | `AI_MEMORY_RETRIEVAL__MIN_RELEVANCE` | 调用未给显式 `min_relevance` 时，`memory_query` 命中允许的最低校准重排相关度；更低分的命中在数量上限之前被排除。`0.0..=1.0`；越界在启动时被拒绝。未设置则不加下限。需要已配置的重排器——查询解析出了下限却无重排器可用时会被拒绝。项目自身的 `[retrieval] min_relevance` 标记值覆盖它，显式的逐调用 `min_relevance` 又覆盖两者。 |
| `record_history` | `false` | `AI_MEMORY_RETRIEVAL__RECORD_HISTORY` | 把每个单项目 `memory_query` 调用记入逐会话检索历史，由只读的 `/web` 仪表盘与 `GET /api/v1/.../sessions/{id}/retrievals` 渲染（查询、作用域、流、生效过滤器、耗时、结果数，以及每个返回页面的路径/版本/相关度/解释）。默认关闭；关闭它绝不会禁用检索。 |
| `history_retention_per_session` | _unset_ | `AI_MEMORY_RETRIEVAL__HISTORY_RETENTION_PER_SESSION` | `record_history` 开启时每个 `(workspace, project, session)` 保留的最新 N 条检索记录。未设置保持内置默认（500）；值至少为 1（0 在启动时被拒绝）。 |

## `[search.fts]`

| 键 | Default | 等价环境变量 | 用途 |
| --- | --- | --- | --- |
| `stopwords` | unset (the built-in English list) | `AI_MEMORY_SEARCH_FTS_STOPWORDS`（逗号分隔，忽略空白项） | 从裸自然语言查询里丢弃的词。`[]` 关闭该过滤器。给定列表会替换内置列表。 |

## `[query_answer]`

| 键 | Default | 等价环境变量 | 用途 |
| --- | --- | --- | --- |
| `max_context_tokens` | unset (no limit) | `AI_MEMORY_QUERY_ANSWER__MAX_CONTEXT_TOKENS` | `memory_query(answer=true)` 发给模型的证据的估算 token 预算。每个 UTF-8 字节按一个 token 计。被省略或截断的证据在 `answer_context` 里报告，零或过小的值会阻止综合。 |

## `[slots]`

| 键 | Default | 等价环境变量 | 用途 |
| --- | --- | --- | --- |
| `per_user` | `false` | `AI_MEMORY_SLOTS__PER_USER` | 把引擎写入的槽位按产生它们的操作者划命名空间，只注入共享槽位加上自己的槽位。 |

## `[consolidation]`

| 键 | Default | 等价环境变量 | 用途 |
| --- | --- | --- | --- |
| `verbatim_residue` | `false` | `AI_MEMORY_CONSOLIDATION__VERBATIM_RESIDUE` | 为正常投影（projection）省略或截断的观察添加有界的原文摘录。 |
| `max_input_tokens` | `100000` (`DEFAULT_CONSOLIDATION_MAX_INPUT_TOKENS`) | `AI_MEMORY_CONSOLIDATION__MAX_INPUT_TOKENS` | 整编提示词整体的近似 token 目标。 |
| `max_output_tokens` | `32000` (`DEFAULT_CONSOLIDATION_MAX_OUTPUT_TOKENS`) | `AI_MEMORY_CONSOLIDATION__MAX_OUTPUT_TOKENS` | 提供方为一次整编响应最多可生成的 token 数。 |
| `chunk_input_tokens` | `0` (off) | `AI_MEMORY_CONSOLIDATION__CHUNK_INPUT_TOKENS` | 逐阶段的 map-reduce 打包目标，与 `max_input_tokens` 同一近似 token 单位；每次调用都不超过 `max_input_tokens` 上限，且只有当投影会丢失证据时管线才运行。 |
| `input_token_safety_margin` | `0.8` (`DEFAULT_CONSOLIDATION_INPUT_TOKEN_SAFETY_MARGIN`) | `AI_MEMORY_CONSOLIDATION__INPUT_TOKEN_SAFETY_MARGIN` | 输入预算的乘数，大于 0 且至多 1。 |
| `output_language` | unset (follows the input's dominant language) | `AI_MEMORY_CONSOLIDATION__OUTPUT_LANGUAGE` | 强制生成记忆散文的自然语言（例如 `English`）；证据、代码与路径保持原样。至多 40 字符，单行。 |

## `[auto_improve]`

名为 `DEFAULT_AUTO_IMPROVE_*` 的默认值是 `ai-memory-consolidate` 里的常量。

| 键 | Default | 等价环境变量 | 用途 |
| --- | --- | --- | --- |
| `require_approval` | `false` | `AI_MEMORY_AUTO_IMPROVE__REQUIRE_APPROVAL` | 让提案保持待处理，直到管理员批准。 |
| `require_approval_prefixes` | `[]` | `AI_MEMORY_AUTO_IMPROVE__REQUIRE_APPROVAL_PREFIXES`（JSON 数组，例如 `["_rules/"]`；裸字符串或逗号列表在加载时被拒绝） | 即使 `require_approval` 为 false 也让提案保持待处理的路径前缀；其余获批。条目必须以 `/` 结尾且不以 `/` 开头（加载时拒绝）；空白条目被忽略。 |
| `on_session_end` | `false` | `AI_MEMORY_AUTO_IMPROVE__ON_SESSION_END` | 无效果；接受它只是让既有配置继续加载。`[auto_improve.scheduler]` 评审已完成的会话。 |
| `min_observations` | `8` (`DEFAULT_AUTO_IMPROVE_MIN_OBSERVATIONS`) | `AI_MEMORY_AUTO_IMPROVE__MIN_OBSERVATIONS` | 会话被评审前需要的观察数。 |
| `min_session_duration_secs` | `120` (`DEFAULT_AUTO_IMPROVE_MIN_SESSION_DURATION_SECS`) | `AI_MEMORY_AUTO_IMPROVE__MIN_SESSION_DURATION_SECS` | 评审前首末观察之间的最小跨度。 |
| `min_confidence` | `0.75` (`DEFAULT_AUTO_IMPROVE_MIN_CONFIDENCE`) | `AI_MEMORY_AUTO_IMPROVE__MIN_CONFIDENCE` | 校验接受的最小模型置信度。 |
| `max_input_tokens` | `24000` (`DEFAULT_AUTO_IMPROVE_MAX_INPUT_TOKENS`) | `AI_MEMORY_AUTO_IMPROVE__MAX_INPUT_TOKENS` | 一次完整会话评审输入的近似 bytes/4 预算，含系统提示词、响应 schema 与信封预留（envelope reserve）。 |
| `max_output_tokens` | `16000` (`DEFAULT_AUTO_IMPROVE_MAX_OUTPUT_TOKENS`) | `AI_MEMORY_AUTO_IMPROVE__MAX_OUTPUT_TOKENS` | 服务器为每次会话评审请求的输出 token（最小 1）。适用于排程、CLI 与 MCP 评审。 |
| `max_proposals_per_run` | `5` (`DEFAULT_AUTO_IMPROVE_MAX_PROPOSALS`) | `AI_MEMORY_AUTO_IMPROVE__MAX_PROPOSALS_PER_RUN` | 一次运行返回的已校验提案数。 |
| `max_patchable_pages` | `8` (`DEFAULT_AUTO_IMPROVE_MAX_PATCHABLE_PAGES`) | `AI_MEMORY_AUTO_IMPROVE__MAX_PATCHABLE_PAGES` | 作为修补提案上下文纳入的既有页面数。 |
| `patchable_page_prefixes` | `["_rules/", "procedures/"]` (`DEFAULT_AUTO_IMPROVE_PATCHABLE_PAGE_PREFIXES`) | `AI_MEMORY_AUTO_IMPROVE__PATCHABLE_PAGE_PREFIXES` | 评审器（reviewer）可读其页面正文的 wiki 文件夹前缀。 |
| `max_patchable_body_chars` | `8000` (`DEFAULT_AUTO_IMPROVE_MAX_PATCHABLE_BODY_CHARS`) | `AI_MEMORY_AUTO_IMPROVE__MAX_PATCHABLE_BODY_CHARS` | 每个可修补页面渲染的正文字符数。 |
| `max_edits_per_proposal` | `5` (`DEFAULT_AUTO_IMPROVE_MAX_EDITS_PER_PROPOSAL`) | `AI_MEMORY_AUTO_IMPROVE__MAX_EDITS_PER_PROPOSAL` | 一份提案里的修补编辑数。 |
| `max_edit_content_chars` | `4000` (`DEFAULT_AUTO_IMPROVE_MAX_EDIT_CONTENT_CHARS`) | `AI_MEMORY_AUTO_IMPROVE__MAX_EDIT_CONTENT_CHARS` | 一个修补编辑里的内容字符数。 |
| `max_changed_chars_per_proposal` | `12000` (`DEFAULT_AUTO_IMPROVE_MAX_CHANGED_CHARS_PER_PROPOSAL`) | `AI_MEMORY_AUTO_IMPROVE__MAX_CHANGED_CHARS_PER_PROPOSAL` | 一份修补提案的累计变更字符数。 |
| `max_patch_edits_per_run` | `8` (`DEFAULT_AUTO_IMPROVE_MAX_PATCH_EDITS_PER_RUN`) | `AI_MEMORY_AUTO_IMPROVE__MAX_PATCH_EDITS_PER_RUN` | 一次评审运行接受的修补编辑数。 |
| `max_rejection_context` | `50` (`DEFAULT_AUTO_IMPROVE_MAX_REJECTION_CONTEXT`) | `AI_MEMORY_AUTO_IMPROVE__MAX_REJECTION_CONTEXT` | 渲染进提示词的最近拒绝缓冲条目数。 |
| `rejection_context_days` | `180` (`DEFAULT_AUTO_IMPROVE_REJECTION_CONTEXT_DAYS`) | `AI_MEMORY_AUTO_IMPROVE__REJECTION_CONTEXT_DAYS` | 拒绝缓冲条目进入提示词的最大天数年龄。 |
| `max_final_body_chars` | `32000` (`DEFAULT_AUTO_IMPROVE_MAX_FINAL_BODY_CHARS`) | `AI_MEMORY_AUTO_IMPROVE__MAX_FINAL_BODY_CHARS` | 一份提案可产出的最大物化正文。代码把它封顶在 32000，因此更大的值没有效果。 |
| `max_rule_page_tokens` | `2000` (`DEFAULT_AUTO_IMPROVE_MAX_RULE_PAGE_TOKENS`) | `AI_MEMORY_AUTO_IMPROVE__MAX_RULE_PAGE_TOKENS` | 一个 `_rules/` 页面允许的近似 token 数。 |
| `max_procedure_page_tokens` | `2000` (`DEFAULT_AUTO_IMPROVE_MAX_PROCEDURE_PAGE_TOKENS`) | `AI_MEMORY_AUTO_IMPROVE__MAX_PROCEDURE_PAGE_TOKENS` | 一个 `procedures/` 页面允许的近似 token 数。 |
| `include_raw_fallback` | `false` | `AI_MEMORY_AUTO_IMPROVE__INCLUDE_RAW_FALLBACK` | 允许评审器纳入原始观察回退细节。 |
| `include_global_titles` | `false` | `AI_MEMORY_AUTO_IMPROVE__INCLUDE_GLOBAL_TITLES` | 向评审器只读列出保留 `_global` 作用域的页面标题，并拒绝复用其路径或标题的整页提案。 |
| `proposal_actor` | `auto_improve` (`DEFAULT_AUTO_IMPROVE_PROPOSAL_ACTOR`) | `AI_MEMORY_AUTO_IMPROVE__PROPOSAL_ACTOR` | 记录为自主提案作者的合成行为者。 |
| `pending_path` | `_pending/auto-improve` (`DEFAULT_AUTO_IMPROVE_PENDING_PATH`) | `AI_MEMORY_AUTO_IMPROVE__PENDING_PATH` | 未索引的待处理提案文件所用的 wiki 相对文件夹。 |

## `[auto_improve.eval]`

| 键 | Default | 等价环境变量 | 用途 |
| --- | --- | --- | --- |
| `enabled` | `false` | `AI_MEMORY_AUTO_IMPROVE__EVAL__ENABLED` | 打开提案评测门。 |
| `command` | empty | `AI_MEMORY_AUTO_IMPROVE__EVAL__COMMAND` | 可执行文件加空白分隔的参数，不经 shell 直接运行。 |
| `builtin` | empty | `AI_MEMORY_AUTO_IMPROVE__EVAL__BUILTIN` | 代替 `command` 在进程内运行的评分器。唯一取值是 `structure`。设置 `builtin` 或 `command`，不要同时设。 |
| `timeout_secs` | `120` | `AI_MEMORY_AUTO_IMPROVE__EVAL__TIMEOUT_SECS` | 每条提案 eval 命令的超时。 |
| `targets` | `["_rules", "procedures"]` (`default_auto_improve_eval_targets`) | `AI_MEMORY_AUTO_IMPROVE__EVAL__TARGETS` | 评测启用时要求过评测的 wiki 路径前缀。 |
| `min_delta` | `0.0` | `AI_MEMORY_AUTO_IMPROVE__EVAL__MIN_DELTA` | 分数存在时要求的 `score_after` 减 `score_before`。 |

## `[auto_improve.scheduler]`

| 键 | Default | 等价环境变量 | 用途 |
| --- | --- | --- | --- |
| `enabled` | `true` | `AI_MEMORY_AUTO_IMPROVE__SCHEDULER__ENABLED` | 在后台评审新完成的会话。 |
| `interval_secs` | `3600` | `AI_MEMORY_AUTO_IMPROVE__SCHEDULER__INTERVAL_SECS` | 调度器节奏。0 关闭调度器并保留手动运行。 |
| `max_sessions_per_tick` | `1` | `AI_MEMORY_AUTO_IMPROVE__SCHEDULER__MAX_SESSIONS_PER_TICK` | 一个 tick 里每项目评审的会话数。0 关闭调度器。 |
| `min_session_age_secs` | `600` | `AI_MEMORY_AUTO_IMPROVE__SCHEDULER__MIN_SESSION_AGE_SECS` | 会话在 SessionEnd 之后达到的最小年龄才合格。 |
| `experience_every_sessions` | `0` (off) | `AI_MEMORY_AUTO_IMPROVE__SCHEDULER__EXPERIENCE_EVERY_SESSIONS` | 每项目新完成这么多会话后，运行一次跨会话经验环节（experience pass）。 |
| `experience_sessions` | `10` | `AI_MEMORY_AUTO_IMPROVE__SCHEDULER__EXPERIENCE_SESSIONS` | 一次经验环节读取的最近会话摘要页面数。 |

## `[auto_improve.scheduler.experience_entropy_filter]`

由 `ai-memory-consolidate` 里的 `EntropyFilterConfig` 定义。被跳过的页面保持原样，绝不删除。

| 键 | Default | 等价环境变量 | 用途 |
| --- | --- | --- | --- |
| `enabled` | `false` | `AI_MEMORY_AUTO_IMPROVE__SCHEDULER__EXPERIENCE_ENTROPY_FILTER__ENABLED` | 在经验环节里跳过低信息量的会话页面。 |
| `min_chars` | `16` | `AI_MEMORY_AUTO_IMPROVE__SCHEDULER__EXPERIENCE_ENTROPY_FILTER__MIN_CHARS` | 最小非空白字符数。更短的文本按近空跳过。 |
| `min_entropy_bits_per_char` | `2.0` | `AI_MEMORY_AUTO_IMPROVE__SCHEDULER__EXPERIENCE_ENTROPY_FILTER__MIN_ENTROPY_BITS_PER_CHAR` | 每字符最小 Shannon 熵。必须有限且至少为 0。 |
| `max_repetition_ratio` | `0.7` | `AI_MEMORY_AUTO_IMPROVE__SCHEDULER__EXPERIENCE_ENTROPY_FILTER__MAX_REPETITION_RATIO` | 重复率（`1 - distinct_tokens / total_tokens`），超过它文本被跳过。0.0 到 1.0。 |
| `repetition_min_tokens` | `6` | `AI_MEMORY_AUTO_IMPROVE__SCHEDULER__EXPERIENCE_ENTROPY_FILTER__REPETITION_MIN_TOKENS` | 正文在重复检查适用之前需要的 token 数。 |

## `[handoff]`

| 键 | Default | 等价环境变量 | 用途 |
| --- | --- | --- | --- |
| `claim_on_session_start` | `true` | `AI_MEMORY_HANDOFF__CLAIM_ON_SESSION_START` | 在 SessionStart 上自动认领待处理交接（handoff）。`false` 渲染一条通知并等待 `memory_handoff_accept`。为 `true` 时，托管启动对来历不明的交接仍提供手动交接而不是认领它（#2620）。 |
| `deliver_on_session_start` | `true` | `AI_MEMORY_HANDOFF__DELIVER_ON_SESSION_START` | 在会话开始时投递待处理交接（`claim_on_session_start` 开启时并认领它）。`false` 抑制投递；交接接力棒（baton）保持开放等 `memory_handoff_accept`。项目标记的 `[handoff] deliver_on_session_start` 覆盖它。 |
| `create_on_session_end` | `true` | `AI_MEMORY_HANDOFF__CREATE_ON_SESSION_END` | 非托管会话结束时创建一条自动的开放交接。以 `AI_MEMORY_AUTO_HANDOFF=off` 运行的钩子客户端只在这一次执行里跳过它；当一个文件夹承载多个会话时，`AI_MEMORY_LINEAGE` 把接力棒留在同一次对话内（仅环境变量；见 `docs/usage.md`）。 |

## `[messaging]`

| 键 | Default | 等价环境变量 | 用途 |
| --- | --- | --- | --- |
| `inbox_capacity` | `256` | `AI_MEMORY_MESSAGING__INBOX_CAPACITY` | 服务器上每个项目的收件箱（inbox）在新发送被拒之前可容纳的待处理或暂持消息数，取 1 到 4096。调低它保留既有邮件。`memory_briefing` 以 `inbox_capacity` 报告用量。与项目标记的 `[messaging]` 表无关。 |
| `environment` | unset | `AI_MEMORY_MESSAGING__ENVIRONMENT` | 客户端侧：未给 `--environment` 时 `ai-memory message pop` 与 `message list --claimable-only` 声明的环境标签（environment label）（`[a-z0-9][a-z0-9._-]{0,63}`），用于接收以该标签 `to_environment` 发送的邮件。这是调用者本就可能 pop 的收件箱内部的路由，不是身份；服务器从不读它。 |

## `[recovery]`

| 键 | Default | 等价环境变量 | 用途 |
| --- | --- | --- | --- |
| `deliver_on_session_start` | `true` | `AI_MEMORY_RECOVERY__DELIVER_ON_SESSION_START` | 在会话开始时投递未完成会话的恢复快照及其补跑标记。`false` 只跳过那份快照。项目标记的 `[recovery] deliver_on_session_start` 覆盖它。 |

## `[profile]`

由 `ai-memory-core` 里的 `ProfileSettings` 定义。

| 键 | Default | 等价环境变量 | 用途 |
| --- | --- | --- | --- |
| `enabled` | `auto` | `AI_MEMORY_PROFILE__ENABLED` | `auto`、`true` 或 `false`。auto 对单操作者服务器开启画像（profile），对多用户服务器关闭。 |
| `share` | `auto` | `AI_MEMORY_PROFILE__SHARE` | 画像存放的位置：`auto`、`global`、`workspace`、`user` 或 `off`。 |
| `min_projects` | `2` (`DEFAULT_MIN_PROJECTS`) | `AI_MEMORY_PROFILE__MIN_PROJECTS` | 一个选择必须出现在多少个不同项目里才能成为条目。 |
| `min_sessions` | `2` (`DEFAULT_MIN_SESSIONS`) | `AI_MEMORY_PROFILE__MIN_SESSIONS` | 项目作用域的陈述在被自动采收（harvest）提升进 `profile/` 之前需要的不同佐证会话或甄选来源数（`>= 1`）。 |
| `do_not_record` | `[]` | `AI_MEMORY_PROFILE__DO_NOT_RECORD` | 全服务器的主题或短语（TOML 列表或逗号分隔的环境变量字符串），自动画像采收绝不把它们发给 LLM 分类器、不存进 `profile_candidates`、也不收敛进 `profile/`。逐画像排除也可放在 `profile/_do_not_record.md`。 |
| `inject_on_session_start` | `true` | `AI_MEMORY_PROFILE__INJECT_ON_SESSION_START` | 在 SessionStart 投递画像摘要。 |
| `digest_max_bytes` | `3000` (`DEFAULT_DIGEST_MAX_BYTES`) | `AI_MEMORY_PROFILE__DIGEST_MAX_BYTES` | 摘要（digest）预算，按 UTF-8 字节，钳制在 1500 到 12000。 |
| `baseline_max_bytes` | `6000` (`DEFAULT_BASELINE_MAX_BYTES`) | `AI_MEMORY_PROFILE__BASELINE_MAX_BYTES` | 尚无页面的项目的摘要预算，钳制在 2000 到 20000。 |
| `apply_max_lines` | `40` (`DEFAULT_APPLY_MAX_LINES`) | `AI_MEMORY_PROFILE__APPLY_MAX_LINES` | `ai-memory profile apply` 写进规则文件的最多行数。 |
| `max_output_tokens` | `2000` (`DEFAULT_MAX_OUTPUT_TOKENS`) | `AI_MEMORY_PROFILE__MAX_OUTPUT_TOKENS` | 一次画像 LLM 调用（分类与合并）的输出 token 配额。当提供方在结构化 JSON 之前就花掉部分预算（例如思考模型）、调用以 `finish_reason=length` 失败时调高它。被截断的分类会减半重试，因此足够大的预算可以省掉那些额外调用。 |
| `llm` | `true` | `AI_MEMORY_PROFILE__LLM` | 有配置的 LLM 提供方时，画像使用它。[`[llm.profile]`](#llmtask) 表给分类与合并调用各自的提供方与模型。 |
| `harvest_prompts` | `all` | `AI_MEMORY_PROFILE__HARVEST_PROMPTS` | `all` 采收每个会话的提示词；`interactive` 跳过启动器盖了自动化戳记的会话的提示词（编排器设置 `AI_MEMORY_SESSION_ORIGIN=automation`），这样生成的简报不会被当作操作者自己的偏好采收。捕获、交接与召回不受影响。 |

## `[sanitize]`

由 `ai-memory-core` 里的 `SanitizeConfig` 定义。内置脱敏（redaction）模式总是运行。它们匹配已知的凭据格式，因此下列内容会按原样存储：裸十六进制字符串、散文里提到的一个密码、不带引号的全字母 `passphrase`、`pwd` 或 `--password` 值、无 `login` 条目里、`default` 之下或无点主机名之下全字母的 `.netrc` 密码、用户名为空或非 ASCII 的 npm `_auth` 或 Docker `"auth"` 值、连在短标志上的密码（`mysql -pVALUE`），以及 Kubernetes Secret 的 `data:` 之下键名不像密码名的条目。自己的格式请加一条 `extra_patterns`。同样的模式——连同 `extra_patterns` 与 `allowlist`——也会跑在新页面的路径上：在匹配路径上创建页面的写入会被拒绝，而已存在于此路径上的页面仍可更新、恢复、删除与移动。路径是名字，所以那里的匹配只在 token 开始的位置才算数（`claim_handoff_…` 不匹配 `aim_` 键规则），token 前缀之后的小写单词（`sk-learn-…`）是名字，凭据目录（`.ssh`、`.aws`）的规则不适用。一个看起来仍像键的名字——词首有 `aim_` 或 `sk-` 之类前缀、后面跟着数字或大写——直接写入会被拒绝，整编与 bootstrap 则给它改名：把该段替换成 `redacted-` 加上页面目录、标题与正文的摘要，而不是让整批失败。名字包含的 `allowlist` 条目可豁免它。

| 键 | Default | 等价环境变量 | 用途 |
| --- | --- | --- | --- |
| `extra_patterns` | `[]` | `AI_MEMORY_SANITIZE__EXTRA_PATTERNS` | 额外要脱敏的 regex 模式。无效 regex 会中止启动。 |
| `allowlist` | `[]` | `AI_MEMORY_SANITIZE__ALLOWLIST` | 即使模式匹配也绝不脱敏的子串。空白条目被丢弃。只想在一页里保留已评审文本时，用 [`write-page --allow-text`](/usage/#为一次写入保留已评审文本不被脱敏)。 |

## `[ingest]`

| 键 | Default | 等价环境变量 | 用途 |
| --- | --- | --- | --- |
| `drop_tool_use_id_prefixes` | `[]` | `AI_MEMORY_INGEST__DROP_TOOL_USE_ID_PREFIXES` | 丢弃 `tool_use_id` 以这些前缀之一开头的工具事件。 |
| `drop_tool_names` | `[]` | `AI_MEMORY_INGEST__DROP_TOOL_NAMES` | 丢弃工具名精确等于这些之一的工具事件。 |
| `drop_events` | `[]` | `AI_MEMORY_INGEST__DROP_EVENTS` | 丢弃整个钩子事件种类。`session-start` 与 `session-end` 在加载时被拒绝。 |
| `record_tool_names` | `false` | `AI_MEMORY_INGEST__RECORD_TOOL_NAMES` | 在观察里点名每次工具调用（`tool non-file: Bash`，外加 Claude Code 技能或子智能体类型），而不是只记其族类。绝不是工具的参数。 |
| `index_file_paths` | `false` | `AI_MEMORY_INGEST__INDEX_FILE_PATHS` | 保存被保留的文件工具调用点名的那个文件的检出相对路径（原生钩子客户端与生成的 TypeScript 集成），并在 `file_path_*` 里统计其他调用为何没有（[设计](/design-file-path-index/)）。 |

## `[hook_spool]`

| 键 | Default | 等价环境变量 | 用途 |
| --- | --- | --- | --- |
| `max_attempts` | `8` (`DEFAULT_HOOK_SPOOL_MAX_ATTEMPTS`) | `AI_MEMORY_HOOK_SPOOL_MAX_ATTEMPTS` | 暂存（spool）的钩子事件被丢弃之前的失败排放（drain）次数。0 关闭该限制。 |

## `[capture]`

| 键 | Default | 等价环境变量 | 用途 |
| --- | --- | --- | --- |
| `antigravity_transcript_roots` | `[]` | `AI_MEMORY_ANTIGRAVITY_TRANSCRIPT_ROOTS` | 额外的操作者自有根目录，Antigravity 钩子可在其中读取 `<root>/<conversationId>/.system_generated/logs/transcript.jsonl` 或 `transcript_full.jsonl`（用于 `~/.gemini/<app>/brain` 之外的 Antigravity ACP 智能体）。每个条目必须绝对（或以 `~` 开头）、不含 `.` 或 `..` 组件，且能规范化到真实目录；至多检查 16 个根。环境变量用 OS 路径列表分隔符（Unix 上是 `:`，Windows 上是 `;`）。绝不从 `.ai-memory.toml` 或钩子 payload 读取。 |

## `[routing]`

| 键 | Default | 等价环境变量 | 用途 |
| --- | --- | --- | --- |
| `mid_session` | `follow-cwd` | `AI_MEMORY_ROUTING__MID_SESSION` | cwd 移动后 mid-session 事件的归因（attribution）：`follow-cwd` 或 `sticky`。 |
| `brief_on_project_change` | `false` | `AI_MEMORY_ROUTING__BRIEF_ON_PROJECT_CHANGE` | 当 mid-session 事件经标记解析到会话自身之外的项目时，用该项目的置顶（pin）、`_rules/` 与 `_slots/` 页面简报智能体，每会话每项目一次。 |

## `[auto_scope]`

| 键 | Default | 等价环境变量 | 用途 |
| --- | --- | --- | --- |
| `mode` | `per_actor` | `AI_MEMORY_AUTO_SCOPE__MODE` | 活跃项目指针的键控方式：`per_actor`、`per_session` 或 `single`。 |
| `session_ttl_secs` | `3600` (`DEFAULT_PER_KEY_TTL`) | `AI_MEMORY_AUTO_SCOPE__SESSION_TTL_SECS` | `per_session` 与 `per_actor` 模式下逐键条目的寿命。0 用默认值。 |
| `max_entries` | `4096` (`DEFAULT_MAX_ENTRIES`) | `AI_MEMORY_AUTO_SCOPE__MAX_ENTRIES` | 逐键映射的上限，先逐出最早的插入。 |

## `[auth]`

`ai-memory init` 写入或生成的键在用途列里注明。机密请优先用环境变量。

| 键 | Default | 等价环境变量 | 用途 |
| --- | --- | --- | --- |
| `bearer_token` | unset | `AI_MEMORY_AUTH_TOKEN` | HTTP 路由要求的共享 bearer token。用 `ai-memory generate-auth-token` 生成一个。模板占位符（例如 `REPLACE_WITH_OUTPUT_OF_GENERATE_AUTH_TOKEN`）在启动时被拒绝。 |
| `bearer_token_file` | unset | `AI_MEMORY_AUTH__BEARER_TOKEN_FILE` | 持有共享 bearer token 的仅属主可读文件。由 `ai-memory init` 与 `ai-memory auth enable` 管理，它们设置 `auth-tokens/default`。 |
| `new_projects_restricted` | `false` | `AI_MEMORY_AUTH__NEW_PROJECTS_RESTRICTED` | 以 `restricted` 而不是 `open` 创建新项目。 |
| `secure_cookie` | `false` | `AI_MEMORY_AUTH__SECURE_COOKIE` | 把浏览器会话 cookie 标为 `Secure`，用于 HTTPS 终止代理之后的 `/web`。 |
| `root_username` | unset | `AI_MEMORY_AUTH__ROOT_USERNAME` | 归因给经 bearer token 认证写入的用户名。 |
| `root_issuer` | unset | `AI_MEMORY_AUTH__ROOT_ISSUER` | 受信任代理之后根操作者的 OIDC issuer。与 `root_subject` 一起设置。 |
| `root_subject` | unset | `AI_MEMORY_AUTH__ROOT_SUBJECT` | 根操作者的 OIDC subject。与 `root_issuer` 一起设置。 |
| `root_email` | unset | `AI_MEMORY_AUTH__ROOT_EMAIL` | web UI 与 `/api/v1` 里为 root 用户显示的 Email。 |
| `root_name` | unset | `AI_MEMORY_AUTH__ROOT_NAME` | root 用户的显示名。回退到 `root_username`。 |
| `token_pepper` | unset | `AI_MEMORY_AUTH__TOKEN_PEPPER` | 原生 API key（native API key）哈希的逐服务器 pepper。由 `ai-memory init` 生成。添加第一个 key 之后不要再改它。 |
| `actor_proxy_bearer_token` | unset | `AI_MEMORY_AUTH__ACTOR_PROXY_BEARER_TOKEN` | 受信任的认证代理所用 bearer token，该代理在 `X-Memory-Actor-*` 头里点出真实用户。 |
| `initial_root_password` | unset | `AI_MEMORY_AUTH__INITIAL_ROOT_PASSWORD` | 在全新引导（bootstrap）时消费的一次性 root 密码。通过环境设置。 |
| `recovery_token` | unset | `AI_MEMORY_AUTH__RECOVERY_TOKEN` | `POST /auth/recovery` 的破窗恢复（break-glass）机密。通过环境设置。 |
| `trusted_proxy_cidrs` | `[]` | `AI_MEMORY_AUTH__TRUSTED_PROXY_CIDRS` | 允许为登录限流提供 `X-Forwarded-For` 的 CIDR。 |
