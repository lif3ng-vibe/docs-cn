---
title: "使用网关额度"
description: "在 n8n 工作流中用网关额度（Gateway credits）运行 AI 模型和第三方服务，无需自行配置凭据。"
---


在 n8n 工作流中用网关额度（Gateway credits）运行 AI 模型和第三方服务，无需自行配置凭据。

借助网关额度，你可以在工作流中运行受支持的 AI 模型和第三方服务，而无需注册服务商账号或配置[凭据](/build/understand-workflows/create-and-edit-credentials/)。n8n 会通过自己的网关转发请求，并从实例预充值的额度余额中扣费。计费方式详见[网关额度](/deploy/use-n8n-cloud/gateway-credits/)。

网关额度不能用于支付 [n8n Assistant](/build/ways-of-building-workflows/n8n-assistant/)，后者使用独立的 [Assistant 额度](/deploy/use-n8n-cloud/assistant-credits/)。

:::note
**功能可用性**

网关额度在以下版本可用：

* **n8n Cloud**：Starter、Pro

n8n Cloud 企业版（Enterprise）和自托管 n8n 不提供此功能。网关额度自 n8n 2.36.0 起可用。免费试用包含网关额度，但在升级到付费套餐前无法充值。
:::

## 在节点上使用网关额度

在受支持的节点上，凭据字段会同时提供网关额度和你自己的凭据：

1. 打开节点设置。
2. 在凭据字段中选择**使用网关额度**（Use Gateway credits）。该选项会显示你的剩余余额。
3. 像平常一样配置节点的其余部分，然后运行它。

这就是全部配置：无需注册服务商，无需 API 密钥。n8n 会按[服务定价页面](https://app.n8n.cloud/service-pricing)上的费率，从你的余额中扣除每次请求的费用。

如果你想改用自己的账号，请选择**使用我自己的凭据**（Use my own credential），然后选择或创建一个凭据。你可以按节点分别选择，所以同一个工作流可以在一个节点上用网关额度、在另一个节点上用自己的凭据。

## 查找受支持的节点

节点面板会突出显示哪些内容可以用网关额度运行：

* AI 模型和工具列表顶部的**包含于 n8n**（Included in n8n）分区会列出受支持的节点，分区标题中还会显示你的剩余余额。
* 受支持的节点会在搜索结果中显示额度标签。

标签和分区标题会显示**网关额度**（Gateway credits）或**免费额度**（Free credits），取决于你是否已经充值过。

受支持的服务和模型目录会不断扩充。最新列表请查看[服务定价页面](https://app.n8n.cloud/service-pricing)。

## 不受支持的操作

有些节点只对其中一部分功能支持网关额度。当你在这样的节点上使用网关额度时，n8n 会隐藏不受支持的操作。如果该节点在你切换到网关额度时已选中某个不受支持的操作，n8n 会保留该操作并显示警告。如果你需要的是不受支持的操作，请把这个节点切换为**使用我自己的凭据**。

## 余额用尽时

当实例余额降为零时，使用网关额度的节点会执行失败。实例所有者可以[充值余额](/deploy/use-n8n-cloud/gateway-credits/top-up-gateway-credits/)或设置自动充值，还可以在 n8n Cloud 控制台中[按模型或工作流跟踪消费](/deploy/use-n8n-cloud/gateway-credits/track-gateway-credit-spend/)。你也可以随时把受影响的节点切换回自己的凭据。

## 网关额度与你自己的 API 密钥的对比

两种方式运行的节点完全相同，区别在于配置、计费和覆盖范围：

|                  | 网关额度                                                                                                                       | 你自己的 API 密钥                                                                            |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| 配置            | 无需配置：选择即可运行                                                                                                                  | 注册服务商账号、生成密钥、添加凭据                                  |
| 计费          | 一个预充值余额覆盖所有受支持服务，由 n8n 统一计费                                                                      | 每个服务商单独计费，费率与条款由服务商决定                                   |
| 覆盖范围         | 仅限受支持的服务和模型                                                                                                    | n8n 集成的任何服务或模型，同时沿用你自己的套餐的速率限制和功能 |
| 消费可见性 | n8n 中一个按模型和工作流划分的[消费视图](/deploy/use-n8n-cloud/gateway-credits/track-gateway-credit-spend/) | 各服务商自己的控制台                                                                |

你可以随时在两种方式之间切换某个节点，无需重建工作流。

## 在实例上控制网关额度

实例所有者可以为一个实例上的所有人关闭网关额度：

1. 打开 [Cloud 控制台](/deploy/use-n8n-cloud/use-the-cloud-console/)并选择**实例设置**（Instance settings）。
2. 在**运行时**（Runtime）分区中，关闭**网关额度**（Gateway credits）。
3. 在页面底部的栏中选择**保存并重启**（Save and restart）。实例会重启以应用更改，并在重启完成前处于离线状态。

关闭后，网关额度选项不会出现在该实例上任何人的节点中。

## 相关资源

* [理解工作流](/build/understand-workflows/)
* [创建并运行工作流](/build/understand-workflows/create-and-run-workflows/)
* [保存并发布工作流](/build/understand-workflows/save-and-publish-workflows/)
* [创建并编辑凭据](/build/understand-workflows/create-and-edit-credentials/)
* [工作流组件](/build/understand-workflows/workflow-components/)
* [理解执行](/build/understand-workflows/understand-executions/)
