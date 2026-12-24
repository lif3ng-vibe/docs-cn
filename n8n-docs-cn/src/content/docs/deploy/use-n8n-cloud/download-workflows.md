---
title: "下载工作流"
description: "如何在 n8n Cloud 控制台中从 n8n Cloud 备份下载工作流。"
---


如何在 n8n Cloud 控制台中从 n8n Cloud 备份下载工作流。

n8n Cloud 实例所有者可以在 [n8n Cloud 控制台](/deploy/use-n8n-cloud/use-the-cloud-console/)中从 n8n Cloud 备份下载自己的工作流。备份由 n8n 自动创建，只包含工作流，绝不包含凭据。

## 如何下载工作流 <a id="how-to-download-workflows"></a>

1. 打开 [Cloud 控制台](/deploy/use-n8n-cloud/use-the-cloud-console/)。
2. 在侧边栏中选择 **导出**（Export）。n8n 会打开 **数据导出**（Data export）页面。
3. 在 **工作流备份**（Workflow backups）下，用 **备份**（Backup）下拉框选择要导出的备份。如果只有一个备份，n8n 会直接显示它，而不出现下拉框。
4. 选择 **下载工作流**（Download workflows）。导出内容会在新标签页中打开。

**概览**（Overview）页面上的 **最新备份**（Latest backup）卡片会显示 n8n 最近一次创建备份的时间。选择该卡片上的 **下载**（Download）即可进入 **导出**（Export）页面。

如果你的实例是新建的，或已长时间离线，可能还没有任何备份。此时 **导出**（Export）页面会显示 **No backups available yet**（尚无可用备份）。

对于由 n8n 托管在 PostgreSQL 上的实例，工作流导出功能尚未开放。这类实例的 **导出**（Export）页面会显示 **Export is unavailable for this instance**（此实例无法导出），并提供一个链接用于创建支持工单，由 n8n 支持团队为你导出工作流。

## 免费试用结束后的工作流访问 <a id="accessing-workflows-after-your-free-trial"></a>

免费试用结束后，你有 **90 天**时间下载自己的工作流。超过期限后，所有工作流将被**永久删除**，且无法恢复。

## 相关资源

* [使用 n8n Cloud](/deploy/use-n8n-cloud/)
* [先免费试用再选择套餐](/deploy/use-n8n-cloud/start-your-free-trial/)
* [使用 Cloud 控制台](/deploy/use-n8n-cloud/use-the-cloud-console/)
* [更新你的版本](/deploy/use-n8n-cloud/update-your-version/)
* [配置 Cloud](/deploy/use-n8n-cloud/configure-cloud/)
* [网关额度](/deploy/use-n8n-cloud/gateway-credits/)
* [Assistant 额度](/deploy/use-n8n-cloud/assistant-credits/)
* [了解并发](/deploy/use-n8n-cloud/understand-concurrency/)
