---
title: "保护生产实例"
description: "阻止人们在 UI 中修改只做应用的实例，例如生产实例。"
---


阻止人们在 UI 中修改只做应用的实例，例如生产实例。

在只应用变更的实例（例如生产实例）上，在**实例设置** > **环境**中开启**受保护实例**。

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

**受保护实例**会阻止大多数工作流和配置修改，同时允许下列操作。请在运行线上工作流的实例上使用它。

## 受保护实例会阻止什么

* 创建、编辑、重命名、移动或删除工作流、文件夹、变量、数据表、智能体和应用。
* 创建凭据和项目。
* 手动运行工作流。编辑器会显示"此工作流位于受保护实例上，因此无法编辑或手动运行"。已发布的工作流仍会由其触发器运行。
* 更改数据表的列。

## 人们仍然可以做什么

* 编辑已有的凭据和变量取值，删除或移动已有的凭据。
* 编辑和删除已有的项目。
* 添加、编辑和删除数据表的行，以及向已有数据表导入 CSV 文件。
* 在解决 Apply 阻碍项时创建缺失的凭据和变量。
* 从他们应用来源的环境添加缺失的项目。
* 在工作流编辑器中发布和取消发布工作流。工作流列表会隐藏这些操作。
* 晋升和应用。

## 受保护实例上的数据表

晋升和应用不会复制数据表的行，因此请在实例本身上添加数据。你可以：

* 在数据表 UI 中添加和编辑行。
* 当工作流由其触发器运行时，用[**Data table 节点**](/integrations/builtin/core-nodes/n8n-nodes-base-datatable/)从已发布的工作流写入行。
* 使用公共 API。

你无法在 UI 中创建数据表或更改它的列。晋升只会包含被晋升的工作流或智能体按 ID 引用的数据表。请在源实例上创建或修改数据表，晋升一个用到它的工作流，然后在受保护实例上应用。删除列或更改列类型需要在应用时确认。

## 公共 API

**受保护实例**还会在后端阻止手动运行、数据表结构变更和 MCP 写入工具。公共 API 仍允许大多数资源变更，包括数据表结构和晋升。例外是 `POST /api/v1/source-control/push`，它会被阻止。请用 API 密钥作用域和角色来控制谁能通过 API 更改什么。

## 环境（Classic）

环境（Classic）使用同一个设置。开启或关闭会同时作用于两者。在 Classic 中，受保护实例会阻止在 UI 和 API 中推送，并允许拉取。在 Classic 中断开 Git 会把**受保护实例**关闭。

## 相关资源

* [环境](/administer/environments/)
* [规划你的环境](/administer/environments/plan-your-environments/)
* [你的第一次晋升](/administer/environments/first-promotion/)
* [晋升变更](/administer/environments/promote-changes/)
* [应用变更](/administer/environments/apply-changes/)
* [晋升审查](/administer/environments/promotion-reviews/)
* [晋升权限](/administer/environments/promotion-permissions/)
* [基于 Git 的晋升](/administer/environments/git-based-promotion/)
* [已知限制](/administer/environments/known-limitations/)
* [从环境（Classic）升级](/administer/environments/upgrade-from-environments-classic/)
