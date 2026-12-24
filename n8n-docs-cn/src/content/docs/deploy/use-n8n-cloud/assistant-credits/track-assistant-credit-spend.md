---
title: "追踪 Assistant 额度消耗"
description: "在 n8n Cloud 控制台和 n8n Assistant 面板中监控你的 Assistant 额度余额、消耗、消耗最多的用户和充值历史。"
---


在 n8n Cloud 控制台和 n8n Assistant 面板中监控你的 Assistant 额度余额、消耗、消耗最多的用户和充值历史。

n8n Cloud 控制台的 **Assistant 额度**页面显示你的 [Assistant 额度](/deploy/use-n8n-cloud/assistant-credits/)余额、随时间的消耗、消耗最多的用户和充值历史。打开方式：进入 [Cloud 控制台](/deploy/use-n8n-cloud/use-the-cloud-console/)，在侧边栏选择 **Assistant 额度**；也可以在 **概览**（Overview）页面中，选择 Assistant 余额旁边的 **管理**（Manage）。

你也可以在编辑器中通过 n8n Assistant 面板查看余额。

## 余额

余额卡片显示你可用的额度数量，分为两部分：

* **包含额度**：本月包含额度还剩多少，以及重置日期。
* **额外额度**：购买的额外额度还剩多少。额外额度可逐月结转，直到过期。

免费试用期间，卡片显示试用额度还剩多少。

状态标签显示 n8n Assistant 当前正在使用哪种额度：

* **在包含额度内**（Within included）：n8n Assistant 正在使用你的包含额度。
* **正在使用额外额度**（Using extra credits）：你的包含额度已用完，n8n Assistant 正在使用额外额度。
* **已暂停——无额外额度**（Paused — no extra credits）：两种额度都已用完，n8n Assistant 会保持暂停，直到你充值或包含额度重置。

如果你是付费套餐上的实例所有者，可以直接在这里充值。详情参阅[充值 Assistant 额度](/deploy/use-n8n-cloud/assistant-credits/top-up-assistant-credits/)。

## 消耗

消耗图表显示你的实例在过去 24 小时、7 天或 30 天使用的额度数量，并把用量拆分为包含额度和额外额度两部分，让你看出自己超出每月额度的频率。

如果你每月都要使用额外额度，可以对比一下充值费用与升级到更高套餐获得的额度。请参阅 [n8n 套餐与定价](https://n8n.io/pricing/)。

## 消耗最多的用户

实例上的所有人共享同一份 Assistant 额度余额。消耗最多的用户卡片按占总用量的百分比显示哪些用户使用额度最多，其余用户则归入 **其他用户**（Other users）。

## 充值历史

充值历史列出所有计入你余额的额外额度，包括手动充值和自动充值。每条记录显示金额、日期以及这些额度的过期时间。

## 在编辑器中查看余额

在编辑器中，打开 n8n Assistant 面板的额度菜单，可以看到：

* 实例剩余的额度数量，包含额度和额外额度都计入其中。
* 当前对话到目前为止消耗的额度数量。

当余额降到 10% 或更低时，聊天输入框上方的横幅会提醒你额度即将用尽。你可以关闭这个横幅，下次余额再次越过该阈值时会重新出现。

余额用完时，n8n Assistant 会显示 **你已用完 AI 额度**（You've run out of AI credits），并且你无法再发送新消息。如何获取更多额度请参阅[Assistant 额度用尽时](/deploy/use-n8n-cloud/assistant-credits/#assistant-额度用尽时)。

## 相关资源

* [Assistant 额度](/deploy/use-n8n-cloud/assistant-credits/)
* [充值 Assistant 额度](/deploy/use-n8n-cloud/assistant-credits/top-up-assistant-credits/)
* [追踪网关额度消耗](/deploy/use-n8n-cloud/gateway-credits/track-gateway-credit-spend/)
