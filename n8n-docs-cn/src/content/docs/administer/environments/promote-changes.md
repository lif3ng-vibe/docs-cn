---
title: "晋升变更"
description: "把变更从一个项目或整个 n8n 实例晋升到该实例晋升变更的目标环境。"
---


把变更从一个项目或整个 n8n 实例晋升到该实例晋升变更的目标环境。

晋升把工作流及其依赖从你的实例发送到你晋升到的环境。你可以从一个项目晋升选定的工作流，也可以晋升实例上的所有项目。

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

开始之前，先添加本实例要晋升变更到的环境。参见[规划你的环境](/administer/environments/plan-your-environments/)。

## 项目晋升

项目晋升把你在某个团队项目中选定的变更发送出去。项目管理员和编辑员可以执行它，你也可以把 `promotions:promote` 授予自定义项目角色。参见[晋升权限](/administer/environments/promotion-permissions/)。

1. 打开一个团队项目。项目名称旁边会有一个带向上箭头的徽标，显示待晋升变更的数量。
2. 选择该徽标，会打开**待晋升的变更**页面。
3. 选择要晋升的工作流。n8n 会一并包含它们的依赖项，例如凭据、变量、数据表和标签。
4. 检查变更。每个资源都会显示变化类型，例如**新增**、**修改**、**重命名**、**移动**、**归档**或**删除**。要直观地比较工作流，选择**显示差异**。差异查看器会并排显示画布的**之前**与**之后**，其中**之前**是环境的分支，**之后**是本实例。
5. 选择**晋升 N 项变更**。
6. 可选：输入**提交信息**。留空时，n8n 会自动生成一条。
7. 选择**晋升**。

如果页面打开期间你编辑了工作流，请先选择**刷新**再晋升，让页面显示你的最新变更。

来自其他项目的子工作流只会被引用而不会被包含，因此它们必须已存在于目标实例上。参见[跨项目依赖](/administer/environments/known-limitations/#cross-project-dependencies)。

n8n 绝不会把凭据密钥、数据表行或执行数据写入仓库。凭据传输的是其 ID、名称、类型和使用表达式的字段。变量会连同其取值一起传输。变量只是一个名称加一个取值，因此与凭据不同，它没有 n8n 可以刻意略去的密钥部分。请把密钥放在凭据里，不要放在变量里。

晋升标记为**已删除**的工作流会把它从分支中移除，应用时会在目标实例上删除它。已归档的工作流保持归档状态。

## 实例晋升

实例晋升发送所有团队项目，并覆盖分支上的项目内容以匹配实例。个人项目不包含在内。只有实例所有者和管理员可以执行实例晋升。

1. 进入**实例设置** > **环境**。
2. 在**晋升变更到**下的环境旁，选择**晋升**。
3. 可选：输入**提交信息**。留空时，n8n 会自动生成一条。
4. 选择**晋升**。

## 变更去向哪里

环境的设置决定 n8n 如何处理这些变更：

* **直接提交**：n8n 直接提交到环境的分支。
* **特性分支**：n8n 把变更推送到一个基于环境分支创建、名为 `n8n-promotion/<timestamp>` 的特性分支。由某人在 Git 托管服务上合并它。
* **特性分支加晋升审查**：n8n 还会发起一次晋升审查。使用 GitLab 时，它就是一个合并请求。参见[晋升审查](/administer/environments/promotion-reviews/)。

n8n 把提交作者设为你的 n8n 名称和邮箱。Git 托管服务会把推送和合并请求记录在提供方所用的账户或令牌之下。

## 什么会阻塞晋升

### 工作流或文件夹被移到了另一个项目

项目晋升无法在项目之间移动工作流或文件夹。n8n 会列出该条目和两个项目的名称。请改用实例晋升。项目内部的移动没有问题，移动到个人项目则不受支持。参见[在项目之间移动工作流和文件夹](/administer/environments/known-limitations/#moving-workflows-and-folders-between-projects)。

### 个人项目中的工作流

如果某个工作流引用了个人项目中的工作流（例如子工作流或错误工作流），实例晋升会失败。n8n 会显示"**工作流依赖未包含在包中，导出已中止**"。把被引用的工作流移到团队项目里，或移除该引用，然后再次晋升。参见[个人项目](/administer/environments/known-limitations/#personal-projects)。

## 相关资源

* [环境](/administer/environments/)
* [规划你的环境](/administer/environments/plan-your-environments/)
* [你的第一次晋升](/administer/environments/first-promotion/)
* [应用变更](/administer/environments/apply-changes/)
* [晋升审查](/administer/environments/promotion-reviews/)
* [晋升权限](/administer/environments/promotion-permissions/)
* [基于 Git 的晋升](/administer/environments/git-based-promotion/)
* [已知限制](/administer/environments/known-limitations/)
* [从环境（Classic）升级](/administer/environments/upgrade-from-environments-classic/)
