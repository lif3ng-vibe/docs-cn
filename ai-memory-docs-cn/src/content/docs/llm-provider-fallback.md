---
title: "LLM 提供方回退链"
description: "顶层 LLM 提供方可以使用一条有序回退链；单个任务也可以选择自己的提供方与回退链。"
source: "https://github.com/akitaonrails/ai-memory/blob/main/docs/llm-provider-fallback.md"
---


Issue：#648

顶层 LLM 提供方（provider）可以使用一条有序回退链。单个任务也可以选择自己的提供方与回退链。

## 任务专属提供方

可以为以下任一任务配置可选的 `[llm.<task>]` 表：`consolidation`、`bootstrap`、`auto_improve`、`experience`、`dream`、`lint`、`profile`、`rerank` 与 `query_answer`。`query_answer` 提供方同时处理 `memory_query(answer=true)` 与 `memory_explore`。排程 lint 只有规则环节，除非 `[maintenance] lint_llm_interval_secs` 开启 LLM 环节——那个环节使用 `lint` 提供方。

```toml
[llm.bootstrap]
provider = "openai-compat"
model = "local-model"
base_url = "http://127.0.0.1:49375/v1"
api_key_env = "AI_MEMORY_LOCAL_ROUTER_TOKEN"

[[llm.bootstrap.fallbacks]]
provider = "gemini"
model = "gemini-3.5-flash"
api_key_env = "GEMINI_API_KEY"
```

任务的 `provider` 必填且不能为空白。`model` 默认取该提供方的默认模型，但 `openai-compat` 要求 `model` 与 `base_url` 两者兼备。任务绝不继承全局端点。`api_key_env` 给出的是环境变量的名字，不是凭据值。不给它时，提供方使用其常规凭据来源。OpenAI OAuth、Codex 与 Cursor 保留各自的原生登录文件或 CLI，并拒绝 `api_key_env`。显式指名却缺失的变量会让 `ai-memory serve` 启动失败，且绝不会回退到默认提供方的密钥。

