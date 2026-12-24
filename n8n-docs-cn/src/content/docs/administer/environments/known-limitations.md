---
title: "已知限制"
description: "预览阶段环境尚不支持的功能，以及每项限制的变通办法。"
---


预览阶段环境尚不支持的功能，以及每项限制的变通办法。

环境目前处于预览（Preview）阶段，n8n 正在积极改进和扩展它们。下面这些限制很多都是暂时的。每一条都尽可能给出了变通办法。

:::note
**功能可用性**

环境在以下套餐可用：

* **n8n Cloud：**企业版
* **自托管：**企业版

环境自 n8n 2.47.0 起可用。本页介绍的是环境（Environments），而不是当前默认的源码管理功能[环境（Classic）](/administer/use-source-control-and-environments/)。
:::

:::note
**预览状态**

环境目前处于预览（Preview）阶段，未来版本可能发生变化。在为生产实例配置之前，请先在测试实例上试用。关于预览阶段的含义，参见[了解功能可用性](/administer/understand-feature-availability/#feature-maturity-preview-ga-deprecated-and-removed)。
:::

## 企业就绪程度

环境的**企业就绪程度有限**。它们尚不支持以下 Enterprise 能力：

* **多主模式**（multi-main）：环境不支持[多主（multi-main）部署](/deploy/host-n8n/configure-n8n/scaling/enable-queue-mode/#multi-main-setup)。支持已在计划中。
* **日志流**：晋升、应用和审查事件不会到达[日志流](/administer/observe-and-log/stream-logs-to-external-systems/)目的地。支持已在计划中。
* **公共 API**：公共 API 和 CLI 可以读取晋升审查，但还不能批准它们。支持已在计划中。
* **外部密钥**：提供方访问令牌不能来自[外部密钥保险库](/administer/manage-credentials/use-external-secret-stores/)。支持已在计划中。

## 跨项目依赖

工作流可以使用其项目之外的资源：来自其他团队项目的子工作流，以及其他项目拥有并共享给它们的凭据。数据表和项目变量始终只属于一个项目。

* **来自其他项目的子工作流：**项目晋升只会引用它们，因此它们必须已存在于目标实例上。
* **由其他项目拥有的凭据：**项目晋升会包含它们，但项目应用只有在它们已以相同 ID 存在于目标实例上（例如来自之前对其所属项目的一次应用）且已共享给该项目时才能使用。如果它们缺失，Apply 会阻塞，而且你无法在**阻碍项**里创建它们。

**变通办法**：先晋升并应用拥有共享资源的那个项目，或者使用实例晋升加实例应用，它们会包含所有团队项目。实例应用会覆盖目标实例上的所有团队项目，所以请先阅读[实例应用](/administer/environments/apply-changes/#instance-apply)。个人项目拥有的凭据永远不会随晋升传输。晋升之前，请先在源实例上把它们移到团队项目里。

## 在项目之间移动工作流和文件夹

项目晋升和项目应用无法把工作流或文件夹从一个项目移动到另一个项目。项目内部的移动没有问题。项目晋升和项目应用对移动的支持已在计划中。

**变通办法**：使用实例晋升加实例应用。它们会把目标实例上已有的工作流和文件夹移动到分支中存放它们的那个项目里，工作流因此能保留其 ID、版本历史和执行记录。实例应用会覆盖目标实例上的所有团队项目，所以请先阅读[实例应用](/administer/environments/apply-changes/#instance-apply)。

## 项目专属的环境

环境目前覆盖整个实例。针对单个项目的环境已在计划中。

## 支持的 Git 提供方

环境目前有两种提供方类型：Generic Git 和 GitLab。专门的 GitHub 和 Bitbucket 提供方已在计划中。

**变通办法**：用 [Generic Git](/administer/environments/git-based-promotion/generic-git/) 连接 GitHub、Bitbucket 和其他 Git 托管服务。晋升审查在那里暂不可用。

## 智能体支持

晋升和应用暂不包含智能体（AI agent）。支持正在开发中。

## 个人项目

晋升和应用只覆盖团队项目。

**变通办法**：把你想晋升的工作流移到一个团队项目里。

## 工作流描述

晋升不包含工作流的描述。

**变通办法**：在目标实例上更新描述。

## 晋升没有工作流的项目

项目晋升至少需要一个工作流，因此你无法单独晋升一个空项目。

**变通办法**：使用实例晋升，它会包含所有团队项目。然后，在目标实例上[从环境添加缺失的项目](/administer/environments/apply-changes/#add-missing-projects)。

## 选择依赖项

n8n 会包含所选工作流用到的每一个凭据、变量、数据表和标签，个人项目拥有的凭据除外。你无法自行挑选依赖项，也无法单独晋升一个凭据、变量、数据表或标签。自主选择依赖项已在计划中。

**变通办法**：晋升一个用到它们的工作流。

## 凭据设置

晋升不包含凭据是否与所有用户和项目共享，以及每个用户是否各自连接自己的账户。

**变通办法**：在目标实例上编辑该凭据，重新设置这些选项。

## 更新进行中的晋升审查

n8n 无法向进行中的晋升审查推送变更。例如，如果审查者在 GitLab 上请求修改，新的晋升无法把这些修改加进该审查。从 n8n 向进行中的晋升审查推送变更已在计划中。

**变通办法**：在**收件箱**中选择**关闭审查**来关闭该审查，在 GitLab 上关闭该合并请求，然后再次晋升以发起新的审查。n8n 暂时不会替你关闭 GitLab 上的合并请求。

## 特性分支名称

n8n 将特性分支命名为 `n8n-promotion/<timestamp>`。你还无法自定义名称。自定义分支名称已在计划中。

## 晋升审查状态

当你打开**收件箱**时，n8n 才会从 Git 托管服务更新晋升审查的状态。在那之前，Git 托管服务上的变化不会出现在 n8n 里。

## GitLab 批准规则

n8n 用同一个 GitLab 令牌发起和批准合并请求。如果 GitLab 批准规则禁止作者批准自己发起的合并请求，就会阻塞**批准并合并**。

**变通办法**：调整批准规则，或在 GitLab 上执行合并。参见[晋升审查](/administer/environments/promotion-reviews/#n8n-acts-as-the-tokens-user)。

## 相关资源

* [环境](/administer/environments/)
* [规划你的环境](/administer/environments/plan-your-environments/)
* [你的第一次晋升](/administer/environments/first-promotion/)
* [晋升变更](/administer/environments/promote-changes/)
* [应用变更](/administer/environments/apply-changes/)
* [晋升审查](/administer/environments/promotion-reviews/)
* [晋升权限](/administer/environments/promotion-permissions/)
* [基于 Git 的晋升](/administer/environments/git-based-promotion/)
* [从环境（Classic）升级](/administer/environments/upgrade-from-environments-classic/)
