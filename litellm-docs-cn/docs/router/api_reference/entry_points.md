---
sidebar_label: "入口点"
description: "litellm.Router 上的全部公开方法：registry、settings、health、select、apply、observe、register_plugin 与 retire。"
---

# 入口点

<SinceVersion v="1.110.0" />

`litellm.Router` 只暴露它的端点方法加上下面的入口点，除此之外没有别的。视图与类型都位于 `litellm/router_api.py`。“原名”列给出每个查询在 v1.109 及更早版本中所替代的 Router 成员。旧名称仍可通过 `DeprecatedRouterMembers` 使用，并会触发 `DeprecationWarning`。

![Router 门面及其返回的 RouterRegistry、RouterSettings 与 RouterHealth 视图，以及 apply 接受的 ChangeSet，含每个类型的成员](../img/entry-points-1.svg)

## `registry()` 返回 `RouterRegistry`

针对已配置部署的只读查询。路由器把注册表保存为不可变的带版本快照，每个查询都读取当前那份。

| 查询 | 返回 | 原名 |
| --- | --- | --- |
| `version` | 一个整数，每次部署变更都会递增 | |
| `deployment(id)` | `Deployment` 或 None | `get_deployment` |
| `has_deployment(id)` | bool | `has_model_id` |
| `deployment_dict(id)` | 以 model_list 字典形式表示的部署 | `get_model_info` |
| `deployment_model_info(id, model_name)` | 模型信息与价格表合并后的结果 | `get_deployment_model_info` |
| `router_model_info(...)`、`discovered_model_info(id)`、`zero_cost()` | 路由模型信息、提供商发现的限额、零成本查询 | `get_router_model_info`、`get_discovered_model_info`、`_zero_cost_cache` |
| `deployments(name, source="group")` | 模型组、其别名、路由组，然后是通配 | `get_model_list` |
| `deployments(name, source="all")` | 该组的所有部署 | `get_all_deployments` |
| `deployments(source="config")` | 来自配置而非数据库的部署 | `config_deployments` |
| `deployments(name, source="routable", request=, call_type=)` | 能通过某个请求路由检查的部署 | `get_routable_deployments` |
| `deployments(name, source="first_in_group")` | 组内第一个部署 | `get_deployment_by_model_group_name` |
| `deployments(name, source=...)` | 还有 `named`、`alias`、`routing_groups`、`routed_group`、`wildcard`、`for_request` | 见 docstring |
| `all()` | 当前生效的模型列表 | `model_list` |
| `names(kind="groups")` | 所有可路由的模型名称 | `get_model_names` |
| `names(kind="group_set")` | 已配置的组名集合 | `model_names` |
| `names(name, kind="ids")` | 部署 ID，可针对单个组或全部 | `get_model_ids` |
| `names(kind="team_public", team_id=)` | 某团队部署的公开模型名称 | `team_public_model_names_of` |
| `names(kind=...)` | 还有 `deployment_names`、`litellm_models`、`litellm_base_models`、`wildcard`、`route_candidates` | 见 docstring |
| `resolve(name, kind="group")` | 名称路由到的模型组 | `routable_model_group` |
| `resolve(name, kind="alias")` | 别名目标，或 None | `get_model_from_alias` |
| `resolve(name, kind="team_model", team_id=)` | 团队公开名称到其模型组的映射 | `map_team_model` |
| `resolve(name, kind="recognized")` | 路由器是否认识该名称 | `is_recognized_model` |
| `resolve(id, kind="group_of_id")` | 部署 ID 所属的组 | `get_model_group` |
| `resolve(name, kind=...)` | 还有 `served`、`from_id`、`upstream`、`wildcard_access_group`、`team_model_alternatives`、`routing_group_alternatives`、`search_tool_support` | 见 docstring |
| `group(name, field="info")` | 合并后的 `ModelGroupInfo` | `get_model_group_info` |
| `group(name, field=...)` | 还有 `cached_info`、`display_name`、`mode`、`service_tiers`、`max_input_tokens`、`token_limits`、`listing_info` | 见 docstring |
| `access_groups(...)` | 访问组名到模型名称的映射 | `get_model_access_groups` |
| `credentials(id, form="params")` | 某个部署的凭据 | `get_deployment_credentials` |
| `plugins(kind)` | `auto`、`complexity`、`quality`、`adaptive` 子路由器，`routing` 插件，`budget_limiter`，`prompt_caching_pins` | `auto_routers` 及同类成员 |
| `routing_group(name)` | 可以该名称调用的路由组，或 None | `get_routing_group` |
| `client(deployment, client_type=None)` | 路由器为某部署缓存的 SDK 客户端，或 None | `_get_client` |
| `aliases()`、`patterns()`、`routing_groups()`、`index(name)` | 别名映射、通配模式、路由组、名称索引 | 旧属性 |