任务没有 profile 时，它共享同一个默认提供方实例与回退链。任务 profile 用自己的主选与有序回退替换那条链；全局回退不会被追加到后面。全局提供方未设置时任务 profile 照样工作，也不会启用其他任务。既有的超时、兼容性与推理设置全局生效，`llm_quota_cooldown_secs` 也是如此（见[额度与配额耗尽](#额度与配额耗尽)）。`llm_headers` 同样作用于每个候选，任务主选或任务回退可以在其上叠自己的 `headers`（见[逐候选头部](#逐候选头部)）。

标量字段有嵌套的环境变量形式，例如 `AI_MEMORY_LLM__BOOTSTRAP__PROVIDER` 与 `AI_MEMORY_LLM__BOOTSTRAP__MODEL`。回退列表配置在 `config.toml` 里，不通过环境变量配置。每个回退的必填字段见 [`config-properties.md`](https://github.com/akitaonrails/ai-memory/blob/main/docs/config-properties.md#llm_fallbacks)。

## 最初的链设计

下文描述最初的全局回退链。

## 目标

- 只有在瞬时的提供方失败之后才切换——采用既有的 `LlmError::is_transient()` 政策——或者在提供方报告账号的额度、配额或计费用尽之后（`LlmError::is_quota_exhausted()`）。
- 在每次候选尝试上都保留原始请求、JSON schema 与逻辑操作 id。
- 把凭据保持在既有的一次性配置加载之内，不进日志、status 负载与持久化状态。
- 对每个候选使用已配置的全局请求超时。
- 通过被动的提供方健康上报，让被选中的候选与切换结果可观察。

## 非目标

- 面向任意第三方 API 的路由器，或 Command Code 集成。
- 从别的应用的数据库读取凭据，或安装提供方 CLI。
- 重试确定性失败，例如认证、无效请求、不受支持的 schema 或畸形响应。
- 在首个实现里改动 embedding、钩子延迟、wiki/存储行为或 MCP schema。嵌入（embedding）后来为同一提供方拿到了后备 API key；见[嵌入 API key 回退](#嵌入-api-key-回退)。

## 配置形状

当前的顶层 LLM 字段仍是主 profile。回退放在 `config.toml` 里，这样 profile 可以携带显式 base URL 与凭据的*环境变量名*，而不必把凭据值放进配置。

```toml
llm_provider = "opencode"
llm_model = "mimo-v2.5-free"

[[llm_fallbacks]]
provider = "openai-compat"
model = "poolside/laguna-s-2.1-free"
base_url = "http://127.0.0.1:49375/v1"
api_key_env = "AI_MEMORY_LOCAL_ROUTER_TOKEN"

[[llm_fallbacks]]
provider = "gemini"
model = "gemini-3.5-flash"
api_key_env = "GEMINI_API_KEY"
```

提供方已有原生凭据来源（例如 OpenAI OAuth 或 Copilot）时，`api_key_env` 是可选的。加载器校验每个 profile，并一次性解析全部凭据材料。无效的提供方或畸形的 profile 会让每条命令在加载时失败。`api_key_env` 变量缺席的凭据会让 `ai-memory serve` 在启动时失败，而不是留下一个只在停机时才暴露的潜伏回退，但它不会拦住其他命令：`ai-memory status` 等瘦客户端从不构建这条链，所以该变量只需存在于服务器的环境里（例如服务包装器（service wrapper）的 env 块），不必在每个 shell 里导出。

主选先跑，然后按声明顺序跑回退。回退 profile 没有环境变量简写。

### 逐候选头部

`llm_headers` 发给每个候选。回退条目、任务主选（`[llm.<task>]`）与任务回退都可以各自设置 `headers`——一种用同样 `Name: Value` 或 `Name=Value` 格式的列表，只由该候选发送。条目的列表叠加在 `llm_headers` 之上：两边都点名的头部取条目的值，名字比较不分大小写，因此线上恰好只有一个值。没有 `headers` 的条目保持 `llm_headers` 原样。列表可以添加或替换一个头部，但不能移除一个：在一条还带 `openai` 回退的链上，`llm_headers` 里的 `anthropic-workspace-id` 也会到达那个回退。仅当每个候选都接受时，才把提供方专属头部放进 `llm_headers`。

这覆盖了需要逐密钥不同头部值的密钥。属于 workspace 域服务账号的 Anthropic 密钥在没有 `anthropic-workspace-id` 头部时会被拒绝，而来自另一个组织的 workspace id 会被按未找到拒绝，所以一个全局值无法同时服务两把这样的密钥：

```toml
llm_provider = "anthropic"
llm_model = "claude-haiku-4-5"
llm_headers = ["anthropic-workspace-id: wrkspc_PRIMARY"]

[[llm_fallbacks]]
provider = "anthropic"
model = "claude-haiku-4-5"
api_key_env = "SECOND_ANTHROPIC_KEY"
headers = ["anthropic-workspace-id: wrkspc_SECOND"]
```

每个列表都在加载时像 `llm_headers` 一样校验，包括 ai-memory 自己设置的头部（`authorization`、`x-api-key`、`anthropic-version` 等），报错会点名列表（`llm_fallbacks[0].headers entry 1`）而不回显条目。值绝不进日志、status 或健康上报。与可来自 `AI_MEMORY_LLM_HEADERS` 的 `llm_headers` 不同，这些列表只存在于 `config.toml`，所以若某个值是凭据，请保持该文件私有。NixOS 模块出于拒绝 `llm_headers` 的同一理由拒绝它们出现在 `settings` 里：那个文件会落进全局可读的 Nix store。

## 实现边界

在 `crates/ai-memory-llm/src/fallback.rs` 里添加 `FallbackLlmProvider`：

```text
Config::load
  -> primary ProviderConfig + fallback ProviderConfig values
  -> build_provider for each value
  -> FallbackLlmProvider(Vec<Candidate>)
  -> existing Arc<dyn LlmProvider> consumers
```

每个 `Candidate` 只为诊断记录提供方名与模型，外加它的 `Arc<dyn LlmProvider>`。它不保留原始配置或凭据。包装器实现全部四个 trait 入口：

- `complete`
- `complete_with_operation_id`
- `complete_structured_raw`
- `complete_structured_raw_with_operation_id`

每个方法都调用对应候选的方法。结构化调用把未改动的 schema 传给每个合格候选；操作感知调用把同一个 `LlmOperationId` 传给每个合格候选。这保持了调用方的重试与幂等语义原样。

`build_provider` 仍是唯一的方言/认证构造路径。CLI 保持瘦客户端：`Config::llm_provider_chain()` 可以返回 `None`、单个提供方或包装器，而调用方仍然收到 `Option<Arc<dyn LlmProvider>>`。

## 失败策略与熔断状态

| 失败 | 是否尝试下一个候选？ | 理由 |
| --- | --- | --- |
| 429 | 是 | 既有瞬时政策。 |
| 5xx | 是 | 既有瞬时政策。 |
| 超时 / 连接错误 | 是 | 既有瞬时政策。 |
| 额度 / 配额 / 计费用尽、账号被禁用（任何状态码，见下文） | 是 | 同一请求在别处能成功；该提供方在有人充值或配额重置之前一直失败。 |
| 不带额度或配额信号的 400 / 401 / 403 / 404 / 422 | 否 | 通常是请求、能力、模型或凭据配置问题。 |
| schema / 响应形状 / 反序列化错误 | 否 | 同样的输入会确定性地再次失败。 |

同一条规则也覆盖提供方前面的凭据交换：Copilot 的 token 交换与 `openai-oauth`/OIDC 刷新。来自那些 token 端点的 429 或 5xx 是瞬时的，因为授权并没有被拒绝；其他任何非 2xx 仍然是带重新登录提示的认证失败。

在调用候选之前，包装器检查该链条目在内存里的熔断器（circuit breaker）。两个提供方与模型相同但凭据不同的条目因此各自独立轮换。瞬时错误只打开那个条目的熔断器。默认冷却 30 秒；以秒计的 `Retry-After` 头部或 Google 的 `RetryInfo.retryDelay` 响应细节会延长它，钳制到一小时。重叠的请求失败时，熔断器保留更晚的截止时刻。其他候选保持合格。成功的响应关闭该候选的熔断器。重启服务器即清空熔断器。实现不使用持久熔断状态，也不使用单独的强制请求期限。

若每个合格候选都失败，包装器返回一个有界的聚合错误，含提供方/模型标签与错误类别，绝不含响应体或机密。因熔断打开而被跳过的候选显示为 `provider/model: skipped (circuit open: quota-exhausted)`（或 `transient`），因此错误说明了为什么没有尝试某个候选。

当每个候选都在 HTTP 传输层失败、或仍处于由该失败打开的熔断里时，持久化的 SessionEnd 队列使用与直连提供方不可达时相同的有界停机退避与被动恢复。对不使用持久队列的调用方，这条链仍然立即返回。

## 额度与配额耗尽

账号额度用完时，单看 HTTP 状态码就像一个畸形请求或短暂的限速：Anthropic 发 `400 invalid_request_error`，OpenAI 发 `429 insufficient_quota`，OpenRouter 发 `402`。过去只有 `429` 会推进链条，所以余额为零的 Anthropic 主选会让每次整编（consolidation）都失败，而配置好的回退从不运行。

`LlmError::failover_class()` 返回 `Transient`、`QuotaExhausted` 或 `Permanent`，`is_transient()`、`is_quota_exhausted()` 与 `should_fail_over()` 都从它派生。配额检查位于 `crates/ai-memory-llm/src/quota.rs`。它只读 `LlmError::Provider` 已经携带的有界错误体（至多 1 KiB，机密已被清洗），返回一个布尔值，且不把错误体的任何部分写进日志。

| 提供方 | 被当作 `QuotaExhausted` 的信号 |
| --- | --- |
| `anthropic`、`anthropic-oauth` | `credit balance is too low`（HTTP 400）、`billing_error`（402）、`reached your specified API usage limits`（月度花费上限）、`organization has been disabled`（403） |
| `openai` | `insufficient_quota`（429）、`billing_hard_limit_reached`、`billing_not_active`、`account_deactivated`（401） |
| `openai-compat`（OpenRouter、DeepSeek 及类似网关） | 任何 `402`；`insufficient credits`、`insufficient balance`、`out of credits`、`requires more credits`、`key limit exceeded` |
| `gemini` | 违反的配额是每日配额（`PerDay`）或 `limit: 0` 的 `429 RESOURCE_EXHAUSTED`；`spending cap`；`credits are depleted` |
| `openai-oauth`、`codex` | `usage_limit_reached` / `usage limit has been reached`（也涵盖以 SSE 终态错误到达、上报为 502 的情况） |
| `copilot` | `quota_exceeded`、`monthly quota` |
| `opencode` | 任何 `402`；`insufficient balance`、`out of credits` |

这些标记对每个提供方的响应体都做大小写不敏感匹配，因为网关之间会互相转发错误。每分钟级的限速保持瞬时。Gemini 对自己的每分钟限速复用 OpenAI 的 "exceeded your current quota" 措辞，所以那句话不是标记。

单纯的 `401`（无效、被吊销或打错的密钥）绝不触发切换。操作者必须修好密钥，把每次调用都挪到回退上只会掩盖问题。`401` 或 `403` 只有在其响应体带有上表中明确的计费、配额、额度或账号被禁用标记时才切换，例如 OpenAI 的 `account_deactivated` 或 Anthropic 的组织被禁用。

整编与 bootstrap 的重试循环不会在两秒后重发额度耗尽错误，即使它以 `429` 到达也一样，因为它不是瞬时的。

一次配额失败会为该候选打开 `llm_quota_cooldown_secs`（默认 900，接受范围 30 到 86400，环境变量 `AI_MEMORY_LLM_QUOTA_COOLDOWN_SECS`）的熔断。更长的提供方重试提示（例如配额重置时间）会把窗口拉长到一小时或配置值中更长的一个。窗口打开期间到达的瞬时失败既不会缩短它，也不会改变其理由。熔断打开期间，候选收不到任何流量。窗口结束后的第一次真实调用会再试它：若它应答，它重新接管且熔断关闭；若它仍然耗尽，那次调用付出一条被拒请求的代价，窗口重新开始。没有任何东西在后台探测。重启会清空各个候选的熔断器。

对排队的 SessionEnd 与检查点整编，直接的计费失败或被配额彻底耗尽的链条会暂停该整编路线的认领。服务器把该暂停持久化在其数据目录里。新任务与既有任务保持排队、不消耗尝试次数，既有的启发式页面保持可用。一个能干活的回退可以不暂停队列就完成一个任务。

服务器运行期间，第一个候选恢复合格时，worker 会从最旧的到期任务恢复。重启之后，worker 会等待该路线上已知的最新截止时刻，以便在各熔断器重置之后仍然尊重每个提供方的重试提示。这会让更早的候选一直等到更晚的截止时刻。一次真实的排队成功会清除暂停。

重启时更换整编路线也让 worker 可以恢复。在同名之下更换凭据可能让暂停一直生效到其截止时刻。工作恢复时该路线仍然耗尽的话，worker 会再次暂停，且只把该任务的实际尝试计入其重试上限。恢复总是使用真实的排队任务。

示例：Anthropic 作主选，Anthropic 余额用完时由 OpenAI 接管：

```toml
llm_provider = "anthropic"
llm_model = "claude-sonnet-4-6"
llm_quota_cooldown_secs = 900

[[llm_fallbacks]]
provider = "openai"
model = "gpt-5.4-mini"
api_key_env = "OPENAI_API_KEY"
```

`ANTHROPIC_API_KEY` 与 `OPENAI_API_KEY` 都必须在服务器的环境里。

## 嵌入 API key 回退

Issue：#2746

嵌入器（embedder）没有提供方链：一个向量只能与来自同一提供方、模型与维度的向量比较，所以在故障期间切换模型会撕裂索引。它可以换键：`embedding_fallback_api_key_envs` 列出为已配置嵌入提供方持有后备 API key 的环境变量：

```toml
embedding_provider = "gemini"
embedding_fallback_api_key_envs = ["GEMINI_API_KEY_B", "GEMINI_API_KEY_C"]
```

`build_embedder_with_key_fallbacks` 用同一套设置为每把密钥构建一个嵌入器，只更换密钥，并把它们包装进 `EmbeddingKeyFallback`。提供方自己的密钥（此处为 `GEMINI_API_KEY`）排第一，然后按顺序排列表。每把密钥都保持已存储的 `(provider, model, dim)` 身份，所以没有任何页面需要重新嵌入。

只有当失败是关于那把密钥本身时，才会把它放到一边：

| 失败 | 换下一把密钥？ |
| --- | --- |
| 额度或配额耗尽，任何状态码（`LlmError::is_quota_exhausted`，标记同上表） | 换，冷却 `llm_quota_cooldown_secs`，或提供方的重置提示更长时用提示；上限一小时，除非冷却本身更长 |
| `429` 限速 | 换，按重试提示或 30 秒，至多一小时 |
| `400`、单纯 `401` 或 `403`、`5xx`、传输错误 | 不换，错误立即返回 |

单纯的 `401` 沿用上面的规则：密钥需要修好，所以调用不会挪到下一把。同一把密钥的重叠失败保留更晚的冷却截止。冷却结束后，下一次真实调用会再探测那把密钥，因此充值后的主选无需重启即可接管。当每把密钥都在冷却时，调用探测主选并返回其错误。重启清空所有冷却。

每个名字都从 `Config::load` 拍下的环境快照里读取一次。变量缺失或为空会让 `ai-memory serve` 在构建嵌入器时停止，并点名该变量。对不使用 API key 的 `local` 与 `copilot`，非空列表会被拒绝；`embedding_provider` 未设置时同样拒绝，否则无密钥的本地默认会跑起来并无视这些密钥。与其他回退列表一样，该列表放在 `config.toml` 里。服务器日志只按位置指名一把密钥，绝不按值。

## 健康上报

`ProviderHealth` 保留全局 LLM 角色及其候选列表。`llm_task_chains` 字段单独报告每个显式的任务覆盖，带其提供方、模型、状态与候选列表。只有任务的配置保持全局角色禁用，同时记录自己的工作负载指标。逐候选状态包含：

- 提供方与模型；
- 已配置 / 上次被选中的状态；
- 最近一次成功或错误的时间戳；
- 已脱敏的错误类别（额度或配额失败为 `quota-exhausted`）与可得的 HTTP 状态码；
- 熔断打开期间的打开至（circuit-open-until）时间戳与 `circuit_reason`（`transient` 或 `quota-exhausted`）。

主选额度或配额耗尽时，`ai-memory status` 会打印一条醒目的标题行，例如 `primary anthropic/claude-sonnet-4-6 exhausted (credit/quota); using fallback openai/gpt-5.4-mini`，并把该候选标注为 `out of credit/quota; skipped until <time>, then probed again`。

status 只记录服务器已经打出的调用。它不探测回退，也不触发后台恢复流量。

服务器日志在事件发生时记录同样的事件，带同样的脱敏字段，绝无响应体。瞬时失败会记一条警告，点名失败候选的提供方、模型、链上位置、错误类别、HTTP 状态码与冷却时长；那是失败模型唯一露面的地方，因为重排器（reranker）之类的调用方用链条的第一个候选来标注整条链。一次配额失败会记自己的警告（`out of credit or quota`），带同样的脱敏字段与配额冷却。确定性失败以 debug 级别记录，因为调用方自己会报告返回的错误。一条 info 行记录应答候选的每次变更，所以一直挂着的主选只产生一行，而不是每次调用一行。

## 测试

1. 用假的 `LlmProvider` 实例对链顺序做单元测试。
2. 验证全部四个 trait 方法都保留请求/schema/操作 id。
3. 验证 `429`、`5xx`、超时与连接失败会推进；验证确定性错误停在第一个候选上。验证每个提供方的额度/配额响应体会推进（单元夹具在 `quota.rs`，真实提供方对本地 mock 的测试在 `tests/suite/fallback_provider.rs`）、被耗尽的候选在配额窗口内被跳过并在窗口结束后被探测、单纯的无效密钥 `401` 不推进。
4. 验证打开的熔断只跳过其 `(provider, model)` 候选，且一次成功会关闭它。
5. 通过 `Config::load()` 测试配置校验，包括缺失/空 profile 与缺失凭据，而不读取真实的家目录；缺失的凭据由 `require_llm_fallback_credentials()` 与 `llm_provider_chain()` 检查，而不是由 `load`。
6. 测试健康快照的候选标签与脱敏。
7. 保持既有单提供方配置测试逐字节兼容。

## 交付顺序

1. 加入 profile 解析、校验与测试；不存在回退 profile 时行为不变。
2. 加入 `FallbackLlmProvider` 包装器与聚焦的假提供方测试。
3. 把它接进 `serve`，扩展被动健康上报，并添加配置与 status 文档以及 `CHANGELOG.md` 条目。
4. 针对一个先返回瞬时失败、随后返回有效结构化补全的本地 OpenAI 兼容端点，运行 workspace 门禁与手动的 `llm-test` 用例。
