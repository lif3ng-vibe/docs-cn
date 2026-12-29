---
title: "设置你的时区"
description: "如何在 n8n Cloud 上设置时区。"
---


如何在 n8n Cloud 上设置时区。

你可以更改 n8n 实例的时区。这会影响[定时触发器](/integrations/builtin/core-nodes/n8n-nodes-base-scheduletrigger/)（Schedule Trigger）和[日期与时间](/integrations/builtin/core-nodes/n8n-nodes-base-datetime/)（Date & Time）节点。用户可以在[工作流设置](/build/manage-workflows/configure-workflow-settings/)中为单个工作流配置时区。

更改实例时区的步骤：

1. 打开 [n8n Cloud 控制台](/deploy/use-n8n-cloud/use-the-cloud-console/)，选择 **实例设置**（Instance settings）。
2. 在 **运行时**（Runtime）部分，从 **时区**（Time zone）下拉框中选择你想要的时区，支持输入关键字搜索列表。
3. 在页面底部的栏中选择 **保存并重启**（Save and restart）。实例会重启以应用变更，重启完成前处于离线状态。

## 相关资源

* [配置 Cloud](/deploy/use-n8n-cloud/configure-cloud/)
* [查找你的 IP 地址](/deploy/use-n8n-cloud/configure-cloud/find-your-ip-addresses/)
* [管理你的数据](/deploy/use-n8n-cloud/configure-cloud/manage-your-data/)
* [更改实例所有权或用户名](/deploy/use-n8n-cloud/configure-cloud/change-instance-ownership-or-username/)
