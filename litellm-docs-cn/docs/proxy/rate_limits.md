---
title: 速率限制
description: 对 LiteLLM 密钥、用户、团队、Agent 与客户的每分钟请求数、每分钟 Token 数与并发请求数设置上限，可整体设置，也可按模型设置，并可跨实例生效。
---

# 速率限制

{/* keep-version-note */}

速率限制（rate limits）约束调用方经由代理发送流量的速度，衡量维度为每分钟请求数（RPM）、每分钟 Token 数（TPM）以及同时在途的请求数。代理管理员可以设置其中任意一种，其他角色则可以在[其权限](./access_control.md)允许的范围内设置。如果想以美元限制花费，请参见[预算](./budgets.md)。

标签（tag）、MCP 服务器和部署（deployment）也带有各自的限制，分别由[标签速率限制](./tag_budgets.md#%E8%AE%BE%E7%BD%AE%E6%A0%87%E7%AD%BE%E9%80%9F%E7%8E%87%E9%99%90%E5%88%B6)、[MCP 服务器速率限制](../mcp_control.md#mcp-%E6%9C%8D%E5%8A%A1%E5%99%A8%E7%BA%A7%E9%80%9F%E7%8E%87%E9%99%90%E5%88%B6)和[部署速率限制](./load_balancing.md#%E5%BF%AB%E9%80%9F%E4%B8%8A%E6%89%8B)描述。[速率限制层级](./rate_limit_tiers.md)让多个密钥共享一份预算的限制，[动态速率限制](./dynamic_rate_limit.md)按优先级共享模型的容量，[ITPM 和 OTPM 限制](./io_token_rate_limits.md)则分别限制输入与输出 Token。

## 设置速率限制 {#set-rate-limits}

作用于某个请求的每一项限制都会被独立检查，第一项达到上限的限制会拒绝该请求。每项限制都在一个 60 秒窗口内计数，`LITELLM_RATE_LIMIT_WINDOW_SIZE` 可以用秒为单位设置不同的窗口长度。

限流器从不检查调用方的角色，只检查调用方身份所携带的限制。主密钥（master key）本身不带任何密钥、用户、团队或组织限制。JWT 不带密钥限制，除非它映射到一个虚拟密钥（virtual key）；代理管理员的 JWT 还会同时去掉管理员的用户限制。在没有设置 `master_key` 时，代理不会查找虚拟密钥，因此它们的密钥、用户和团队限制都不生效。请使用已设置好限制的虚拟密钥来测试限流。

密钥在 `/key/generate` 和 `/key/update` 上设置限制，内部用户在 `/user/new` 和 `/user/update` 上设置，团队在 `/team/new` 和 `/team/update` 上设置，团队成员在 `/team/member_update` 上设置，组织在 `/organization/new` 和 `/organization/update` 上设置，Agent 则在 `POST /v1/agents` 和 `PATCH /v1/agents/{agent_id}` 上设置。项目只接受按模型的限制，在 `/project/new` 和 `/project/update` 上设置。客户限制保存在客户的预算上，由[客户管理](./customers.md)介绍；[旧版终端用户](./legacy_end_users.md#%E8%AE%BE%E7%BD%AE%E5%AE%A2%E6%88%B7%E9%A2%84%E7%AE%97)则从一条 `/budget/new` 记录中读取 `tpm_limit` 和 `rpm_limit`。

| 字段 | 设置位置 | 作用 |
| --- | --- | --- |
| `rpm_limit` | 密钥、内部用户、团队、组织（企业版）、Agent、客户 | 每个窗口内的请求数 |
| `tpm_limit` | 密钥、内部用户、团队、组织（企业版）、Agent、客户 | 每个窗口内的 Token 数，按 [`token_rate_limit_type`](#tpm-rate-limit-type) 的规定计数 |
| `max_parallel_requests` | 密钥 | 同时在途的请求数。用户、组织、项目、客户和标签接受该字段但从不执行 |
| `model_rpm_limit`、`model_tpm_limit` | 密钥、团队、组织（企业版）、项目（企业版）、客户 | 每个模型的 RPM 和 TPM，以模型名到限制值的映射表示。参见[按模型的速率限制](#add-model-specific-limits-to-keys) |
| `team_member_rpm_limit`、`team_member_tpm_limit` | 团队 | 团队中每个成员的默认 RPM 和 TPM。`/team/member_update` 上的 `rpm_limit` 和 `tpm_limit` 为单个成员设置 |
| `session_rpm_limit`、`session_tpm_limit` | Agent | Agent 每个会话的 RPM 和 TPM。参见 [Agent 速率限制](#agent-rate-limits) |
| `default_estimated_output_tokens`、`default_estimated_output_tokens_per_model` | 密钥、团队（仅限代理管理员设置） | 为没有 `max_tokens` 的请求预留的输出 Token。参见[预估输出 Token](#estimated-output-tokens-requests-without-max_tokens) |
| `token_rate_limit_type` | `general_settings` | TPM 统计 `input`、`output` 还是 `total` Token |
| `disable_fallbacks_on_per_model_rate_limits` | `general_settings` | 让按模型的限制直接返回 429，而不是尝试回退。参见[按模型的速率限制与回退机制](#per-model-rate-limits-and-fallbacks) |
| `fail_closed_rate_limit_enforcement` | `general_settings` | 在 Redis 无法校验计数器时以 503 拒绝请求。参见[硬性限流执行（fail closed）](#hard-rate-limit-enforcement-fail-closed) |

用户限制会统计该用户拥有的每一把密钥，团队密钥也在内。团队或组织的限制由其所有密钥共享。`/user/new` 还会把它收到的限制写入所创建的密钥，这是用户的 `max_parallel_requests`、`model_rpm_limit` 和 `model_tpm_limit` 唯一生效的地方。

这把密钥每分钟允许 60 次请求和 100,000 个 Token，其中一个模型每分钟 10 次请求，同时在途请求最多 5 个。

```bash
curl -X POST "$LITELLM_BASE_URL/key/generate" \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY" \
  -H "Content-Type: application/json" \
  -d '{"rpm_limit": 60, "tpm_limit": 100000, "max_parallel_requests": 5, "model_rpm_limit": {"{{openai_large}}": 10}}'
```

超出限制的请求会收到带 `retry-after` 头的 HTTP 429 响应，错误体会指明是哪一项限制，详见[这是哪个 429？](./error_reference.md#%E8%BF%99%E4%B8%AA-429-%E6%98%AF%E5%93%AA%E7%A7%8D)。成功的响应会为每一项生效的限制携带 `x-ratelimit-<scope>-remaining-requests`、`x-ratelimit-<scope>-remaining-tokens` 以及对应的 `x-ratelimit-<scope>-limit-*` 头，例如 `x-ratelimit-api_key-remaining-requests` 或 `x-ratelimit-model_per_key-remaining-tokens`。

### TPM 限额类型 {#tpm-rate-limit-type}

TPM 限制统计输入加输出的 Token。将 `general_settings.token_rate_limit_type` 设为 `input` 或 `output` 可以只统计其中一侧。默认值为 `total`，其他任何值也都按 `total` 处理。该设置作用于所有 `tpm_limit` 和 `model_tpm_limit`。缓存读取的输入 Token 不计入统计，但团队 `model_tpm_limit` 在其 `model_tpm_limit_counts_cached_tokens` 映射中设为 `true` 的模型除外。

### 预估输出 Token（无 `max_tokens` 的请求） {#estimated-output-tokens-requests-without-max_tokens}

<SinceVersion v="1.98.0" />

LiteLLM 执行 TPM 限制的方式是：在调用前预留该请求的预估 Token，调用结束后再用实际用量替换预留值。没有 `max_tokens` 或 `max_completion_tokens` 的请求没有声明输出大小，因此 LiteLLM 会为其预留输入预估值加上一个输出预估值——即输入预估值与 1,024 个 Token（4,096 的四分之一）中的较大者——这一规则对所有密钥、团队和模型一视同仁。当模型实际输出更多时，并发请求是按过小的预留值放行的，等它们完成后就会超出限制。当模型实际输出远小于该值时，预留值又会挡住本可以放行的请求。

`default_estimated_output_tokens` 声明你的模型实际输出多少，`default_estimated_output_tokens_per_model` 则按模型名分别声明。这两项由代理管理员在密钥或团队上设置，方式是管理端点，或 Admin UI 中的密钥与团队设置页面；其他调用方会得到 403。预留值中的输出部分依次取：请求自带的 `max_tokens` 或 `max_completion_tokens`（如果有）；否则取密钥的按模型值，再取密钥的值、团队的按模型值、团队的值，最后是内置预估值。取值必须为正整数，端点会以 422 拒绝其他值并指明字段。直接写入 `metadata` 的格式错误值会被跳过并给出警告，然后按顺序采用下一项。嵌入请求不预留输出 Token。

取值应围绕模型实际输出的 p95 来定，而不是它的最大输出。值过大会把本可以放行的流量挡在限流之外。当该值加上输入预估值高于该请求计入的最小 TPM 限制时，所有此类请求都会被拒绝，代理会以 debug 级别记录预留值和限制。值低于模型实际输出则会让并发请求超出限制。由于该值会替换内置预估值，只有当它低于内置预估值时，声明它才比不声明更糟。

当作用于无输出上限请求的最小 TPM 限制低于 4,096 时，代理还会向请求写入一个为该限制四分之一的 `max_tokens`。`NO_MAX_TOKENS_TPM_RESERVATION_FRACTION` 可以同时修改此处和内置预估中的四分之一比例。声明的值若高于该上限会抬高它，低于该上限则被忽略，因此声明永远不会截断响应。

## 按模型的速率限制 {#add-model-specific-limits-to-keys}

`model_rpm_limit` 和 `model_tpm_limit` 把客户端发送的每个模型名（即 `model_list` 中的 `model_name`）映射到其限制值。密钥、团队、组织和项目把它们存放在 `metadata` 中，因此 `metadata.model_rpm_limit` 和 `metadata.model_tpm_limit` 同样有效。团队、组织、项目或客户上的按模型限制由其全部流量共享。

对密钥而言，LiteLLM 会为 RPM 和 TPM 各挑选一份映射。优先取密钥自身的 `model_rpm_limit` 或 `model_tpm_limit`（如已设置），否则取密钥 `model_max_budget` 中的 `rpm_limit` 或 `tpm_limit` 条目，再取团队的按模型映射，最后取部署 `litellm_params` 中的 `default_api_key_rpm_limit` 或 `default_api_key_tpm_limit`。它只在这一份映射中查找模型，因此映射中缺失的模型即使后面的来源设置了值，也没有按密钥的限制。密钥对某个模型自身的限制还会在该密钥的请求上取代团队对该模型的共享限制。

在 Admin UI 中，同样的限制体现为密钥创建与编辑表单上的 **Per-Model Rate Limits** 字段。较旧的 `x-litellm-key-remaining-requests-<model>` 和 `x-litellm-key-remaining-tokens-<model>` 头只来自 `LEGACY_MULTI_INSTANCE_RATE_LIMITING=true` 选择的旧版限流器。

### 按模型的速率限制与回退机制 {#per-model-rate-limits-and-fallbacks}

当请求超出某个按模型的限制，且 `router_settings.fallbacks` 为该模型列出了回退（fallback）时，LiteLLM 会在回退模型上重试该请求，该重试按调用方自身针对该模型的按模型限制放行。<SinceVersion v="1.111.0" /> 客户端会从回退模型得到 200，[回退响应头](./response_headers.md#%E9%87%8D%E8%AF%95%E4%B8%8E%E5%9B%9E%E9%80%80%E5%93%8D%E5%BA%94%E5%A4%B4)会指明把它送往回退的那项限制。非按模型的限制（例如密钥或客户的 `tpm_limit`）同样会拒绝回退，因此客户端仍会收到 429。

`general_settings.disable_fallbacks_on_per_model_rate_limits: true` 让按模型的限制成为硬上限，直接返回 429 而不尝试回退，对其他速率限制没有影响。<SinceVersion v="1.108.0" />

## Agent 速率限制 {#agent-rate-limits}

通过 [Agent 网关](../a2a.md)注册的 Agent 可以设置 `tpm_limit` 和 `rpm_limit`（对其所有会话合计限制），以及 `session_tpm_limit` 和 `session_rpm_limit`（对每个会话单独限制）。这些限制统计的调用包括：经网关调用该 Agent 的请求、使用属于该 Agent 的密钥发出的调用，以及在 `metadata.agent_id` 中指明该 Agent 的调用。会话指代理为请求解析出的会话 ID，参见[请求头](./request_headers.md#litellm-%E8%AF%B7%E6%B1%82%E5%A4%B4)的说明。没有会话 ID 的请求只受 Agent 级限制约束，除非 `general_settings.missing_session_id: generate` 为它生成一个新会话。要限制单个会话的调用次数或花费，请参见 [Agent 会话预算](../a2a_iteration_budgets.md)。

## 视频生成的速率限制 {#rate-limits-for-video-generation}

`/v1/videos` 路由上的每次调用都会对每一项生效的 `rpm_limit` 计为一次请求，状态检查和内容下载也在内，并且上报 0 个 Token，因此不消耗 `tpm_limit`；不过若某项 `tpm_limit` 已被其他流量占满，这类调用仍会被拒绝。每隔几秒轮询状态的客户端发出的请求数远多于其创建的视频数，因此请按轮询频率来设定 `rpm_limit`。

## 多实例限流 {#multi-instance-rate-limiting}

在多个 worker 或代理实例之间，RPM、TPM 和 `max_parallel_requests` 计数器存放在 Redis 中，每个请求在放行前都会先在那里递增计数，因此每个 worker 执行的都是同一份限制。LiteLLM 依次尝试 `general_settings.coordination_redis`、`litellm_settings.cache` 的 Redis，以及 `REDIS_*` 环境变量，并在启动时使用其中可响应的那个 Redis。没有 Redis 时，每个 worker 各自计数，因此一项限制会在每个 worker 上都放行至多其限额的请求。

### 硬性限流执行（fail closed） {#hard-rate-limit-enforcement-fail-closed}

<SinceVersion v="1.105.0" />

当 Redis 不可达时，每个 worker 会退回到自己的计数器并继续服务，因此一把设置了 `rpm_limit: 2` 的密钥在 Redis 恢复前会在每个 worker 上各获得至多 2 次请求。`fail_closed_rate_limit_enforcement: true` 会改为以 503 拒绝这些请求，客户端和负载均衡器可以据此把它与 429 区分开。不带速率限制的请求不受影响，请求结束后的记账仍是尽力而为，因此已放行的请求不会在之后失败。没有 Redis 时该设置无效，代理会在启动时记录一条警告；`LEGACY_MULTI_INSTANCE_RATE_LIMITING=true` 选择的旧版限流器会忽略它。
