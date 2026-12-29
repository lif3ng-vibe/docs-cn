---
sidebar_label: "核心与宿主接口"
description: "LiteLLM Router 的步骤协议、Rust Router 与 Host trait、RouterRequest、Attempt、Output、RouterEvent 与 FailureKind。"
---

# 核心、配置与宿主接口

<SinceVersion v="1.110.0" />

Python 门面、Rust 核心与其运行所在的宿主之间的接口。[核心与宿主](../learn/core_and_hosts.md)解释了它们为何采用这样的形态。

![Router 门面使用 RouterCore 协议；RustCore 实现该协议并持有 Rust RustRouter 的句柄，后者调用 PythonHost 实现的 Host trait](../img/core-and-host-1.svg)

## Python 侧

| 名称 | 文件 | 说明 |
| --- | --- | --- |
| `Router` | `litellm/router.py` | 门面。`Router(**arguments)` 与 `Router.from_config(config, host=python_host)` |
| `RouterCore` | `litellm/router_core.py` | 门面委托到的协议 |
| `make_core(config, host)` | `litellm/router_core.py` | 在 Router 构建时一次性构建核心 |
| `RustCore` | `litellm/router_rust/core.py` | 持有一个 `RouterCoreHandle` 并应答它的各个步骤 |
| `RustBridgeDeclined` | `litellm.rust_bridge._native` | 句柄无法读取配置时抛出 |
| `RouterConfig` | `litellm/router_config.py` | 构造参数，冻结，普通容器做拷贝（`build_router_config`） |
| `RouterDynamicConfig` | `litellm/router_config.py` | 路由器每次调用会读取的进程设置的带版本快照（`current_dynamic_config()`） |
| `PythonHost` | `litellm/router_python_host.py` | `invoke(op)` 返回 `litellm` 的端点函数，另提供 `sleep`、`dynamic()`、回调列表、全局缓存与 `routing_cache(config)` |
| `router_attempt` | `litellm/router_attempt.py` | 为核心选定的部署构建一次尝试的关键字参数 |
| `RouterHost` | `litellm/router_host.py` | 只有应用程序才能回答的部分（Vertex 透传凭证、成员 auto-router 授权） |
| `DeprecatedRouterMembers` | `litellm/router_deprecated.py` | Router 的旧成员名，以 `DeprecationWarning` 的方式提供 |

`RouterDynamicConfig` 的字段包括 `num_retries`、`max_fallbacks`、
`router_max_fallbacks`、`allowed_fails`、`request_timeout`、`fallbacks`、
`default_fallbacks`、`context_window_fallbacks`、`content_policy_fallbacks`、
`drop_params`、`provider_list`、`expose_router_debug_in_errors`、
`redact_user_api_key_info`、`model_alias_map`、`model_cost`、
`known_custom_logger_compatible_callbacks`、`exception_types`、`callbacks`、
`success_callback`、`failure_callback`、`input_callback`、`callback_manager` 与
`cache`，外加它的 `version`。

## 步骤协议

`litellm.rust_bridge._native` 中的 `RouterCoreHandle(config, dynamic)` 包装一个
Rust `Router`。`start(op, request)`、`select(model, request)` 与
`healthy(model, request)` 返回一个 `RouterCall`，报告类与模型信息类查询也是如此。
驱动器反复调用 `RouterCall.next(answer)`，直到得到 `done` 或
`failed`。每个步骤都携带自上一个步骤以来的路由事件。

