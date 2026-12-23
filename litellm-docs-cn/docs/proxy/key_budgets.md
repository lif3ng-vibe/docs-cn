---
title: 虚拟密钥预算
description: 用 max_budget 和 budget_duration 限制单个 LiteLLM 虚拟密钥的花费，并了解其花费如何同时计入所属团队、所有者和组织。
---

# 虚拟密钥预算

{/* keep-version-note */}

密钥预算限制单个虚拟密钥（virtual key）的花费，以美元计。代理管理员可以在任意密钥上设置它，[自助调整预算](./self_serve_budgets.md)则说明其他调用者何时可以修改。

## 工作原理

使用该密钥发起的每个请求都会把成本累加到密钥的 `spend` 上。一旦 `spend` 达到 `max_budget`，该密钥的请求就会失败，直到预算重置或有人调高它，因此 `max_budget` 为 0 会阻止所有产生费用的请求。如果密钥既没有自己的 `max_budget`，也没有来自其[预算行](./shared_budgets.md)的 `max_budget`，则该密钥没有上限。

同样的花费也会计入密钥之上的各个范围，例如其团队、项目和组织，且各自的上限独立检查。密钥还有余量时，只要团队额度用尽也会被阻止。[预算优先级](./access_management/inheritance.md#budgets)列出了每类密钥适用哪些上限。

在 `/key/generate` 上，非代理管理员的调用者不能给密钥设置高于自己所用密钥 `max_budget` 的 `max_budget`，否则收到 400。对于在管理界面（Admin UI）中创建的个人密钥，这个上限是用户自己的个人 `max_budget`；若用户没有设置，则是 `litellm_settings.max_ui_session_budget` 中的会话上限（默认 $1）。项目中的密钥不能设置高于项目上限的 `max_budget`。

### 重置周期 {#add-budget-duration-to-keys}

`budget_duration` 会在每个周期结束时把密钥的 `spend` 清零，从而把 `max_budget` 变成可续期的额度，例如每月 $50。没有它，预算就是一次性金额，花完即止。`total_spend` 保存跨重置的累计总花费。[预算重置时间与时区](./budget_reset_and_tz.md)说明重置何时发生。

## 设置预算 {#add-budgets-to-keys}

```bash
curl -X POST "$LITELLM_BASE_URL/key/update" \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY" \
  -H "Content-Type: application/json" \
  -d '{"key": "<key>", "max_budget": 50, "budget_duration": "1mo"}'
```

在管理界面中，在 **Virtual Keys** 页面点击 **+ Create New Key** 时，在 **Optional Settings** 下设置 **Max Budget (USD)** 和 **Reset Budget**；之后也可以在密钥的 **Settings** 标签页用 **Edit Settings** 修改。

## 字段

| 字段 | 设置位置 | 作用 |
| --- | --- | --- |
| `max_budget` | `/key/generate`, `/key/update` | 密钥花费的上限，以美元计。设为 `null` 即移除上限。 |
| `budget_duration` | `/key/generate`, `/key/update` | 密钥 `spend` 的重置频率，例如 `1mo`。`null` 表示不再重置。 |
| `soft_budget` | `/key/generate`, `/key/update` | 只告警、从不阻断的阈值。参见[软预算与预算告警](./budget_alerts.md)。 |
| `budget_id` | `/key/generate`, `/key/update` | 将密钥关联到一条[共享预算](./shared_budgets.md)。 |
| `spend`, `total_spend`, `budget_reset_at` | `GET /key/info` 响应 | 当前周期的花费、累计总花费，以及周期结束时间。 |
| `x-litellm-key-spend`, `x-litellm-key-max-budget` | [响应头](./response_headers.md) | 包含本次响应在内的密钥花费，以及其上限。 |
| `reset_to` | `POST /key/{key}/reset_spend` | 将 `spend` 重设为一个介于 0 与当前花费之间、且不超过上限的值，不改变上限。代理管理员或密钥所属团队的管理员可以调用。 |

[预算功能](./budgets.md#%E9%A2%84%E7%AE%97%E5%8A%9F%E8%83%BD)列出了哪些范围支持预算窗口、结转、告警等。
