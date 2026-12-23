---
title: 预算超限错误
description: 当 LiteLLM 预算用完时调用方收到的 HTTP 422 budget_exceeded 错误、它在 Anthropic 路由上的响应格式，以及如何修改其状态码。
---

# 预算超限错误

<SinceVersion v="1.104.0" />

当受预算约束的请求撞上一个已用完的预算时，LiteLLM 会在调用提供商之前拒绝该请求，默认返回 HTTP 422 和错误类型 `budget_exceeded`。代理管理员可以在 `config.yaml` 中修改状态码。有些请求会跳过预算检查，例如对[价格为 0 美元的模型](./free_model_budgets.md)的调用、MCP 工具列表查询和视频状态查询；而[被限流的密钥](./budget_throttling.md)即使超出自身上限，也会以降低后的限额继续提供服务。

## 工作原理

LiteLLM 在对请求进行身份验证的同时，会检查适用于该请求的每一项预算。随后它会针对那些会占用额度的预算（第一次检查的子集）[预留该请求的预估成本](./budget_reservation.md)，这一步能够拒绝那些因并发请求而越过上限的请求。第一个已用完的预算会拒绝该请求，且不会调用任何提供商，因此这次拒绝不产生任何费用。报错消息会指明该范围及其花费与上限，例如 `Key=<key_alias> (sk-...abcd)`、`Team=<team_id>`、`User=<user_id> in Team=<team_id>` 或 `Organization=<organization_id>`。而[预算窗口](./budget_windows.md)则会指明窗口，例如 `ExceededBudget: Team=<team_id> over 1d budget.`

在 OpenAI 形态的路由上，例如 `/v1/chat/completions`、`/v1/responses` 和 `/v1/embeddings`，响应体是常见的 `error` 对象，其中 `type` 为 `budget_exceeded`，`code` 以字符串形式承载状态码。Anthropic Messages 路由（`/v1/messages`、`/v1/messages/count_tokens`、`/claude_code_gateway` 下的同样两个路由，以及 `/anthropic/` 下的所有路由）则以 Anthropic 的错误格式响应 <SinceVersion v="1.110.0" />。此时 `error.type` 是 Anthropic 对应状态码的类型：422 为 `invalid_request_error`，429 为 `rate_limit_error`；而 `error.litellm_error_type` 为 `budget_exceeded`。[Anthropic Messages 路由上的错误](./error_reference.md#anthropic-messages-%E8%B7%AF%E7%94%B1%E4%B8%8A%E7%9A%84%E9%94%99%E8%AF%AF)展示了该响应体。

默认值是 422，因为 OpenAI 和 Anthropic SDK 会自动重试 429，而在预算重置或有人调高预算之前，任何重试都不可能成功。v1.104.0 之前的版本返回的是 429。

客户端可以通过 `error.type`（在 Anthropic Messages 路由上则为 `error.litellm_error_type`）区分预算拒绝与提供商错误。`budget_exceeded` 表示是 LiteLLM 自己拒绝了该请求。只看状态码并不足够，因为提供商也可能返回 422；而且当状态码被改为 429 时，预算拒绝会与限流共用同一状态码。预算拒绝的消息中也不会出现 `OpenAIException` 之类的提供商异常，并且没有 `retry-after` 响应头——LiteLLM 自身的限流会发送该响应头。OpenAI Python SDK 会为它抛出 `UnprocessableEntityError`，其中 `type` 为 `budget_exceeded`。其他网关错误请参见[是网关还是提供商的问题？](./error_reference.md#%E6%98%AF%E7%BD%91%E5%85%B3%E8%BF%98%E6%98%AF%E6%8F%90%E4%BE%9B%E5%95%86%E7%9A%84%E9%97%AE%E9%A2%98)

## 支持的范围

除以下两种情况外，所有预算范围都以该错误拒绝请求。超出 `max_budget_per_session` 的[智能体会话](../a2a_iteration_budgets.md)会收到 429，类型为 `throttling_error`。由路由器强制执行的预算（见[预算路由](./provider_budget_routing.md)，包括 `litellm_settings.tag_budget_config` 中的标签预算）则以 429 失败，消息以 `No deployments available - crossed budget` 开头。这两者都不遵循 `budget_exceeded_status_code`。

[限流](./budget_throttling.md)与[预算回退](./budget_fallbacks.md)会让部分超预算的请求继续得到服务而不是拒绝它们。[失败即关闭（fail-closed）的强制执行](./fail_closed_budgets.md)在无法核实花费时返回 503。

## 配置项

| 字段 | 设置位置 | 作用 |
| --- | --- | --- |
| `budget_exceeded_status_code` | `config.yaml` 中的 `litellm_settings` | 设置每个 `budget_exceeded` 错误的 HTTP 状态码，默认 422。`error.code` 会跟随它，`error.type` 保持为 `budget_exceeded`。面向旧版本构建的客户端可使用 429 |

## 示例

一把预算 0.05 美元已用完的密钥发送了一个请求。

```bash
curl "$LITELLM_BASE_URL/v1/chat/completions" \
  -H "Authorization: Bearer <virtual-key>" \
  -H "Content-Type: application/json" \
  -d '{"model": "{{openai_small}}", "messages": [{"role": "user", "content": "hello"}]}'
```

响应状态码为 422，响应体如下。

```json
{
  "error": {
    "message": "Budget has been exceeded! Key=analytics-team (sk-...W8TA) Current cost: 0.06, Max budget: 0.05",
    "type": "budget_exceeded",
    "param": null,
    "code": "422"
  }
}
```
