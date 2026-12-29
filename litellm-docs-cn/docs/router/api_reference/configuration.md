---
sidebar_label: "配置与默认值"
description: "litellm.Router 的每一个构造函数参数及其默认值，外加按部署覆盖的配置与常量。"
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# 配置与默认值

{/* keep-version-note */}

这里是 `litellm.Router` 的构造函数参数，按其控制的内容分组。SDK 用户把它们传给 `Router()`；在代理 `config.yaml` 里，它们位于 `router_settings` 之下，`model_list` 则在顶层。`litellm.router_api.router_init_args()` 列出了所有可接受的名称。

<Tabs groupId="router-config">
<TabItem value="sdk" label="SDK">

```python
from litellm import Router

router = Router(
    model_list=model_list,
    routing_strategy="simple-shuffle",
    num_retries=2,
    fallbacks=[{"gpt-4o": ["claude-sonnet"]}],
)
```

</TabItem>
<TabItem value="proxy" label="PROXY">

```yaml
model_list:
  - model_name: gpt-4o
    litellm_params:
      model: azure/gpt-4o-eastus

router_settings:
  routing_strategy: simple-shuffle
  num_retries: 2
  fallbacks: [{"gpt-4o": ["claude-sonnet"]}]
```

</TabItem>
</Tabs>

`Router(**arguments)` 会把这些参数固化进一个 `RouterConfig`，并在路由器的整个生命周期内保持不变。要修改它们，请使用 `apply()`，参见[入口点](entry_points.md)。下文默认值里写作 `litellm.<name>` 的项，取值来自进程级设置，路由器会把它理解为每次调用时的一份 `RouterDynamicConfig` 快照。

![Router 构造函数参数分为五个区域：部署、选择、可靠性、状态与健康](../img/configuration-1.svg)

## 部署

| 参数 | 默认值 | 含义 |
| --- | --- | --- |
| `model_list` | None | 各个部署，参见[概念](../learn/concepts.md) |
| `model_group_alias` | `{}` | 名称到模型组的映射，或 `{"model": group, "hidden": true}` |
| `routing_groups` | None | 模型组的分组，每组可有自己的策略 |
| `default_litellm_params` | `{}` | 合并进每次调用。路由器会往里加 `max_retries: 0` |
| `search_tools`, `guardrail_list` | None | 路由器提供的非模型资源 |
| `assistants_config` | None | 接受但忽略。LiteLLM 已移除 Assistants API |
| `ignore_invalid_deployments` | False | 跳过无效部署，而不是让构造失败 |

## 选择

| 参数 | 默认值 | 含义 |
| --- | --- | --- |
| `routing_strategy` | `"simple-shuffle"` | 参见[策略、路由组与子路由器](../learn/strategies.md)中的策略表 |
| `routing_strategy_args` | `{}` | 策略选项，例如延迟路由的 `ttl` 与 `lowest_latency_buffer` |
| `enable_pre_call_checks` | False | 每个请求都执行上下文窗口、区域与速率限制检查 |
| `optional_pre_call_checks` | None | 额外检查，例如提示词缓存或 Responses API 亲和性 |
| `enable_tag_filtering`, `tag_filtering_match_any`, `tag_routing_prefix` | False, True, `""` | 依据请求标记对照部署标记来路由 |
| `plugins` | None | 用于收窄候选或附加信号的路由插件 |
| `default_max_parallel_requests` | None | 部署未自行设置时的每部署并发上限 |
| `provider_budget_config` | None | 由预算限制器过滤器强制的按提供商预算 |
| `deployment_affinity_ttl_seconds`, `model_group_affinity_config`, `session_affinity_repin_on_failover` | 3600, None, False | 面向会话与响应链的粘性路由 |
| `default_priority`, `polling_interval` | None, None | 优先级调度器队列（若配置了 Redis，则通过路由器的 Redis 共享） |

## 可靠性

