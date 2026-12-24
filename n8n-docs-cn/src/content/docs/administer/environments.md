---
title: "环境"
description: "通过环境（environments）将工作流及其依赖从开发推进到生产。"
---


通过环境（environments）将工作流及其依赖从开发推进到生产。

环境让你能把工作流和其他 n8n 资源（例如凭据、变量和数据表）沿着发布流程的各个步骤（例如开发和生产）推进。你在一个实例上构建并测试变更，然后把它们晋升（promotion）到下一个步骤。

:::note
**功能可用性**

环境在以下套餐可用：

* **n8n Cloud：**企业版
* **自托管：**企业版

环境自 n8n 2.47.0 起可用。本页介绍的是环境（Environments），而不是当前默认的源码管理功能[环境（Classic）](/administer/use-source-control-and-environments/)。

实例所有者和管理员负责设置环境，并执行实例级的晋升和应用操作。从 n8n 3.8.0 起，项目管理员和编辑员可以在自己的项目里晋升、应用和审查变更，你也可以把这些操作授予自定义项目角色。参见[晋升权限](/administer/environments/promotion-permissions/)。
:::

:::note
**预览状态**

环境目前处于预览（Preview）阶段，未来版本可能发生变化。在为生产实例配置之前，请先在测试实例上试用。关于预览阶段的含义，参见[了解功能可用性](/administer/understand-feature-availability/#feature-maturity-preview-ga-deprecated-and-removed)。
:::

:::note
**企业就绪程度有限**

环境的**企业就绪程度有限**。它们尚未支持的 Enterprise 能力参见[企业就绪程度](/administer/environments/known-limitations/#enterprise-readiness)。
:::

## 为什么要用环境

把环境分开，你就能在不影响生产中正在运行的工作流的情况下修改工作流。一种常见配置：

* **开发：**构建和修改工作流。
* **生产：**运行线上工作流。

## 环境如何工作

![变更流向：开发实例、可选的审查、Production 环境的 Git 分支，然后到达生产实例](/img/cmtzLnBuZw-environments-how-it-works.png)

变更通过环境在实例之间流动：

1. 在开发实例上，你把变更晋升到 Production 环境。
2. 可选：在变更到达环境之前，有人在[晋升审查](/administer/environments/promotion-reviews/)中批准这些变更。
3. 在生产实例上，你应用来自 Production 环境的变更。

采用基于 Git 的晋升时，晋升操作会把变更提交到 Production 环境的 Git 分支。

## 概念

### 环境

从概念上讲，环境就是发布流程中的一个步骤，以及运行该步骤的实例，例如预发布（staging）实例或生产实例。你把变更晋升到下一个环境，由该环境的实例来应用它们。

从技术上讲，采用基于 Git 的晋升时，被晋升的变更会先待在远程 Git 仓库的一个分支里，直到实例应用它们。在执行晋升的实例上，晋升环境配置指向该仓库和分支，并定义变更如何到达该分支，例如推送特性分支或创建合并请求（merge request）。在执行应用的实例上，应用环境配置指向同一个仓库和分支。

### 晋升与应用

晋升和应用是两个晋升动作：

* **晋升**把变更从你的实例发送到一个环境。
* **应用**把变更从一个环境带入你的实例。

执行晋升的实例是源实例，执行应用的实例是目标实例。

你可以在两个层级进行晋升或应用：

* **项目：**晋升或应用一个团队项目。你可以选择要包含哪些变更。
* **实例：**晋升或应用实例上的所有团队项目。

:::caution
实例级应用会覆盖实例上的所有团队项目以匹配环境。它还会删除环境中不存在的项目。
:::

### 晋升的内容

工作流是晋升的基本单元。当你选择工作流时，n8n 会一并包含它们的依赖项：凭据、变量、数据表和标签。n8n 绝不会把凭据密钥、数据表行或执行数据写入仓库。变量会连同其取值一起传输。

晋升和应用使用 [n8n 包](/build/manage-workflows/n8n-packages/)来导出和导入内容。要了解实例上的"应用变更"具体做什么，参见[应用变更](/administer/environments/apply-changes/#what-apply-changes-on-the-instance)。

### 晋升模型

晋升模型描述变更如何在环境之间流转。n8n 目前支持基于 Git 的晋升，即变更通过 Git 仓库流转。其他模型（例如直接从一个实例晋升到另一个实例）后续可能推出。参见[基于 Git 的晋升](/administer/environments/git-based-promotion/)。

### 提供方

提供方（provider）保存 n8n 连接和认证 Git 托管服务所需的细节，例如访问令牌或 SSH 密钥。多个环境可以共用同一个提供方。你选择的 Git 提供方类型决定了你能获得哪些额外功能，例如列出该提供方可访问的仓库和分支。

## 环境与环境（Classic）

n8n 有两个版本的这个功能：

* **环境**（即这些页面）：处于预览阶段，自 n8n 2.47.0 起可用。变更通过晋升和应用在实例之间流动。
* [**环境（Classic）**](/administer/use-source-control-and-environments/)：当前默认版本。变更通过向 Git 推送和从 Git 拉取来流动。

一个实例只能使用其中一种。要比较两者并进行切换，参见[从环境（Classic）升级](/administer/environments/upgrade-from-environments-classic/)。

## 本节内容

* [规划你的环境](/administer/environments/plan-your-environments/)：选择实例与环境之间如何连接。
* [你的第一次晋升](/administer/environments/first-promotion/)：第一次把你的工作带到新的目标实例。
* [晋升变更](/administer/environments/promote-changes/)：把一个项目或整个实例发送到一个环境。
* [应用变更](/administer/environments/apply-changes/)：把变更从环境带入一个项目或整个实例。
* [保护生产实例](/administer/environments/protect-a-production-instance/)：限制只在应用端使用的实例上于 UI 中进行的修改。
* [晋升审查](/administer/environments/promotion-reviews/)：在被晋升的变更到达环境分支之前进行批准。
* [晋升权限](/administer/environments/promotion-permissions/)：谁可以晋升、应用和批准变更，以及可以分配给项目角色的晋升范围。
* [基于 Git 的晋升](/administer/environments/git-based-promotion/)：环境如何使用 Git，以及支持的 Git 提供方。
* [已知限制](/administer/environments/known-limitations/)：环境尚未支持的功能及变通办法。
* [从环境（Classic）升级](/administer/environments/upgrade-from-environments-classic/)：比较两个版本、迁移你的实例，以及切换回去。

## 相关资源

* [Administer](/administer/readme/)
* [设置权限与角色](/administer/manage-users-and-access/set-permissions-and-roles-rbac/)
* [n8n 包](/build/manage-workflows/n8n-packages/)