| 步骤 | 核心需要 | 驱动器应答 |
| --- | --- | --- |
| `attempt` | 在指名部署上运行一次尝试 | 响应及其总 token 数，或带类型的失败 |
| `sleep` | 休眠 `seconds` 秒的退避 | 无返回，经宿主完成休眠 |
| `allow_fallback` | 是否允许跨组回退目标 `target` | 由回退访问与预算检查得出的布尔值 |
| `pre_route` | 在挑选解析出 `model` 之前的子路由器、会话绑定或自定义策略 | 一个模型组、自定义策略选出的部署，或 `None` |
| `select` | 以 `stage` 命名、在候选上运行的一个宿主阶段 | 见下方的阶段表 |
| `cache` | 一次路由缓存读写（`get`、`set`、`batch_get`、`increment` 等） | 读到的值，或一个确认 |
| `secrets`、`validate`、`provider`、`added` | 应用配置或变更集时某个部署的构建 | 解析出的密钥、校验后的条目、提供商、新增的条目 |
| `model_info` | 模型信息查询期间的价格表或能力查找 | 查找得到的文档 |
| `done` | 无 | 结果带着路由响应头返回给调用方 |
| `failed` | 无 | 错误按其 `error_kind` 返回给调用方 |

| `select` 阶段 | 宿主返回 |
| --- | --- |
| `routing_plugins` | 在 `run` 置位时运行路由插件后，插件剩下的候选模型 |
| `callback_filters` | `CustomLogger` 过滤器剩下的部署 id，或一次失败 |
| `plugins` | `Router(plugins=[...])` 对象剩下的部署 |
| `pre_call` | 调用前检查据以判断的事实，如 token 数 |
| `tags` | 标签路由剩下的部署 |
| `text_only` | 声明不支持视觉的候选 |
| `route_incapable` | 其提供商无法服务 `handler` 所指调用的候选 |
| `media_refusing` | 拒绝 Decisions 调用所带音频或视频的候选 |
| `embedding_batch` | 接受该嵌入输入的候选 |
| `override_check` | 按请求策略调用前检查之后的候选，或其拒绝结果 |
| `provider_request` | 裸名称的 `provider/model` 形式，用于通配匹配 |
| `strategy` | 核心未实现的策略所需的候选列表（挑选结果排最前） |

`apply(changes)` 返回新的注册表版本，`registry_version()` 读取该版本，
`retire()` 让路由器退役。

## Rust 侧

以下类型都位于 `litellm-rust/crates/router-core/src/`。

| 类型 | 模块 | 说明 |
| --- | --- | --- |
| `Router`、`RouterBuilder` | `lib.rs` | `Router::new(config, dynamic, host)`，或带 `randomness` 与 `clock` 供测试用的构建器 |
| `RouterConfig`、`RouterDynamicConfig`、`Op`、`RoutingStrategy`、`RetryPolicy`、`AllowedFailsPolicy` | `config.rs` | 静态与动态配置、操作名、各策略（`simple-shuffle` 的 `is_native` 为 true） |
| `Registry`、`Deployment`、`ChangeSet`、`RegistryVersion`、`deployment_id` | `registry.rs` | 不可变、带索引的部署 |
| `Settings` | `settings.rs` | 冻结的设置视图 |
| `Health`、`Outcome`、`Clock`、`cooldown_key`、`usage_key` | `health.rs` | 冷却、允许失败次数、用量与结果计数器 |
| `RouterCache`、`InMemoryRouterCache` | `cache.rs` | 宿主提供的路由状态存储 |
| `Randomness`、`SeededRandomness`、`simple_shuffle` | `select.rs` | 过滤链与 `simple-shuffle` |
| `resolve_request`、`all_deployments` | `resolve.rs` | 名称解析 |
| `routing_context`、`request_override` | `strategy.rs` | 每次挑选使用哪种策略 |
| `RouterWeights`、`validate` | `weights.rs` | 按请求的权重 |
| `RouterResponse` | `call.rs` | 调用循环的结果，含所用的部署、组、重试与回退 |
| `StreamPolicy`、`StreamOrigin` | `call/stream.rs` | 谁可以接管中断的流 |
| `Fallbacks`、`FallbackTarget` | `fallback.rs` | 解析后的回退列表 |
| `Host`、`Attempt`、`RouterRequest`、`Output`、`RouterEvent`、`RoutingContext`、`SelectStage` | `host.rs` | 宿主接缝 |
| `Error`、`ConfigError`、`Unsupported`、`AttemptError`、`FailureKind` | `error.rs` | 构建期、调用期与单次尝试的错误 |

