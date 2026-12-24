---
title: "Assistant 额度"
description: "了解 Assistant 额度：n8n Cloud 套餐每月包含的额度、额外额度，以及 n8n 如何对你的 n8n Assistant 用量计费。"
---


了解 Assistant 额度：n8n Cloud 套餐每月包含的额度、额外额度，以及 n8n 如何对你的 n8n Assistant 用量计费。

Assistant 额度（Assistant credits）用于支付你对 [n8n Assistant](/build/ways-of-building-workflows/n8n-assistant/) 的使用。你的 n8n Cloud 套餐每月包含一定额度的 Assistant 额度，每月 1 日重置，因此无需购买即可使用 n8n Assistant。如果额度在重置前用完，你可以购买额外额度，继续用到下一次重置。

Assistant 额度只用于支付 n8n Assistant 的费用，不支付工作流或智能体运行时发起的 AI 模型调用（例如 AI Agent 节点背后的模型）。这些调用使用[网关额度](/deploy/use-n8n-cloud/gateway-credits/)或你自己的服务商凭据。

## 本节内容

* [充值 Assistant 额度](/deploy/use-n8n-cloud/assistant-credits/top-up-assistant-credits/)：手动或自动购买额外额度。
* [追踪 Assistant 额度消耗](/deploy/use-n8n-cloud/assistant-credits/track-assistant-credit-spend/)：监控你的余额、消耗和充值历史。

:::note
**功能可用性**

Assistant 额度适用于：

* **n8n Cloud**：Starter、Pro

n8n Cloud Enterprise 和自托管 n8n 不提供该功能。免费试用包含一次性 Assistant 额度。
:::

## Assistant 额度的工作方式

n8n Assistant 按底层 AI 模型为每条消息或每次[自愈排查](/build/manage-workflows/self-healing-workflows/)处理的 token 数量消耗额度。[虚拟浏览器](/img/WJyb3dzZXI-virtual-browser.png)也会消耗额度：浏览器每开启一分钟计一次，通过位置代理传输的数据同样计费。较长的对话、较大的工作流和调试会话，比简短、聚焦的请求消耗更多额度。你中途停止的消息，或以错误告终的消息，仍会为 n8n Assistant 停止前已完成的工作消耗额度。

你的 Assistant 额度余额由两部分组成：

* **包含额度**：套餐自带的每月额度，每月 1 日重置。
* **额外额度**：在套餐额度之外购买的额度，可逐月结转。

n8n Assistant 总是先用你的包含额度；用完后按相同速率从额外额度中扣减，因此无论使用哪种额度，n8n Assistant 的工作方式都一样。如果你没有购买任何额外额度，n8n Assistant 会暂停，直到你的包含额度重置。

这是与[网关额度](/deploy/use-n8n-cloud/gateway-credits/)的主要区别——网关额度是单一的预付余额：你只有自己买到的部分。而 Assistant 额度由套餐每月自动补充，额外额度则是可选的。

运行工作流不消耗 Assistant 额度，即使这个工作流是 n8n Assistant 构建的。对失败工作流进行自愈排查会消耗 Assistant 额度，即使 Assistant 最终无法给出修复方案。

## 每月包含的额度

