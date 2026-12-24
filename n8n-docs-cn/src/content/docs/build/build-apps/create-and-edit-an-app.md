---
title: "创建和编辑应用"
description: "向 n8n Assistant 描述你想要的应用来创建它，审核方案、批准它要连接的资源，并在预览中测试应用。"
---


向 n8n Assistant 描述你想要的应用来创建它，审核方案、批准它要连接的资源，并在预览中测试应用。

你通过与 n8n Assistant 聊天来创建和修改应用，然后在应用的**预览**（Preview）标签页中测试它。

:::note
**功能可用性**

应用在以下套餐上可用：

* **n8n Cloud**：Starter、Pro
* **自托管**：所有版本

应用在 n8n Cloud 企业版上不可用。应用自 n8n 3.7.0 起可用。在自托管 n8n 上，需要实例管理员[设置应用](/deploy/host-n8n/configure-n8n/set-up-apps/)。在 n8n Cloud 上，应用正在逐步推出，你的实例中可能还看不到。
:::

:::note
**预览状态**

应用目前处于预览（Preview）阶段，未来版本可能发生变化。请避免在生产环境中依赖它。预览阶段的含义请参见[了解功能可用性](/administer/understand-feature-availability/#feature-maturity-preview-ga-deprecated-and-removed)。
:::

:::note
**企业版能力支持有限**

应用对企业版能力的支持有限。它部分支持以下企业版能力：

* **SSO**
* **RBAC 与项目范围限定**
* **队列模式与多 main**

其他企业版能力要么不适用于应用，要么应用尚不支持。完整的企业版能力列表请参见[了解功能可用性](/administer/understand-feature-availability/#enterprise-capabilities)。
:::

## 创建应用之前

要创建或编辑应用，你需要：

* 能访问 [n8n Assistant](/build/ways-of-building-workflows/n8n-assistant/)。每个应用都由 n8n Assistant 编写和构建。
* 一个允许你创建和编辑应用的项目角色，例如项目管理员或编辑者。在你的个人项目中，你始终可以创建应用。

开始之前，先确定应用归属哪个项目。应用只能使用自己项目中的工作流、数据表和智能体，而且只有能访问该项目的人才能打开它。

## 创建应用

1. 打开**概览**（Overview）页面或某个项目，然后选择**应用**（Apps）标签页。
2. 选择**创建应用**（Create app）。你也可以在侧边菜单中选择 **+**，再选择**新建应用**（New app）。n8n 会打开 n8n Assistant，并带上提示词 **Build an app with workflows, data tables and agents**（用工作流、数据表和智能体构建一个应用）。
3. 描述你想要的应用。说明人们应当看到什么、能做什么，以及它应当使用哪些工作流、数据表或智能体。你也可以从建议中起步，例如 **One dashboard for my numbers**（我的数据仪表盘）或 **Collect leads with a form**（用表单收集线索）。
4. 回答 Assistant 提出的任何问题。
5. 在**审核应用方案**（Review the app plan）卡片中审核方案：
   * **应用标题**（App title）：应用的名称。你可以在这里修改。
   * **连接**（Connections）：应用将要使用的工作流、数据表和智能体。每一项会标记为 **Existing**（已有，表示它已在你的项目中）或 **To be created**（待创建，表示 Assistant 会替你构建）。
   * 要修改方案，请在文本框中描述你想要的内容，例如"移除智能体"或"把合计显示在顶部"。
6. 选择**开始构建**（Start building）。n8n 会创建应用，Assistant 开始构建。

Assistant 会分阶段构建应用。它先创建布局，然后创建所有需要新建的工作流、数据表或智能体，把它们连接到应用，并用真实数据填充应用。预览会在每个阶段结束后更新。

### 提示词示例

一个具体的提示词能带来更好的第一版，也能减少来回修改的轮次：

```
Build a tracker for our support requests. List the requests from the Support
requests data table, with filters for status and priority. Let me open a
request, change its status, and assign it to someone on the team. When I mark
a request as resolved, run the "Notify customer" workflow. Add a summary page
that shows how many requests are open for each priority.
```

## 批准应用使用的资源

在 Assistant 把某个工作流、数据表或智能体连接到你的应用之前，它会征求你的批准。请求会写明资源和权限，例如"给应用访问数据表 'Leads' 的权限（读取、插入）"。

* **允许一次**（Allow once）：现在连接这个资源。
* **始终允许**（Always allow）：现在连接这个资源，并且在本次会话中对同一个应用、资源和权限不再询问。如果 Assistant 之后在同一个资源上申请更多权限，例如除了读取还要删除，它会再次询问你。
* **拒绝**（Deny）：不连接该资源。Assistant 不会重试，会继续在没有它的情况下工作。

只批准应用需要的权限。能打开应用的所有人都可以使用其连接所允许的内容。各项权限的作用请参见[连接工作流、数据表和智能体](/build/build-apps/connect-workflows-data-tables-and-agents/)。

## 编辑应用

要修改应用，请从**应用**标签页打开它。n8n 会在 n8n Assistant 聊天旁边打开该应用。描述你想要的修改，Assistant 会更新并重新构建应用。

要指向应用的某个具体部位：

1. 在**预览**标签页中，选择**选择**（Select）。
2. 在预览中选中那个元素。n8n 会把它加入聊天。
3. 描述要修改它的什么地方，例如"把这个按钮改成红色"或"让这个表格按日期排序"。

每次修改都会创建应用的一个新版本。在你再次发布之前，修改不会到达正在使用已发布应用的人。参见[发布和共享应用](/build/build-apps/publish-and-share-an-app/)。

## 在预览中测试应用

**预览**标签页显示你应用的最新版本，包括你尚未发布的修改。预览使用你真实的工作流、数据表和智能体，因此你在其中执行的操作会产生真实效果，例如插入行或发送邮件。

使用工具栏可以在不同条件下检查应用：

| 控件             | 作用                                                   |
| ------------------- | -------------------------------------------------------------- |
| **屏幕尺寸**（Screen size）     | 以 **Desktop**（桌面）、**Tablet**（平板）或 **Mobile**（移动）宽度显示应用。 |
| **主题**（Theme）           | 以 **Light**（浅色）或 **Dark**（深色）主题显示应用。              |
| **重新加载预览**（Reload preview）  | 重新加载应用。                                               |
| **在新标签页中打开**（Open in new tab） | 在单独的浏览器标签页中打开预览。                   |

### 新版本运行前先确认

预览以你的身份运行应用，因此它可以利用你的权限运行工作流和智能体、修改数据表。当你第一次打开应用的某个版本时，n8n 会在加载前要求你确认 **Run {name}?**（运行 {name}？）。选择**运行应用**（Run app）继续。

对于由你自己的 Assistant 聊天创建的版本，n8n 不会询问。当版本来自其他人（例如一位编辑过该应用的同事）时，它才会询问。

### 谁可以使用预览

只有能编辑应用的人才能预览它。项目查看者可以打开已发布的应用，但在**预览**标签页中会看到 **You can't preview this app**（你无法预览这个应用）。

## 构建失败时

如果 n8n 无法构建你的应用某个版本，预览会显示 **App build failed**（应用构建失败）。请让 n8n Assistant 修复它，例如"构建失败了，请修复"。如果构建连续失败三次，Assistant 会停下来并告诉你哪里出了问题，你可以据此调整你的请求。

构建失败不影响已发布的应用。人们会继续使用最后一次发布的版本。

## 相关资源

* [构建应用](/build/build-apps/)
* [连接工作流、数据表和智能体](/build/build-apps/connect-workflows-data-tables-and-agents/)
* [发布和共享应用](/build/build-apps/publish-and-share-an-app/)
* [应用限制与故障排查](/build/build-apps/app-limits-and-troubleshooting/)
* [使用 n8n Assistant](/build/ways-of-building-workflows/n8n-assistant/)