| 参数 | 默认值 | 含义 |
| --- | --- | --- |
| `num_retries` | `litellm.num_retries`，否则 2 | 同一组内的重试次数 |
| `retry_policy`, `model_group_retry_policy` | None, `{}` | 按错误类型设置重试，作用于整个路由器或单个组 |
| `retry_after` | 0 | 退避重试前等待的最小秒数 |
| `timeout`, `stream_timeout` | None | 每次调用的超时。部署自带的值优先 |
| `fallbacks` | `[]` | `[{"group": ["other", ...]}]`，对任意错误生效，但提供商可能已经处理过的创建（create）除外 |
| `context_window_fallbacks` | `[]` | 同上，针对 `ContextWindowExceededError` |
| `content_policy_fallbacks` | `[]` | 同上，针对 `ContentPolicyViolationError` |
| `default_fallbacks` | None | 会成为 `fallbacks` 中的 `"*"` 项 |
| `max_fallbacks` | `litellm.max_fallbacks`，否则 5 | 回退跳数上限 |
| `fallback_on_unsupported_params` | True | 遇到不支持参数导致的 400 时回退 |
| `fallback_access_check`, `fallback_budget_check`, `fallback_rate_limit_check` | None | 可否决回退目标的可调用对象 |
| `enable_weighted_failover` | False | 回退之前先在组内重挑一次，仅限 `simple-shuffle` |
| `enable_mid_stream_fallback_continuation` | False | 在回退组上续传中断的流 |
| `cooldown_time` | 5 秒 | 部署处于冷却状态的时长 |
| `allowed_fails` | `litellm.allowed_fails`（3） | 每个冷却窗口内允许的失败次数（仅在显式设置或偏离默认值时使用） |
| `allowed_fails_policy` | None | 按错误类型设置允许失败次数 |
| `disable_cooldowns` | None | 关闭冷却机制 |

## 状态

| 参数 | 默认值 | 含义 |
| --- | --- | --- |
| `redis_url`, `redis_host`, `redis_port`, `redis_password`, `redis_db` | None | 路由状态背后的 Redis，参见[共享状态](../learn/shared_state.md) |
| `cache_kwargs` | `{}` | 传给 Redis 客户端的额外参数 |
| `cache_responses`, `caching_groups` | False, None | 通过 `litellm.cache` 做响应缓存 |
| `client_ttl` | 3600 | 缓存的提供商客户端重建之前的秒数 |

## 健康检查

| 参数 | 默认值 | 含义 |
| --- | --- | --- |
| `enable_health_check_routing` | False | 剔除未通过后台健康检查的部署；若配置了允许失败策略，且冷却会导致无部署可用，则忽略冷却 |
| `health_check_staleness_threshold` | None | 健康检查结果多旧以内仍然有效 |
| `health_check_ignore_transient_errors` | False | 不因瞬时错误把部署标记为不健康 |
| `background_health_check_model_groups` | None | 把健康检查限定在这些模型组 |
| `alerting_config` | None | 路由事件的 Slack 告警 |

## 单部署覆盖

这些键放在部署的 `litellm_params` 里（部分也可放在 `model_info` 里），并优先于路由器级取值。

| 键 | 作用 |
| --- | --- |
| `rpm`, `tpm` | 用量感知策略与调用前检查所用的限制，也是 simple-shuffle 的权重 |
| `weight` | simple-shuffle 的权重 |
| `order` | 组内优先级，数值最小者优先 |
| `cooldown_time` | 该部署的冷却时长，优先于 `Retry-After` 响应头与路由器取值 |
| `num_retries` | 落到此部署的请求的重试次数 |
| `max_parallel_requests` | 并发上限 |
| `timeout`, `stream_timeout` | 每次调用的超时 |
| `stream_ttft_timeout` | 异步流在触发重试/回退之前，可以花多少秒到达首个模型输出。参见[超时](../../proxy/timeout.md#time-to-first-output-on-streams) |
| `model_info.team_id` | 把部署限制给单个团队 |
| `model_info.blocked` | 被管理员暂停 |

## 常量

来自 `litellm/constants.py`。每一项都可以用同名环境变量覆盖。

| 常量 | 默认值 | 用途 |
| --- | --- | --- |
| `DEFAULT_COOLDOWN_TIME_SECONDS` | 5 | 路由器 `cooldown_time` 的默认值 |
| `DEFAULT_COOLDOWN_REDIS_READ_INTERVAL_SECONDS` | 1.0 | 冷却缓存重读 Redis 的间隔 |
| `DEFAULT_FAILURE_THRESHOLD_PERCENT` | 0.5 | 按错误率冷却的阈值 |
| `DEFAULT_FAILURE_THRESHOLD_MINIMUM_REQUESTS` | 5 | 错误率生效前窗口内的最小请求数 |
| `SINGLE_DEPLOYMENT_TRAFFIC_FAILURE_THRESHOLD` | 1000 | 单一部署在 100% 失败率下可被冷却前所需的请求数 |
| `ROUTER_MAX_FALLBACKS` | 5 | `max_fallbacks` 的默认值 |
| `DEFAULT_REDIS_SYNC_INTERVAL` | 1 | 用量计数器推送 Redis 的间隔秒数 |
| `DEFAULT_MAX_RETRIES` | 2 | （LiteLLM 其他地方的默认重试次数）。路由器使用 OpenAI SDK 的取值（同样是 2）。 |
| `INITIAL_RETRY_DELAY`, `MAX_RETRY_DELAY`, `JITTER` | 0.5, 8.0, 0.75 | 重试退避的秒数 |
