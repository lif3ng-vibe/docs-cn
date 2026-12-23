---
title: 对超预算密钥进行限流
description: 超出预算的虚拟密钥可以按其 TPM 和 RPM 上限的一定比例继续服务，而不是被直接拒绝；本文同时说明谁可以开启限流。
---

# 对超预算密钥进行限流

<SinceVersion v="1.93.0" />

限流（throttling）让虚拟密钥（virtual key）在 `max_budget` 用尽之后，按其 TPM 和 RPM 上限的一定比例继续服务，而不是以 [`budget_exceeded` 错误](./budget_exceeded_errors.md)将其拒绝。由代理管理员针对单个密钥开启该功能，并为其整个代理设置这个比例。

## 工作原理

LiteLLM 在对每个请求做身份验证时就做出判断。低于其 `max_budget` 的密钥按正常上限运行；达到或超出 `max_budget` 的密钥，只有同时满足以下条件才会被限流：该密钥开启了 `throttle_on_budget_exceeded`、`budget_exceeded_throttle_percentage` 大于 0 且不超过 1，并且该密钥设置了 `tpm_limit` 或 `rpm_limit`。否则请求照常被拒绝。

被限流的请求以其 `tpm_limit` 和 `rpm_limit` 乘以该百分比后的值运行，结果向下取整且绝不低于 1。LiteLLM 会针对每个请求按该比例换算存储在密钥上的上限，因此缩减不会累加；超出缩减后上限的请求会照常收到[速率限制](./rate_limits.md) 429。花费仍在继续累计，因此密钥在其预算周期结束时可能超出 `max_budget`。对满足上述条件的密钥，当[预算预留](./budget_reservation.md)的占用额会越过该密钥自身的 `max_budget` 时，即使此时密钥尚未超支，也会直接放弃该占用，而不是缩减占用额或拒绝请求。限流会在密钥的花费按其 `budget_duration` 重置时解除，或在其 `max_budget` 被提高到超过其当前花费时解除。

只有代理管理员可以开启该开关。其他人尝试时，`/key/generate` 和 `/key/update` 会返回 403，`/key/regenerate` 以及通过 `metadata` 传入的该开关也会如此 <SinceVersion v="1.114.0-rc.1" />。`/user/new` 在创建密钥时会拒绝 `metadata` 中传入的该开关 <SinceVersion v="1.115.0" />。批量密钥端点会在 200 响应内逐个密钥报告拒绝结果。任何有权更新该密钥的人都可以将其关闭。

## 支持的范围

仅支持虚拟密钥，且仅针对密钥自身的 `max_budget`。密钥的[预算窗口](./budget_windows.md)和[按模型预算](./per_model_budgets.md)仍然会直接拒绝，请求所属的其他每一项预算（例如团队或用户的预算）也同样如此。

## 配置项

| 字段 | 设置位置 | 作用 |
| --- | --- | --- |
| `throttle_on_budget_exceeded` | 密钥本身，通过 `/key/generate` 或 `/key/update` 设置，保存在其 `metadata` 中。在管理界面（Admin UI）中，创建密钥时位于 **Optional Settings** > **Rate Limit Settings** 下的 **Throttle on budget exceeded**，密钥编辑页上同样可见 | 为该密钥开启限流 |
| `budget_exceeded_throttle_percentage` | `config.yaml` 中的 `litellm_settings`、`/config/field/update`，或管理界面中的 **Router Settings** > **General** | 超预算密钥保留的 `tpm_limit` 和 `rpm_limit` 比例。未设置、0、负数或大于 1 都会关闭限流 |
| `tpm_limit`、`rpm_limit` | 密钥本身 | 被换算的上限。两者都未设置的密钥会被拒绝，而不是被限流 |

## 示例

在 `litellm_settings` 中设置 `budget_exceeded_throttle_percentage: 0.1` 后，该密钥本月 500 美元预算用尽时，每分钟仍保留 60 个请求和 20,000 个 token 的额度。

```bash
curl -X POST "$LITELLM_BASE_URL/key/generate" \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "key_alias": "support-bot",
    "max_budget": 500,
    "budget_duration": "1mo",
    "rpm_limit": 600,
    "tpm_limit": 200000,
    "throttle_on_budget_exceeded": true
  }'
```

## 限制

只有密钥自身的 `tpm_limit` 和 `rpm_limit` 会被换算。只设置了其中一项的密钥，也只会在这一项上被放慢。`max_parallel_requests`、密钥的按模型速率限制，以及团队、用户和客户的速率限制都保持不变。百分比为 1 时，超预算密钥会以全速运行，只受其其他预算约束，因此请选择一个远低于 1 的值。
