---
title: "GitHub Trigger"
---


了解如何在 n8n 中使用 GitHub Trigger 节点。参考技术文档，把 GitHub Trigger 节点集成到你的工作流中。

[GitHub](https://github.com/) 使用 Git 为软件开发和版本控制提供托管服务。它为每个项目提供 Git 的分布式版本控制与源码管理（SCM）功能、访问控制，以及错误跟踪、功能请求、任务管理和 Wiki 等多项协作功能。

:::note
**凭据**

本节点的身份验证信息参见 [GitHub 凭据文档](/integrations/builtin/credentials/github/)。
:::

:::note
**示例与模板**

帮助你上手的用法示例和模板，参见 n8n 的 [GitHub Trigger 集成](https://n8n.io/integrations/github-trigger/) 页面。
:::

## 节点参数

### Resource

选择节点在何处监听事件：

* **Repository**：从一个仓库接收事件。选择 **Repository Owner** 和 **Repository Name**。
* **Organization**：接收组织中每个仓库的事件。选择 **Organization**。

:::note
**功能可用性**

**Organization** 资源自 n8n 2.50.0 起可用。
:::

发布工作流时，n8n 会在仓库或组织上创建一个带签名密钥（signing secret）的 Webhook。GitHub 用该密钥对每个事件进行签名，节点会拒绝没有有效签名的事件。

要创建该 Webhook，凭据所用的 GitHub 账户需要以下权限：

* **Repository**：仓库的管理员访问权限。个人访问令牌（classic）需要 `repo` 或 `admin:repo_hook` 作用域（scope）。
* **Organization**：组织的所有者。个人访问令牌（classic）需要 `admin:org_hook` 作用域。细粒度令牌或 GitHub App 需要具有读写权限的组织权限 **Webhooks**。

:::caution
**事件量**

组织级 Webhook 会为组织中的每个仓库发送所选事件。例如，**Workflow run** 会为组织中的每次 GitHub Actions 运行启动一次执行。请只选择你需要的事件。
:::

## 事件 <a id="events"></a>

* Branch protection configuration
* Branch protection rule
* Check run
* Check suite
* Code scanning alert
* Commit comment
* Create
* Custom property values
* Delete
* Dependabot alert
* Deploy key
* Deployment
* Deployment status
* Discussion
* Discussion comment
* Fork
* GitHub app authorization
* Gollum
* Installation
* Installation repositories
* Issue comment
* Issue dependencies
* Issue relates to
* Issues
* Label
* Marketplace purchase
* Member
* Membership
* Meta
* Milestone
* Org block
* Organization
* Package
* Page build
* Project
* Project card
* Project column
* Public
* Pull request
* Pull request review
* Pull request review comment
* Pull request review thread
* Push
* Registry package
* Release
* Repository
* Repository advisory
* Repository import
* Repository ruleset
* Repository vulnerability alert
* Secret scanning alert
* Secret scanning alert location
* Secret scanning scan
* Security advisory
* Security and analysis
* Star
* Status
* Sub issues
* Team
* Team add
* Watch
* Workflow job
* Workflow run

**Membership**、**Org block**、**Organization** 和 **Team** 事件仅在 **Resource** 为 **Organization** 时触发。

## 相关资源 <a id="related-resources"></a>

n8n 为 GitHub 提供了一个应用节点。更多信息参见 [GitHub 节点文档](/integrations/builtin/app-nodes/n8n-nodes-base-github/)。

在 n8n 网站上查看[示例工作流和相关内容](https://n8n.io/integrations/github-trigger/)。

GitHub API 的详细信息参见 [GitHub 的文档](https://docs.github.com/en/rest)。