同一文件中的模块级辅助函数无需 Router 实例。

| 函数 | 返回 |
| --- | --- |
| `deployment_id(model_group, litellm_params)` | 为没有 ID 的部署生成稳定 ID，与路由器使用同一哈希（原为 `Router.generate_model_id`） |
| `deployment_usable_by_team(deployment, team_id)` | 某个团队能否使用某个部署 |
| `router_init_args()` | `Router()` 接受的参数（原为 `Router.get_valid_args`） |
| `fallback_chain(fallbacks, model_group)`、`request_fallback_chain(fallbacks, request_kwargs, model_group)` | 为某个组或单个请求配置的回退，以及 `*` 条目的索引 |
| `fallbacks_disabled(request_kwargs)` | 该请求是否关闭了回退 |
| `references_provider_scoped_resource(request_kwargs)` | 请求是否引用了只有其所属提供商才认识的文件、批处理或微调任务 |
| `deployment_metadata(request_kwargs)` | 路由器为选中的部署打上的元数据归类 |
| `mark_advisor_orchestration_failure(exception)` | 标记一次 advisor 编排失败，这样路由器不会把它选中的部署置入冷却 |

## `settings()` 返回 `RouterSettings`

一个冻结的 dataclass，每个可读设置对应一个字段，字段清单见 `SETTING_FIELDS`。它由路由器的静态 `RouterConfig` 与当前动态快照构成，只能通过 `apply()` 发生变化。路由器从未设置过的设置读出为 None。请把字段值当作只读。

`routing_strategy`, `fallbacks`, `context_window_fallbacks`,
`content_policy_fallbacks`, `default_deployment`, `default_litellm_params`,
`default_max_parallel_requests`, `cooldown_time`, `allowed_fails`,
`allowed_fails_policy`, `disable_cooldowns`, `enable_pre_call_checks`,
`enable_health_check_routing`, `health_check_ignore_transient_errors`,
`background_health_check_model_groups`, `enable_tag_filtering`,
`tag_filtering_match_any`, `tag_routing_prefix`, `router_general_settings`,
`provider_budget_config`, `provider_default_deployment_ids`,
`fallback_access_check`, `fallback_budget_check`, `fallback_rate_limit_check`,
`kubernetes_pod_discovery`,
`search_tools`, `guardrail_list`, `cache_responses`.

| 方法 | 返回 | 原名 |
| --- | --- | --- |
| `is_set(name)` | 路由器是否真的有这个设置 | |
| `as_dict()` | 以纯值形式表示的设置 | `get_settings` |
| `allowed_fails_for(exception)` | 在 `allowed_fails_policy` 下某错误对应的允许失败次数 | `get_allowed_fails_from_policy` |
| `guardrail(name)` | 某个已配置的防护栏 | `get_available_guardrail` |

## `health()` 返回 `RouterHealth`

