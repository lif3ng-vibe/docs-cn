---
title: 为客户请求加收附加费
sidebar_label: 加收附加费
description: 为每个为客户发起的请求加收一个百分比，并分别读取计费花费、基础成本与附加费。
---

# 为客户请求加收附加费

<SinceVersion v="1.112.0" />

附加费（surcharge）是 LiteLLM 加到每个为客户组织发起的请求成本上的一个百分比。用它向客户收取平台运营成本，叠加在模型提供商收费之上。不带客户的请求不会被加收，因此内部流量保持正常成本。

## 哪些请求会被加收

请求为客户组织发起时会被加收，也就是说，它携带 `x-litellm-customer-org-alias` 或 `x-litellm-customer-member-id`，且 LiteLLM 能将其解析到某个组织。如何发送这些请求头，参见[设置客户预算并读取用量](./track-customer-spend.md)。

## 设置附加费

在管理界面（Admin UI）中打开 Cost Tracking 页面，添加一个 margin，并在提供商处选择 Customer requests。你也可以在配置中使用 `customer` 键来设置。

```yaml
litellm_settings:
  cost_margin_config:
    customer: 0.02   # 2% on every request made for a customer
```

该值是 0 到 10 之间的小数，因此 `0.02` 即 2%。这个键不支持每次请求的固定金额。把它设为 `0` 或直接移除即可停止加收。

附加费会叠加在任何[提供商或全局 margin](../provider_margins.md) 之上。基础成本 $1.00、客户附加费 2% 的请求按 $1.02 计费。

## 按应用设置附加费

应用可以携带自己的附加费，对该应用的客户请求，它会取代网关级附加费。参见[为应用设置专属附加费](./applications.md#%E4%B8%BA%E5%BA%94%E7%94%A8%E8%AE%BE%E7%BD%AE%E4%B8%93%E5%B1%9E%E9%99%84%E5%8A%A0%E8%B4%B9)。

## 花费与预算如何计入附加费

附加费是花费的一部分。客户组织、客户团队与客户成员的花费都包含它，同一请求的密钥、团队与用户花费也包含它。客户预算按计费金额执行，因此 $50 的预算会被 $50 的计费花费耗尽，而不是被 $50 的基础成本耗尽。

每个请求也会单独记录附加费本身。因此在你修改百分比之后，历史请求的附加费前成本仍然保持准确。

## 读取计费花费、基础成本与附加费

| 位置 | 计费金额 | 附加费前成本 | 附加费 |
|---|---|---|---|
| 响应头 | `x-litellm-response-cost` | `x-litellm-response-cost-original` | |
| 花费日志的 `metadata.cost_breakdown` | `total_cost` | | `customer_margin_amount`、`customer_margin_percent` |
| 客户每日活动端点 | `total_spend` | | `total_customer_margin_spend` |
| 客户用量页面 | Spend | Base cost | Surcharge |

附加费前成本等于计费金额减去附加费。只有在所选周期内实际收取过附加费时，客户用量页面才会在 Spend 下方显示 Base cost 和 Surcharge。