其余模块各持一个阶段或查询：`access.rs`（访问组与访问窗口）、
`ptu.rs`（PTU 份额）、`health_routing.rs`、`precall.rs`、
`prerouting.rs`、`routing_groups.rs`、`routing_plugins.rs`、`retry.rs`、
`mock.rs`（`mock_testing_*` 故障）、`build.rs`（部署构建）、
`lookup.rs` 与 `host_index.rs`（Python 表面读取的索引）、
`model_info.rs` 与 `group_info.rs`（模型信息合并）。

`Op` 是以字符串表示的操作名，例如 `acompletion`、`aembedding`、
`aresponses` 或 `aanthropic_messages`。核心只把它传给宿主，从不解读。

### `Host`

| 方法 | 调用场景 |
| --- | --- |
| `invoke(attempt)` | 每次尝试。不存在原生尝试路径 |
| `select(stage, ctx, candidates)` | `Plugins`、`Strategy`、`Tags`、`TextOnly`、`RouteIncapable`、`MediaRefusing`、`EmbeddingBatch` 与 `OverrideCheck` 阶段 |
| `pre_route(ask)` | 预路由，以及自定义策略下的整个挑选过程 |
| `routing_plugin_models`、`callback_filters`、`pre_call_facts`、`provider_request` | 需要真实 Python 对象的阶段 |
| `allow_fallback(request, target)` | 跨组回退前的访问与预算检查 |
| `refuses_fallbacks(level, targets)` | 某条回退链是否因其某个字典目标而被拒绝，例如服务端所有的 federation 字段或 `oidc/` API 密钥。默认为 false |
| `sleep(duration)`、`observe(event)`、`cache()` | 退避、路由事件、路由状态存储 |
| `secrets`、`validate`、`provider`、`added` | 部署构建 |
| `model_info(lookup)` | 价格表与能力查找 |
| `supports(op, provider)`、`can_select()` | 宿主能服务什么。两者默认都为 true，`PythonHost` 什么都能服务 |

### `RouterRequest`

| 字段 | 含义 |
| --- | --- |
| `model` | 请求的名称：模型组、别名、路由组、部署 id 或通配匹配 |
| `body` | 核心自身检查会读取的请求参数 |
| `team_id`、`listing_team_id`、`proxy_admin`、`allowed_models`、`admin_model` | 团队与访问过滤器读取的调用方信息。`listing_team_id` 是某一级失败后为该组列出部署所用的团队 |
| `specific_deployment` | 调用方指名了某个部署的 `litellm_params.model` |
| `pinned_deployment_id` | 被会话或亲和绑定钉住的部署 |
| `num_retries`、`uncounted_retries`、`model_group_retry_policy`、`retry_policy_raises` | 按请求的重试设置，优先于路由器的设置。`uncounted_retries` 携带一个不是次数的 `num_retries` |
| `disable_fallbacks`、`fallbacks`、`context_window_fallbacks`、`content_policy_fallbacks`、`max_fallbacks` | 按请求的回退设置 |
| `same_group_fallbacks_only` | 请求指名了只有一家提供商持有的资源（如上传的文件），因此只能在自己组内回退 |
| `cooldown_time` | 按请求的冷却时间 |
| `router_weights` | 按团队的权重：模型组 → 部署 id → 权重 |
| `routing_strategy` | 按请求的策略覆盖 |
| `filter_tags`、`has_image` | 标签阶段与 text-only 阶段的输入 |
| `endpoint`、`web_search`、`route_handler`、`decisions_media`、`batch_create`、`embedding_batch` | 这次调用需要什么，会剔除声明无法服务的部署 |
| `wildcard_request` | 名称的 `provider/model` 形式，用于无法询问宿主的查找 |
| `pass_through` | 透传路由，只服务透传部署 |
| `target_order`、`excluded_ids`、`retry_skipped_ids` | order 回退目标的顺序，以及挑选必须跳过的 id |
| `pre_routes`、`unrouted`、`skip_weighted_failover` | 预路由与加权故障转移是否运行、如何运行 |
| `passthrough_on_no_deployment` | 挑选失败时，以请求的名称把尝试交还给宿主 |
| `outcome_callbacks` | 这次请求运行路由器的哪些结果回调 |
| `mock_failure`、`health_check_probe` | 测试故障与健康检查探针 |
| `payload` | 宿主自行执行调用所需的内容，如 Python kwargs |

