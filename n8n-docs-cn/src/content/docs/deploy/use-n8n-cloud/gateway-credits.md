---
title: "网关额度"
description: "使用网关额度在 n8n 工作流中运行 AI 模型和第三方服务，无需服务商账号或 API key。"
---


使用网关额度在 n8n 工作流中运行 AI 模型和第三方服务，无需服务商账号或 API key。

借助网关额度（Gateway credits），你可以在工作流中使用受支持的 AI 模型和第三方服务，而无需创建服务商账号或管理 API key。你不必配置凭据，只需在受支持的节点上选择网关额度，n8n 就会从预付额度余额中扣除用量费用。

网关额度只支付工作流中节点的费用，不支付 n8n Assistant 的费用——后者使用独立的 [Assistant 额度](/deploy/use-n8n-cloud/assistant-credits/)，以套餐包含的每月额度起步。给网关额度充值不会让 n8n Assistant 获得更多额度。

## 本节内容

* [充值网关额度](/deploy/use-n8n-cloud/gateway-credits/top-up-gateway-credits/)：手动或自动增加额度。
* [追踪网关额度消耗](/deploy/use-n8n-cloud/gateway-credits/track-gateway-credit-spend/)：监控你的余额、消耗和充值历史。

:::note
**功能可用性**

网关额度适用于：

* **n8n Cloud**：Starter、Pro

n8n Cloud Enterprise 和自托管 n8n 不提供该功能。网关额度自 n8n 2.36.0 起可用。免费试用包含网关额度，但在升级到付费套餐前无法充值。
:::

## 网关额度的工作方式

当你在受支持的节点上选择 **使用网关额度**（Use Gateway credits）时，n8n 会通过一个由 n8n 托管的网关把节点的请求转发给服务商。网关以 n8n 的名义与服务商完成身份验证，因此你不需要服务商账号。n8n 会从你的额度余额中扣除每次请求的费用。

n8n 按请求计费，费率见[服务定价页](https://app.n8n.cloud/service-pricing)。费率因模型和服务而异，并会随服务商调价而变化，因此服务定价页始终是当前费率的权威来源。

要了解如何在节点上选择网关额度，以及如何在编辑器中找到受支持的节点，请参阅[使用网关额度](/build/understand-workflows/use-gateway-credits/)。

## 支持的服务

网关额度覆盖两类服务：

* **AI 模型**：大语言模型服务商，如 OpenAI、Anthropic 和 Google Gemini。
* **工具服务**：用于网页搜索、网页抓取、浏览器自动化和文档解析等任务的服务，如 Brave Search 和 Firecrawl。

服务目录会不断扩充。受支持的服务和模型的最新列表请查看[服务定价页](https://app.n8n.cloud/service-pricing)。在编辑器中，节点面板的 **n8n 内置**（Included in n8n）部分会显示可以搭配网关额度使用的节点。

目录之外的服务在 n8n 中仍可按常规方式使用：用你自己的 API key 创建凭据。详情参阅[创建与编辑凭据](/build/understand-workflows/create-and-edit-credentials/)。

## 你的额度余额

每个 Cloud 实例只有一份额度余额，由该实例上所有使用网关额度的人共享。你可以在编辑器中节点的网关额度选项旁查看余额，也可以在 [n8n Cloud 控制台](/deploy/use-n8n-cloud/use-the-cloud-console/)的 **网关额度**页面查看，该页面还展示你随时间的消耗情况。详情参阅[追踪网关额度消耗](/deploy/use-n8n-cloud/gateway-credits/track-gateway-credit-spend/)。

新 Cloud 用户注册时会获得少量免费额度，可以在购买额度前先试用受支持的服务。免费试用同样包含网关额度：从第一个工作流开始就能使用。

余额归零后，使用网关额度的节点会停止工作，直到你补充额度；使用你自己凭据的节点不受影响。如果余额在某次执行中途用完，n8n 会让进行中的请求处理完毕而不是中途停止，差额会从你下次充值中扣除。付费套餐可以[手动或自动为余额充值](/deploy/use-n8n-cloud/gateway-credits/top-up-gateway-credits/)。免费试用期间无法充值，因此如果试用期间用完了免费额度，请升级到付费套餐补充。

### 额度过期与作废

* n8n 先用免费额度，再用充值额度；并优先使用最先过期的额度。
* 充值额度在购买 12 个月后过期。
* 额度不是现金，不能转移到其他账号。
* 充值后不予退还。除法律要求外，n8n 不退还未使用的额度。
* 如果你关闭 n8n 账号，剩余额度将被作废。只要账号仍然存在，取消订阅不会作废额度。

## 网关额度与其他额度类型

n8n 的额度不止一种，它们各自有独立余额，支付的内容也不同：

| 额度类型                                                                           | 支付的内容                                                                                                                                            | 在哪里查看                                                                                             |
| ---------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| 网关额度                                                                               | 工作流中节点使用的 AI 模型和工具服务                                                                                                                    | 受支持的节点上，以及 Cloud 控制台的 **网关额度**页面                                                 |
| [Assistant 额度](/deploy/use-n8n-cloud/assistant-credits/) | 你对 [n8n Assistant](/build/ways-of-building-workflows/n8n-assistant/) 的使用，从套餐包含的每月额度中扣除                        | 编辑器的 n8n Assistant 面板中，以及 Cloud 控制台的 **Assistant 额度**页面                             |
| 免费 OpenAI API 额度                                                               | 面向新 Cloud 用户的一次性 OpenAI 旧版赠额                                                                                                              | 仅出现在没有网关额度的实例上                                                                          |

给网关额度充值不会增加 Assistant 额度；使用 n8n Assistant 也不会消耗你的网关额度余额。

## 数据处理

当节点使用网关额度运行时，n8n 会通过自己的网关、以 n8n 自己的服务商账号把请求发送给服务商。服务商收到的是请求内容（例如你发送给模型的提示词或发送给解析器的文本），而不是你的身份或 n8n 账号信息。关于 n8n 如何处理你的数据，请参阅[隐私](https://docs.n8n.io/privacy-and-security/)与 n8n 服务条款。

## 相关资源

* [使用 n8n Cloud](/deploy/use-n8n-cloud/)
* [先免费试用再选择套餐](/deploy/use-n8n-cloud/start-your-free-trial/)
* [使用 Cloud 控制台](/deploy/use-n8n-cloud/use-the-cloud-console/)
* [更新你的版本](/deploy/use-n8n-cloud/update-your-version/)
* [配置 Cloud](/deploy/use-n8n-cloud/configure-cloud/)
* [Assistant 额度](/deploy/use-n8n-cloud/assistant-credits/)
* [了解并发](/deploy/use-n8n-cloud/understand-concurrency/)
* [下载工作流](/deploy/use-n8n-cloud/download-workflows/)
* [使用网关额度](/build/understand-workflows/use-gateway-credits/)：在节点上选择网关额度，并找到受支持的节点。
* [服务定价页](https://app.n8n.cloud/service-pricing)：所有受支持服务和模型的当前费率。
