---
title: "你的第一次晋升"
description: "第一次把你的工作从源实例带到新的目标实例。"
---


第一次把你的工作从源实例带到新的目标实例。

把你的工作从源实例（例如开发）第一次带到目标实例（例如生产）。

如果你的实例使用的是环境（Classic），请先阅读[从环境（Classic）迁移](/administer/environments/upgrade-from-environments-classic/#migrate-from-environments-classic)。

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

## 晋升与应用

1. 在源实例上，添加你要晋升到的环境。参见[规划你的环境](/administer/environments/plan-your-environments/)。
2. 在目标实例上，添加你要从中应用的环境，使用与源端环境相同的仓库和分支。
3. 把你的工作带过来，可以一次性完成，也可以逐个项目进行：

   * **一次性完成：**在源端执行一次[实例晋升](/administer/environments/promote-changes/#instance-promote)。它会发送所有团队项目。在目标端执行一次[实例应用](/administer/environments/apply-changes/#instance-apply)。它会创建所有团队项目，并处理好项目之间的依赖。
   * **逐个项目：**在源端执行一次实例晋升，或在每个项目里执行一次[项目晋升](/administer/environments/promote-changes/#project-promote)。没有工作流的项目需要实例晋升，参见[晋升没有工作流的项目](/administer/environments/known-limitations/#promoting-projects-without-workflows)。在目标端，先[添加所有缺失的项目](/administer/environments/apply-changes/#add-missing-projects)，然后在每个项目里执行一次[项目应用](/administer/environments/apply-changes/#project-apply)。从被其他项目依赖的项目开始，例如包含共享子工作流或凭据的项目。

   如果环境会推送特性分支或发起晋升审查，请先合并特性分支，或批准并合并审查，然后再应用。当 n8n 提示时，创建目标实例上尚不存在的凭据和变量。如果目标实例上已有内容，请先阅读[应用到已有内容的实例](#应用到已有内容的实例)。
4. 发布你要运行的工作流。由 Apply 创建的工作流以未发布状态到达。
5. [保护目标实例](/administer/environments/protect-a-production-instance/)。

保持源实例和目标实例使用相同的 n8n 版本。

个人项目不会被晋升。开始之前，请把团队项目要用到的工作流和凭据从个人项目移入团队项目。

### 应用到已有内容的实例

Apply 按 ID 匹配项目、工作流、凭据和数据表。你在目标实例上手动创建的内容与源端的 ID 不同，即使名称一致，Apply 也会把源端的内容新建在旁边。

应用层级决定了分支上没有的内容会如何处理：

* **项目应用：**只改动你在某个项目中选定的及其依赖的工作流，从不删除项目。用它来保留目标实例上的内容。如果某个项目还不在目标实例上，实例所有者或管理员会先[从环境添加它](/administer/environments/apply-changes/#add-missing-projects)，位置在**实例设置** > **环境**里实例级**应用**按钮旁边，这样它会沿用源端的 ID。手动创建的项目会得到不同的 ID，Apply 无法匹配到它。从被其他项目依赖的项目开始，例如包含共享子工作流或凭据的项目。参见[跨项目依赖](/administer/environments/known-limitations/#cross-project-dependencies)。
* **实例应用：**让所有团队项目与分支一致。在你确认后，它会删除分支上不存在的项目，例如手动创建的项目。

:::caution
实例应用无法撤销。它把环境的分支当作团队项目的事实来源。它会删除分支上不存在的项目（连同其中的所有内容，例如凭据和数据表行），也会删除分支上不存在的工作流，即使是保留的项目里也不例外。只有在从源端执行过实例晋升之后，或备份目标实例之后才运行实例应用。在新的目标实例上，请在大家开始工作之前先执行实例应用。
:::

## 相关资源

* [环境](/administer/environments/)
* [规划你的环境](/administer/environments/plan-your-environments/)
* [晋升变更](/administer/environments/promote-changes/)
* [应用变更](/administer/environments/apply-changes/)
* [保护生产实例](/administer/environments/protect-a-production-instance/)
* [基于 Git 的晋升](/administer/environments/git-based-promotion/)
* [已知限制](/administer/environments/known-limitations/)
* [从环境（Classic）升级](/administer/environments/upgrade-from-environments-classic/)