### `Attempt` 与 `Output`

`Attempt` 携带 `op`、`request`、`deployment`、`name`（请求的名称或
回退目标）、`model_group`（回退后实际服务的组）、`routed`
（预路由钩子选出的组，与前者不同时出现）、`target_order`、`candidate_ids`、
`retry`（该组第一次尝试为 0）、`fallback_depth`、`fallback_level`（请求的名称为
0）、`timeout`、`params`、`scope`、`max_retries` 与 `model_group_size`。

`Output` 携带宿主原样交回的 `value`、`total_tokens`、
`blocked`（`ContentFilter` 或 `Refusal`，回退规则会读取）与
`deferred`——流或实时会话会设置它，其结果由宿主在结束时上报；以及
`tracks_usage`——当宿主比部署自身限额更清楚时，它说明这次尝试是否计入
部署的每分钟用量。

### `RouterEvent`

| 事件 | 字段 |
| --- | --- |
| `PickStarted` | `model` |
| `Selected` | `model_group`、`deployment_id`、`pick` |
| `Succeeded` | `deployment_id` |
| `AttemptFailed` | `deployment_id`、`kind`、`status` |
| `CooldownSet` | `deployment_id`、`cooldown` |
| `Retry` | `model_group`、`retry`、`delay` |
| `Fallback` | `from`、`to`、`order`、`depth`、`level`、`scope`、`parent`、`max_fallbacks`、`unroutable` |
| `FallbackDone` | `from`、`to`、`level`、`scope`、`parent`、`succeeded` |
| `Blocked` | `level`、`model`、`blocked` |
| `RetryLogged` | `scope`、`level`、`model`、`attempted_retries`、`cause` |
| `RetriesOpened` | `scope`、`max_retries`、`model_group_size` |
| `RetryBudget` | `scope`、`max_retries` |
| `PickFailed` | `level`、`model`、`error` |
| `LevelFailed` | `level`、`model`、`error`、`handling` |
| `MockFailed` | `mock`、`level`、`model`、`num_retries` |
| `RetryPolicyRaised` | `level`、`model`、`cause` |
| `RetryCountRaised` | `level`、`model`、`cause` |
| `FallingBack` | `level`、`model` |
| `OrderChainFailed` | `level`、`last_hop` |
| `FallbacksFailed` | `level`、`chain`、`last_hop` |
| `RetriesExhausted` | `model_group`、`attempted`、`max`、`level`、`picked` |

驱动器用后续事件抛出调用方在该时点期望的异常，并设置好重试与回退属性。

### `FailureKind`

这些种类是 `RateLimit`、`ContextWindowExceeded`、`ContentPolicyViolation`、
`Authentication`、`PermissionDenied`、`NotFound`、`BadRequest`、`Timeout`、
`ApiConnection`、`InternalServer`、`ServiceUnavailable`、`BadGateway`、
`GuardrailIntervention`（永不重试、也永不从中回退）、`Declined`（litellm
在调用前拒绝了请求，且它永远不会让部署冷却）、
`CallerCredentialAuthentication` 与 `CallerCredentialRateLimit`（调用方自己的
凭证失败），以及 `Other`。
`AttemptError` 另有 `status`、`retry_after`、`num_retries`（供冷却记录使用的
提供商错误文本），以及 `agentic_followup`——它标记一次在首个调用已服务完成后
失败的智能体后续调用，这类调用永不重试。

### 构建期错误

当注册表无法构建（例如某个部署畸形或 id 重复），或宿主无法服务该配置时，
`Router::new` 返回 `ConfigError`。`Unsupported` 指明缺少什么：无法做选择的宿主
上的某个策略或插件，或宿主不支持的某个操作与提供商组合。在 `PythonHost`
下这两种情况都不会发生，因为它能服务所有操作与策略。
