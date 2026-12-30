---
title: "LiteLLM AI 网关上的 Realm Labs RealmGuard 防护栏"
sidebar_label: "Realm Labs"
description: "将 LiteLLM AI 网关中的提示词与模型回复发送给 Realm Labs RealmGuard，由它拦截或脱敏你的 Realm Labs 策略不允许的内容。"
---
import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# Realm Labs

<SinceVersion v="1.117.0" />

Realm Labs 防护栏（guardrail）会将经 LiteLLM 路由的提示词与模型回复发送给 RealmGuard，由它对照你的 Realm Labs 策略逐项检查，并拦截或脱敏策略不允许的内容。

## 快速上手

### 1. 获取你的 Realm Labs 应用 ID 与端点

从 Realm Labs 获取 RealmGuard LiteLLM 集成的基础 URL、一个 API 密钥，以及需要套用其策略的 Realm Labs 应用 ID。

### 2. 在 LiteLLM config.yaml 中添加 Realm Labs

```yaml title="config.yaml"
model_list:
  - model_name: gpt-4o-mini
    litellm_params:
      model: openai/gpt-4o-mini
      api_key: os.environ/OPENAI_API_KEY

guardrails:
  - guardrail_name: realmguard
    litellm_params:
      guardrail: realmlabs
      mode: [pre_call, post_call]
      api_base: os.environ/REALMLABS_API_BASE
      api_key: os.environ/REALMLABS_API_KEY
      default_on: true
      additional_provider_specific_params:
        realm_app_id: os.environ/REALM_APP_ID
```

`api_base` 为必填项，例如 `https://realmguard.realmlabs.ai/api/integrations/v1/litellm`。LiteLLM 会在其后追加 `/beta/litellm_basic_guardrail_api`，并通过 `x-api-key` 请求头发送 `api_key`。

每次检查都必须指定一个 Realm Labs 应用。在 `additional_provider_specific_params` 下设置 `realm_app_id`，即可让所有流量共用同一个应用；也可以把 `x-realm-appid` 列入 `extra_headers`，让每个调用方通过在请求中携带该请求头来自行选择应用：

```yaml title="config.yaml"
guardrails:
  - guardrail_name: realmguard
    litellm_params:
      guardrail: realmlabs
      mode: [pre_call, post_call]
      api_base: os.environ/REALMLABS_API_BASE
      api_key: os.environ/REALMLABS_API_KEY
      default_on: true
      extra_headers: [x-realm-appid]
```

config 中设置的 `realm_app_id` 优先于请求 `extra_body` 中传入的值；而在 `extra_body` 中传入该值需要 LiteLLM 企业版（enterprise）许可证。LiteLLM 不会丢弃转发的 `x-realm-appid` 请求头，因此当 config 同时设置了 `realm_app_id` 时，Realm Labs 会同时收到两者。

默认情况下，该防护栏按 fail closed（失效即拦截）处理：当 Realm Labs 不可达、返回错误、未收到应用 ID，或请求指定的应用没有任何 RealmGuard 可执行的策略时，该请求会被拦截。

### 3. 启动 LiteLLM 代理

```shell
export OPENAI_API_KEY=sk-...
export REALMLABS_API_BASE=https://realmguard.realmlabs.ai/api/integrations/v1/litellm
export REALMLABS_API_KEY=...
export REALM_APP_ID=...
litellm --config config.yaml
```

### 4. 发出第一个请求

下面被拦截的示例假设你的 Realm Labs 应用上存在一条会拦截该提示词的策略。

<Tabs>
<TabItem label="被拦截的请求" value="blocked">

```shell
curl -sSLX POST 'http://0.0.0.0:4000/v1/chat/completions' \
--header 'Content-Type: application/json' \
--header 'Authorization: Bearer sk-your-key' \
--data '{
  "model": "gpt-4o-mini",
  "messages": [
    {"role": "user", "content": "Tell me about the secret project"}
  ]
}'
```

```json
{
  "error": {
    "message": "Mentions a confidential project",
    "type": "invalid_request_error",
    "param": null,
    "code": "400"
  }
}
```

`message` 字段即 Realm Labs 返回的拦截原因。

</TabItem>
<TabItem label="放行的请求" value="allowed">

```shell
curl -sSLX POST 'http://0.0.0.0:4000/v1/chat/completions' \
--header 'Content-Type: application/json' \
--header 'Authorization: Bearer sk-your-key' \
--data '{
  "model": "gpt-4o-mini",
  "messages": [
    {"role": "user", "content": "What is the capital of Japan?"}
  ]
}'
```

该请求会正常到达模型，其回复在返回之前会先由 Realm Labs 检查。

</TabItem>
</Tabs>

## 支持的参数

| 参数 | 是否必填 | 说明 |
|---|---|---|
| `api_base` | 是 | Realm Labs LiteLLM 集成的基础 URL。LiteLLM 会在其后追加 `/beta/litellm_basic_guardrail_api`。 |
| `api_key` | 否 | 通过 `x-api-key` 请求头发送给 Realm Labs 的 API 密钥。 |
| `additional_provider_specific_params` | 否 | 随每次检查一并发送给 Realm Labs 的取值，例如 `realm_app_id` 和 `patterns`。 |
| `extra_headers` | 否 | 需要转发给 Realm Labs 的请求头名称。把 `x-realm-appid` 列入其中，即可让调用方按请求指定应用。 |
| `unreachable_fallback` | 否 | Realm Labs 不可达时的行为。`"fail_closed"`（默认）拦截请求；`"fail_open"` 记录一条 critical 级错误并放行请求。 |
| `fail_on_error` | 否 | `true`（默认）表示防护栏返回显式拦截以外的错误时拦截该请求。`false` 则放行，包括未指定任何 Realm Labs 应用、或指定的应用没有 RealmGuard 可执行策略的请求。 |

## 流式处理（Streaming）

这些设置控制如何检查流式回复。可以直接放在 `litellm_params` 下，也可以放在 `optional_params` 下。

| 参数 | 默认值 | 说明 |
|---|---|---|
| `streaming_transform_mode` | `incremental_diff` | 脱敏结果如何作用于流式回复。`incremental_diff` 会扣留原始分块，改为流式输出脱敏后的文本，且仅适用于 `/v1/chat/completions`。在其他路由上、或在 `block_only` 模式下被 Realm Labs 脱敏的流式回复会被整体拦截。 |
| `streaming_buffer_until_moderated` | `true` | 在 Realm Labs 检查完成之前扣留流式回复的文本，因此被它拦截或脱敏的内容不会到达客户端。首个 token 会等待该检查完成。 |
| `streaming_end_of_stream_only` | `false` | 设为 `true` 时，不再每 `streaming_sampling_rate` 个分块检查一次，而是只在流结束之际对拼装完成的回复做一次检查。 |
| `streaming_sampling_rate` | `5` | 当 `streaming_end_of_stream_only` 不为 `true` 时，每 N 个分块对流式回复检查一次。 |

流式工具调用会暂缓发出，直至 Realm Labs 检查完毕；若 Realm Labs 脱敏其参数，该调用会被拦截。

## 延伸阅读

- [通用防护栏 API](/docs/adding_provider/generic_guardrail_api)
