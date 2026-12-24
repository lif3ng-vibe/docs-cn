---
title: "构建应用"
description: "用 n8n Assistant 构建仪表盘、表单、跟踪器等 Web 应用。应用以你的工作流、数据表和智能体作为后端。"
---


用 n8n Assistant 构建仪表盘、表单、跟踪器等 Web 应用。应用以你的工作流、数据表和智能体作为后端。

n8n 应用是一个小型 Web 应用，例如仪表盘、表单或跟踪器，由 n8n Assistant 为你构建，项目中的人可以在浏览器里打开它。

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

## 用应用可以构建什么

当你想在已经用 n8n 搭好的工作之上，给人们一个简单的界面时，就使用应用。例如：

* 一个展示销量、注册数或数据表中其他数字的仪表盘。
* 一个线索表单，把每条线索保存到数据表，并运行一个工作流发送跟进邮件。
* 一个聊天页面，让人们在上面与你的某个智能体对话。
* 一份逾期发票清单，带一个运行工作流发送催款提醒的按钮。

## 应用如何工作

你通过与 [n8n Assistant](/build/ways-of-building-workflows/n8n-assistant/) 聊天来构建应用。你描述想要什么，审核 Assistant 给出的方案，然后 Assistant 编写并构建应用。你不需要自己写代码。应用依赖 n8n Assistant，因此只在 Assistant 可用的地方可用。

应用自身没有逻辑或存储。它通过**连接**（connection）使用同一项目中的资源，把 n8n 当作自己的后端：

| 连接     | 应用能做什么                                                                 |
| -------------- | ----------------------------------------------------------------------------------- |
| **工作流**（Workflow）   | 运行工作流并展示其结果。                                               |
| **数据表**（Data table） | 读取、插入、更新或删除行，取决于应用拥有的权限。     |
| **智能体**（Agent）      | 与智能体聊天，还可以选择向每位访客展示其自己的历史对话。 |

当有人使用应用时，n8n 首先检查他们能否打开它。随后，所连接的工作流和数据表会以项目的凭据运行，而不是该人自己的凭据。每个人与所连接智能体的对话都是各自独立的。每个应用属于一个项目，并且只能连接该项目中的工作流、数据表和智能体。

## 草稿、预览与已发布应用

对应用代码或连接的每次修改都会创建一个新版本。你在处理应用时，可以在**预览**（Preview）标签页中测试最新版本。只有你发布之后，人们才能看到这个应用；此后的修改在他们那里不会生效，直到你再次发布。

## 谁可以打开应用

人们在应用自己的网址上打开已发布的应用，并用他们的 n8n 账号登录。没有公开应用。只有这些人可以打开一个应用：

* 应用所在项目中、其角色允许查看应用的成员。
* 实例所有者和管理员。

要让更多人使用某个应用，请把他们加入应用所在的项目。在你的个人项目中，只有你本人以及实例所有者和管理员可以打开应用。

## 本节内容

* [创建和编辑应用](/build/build-apps/create-and-edit-an-app/)：用 n8n Assistant 构建应用、修改应用，并在预览中测试。
* [连接工作流、数据表和智能体](/build/build-apps/connect-workflows-data-tables-and-agents/)：应用可以使用项目中的哪些内容，以及每种所连接资源的条件。
* [发布和共享应用](/build/build-apps/publish-and-share-an-app/)：发布应用、管理其版本和地址、控制谁能打开它，以及删除它。
* [应用限制与故障排查](/build/build-apps/app-limits-and-troubleshooting/)：适用于应用的各种限制，以及常见错误的修复方法。

## 相关资源

* [构建](/build/readme/)
* [构建并管理智能体](/build/build-and-manage-agents/)
* [使用 n8n Assistant](/build/ways-of-building-workflows/n8n-assistant/)
* [数据表](/build/work-with-data/data-tables/)
* [保存和发布工作流](/build/understand-workflows/save-and-publish-workflows/)

