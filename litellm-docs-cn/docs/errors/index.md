---
title: "提供商错误指南"
description: "借助 LiteLLM 的重试、冷却与自动回退，排查 AWS Bedrock、OpenAI、Anthropic、Azure OpenAI 和 Vertex AI 的常见 LLM 提供商错误。"
sidebar_label: "提供商错误指南"
slug: /errors
keywords:
  [
    llm error codes,
    provider errors,
    litellm troubleshooting,
    rate limit fallback,
    automatic failover,
  ]
---

{/* keep-version-note */}

# 提供商错误指南

当上游 LLM 提供商拒绝请求时，LiteLLM 会把这次失败归一化为 OpenAI 兼容的异常类，并在 `error.message` 中保留提供商名称（`<Provider>Exception`）。这些指南说明如何诊断特定的提供商错误、如何区分上游故障与网关自身的限制，以及如何在 LiteLLM AI 网关（`config.yaml`）和 Python SDK（`Router`）中配置自动重试、部署冷却与跨提供商回退。

如果你不确定某个错误来自 LiteLLM 还是上游提供商，请先看[错误诊断](/docs/proxy/error_diagnosis)。完整的 HTTP 负载结构、响应头与流式错误行为，参见[错误参考](/docs/proxy/error_reference)与[异常映射](/docs/exception_mapping)。

## AWS Bedrock

| 错误 | 状态码 | LiteLLM 异常 | 指南 |
|---|---|---|---|
| `ThrottlingException` | 429 | `litellm.RateLimitError` | [AWS Bedrock ThrottlingException](/docs/errors/bedrock/throttling-exception) |
| `AccessDeniedException` | 403 | `litellm.PermissionDeniedError` | [AWS Bedrock AccessDeniedException](/docs/errors/bedrock/access-denied-exception) |
| `ValidationException` | 400 | `litellm.BadRequestError` / `ContextWindowExceededError` | [AWS Bedrock ValidationException](/docs/errors/bedrock/validation-exception) |
| `ServiceUnavailableException` / `ModelTimeoutException` | 503 / 408 | `litellm.ServiceUnavailableError` / `Timeout` | [AWS Bedrock ServiceUnavailable 与超时](/docs/errors/bedrock/service-unavailable-timeout) |

## OpenAI

| 错误 | 状态码 | LiteLLM 异常 | 指南 |
|---|---|---|---|
| `RateLimitError` / `insufficient_quota` | 429 | `litellm.RateLimitError` | [OpenAI 429 RateLimitError](/docs/errors/openai/rate-limit-error) |
| `context_length_exceeded` | 400 | `litellm.ContextWindowExceededError` | [OpenAI context_length_exceeded](/docs/errors/openai/context-length-exceeded) |
| `invalid_api_key` | 401 | `litellm.AuthenticationError` | [OpenAI 401 invalid_api_key](/docs/errors/openai/invalid-api-key) |
| `content_policy_violation` | 400 | `litellm.ContentPolicyViolationError` | [OpenAI content_policy_violation](/docs/errors/openai/content-policy-violation) |
| `server_error` / `server_is_overloaded` | 500 / 503 | `litellm.InternalServerError` / `ServiceUnavailableError` | [OpenAI 500 与 503 服务器错误](/docs/errors/openai/server-error) |

## Anthropic

| 错误 | 状态码 | LiteLLM 异常 | 指南 |
|---|---|---|---|
| `overloaded_error` | 529 | `litellm.InternalServerError` | [Anthropic 529 overloaded_error](/docs/errors/anthropic/overloaded-error) |
| `rate_limit_error` | 429 | `litellm.RateLimitError` | [Anthropic 429 rate_limit_error](/docs/errors/anthropic/rate-limit-error) |
| `invalid_request_error` | 400 | `litellm.BadRequestError` / `ContextWindowExceededError` | [Anthropic 400 invalid_request_error](/docs/errors/anthropic/invalid-request-error) |
| `authentication_error` / `permission_error` | 401 / 403 | `litellm.AuthenticationError` / `PermissionDeniedError` | [Anthropic 401 与 403 认证错误](/docs/errors/anthropic/authentication-error) |
| `content filtering policy` | 400 | `litellm.ContentPolicyViolationError` | [Anthropic 内容过滤策略](/docs/errors/anthropic/content-filtering-policy) |

## Azure OpenAI

| 错误 | 状态码 | LiteLLM 异常 | 指南 |
|---|---|---|---|
| `ResponsibleAIPolicyViolation` / `content_filter` | 400 | `litellm.ContentPolicyViolationError` | [Azure OpenAI 内容过滤错误](/docs/errors/azure/content-filter) |
| `DeploymentNotFound` | 404 | `litellm.NotFoundError` | [Azure OpenAI 404 DeploymentNotFound](/docs/errors/azure/deployment-not-found) |
| `RateLimitError`（PTU 与按量付费） | 429 | `litellm.RateLimitError` | [Azure OpenAI 429 RateLimitError](/docs/errors/azure/rate-limit-error) |
| `Unauthorized` / RBAC 错误 | 401 / 403 | `litellm.AuthenticationError` / `APIError`（403） | [Azure OpenAI 401 与 403 认证错误](/docs/errors/azure/authentication-error) |

## Google Vertex AI 与 Gemini

| 错误 | 状态码 | LiteLLM 异常 | 指南 |
|---|---|---|---|
| `RESOURCE_EXHAUSTED` | 429 | `litellm.RateLimitError` | [Vertex AI 429 RESOURCE_EXHAUSTED](/docs/errors/vertex-ai/resource-exhausted) |
| `PERMISSION_DENIED` / `UNAUTHENTICATED` | 403 / 401 | `litellm.BadRequestError` / `PermissionDeniedError` / `AuthenticationError` | [Vertex AI 403 PERMISSION_DENIED 与认证错误](/docs/errors/vertex-ai/permission-denied) |
| `INVALID_ARGUMENT` | 400 | `litellm.BadRequestError` / `ContextWindowExceededError` | [Vertex AI 400 INVALID_ARGUMENT](/docs/errors/vertex-ai/invalid-argument) |
| `NOT_FOUND` | 404 | `litellm.NotFoundError` | [Vertex AI 404 NOT_FOUND](/docs/errors/vertex-ai/not-found) |
