---
title: "规划你的环境"
description: "在配置环境之前，先确定 n8n 实例、环境和 Git 分支之间如何连接。"
---


在配置环境之前，先确定 n8n 实例、环境和 Git 分支之间如何连接。

在动手配置之前，先决定哪些实例晋升变更、哪些实例应用变更，以及每个环境对应哪个仓库和分支。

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

## 实例与环境的关系

每个实例都属于一个环境，并向下一个环境晋升。你在每个实例上分别配置，位置在**实例设置** > **环境**，最多可配置两个环境配置项：

* **应用：**该实例所属的环境。实例从这个环境应用变更。
* **晋升：**下一个环境。实例把变更晋升到这个环境。

采用[基于 Git 的晋升](/administer/environments/git-based-promotion/)时，每个环境配置使用一个提供方、一个仓库和一个分支。它们不必在方向之间或实例之间保持一致，多个配置也可以共用一个提供方。一个实例可以从一个仓库应用变更、向另一个仓库晋升变更，或者使用同一个仓库的不同分支。一旦变更进入某实例应用来源的那个分支，无论是由 n8n 直接提交，还是有人合并进去，这些变更就会到达该实例。要在变更到达分支之前进行批准，可配合 GitLab 使用[晋升审查](/administer/environments/promotion-reviews/)。

按发布流程中的步骤为每个环境命名，例如 Staging 或 Production。下面的模式是常见配置，但不是唯一选择。

## 开发与生产

![开发实例向 Production 环境晋升，生产实例从该环境应用变更](/img/Byb2QucG5n-environments-dev-prod.png)

当一个团队在一个实例上构建、在另一个实例上运行工作流时，使用这种模式。

| 实例        | 晋升变更到                                       | 从哪里应用变更                                   |
| ----------- | ------------------------------------------------ | ------------------------------------------------ |
| 开发        | Production：仓库 `acme/n8n`，分支 `main` | 无                                             |
| 生产        | 无                                             | Production：仓库 `acme/n8n`，分支 `main` |

在开发实例上，添加一个 Production 晋升环境配置。在生产实例上，添加一个 Production 应用环境配置，指向相同的仓库和分支。

## 开发、预发布与生产

![预发布实例从 Staging 环境应用变更，并向 Production 环境晋升](/img/HJvZC5wbmc-environments-dev-staging-prod.png)

当变更在到达生产之前需要先在预发布（staging）实例上测试时，使用这种模式。预发布实例有两个环境：它从 Staging 应用变更，并向 Production 晋升变更。

| 实例        | 晋升变更到                | 从哪里应用变更            |
| ----------- | ------------------------- | ------------------------- |
| 开发        | Staging：分支 `staging` | 无                      |
| 预发布      | Production：分支 `main` | Staging：分支 `staging` |
| 生产        | 无                      | Production：分支 `main` |

在开发实例上，添加一个 Staging 晋升环境配置。在预发布实例上，添加一个 Staging 应用环境配置和一个 Production 晋升环境配置。在生产实例上，添加一个 Production 应用环境配置。同一环境的环境配置指向相同的仓库和分支。

Staging 和 Production 可以是同一个仓库里的两个分支（如上表所示），也可以是两个仓库中的分支。如果预发布和生产由不同团队负责，或者它们在你的 Git 托管服务上需要不同的访问规则，就使用两个仓库。

## 设置新的目标实例

要第一次把你的工作带到新的目标实例，请遵循[你的第一次晋升](/administer/environments/first-promotion/)。如果你的实例使用环境（Classic），请遵循[从环境（Classic）迁移](/administer/environments/upgrade-from-environments-classic/#migrate-from-environments-classic)。

## 保护只做应用的实例

在只应用变更的实例（例如生产实例）上开启**受保护实例**。参见[保护生产实例](/administer/environments/protect-a-production-instance/)。

## 相关资源

* [环境](/administer/environments/)
* [你的第一次晋升](/administer/environments/first-promotion/)
* [保护生产实例](/administer/environments/protect-a-production-instance/)
* [晋升变更](/administer/environments/promote-changes/)
* [应用变更](/administer/environments/apply-changes/)
* [晋升审查](/administer/environments/promotion-reviews/)
* [基于 Git 的晋升](/administer/environments/git-based-promotion/)
* [已知限制](/administer/environments/known-limitations/)
* [从环境（Classic）升级](/administer/environments/upgrade-from-environments-classic/)