| 成员 | 返回 | 原名 |
| --- | --- | --- |
| `store` | 路由缓存，参见[路由状态与缓存键](state_and_cache_keys.md) | `cache` |
| `cooldowns` | 当前生效的冷却，`await cooldowns.async_get_active_cooldowns(model_ids=, parent_otel_span=)` | `cooldown_cache` |
| `health_checks` | 后台健康检查结果 | `health_state_cache` |
| `latency` | 按部署记录的延迟采样 | `deployment_latency_map` |
| `is_blocked(deployment)`、`all_blocked(deployments)` | 管理员是否暂停了它们 | `is_deployment_blocked`、`are_all_deployments_blocked` |
| `fully_blocked_model_names()` | 所有部署都被暂停的组 | `get_fully_blocked_model_names` |
| `await fully_unhealthy_model_names()` | 所有部署都未通过健康检查的组 | `async_get_fully_unhealthy_model_names` |
| `await usage(group, kind="current")` | 本分钟的 tpm 与 rpm | `get_model_group_usage` |
| `await usage(group, kind="remaining")` | 该组限额的剩余量 | `get_remaining_model_group_usage` |
| `team_ptu_ceiling(team_id, group)` | 某团队的 PTU 份额上限 | `team_ptu_ceiling` |
| `split_priority(model, kwargs)` | 请求优先级，以及移除优先级后的 kwargs | `split_request_priority` |
| `failures_this_minute(id)` | 本分钟计入某部署的失败次数 | `get_deployment_failures_for_current_minute` |
| `record_failure(id, exception, status)` | 计入一次路由器自己没看到的失败；当部署超出允许失败次数时将其置入冷却，并返回是否执行了冷却 | `increment_deployment_failures_for_current_minute` 再 `set_cooldown_deployments` |
| `priority_header_fields(model, kwargs, header)` | 优先级头会设置的那些请求字段 | `priority_header_update` |

## `select(model, request_kwargs=None, *, kind="pick", ...)`

在不调用提供商的情况下运行一次选路。`kind="pick"` 返回一个部署字典，与真实请求会拿到的完全一致（原为 `async_get_available_deployment`）。`kind="healthy"` 返回策略介入前过滤后的候选（原为 `async_get_healthy_deployments`）。`kind="pass_through"` 在 `use_in_pass_through=True` 的部署中选取。可选关键字参数有 `messages`、`input`、`specific_deployment`、`parent_otel_span` 与 `health_check_probe`。

## `apply(changes)` 与 `aapply(changes)`

Router 构建完成之后，这是修改它的唯一途径。路由器会在改动任何内容之前先拒绝不认识的 `assign` 名称，然后按下面的顺序应用各字段。一份变更集不是原子替换，因此在应用期间运行的请求可能看到前面的字段已变而后面尚未变，中途出错时先前的修改会保留。字段如下。

| 字段 | 效果 | 原名 |
| --- | --- | --- |
| `assign` | 按原样替换设置。名称来自 `SETTING_FIELDS`、`PLAIN_SETTING_ATTRIBUTES`（`num_retries`、`max_fallbacks`、`retry_after`、`timeout`）或 `ASSIGNABLE_ALIASES`（`model_group_alias`） | `router.<field> = value` |
| `settings` | 经过校验的运行时设置 | `update_settings(**settings)` |
| `upsert` | 按 `model_info.id` 添加或替换部署 | `upsert_deployment` |
| `delete` | 按 ID 移除部署 | `delete_deployment` |
| `redis_cache` | 把路由状态指向新的 Redis 缓存 | `update_redis_cache` |
| `refresh_model_info`、`refresh_client` | 重新读取发现的模型信息，可传入你的 HTTP 客户端，仅限 `aapply` | `arefresh_model_info` |

两者都返回 `ApplyResult(version, upserted, deleted)`，包含变更后的注册表版本，以及每次 upsert 或 delete 对应的变更前部署。

## 生命周期

`observe(logging_obj=None, *, request_scoped=False)` 返回路由器的 `RoutingObservers`，它们会接收路由器的路由事件。传入 `request_scoped=True` 时，路由器不再全局注册自己的回调，而传入某个请求的 `logging_obj` 会把这些回调绑定到该请求。`register_plugin(strategy)` 用一个 `CustomRoutingStrategyBase` 整体替换选路逻辑，参见[自定义策略](../learn/strategies.md#custom-strategies)。`retire()` 释放路由器的全局回调注册与路由状态，供被替换的 Router 使用（原为 `discard`）。在已退役的路由器上调用会失败。

## `RoutingContext`

路由插件收到的对象，用来代替 Router 本身。它提供 `registry()`、`settings()` 与 `health()`，以及 `select`、`observers`、`belongs_to`、`explicit_allowed_fails`、`pre_call_checks`、`count_pre_call_check_tokens`、`update_kwargs_before_fallbacks`、`pre_routing_hook` 与 `log_retry`。