每月额度的大小取决于你的套餐。各套餐当前的额度请参阅 [n8n 套餐与定价](https://n8n.io/pricing/)。

额度的规则如下：

* 包含额度在每个自然月的 1 日 UTC 零点重置，重置不跟随你的账单日期。
* 未用完的包含额度不结转。每次重置都会用一份新额度替换剩余额度。
* 如果你在月中开始付费套餐，当月仍可获得完整的每月额度，不会打折。
* 升级套餐后，当月的包含额度会立即变为新套餐的完整额度。
* 降级套餐后，在下次重置前你仍保留较高的额度，从那次重置起改用较低的额度。
* 如果你取消订阅，包含额度会在取消生效时停止。

### 免费试用期间的 Assistant 额度

免费试用包含的是一次性 Assistant 额度，而不是每月额度，且试用额度不会重置。免费试用期间无法充值，因此如果试用额度用完，请升级到付费套餐以继续使用 n8n Assistant。详情参阅[先免费试用再选择套餐](/deploy/use-n8n-cloud/start-your-free-trial/)。

## 额外额度

额外额度让你在当月包含额度用完后继续使用 n8n Assistant。它是可选的：如果你从不购买，n8n Assistant 会在包含额度用完时暂停，并在下次重置时恢复。

* 只有在包含额度用完后，n8n Assistant 才会使用额外额度。
* 额外额度与包含额度按每条消息消耗相同的额度数。n8n Assistant 的工作方式没有任何变化。
* 额外额度可逐月结转，直到过期——购买 12 个月后失效。
* 只有实例所有者可以购买额外额度，且购买需要有效的付费订阅。

你可以手动购买额外额度，也可以设置自动充值，让 n8n 替你购买。详情参阅[充值 Assistant 额度](/deploy/use-n8n-cloud/assistant-credits/top-up-assistant-credits/)。

## 你的 Assistant 额度余额

每个 Cloud 实例只有一个 Assistant 额度余额，由该实例上所有使用 n8n Assistant 的人共享。包含额度和额外额度都来自这份共享余额。

你可以在编辑器中、n8n Assistant 面板的额度菜单里，以及 [n8n Cloud 控制台](/deploy/use-n8n-cloud/use-the-cloud-console/)的 **Assistant 额度**页面查看余额。该页面还会展示你随时间的消耗情况，以及哪些用户消耗的额度最多。详情参阅[追踪 Assistant 额度消耗](/deploy/use-n8n-cloud/assistant-credits/track-assistant-credit-spend/)。

## Assistant 额度用尽时

当包含额度和额外额度都用完时，n8n Assistant 会对实例上的所有人暂停：

* 在编辑器中，n8n Assistant 会显示 **你已用完 AI 额度**（You've run out of AI credits），并且你无法再发送新消息。
* 在 Cloud 控制台的 **Assistant 额度**页面，横幅会显示 **Assistant 已在你的实例上暂停**（The Assistant is paused for your instance）。

如果额度在一条消息处理到一半时用完，n8n 会让这条消息处理完毕，而不是中途停止。因此你的用量可能略微超过余额。

要重新使用 n8n Assistant：

* 付费套餐：实例所有者可以[购买额外额度](/deploy/use-n8n-cloud/assistant-credits/top-up-assistant-credits/)，你也可以等包含额度在下月 1 日重置。
* 免费试用：升级到付费套餐。

Assistant 额度用完后，工作流执行仍会继续；新的自愈排查则需要有可用的 Assistant 额度。

## 额度过期与作废

Assistant 额度遵循与网关额度相同的过期与作废规则：

* n8n 先用包含额度，再用额外额度；在额外额度中，优先使用最先过期的额度。
* 包含额度在下月 1 日额度重置时过期。
* 额外额度在购买 12 个月后过期。
* 额度不是现金，不能转移到其他账号。
* 充值后不予退还。除法律要求外，n8n 不退还未使用的额度。
* 如果你关闭 n8n 账号，剩余额度将被作废。只要账号仍然存在，取消订阅不会作废额外额度。

## Assistant 额度与网关额度

Assistant 额度和网关额度是两份独立的余额，支付的内容不同：

|                         | Assistant 额度                                                                                                                   | 网关额度                                                    |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| 支付的内容               | 你与 n8n Assistant 的对话（包括它为你构建工作流或智能体时）以及自愈排查                                                           | 工作流中节点使用的 AI 模型和工具服务                        |
| 不支付的内容             | 工作流或智能体运行时发起的 AI 模型调用                                                                                           | n8n Assistant                                               |
| 套餐包含的内容           | 每月额度，每月 1 日重置                                                                                                          | 注册时赠送的一次性少量免费额度                              |
| 购买更多                 | 额外额度，仅在包含额度用完后使用                                                                                                 | 充值，直接增加你的余额                                      |
| 管理位置                 | Cloud 控制台中的 **Assistant 额度**页面                                                                                          | Cloud 控制台中的 **网关额度**页面                           |

给其中一种充值不会增加另一种。如果 n8n Assistant 构建的工作流中包含使用网关额度的节点，运行该节点消耗的是网关额度，而不是 Assistant 额度。

## 自托管 n8n 上的 n8n Assistant

自托管的 n8n 不使用 Assistant 额度。在自托管实例上，n8n Assistant 运行在你自己服务商账号的 AI 模型上，费用由服务商直接向你收取。详情参阅[设置 n8n Assistant](/deploy/host-n8n/configure-n8n/set-up-n8n-assistant/)。

## 相关资源

* [使用 n8n Cloud](/deploy/use-n8n-cloud/)
* [先免费试用再选择套餐](/deploy/use-n8n-cloud/start-your-free-trial/)
* [使用 Cloud 控制台](/deploy/use-n8n-cloud/use-the-cloud-console/)
* [更新你的版本](/deploy/use-n8n-cloud/update-your-version/)
* [配置 Cloud](/deploy/use-n8n-cloud/configure-cloud/)
* [网关额度](/deploy/use-n8n-cloud/gateway-credits/)
* [了解并发](/deploy/use-n8n-cloud/understand-concurrency/)
* [下载工作流](/deploy/use-n8n-cloud/download-workflows/)
* [使用 n8n Assistant](/build/ways-of-building-workflows/n8n-assistant/)
* [n8n 套餐与定价](https://n8n.io/pricing/)
