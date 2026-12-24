---
title: "更新你的版本"
description: "如何在 Cloud 上更新 n8n 版本。"
---


如何在 Cloud 上更新 n8n 版本。

n8n 建议你让 Cloud 版本保持最新。在 n8n Cloud 控制台的 **实例设置**（Instance settings）中的 **更新**（Updates）部分，你可以选择实例运行的 n8n 版本，并控制自动更新的时机和方式。各版本的变更内容请查看[发布说明](/changelog/readme/)。

:::note
只有实例所有者可以更改这些设置。如果你没有更新 n8n Cloud 的权限，请联系你的实例所有者。
:::

打开设置的步骤：

1. 打开 [Cloud 控制台](/deploy/use-n8n-cloud/use-the-cloud-console/)。
2. 在侧边栏选择 **实例设置**（Instance settings）**。更新**（Updates）部分位于页面顶部。

更改设置后，页面底部会出现一个栏，显示未保存变更的数量：

* 如果你更改了 n8n 版本，请选择 **保存并重启**（Save and restart）。实例会重启，期间有一到两分钟不可用。
* 如果你只更改了发布通道、更新节奏或维护窗口，请选择 **保存**（Save）。这些设置无需重启即可生效。

选择 **全部放弃**（Discard all）可撤销未保存的变更。

## n8n 版本

**n8n 版本**（n8n version）下拉框设定实例运行的版本。更改前想对比各版本，请选择 **打开变更日志**（Open changelog）。

更改版本的步骤：

1. 从 **n8n 版本**（n8n version）下拉框中选择一个版本。
2. 选择 **保存并重启**（Save and restart）。
3. 如果新版本是大版本，或需要执行数据库迁移，n8n 会要求你确认。阅读警告后选择 **更新并重启**（Update and restart）。这类更新无法回退到之前的版本。

## 发布通道

发布通道（release track）决定你的实例跟随哪条 n8n 发布流。两条通道都经过 n8n 测试，区别在于新版本多快到达你的实例，以及每个版本在到达之前已在生产环境运行了多久：

* **Beta**：新版本一就绪就推送。想第一时间试用最新功能就选 Beta。
* **Stable**：同一版本更晚、经过更多验证的补丁，在 Beta 通道上运行一段时间后裁出。n8n 建议所有关键业务负载使用 Stable。

你可以随时在两条通道之间切换。n8n 版本和功能可用性如何随发布通道变化，请参阅[了解功能可用性](/administer/understand-feature-availability/#feature-availability-by-n8n-version)。

## 更新节奏

更新节奏（update cadence）决定 n8n 多久把你的实例升级到较新的构建。无论你选择哪种节奏，n8n 都会至少每两周升级一次所有实例，确保安全修复覆盖所有用户：

* **每 2 周**：n8n 大约每两周升级一次你的实例。适合大多数实例。
* **每个新版本**：每个新版本发布即升级，平均每天一个版本。适合尝鲜新功能。

## 维护窗口

维护窗口（maintenance window）决定 n8n 可以在什么时间应用升级，帮你减少中断。每次升级需要一到两分钟的停机时间。时间使用实例所在时区，具体见该设置的说明。

* **任意时间**：升级一就绪 n8n 就应用。
* **选择窗口**：n8n 只在你设置的 **开始时间**（Start time）和 **结束时间**（End time）之间应用升级。

## 相关资源

* [使用 n8n Cloud](/deploy/use-n8n-cloud/)
* [先免费试用再选择套餐](/deploy/use-n8n-cloud/start-your-free-trial/)
* [使用 Cloud 控制台](/deploy/use-n8n-cloud/use-the-cloud-console/)
* [配置 Cloud](/deploy/use-n8n-cloud/configure-cloud/)
* [网关额度](/deploy/use-n8n-cloud/gateway-credits/)
* [Assistant 额度](/deploy/use-n8n-cloud/assistant-credits/)
* [了解并发](/deploy/use-n8n-cloud/understand-concurrency/)
* [下载工作流](/deploy/use-n8n-cloud/download-workflows/)
