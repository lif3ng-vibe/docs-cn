---
title: 预算回退
description: 当虚拟密钥针对所请求模型的单模型预算用尽时，把该密钥的请求重路由到回退链中的下一个模型。
---

# 预算回退

<SinceVersion v="1.92.0" />

虚拟密钥（virtual key）上的 `budget_fallbacks` 会在该密钥针对所请求模型的[单模型预算](https://docs.litellm.ai/docs/proxy/per_model_budgets)用尽时，把请求发送到另一个模型，而不是用 [`budget_exceeded` 错误](https://docs.litellm.ai/docs/proxy/budget_exceeded_errors)拒绝它。它与其他密钥字段一起设置，且只作用于密钥自身的 `model_max_budget`，后者需要企业版（enterprise）许可。

## 工作原理 {#when-it-triggers}

<span id="chained-fallbacks" />

LiteLLM 在鉴权请求时会检查密钥的单模型预算。当所请求模型的 `model_max_budget` 条目已达到 `budget_limit`，且 `budget_fallbacks` 中存在该模型的回退链时，LiteLLM 会按顺序尝试这条链，并选用第一个仍在该密钥单模型预算内的模型——可能是因为没有条目覆盖它，也可能是因为它的条目还有余量——然后把请求的 `model` 改写为该模型。响应、花费日志和单模型花费记录的都是回退后的模型。如果链中没有模型还有余量，请求会收到原始的 `budget_exceeded` 错误。

选中的回退模型必须是该密钥及其团队可以调用的模型；如果不是，请求会以原始错误失败，LiteLLM 不会继续尝试后面的条目。`config.yaml` 中的 Router `fallbacks` 是另一个独立功能：除了提供商报错之外，当[团队成员的单模型预算](https://docs.litellm.ai/docs/proxy/per_model_budgets)用尽时，它们也会接管。

## 支持的范围

仅支持虚拟密钥。`/user/new` 创建密钥时会把 `budget_fallbacks` 复制到该密钥上。其他范围的单模型预算见[单模型预算](https://docs.litellm.ai/docs/proxy/per_model_budgets)。

## 配置项

<span id="updating-an-existing-key" />

| 字段 | 在哪里设置 | 作用 |
| --- | --- | --- |
| `budget_fallbacks` | 密钥本身，通过 `/key/generate`、`/key/update` 或 `/user/new` 设置。在管理界面中，创建密钥时位于 **Optional Settings** 下的 **Budget Fallbacks**，密钥编辑页上同样可见 | 把模型名映射为一组有序的模型列表，一旦密钥在该模型上的上限用尽，就按顺序尝试这些模型 |
| `model_max_budget` | 密钥本身，与 `budget_fallbacks` 一起设置。在管理界面中为 **Per-Model Budgets** | 触发回退的单模型上限，形如 `{"<model>": {"budget_limit": <usd>, "time_period": "<duration>"}}` |

## 快速上手 {#quick-start}

这把密钥每天可以在 `{{anthropic_large}}` 上花费 0.01 美元。一旦用尽，针对 `{{anthropic_large}}` 的请求会改由 `{{openai_large}}` 处理，调用方不会看到任何错误。

```bash
curl -X POST "$LITELLM_BASE_URL/key/generate" \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model_max_budget": {"{{anthropic_large}}": {"budget_limit": 0.01, "time_period": "1d"}},
    "budget_fallbacks": {"{{anthropic_large}}": ["{{openai_large}}"]}
  }'
```

## 限制

LiteLLM 用密钥或团队的 `router_settings.model_group_alias` 解析之后剩下的模型名来查找回退链，且只有当这个名字是请求体顶层的 `model` 时才会重路由。如果模型名出现在请求的其他位置（如 `session.model`），请求会以 `budget_exceeded` 失败。在遍历回退链时，LiteLLM 只检查密钥自身的单模型预算；其他范围的单模型预算（如所有者的和团队的）会在回退模型上继续生效，仍然可能拒绝该请求。
