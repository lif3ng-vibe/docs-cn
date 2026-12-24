---
title: "使用 Cloud 控制台"
description: "如何打开 n8n Cloud 控制台并熟悉它的布局——实例所有者在这里管理自己的 n8n Cloud 实例、套餐和额度。"
---


如何打开 n8n Cloud 控制台并熟悉它的布局——实例所有者在这里管理自己的 n8n Cloud 实例、套餐和额度。

n8n Cloud 控制台位于 [app.n8n.cloud](https://app.n8n.cloud)，实例所有者在这里管理自己的 n8n Cloud 实例、套餐、账单和额度。

只有实例所有者能打开 Cloud 控制台。实例上的其他用户在 n8n 编辑器中工作，无法访问控制台。

## Cloud 控制台中的页面

Cloud 控制台的左侧边栏包含以下页面：

* **概览**（Overview）：实例状态，并提供进入编辑器的 **打开实例**（Open instance）按钮。还会显示你的套餐、执行用量、各类额度余额、n8n 版本、最新备份和最近活动。
* **实例设置**（Instance settings）：更改 n8n 版本、发布通道、更新节奏和维护窗口；设置时区和要保存的执行；开启或关闭网关额度和经过验证的社区节点。你也可以在这里重启实例、删除账号。
* **Assistant 额度**：查看并充值用于支付 n8n Assistant 的 [Assistant 额度](/deploy/use-n8n-cloud/assistant-credits/)。
* **网关额度**：查看并充值用于支付工作流中 AI 模型和服务的[网关额度](/deploy/use-n8n-cloud/gateway-credits/)。
* **账单**（Billing）：查看当前套餐、更改或取消套餐、更改付款方式，并查看交易记录。
* **导出**（Export）：从备份[下载你的工作流](/deploy/use-n8n-cloud/download-workflows/)。

只有当实例支持相应功能时，**Assistant 额度**和 **网关额度**页面才会出现。

侧边栏底部的 **帮助与资源**（Help & resources）提供帮助中心、文档、社区论坛和工作流模板的链接。

## 从 n8n 打开 Cloud 控制台

1. 以实例所有者身份登录你的 n8n 实例。
2. 在左侧菜单底部选择你的姓名或头像，然后选择 **Cloud 控制台**（Cloud console）。n8n 会打开 Cloud 控制台。

## 通过魔法链接打开 Cloud 控制台

你可以使用发送到你邮箱的魔法链接（magic link）登录 Cloud 控制台。即使实例处于离线状态（例如无法启动），这个方法也有效。

1. 访问 [app.n8n.cloud/magic-link](https://app.n8n.cloud/magic-link)。
2. 在 **实例所有者邮箱**（Instance owner email）中填写实例所有者账号的邮箱地址。
3. 选择 **发送魔法链接**（Send magic link）。
4. 打开 n8n 发来的邮件，选择其中的链接完成登录。

在 [app.n8n.cloud](https://app.n8n.cloud) 登录页上，你也可以选择 **Don't know your instance name?**（不记得实例名称？），再选择 **Sign in to the Cloud console**（登录 Cloud 控制台），到达同一个页面。

## 重启实例

如果实例离线或没有响应，可以在 Cloud 控制台中重启：

1. 打开 Cloud 控制台，选择 **实例设置**（Instance settings）。
2. 在页面顶部的实例状态旁选择 **重启**（Restart）。
3. 选择 **重启实例**（Restart instance）确认。

重启完成前实例处于离线状态，所有正在运行的执行都会停止。

## 相关资源

* [使用 n8n Cloud](/deploy/use-n8n-cloud/)
* [先免费试用再选择套餐](/deploy/use-n8n-cloud/start-your-free-trial/)
* [更新你的版本](/deploy/use-n8n-cloud/update-your-version/)
* [配置 Cloud](/deploy/use-n8n-cloud/configure-cloud/)
* [网关额度](/deploy/use-n8n-cloud/gateway-credits/)
* [Assistant 额度](/deploy/use-n8n-cloud/assistant-credits/)
* [了解并发](/deploy/use-n8n-cloud/understand-concurrency/)
* [下载工作流](/deploy/use-n8n-cloud/download-workflows/)
