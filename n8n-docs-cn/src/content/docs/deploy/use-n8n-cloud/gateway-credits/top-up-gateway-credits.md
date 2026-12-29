---
title: "充值网关额度"
description: "在 n8n Cloud 控制台中手动或通过自动充值的方式为你的网关额度余额增加额度。"
---


在 n8n Cloud 控制台中手动或通过自动充值的方式为你的网关额度余额增加额度。

:::note
**功能可用性**

网关额度充值适用于：

* **n8n Cloud**：Starter、Pro

n8n Cloud Enterprise 和自托管 n8n 不提供该功能。网关额度充值需要有效的付费订阅。免费试用包含网关额度，但不支持充值：如果试用期间用完了免费额度，请升级到付费套餐补充。
:::

当你的[网关额度](/deploy/use-n8n-cloud/gateway-credits/)余额不足时，可以在 n8n Cloud 控制台中充值。你可以在需要时手动增加额度，也可以开启自动充值，让 n8n 替你补充余额。

只有实例所有者可以充值。

## 取消订阅后为网关额度充值

网关额度充值只对 Starter 或 Pro 套餐上有效的 n8n Cloud 付费订阅开放。如果你取消了订阅续订，在当前计费周期结束前仍可访问实例和剩余的网关额度，但在此期间无法购买更多网关额度，网关额度页面上也不再显示 **充值**（Top up）选项。

取消订阅续订后想购买更多网关额度，请在 [Cloud 控制台](/deploy/use-n8n-cloud/use-the-cloud-console/)重新订阅付费的 Starter 或 Pro 套餐。重新订阅后，即可再次在 **网关额度**（Gateway credits）→ **余额**（Balance）下选择 **充值**（Top up）。

:::caution
**网关额度不支付 n8n Assistant 的费用**

网关额度只支付工作流中节点使用的 AI 模型和服务。要为 n8n Assistant 获取更多额度，请改为[充值 Assistant 额度](/deploy/use-n8n-cloud/assistant-credits/top-up-assistant-credits/)。充值后不予退还，付款前请确认你充值的是哪份余额。
:::

## 手动充值

1. 打开 [Cloud 控制台](/deploy/use-n8n-cloud/use-the-cloud-console/)，在侧边栏选择 **网关额度**。
2. 在 **余额**（Balance）卡片上，选择 **充值**。
3. 选择充值金额。
4. 阅读额度条款，勾选复选框表示接受。
5. 选择 **继续结账** 并完成付款。你可以使用订阅中保存的付款方式付款，也可以使用其他付款方式。根据你的账单所在国家/地区，可能需要缴税。n8n 会把发票发送到你的邮箱。

付款完成后，新余额就会显示在页面上。

## 设置自动充值

只要余额低于你设定的阈值，自动充值就会自动补充，让余额保持在零以上，依赖网关额度的工作流得以持续运行。与手动充值不同，自动充值始终使用订阅中保存的付款方式扣款。

1. 打开 [Cloud 控制台](/deploy/use-n8n-cloud/use-the-cloud-console/)，在侧边栏选择 **网关额度**。
2. 在 **自动充值**（Auto top-up）卡片上，开启自动充值。
3. 设置 **余额降至**（When balance drops to，触发充值的余额）和 **充至**（Top up to，充值后要达到的余额）。
4. 可选：开启 **每月自动充值上限**（Monthly auto top-up limit），限制自动充值每月可增加的金额。
5. 选择 **保存更改**，然后选择 **开启自动充值** 确认。

:::note
如果保存时余额已低于阈值，n8n 会立即触发一次性充值，使余额达到目标值。保存前页面会显示预估费用。
:::

自动充值的行为规则：

* 自动充值每次增加额度后，n8n 都会把发票发送到你的邮箱。
* 如果你设置了每月上限，自动充值当月增加的金额达到上限后即暂停，下月恢复。
* 付款失败时 n8n 会重试；如果重试仍失败，n8n 会关闭自动充值并发邮件通知你。由于自动充值始终使用订阅中保存的付款方式扣款，重新开启前请先修复该付款方式。

## 超额消耗

余额可能在某次执行中途用完。此时 n8n 会让进行中的网关请求处理完毕而不是中途停止，因此余额可能略微跌破零。n8n 会从你下次充值中扣除超支的金额，这笔扣除会出现在你的[充值历史](/deploy/use-n8n-cloud/gateway-credits/track-gateway-credit-spend/#充值历史)中。

## 退款

充值后不予退还。除法律要求外，n8n 不退还未使用的额度。如果你认为某笔扣款有误，请[联系 n8n 支持](https://www.n8n.io/contact)。过期与作废规则请参阅[额度过期与作废](/deploy/use-n8n-cloud/gateway-credits/#额度过期与作废)。

## 相关资源

* [网关额度](/deploy/use-n8n-cloud/gateway-credits/)：网关额度的工作方式。
* [追踪网关额度消耗](/deploy/use-n8n-cloud/gateway-credits/track-gateway-credit-spend/)：监控你的余额、消耗和充值历史。
* [服务定价页](https://app.n8n.cloud/service-pricing)：所有受支持服务和模型的当前费率。
