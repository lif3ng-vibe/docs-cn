---
title: "充值 Assistant 额度"
description: "在 n8n Cloud 控制台中手动购买或自动充值额外的 Assistant 额度，让你在每月额度用完后继续使用 n8n Assistant。"
---


在 n8n Cloud 控制台中手动购买或自动充值额外的 Assistant 额度，让你在每月额度用完后继续使用 n8n Assistant。

:::note
**功能可用性**

Assistant 额度充值适用于：

* **n8n Cloud**：Starter、Pro

n8n Cloud Enterprise 和自托管 n8n 不提供该功能。Assistant 额度充值需要有效的付费订阅。免费试用包含一次性 Assistant 额度，但不支持充值：如果试用额度用完，请升级到付费套餐获取更多额度。
:::

你的 n8n Cloud 套餐每月包含一定额度的 [Assistant 额度](/deploy/use-n8n-cloud/assistant-credits/)，每月 1 日重置。如果在重置前用完了包含额度，可以充值额外额度，继续使用 n8n Assistant。只有在包含额度用完后，n8n Assistant 才会使用额外额度，且消耗速率相同。

你可以在需要时手动购买额外额度，也可以开启自动充值，让 n8n 替你购买。

只有实例所有者可以充值。

:::caution
**Assistant 额度只用于支付 n8n Assistant**

额外的 Assistant 额度用于支付你与 n8n Assistant 的对话以及[自愈排查](/build/manage-workflows/self-healing-workflows/)，不支付工作流或智能体运行时发起的 AI 模型调用。这类调用请改为[充值网关额度](/deploy/use-n8n-cloud/gateway-credits/top-up-gateway-credits/)，或使用你自己的服务商凭据。充值后不予退还，付款前请确认你充值的是哪份余额。
:::

## 手动充值

1. 打开 [n8n Cloud 控制台](/deploy/use-n8n-cloud/use-the-cloud-console/)，在侧边栏选择 **Assistant 额度**。
2. 在 **余额**（Balance）卡片上，选择 **充值**。
3. 选择一个额度包。
4. 阅读额度条款，勾选复选框表示接受。
5. 选择 **继续结账** 并完成付款。根据你的账单所在国家/地区，可能需要缴税。

付款完成后，新购买的额外额度就会显示在页面上，购买 12 个月后过期。

## 设置自动充值

当你的额外额度余额低于你设定的阈值时，自动充值会自动购买额外额度。如果你每天都依赖 n8n Assistant，不希望它在包含额度用完时暂停，就启用这个功能。自动充值始终使用订阅中保存的付款方式扣款。

1. 打开 [Cloud 控制台](/deploy/use-n8n-cloud/use-the-cloud-console/)，在侧边栏选择 **Assistant 额度**。
2. 在 **自动充值额外额度**（Auto top-up extra credits）卡片中，开启自动充值。
3. 设置 **额外额度降至**（When extra credits drop to，触发充值的额外额度余额）和 **将额外额度充至**（Top up extra credits to，充值后要达到的余额）。Cloud 控制台会显示可设置的最小值。
4. 可选：设置 **每月自动充值上限**（Monthly auto top-up limit），限制自动充值每月的扣款金额。该上限默认开启。
5. 选择 **保存更改**，然后选择 **开启自动充值** 确认。

:::note
自动充值只看你的额外额度。包含额度不计入阈值，因此自动充值会为你储备额外额度，以备包含额度用完时使用。
:::

自动充值的行为规则：

* 如果你设置了每月上限，自动充值在当前自然月（UTC）内扣款达到该金额后即暂停，下月恢复。
* Assistant 额度的自动充值设置与[网关额度](/deploy/use-n8n-cloud/gateway-credits/top-up-gateway-credits/)的自动充值相互独立，开启其中一个不会开启另一个。

## 退款

充值后不予退还。除法律要求外，n8n 不退还未使用的额度。如果你认为某笔扣款有误，请[联系 n8n 支持](https://www.n8n.io/contact)。过期与作废规则请参阅[额度过期与作废](/deploy/use-n8n-cloud/assistant-credits/#额度过期与作废)。

## 相关资源

* [Assistant 额度](/deploy/use-n8n-cloud/assistant-credits/)
* [追踪 Assistant 额度消耗](/deploy/use-n8n-cloud/assistant-credits/track-assistant-credit-spend/)
* [充值网关额度](/deploy/use-n8n-cloud/gateway-credits/top-up-gateway-credits/)
