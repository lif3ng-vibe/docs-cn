---
title: "使用环境"
description: "了解 n8n 中环境背后的概念。"
---


了解 n8n 中环境背后的概念。

n8n 的环境（经典版）让你在开发实例中修改和测试工作流，而不影响生产环境：每个环境就是一个连接到某个 Git 分支的 n8n 实例。

:::note
**功能可用性**

环境（经典版）可用于：

* **n8n Cloud**：企业版
* **自托管**：Business、企业版

环境（经典版）自 n8n 1.1.0 起可用。
:::

:::note
**新版本已推出**

这些页面介绍的是环境（经典版）。新版本参见 [环境](/administer/environments/)。环境自 n8n 2.47.0 起在 n8n Cloud 企业版和自托管企业版上可用。环境目前处于 Preview 阶段，未来版本可能变化。要对比两个版本并升级实例，参见 [从环境（经典版）升级](/administer/environments/upgrade-from-environments-classic/)。
:::

n8n 的环境功能构建在版本控制软件 Git 之上。本文档帮助你了解：

* 环境的用途。
* 环境在 n8n 中如何运作。

## 环境：是什么、为什么 <a id="environments-what-and-why"></a>

在软件开发中，环境是围绕代码的全部基础设施与工具，包括运行软件的工具，以及这些工具的具体配置。想更深入地了解软件开发中的环境，参见 [Codecademy | Environments](https://www.codecademy.com/article/environments)。

n8n 中的低代码开发与此类似。n8n 是你构建和运行工作流的地方。你的实例可能有特定的配置：在 Cloud 上，配置由 n8n 决定；在自托管实例上，则有大量[配置选项](/deploy/host-n8n/configure-n8n/basic-configuration/)可供调整。你自己也可能改过实例的设置。n8n 加上你实例的特定配置和设置，就构成了你的工作流运行所处的环境。

拥有多个环境有不少好处。一种常见模式是为开发和生产设置不同的环境：

* 开发：开展工作并做出修改。
* 生产：线上运行的环境。

这样的设置让你可以修改工作流，而不破坏正在使用的工作流。

## n8n 中的环境 <a id="environments-in-n8n"></a>

在 n8n 中，环境由两部分组成：一个 n8n 实例和一个 Git 分支：

* n8n 实例是你构建和运行工作流的地方。
* Git 分支存储工作流的副本，以及标签、变量存根和凭据存根。

n8n 不会把凭据和变量值同步到 Git。你在设置新实例时必须手动配置凭据和变量值。更多信息参见 [推送与拉取 | 什么会被提交](/administer/use-source-control-and-environments/push-and-pull-changes/#what-gets-committed)。

如何在环境之间复制工作，取决于你的分支和 n8n 实例配置：

* 多实例、单分支：你可以从一个实例推送到 Git 分支，再把工作拉取到另一个实例。
* 多实例、多分支：你需要在 Git 提供商处创建 pull request 并合并。例如，如果你有开发、测试和生产分支，各自连接一个实例，就需要把开发分支合并到测试分支，才能让开发实例的工作在测试实例上可用。更多信息（包括部分自动化这一过程的步骤）参见 [在环境之间迁移工作](/administer/use-source-control-and-environments/move-work-between-environments/)。

要了解推送与拉取工作的详细指引，参见 [推送与拉取](/administer/use-source-control-and-environments/push-and-pull-changes/)。

参见 [设置源码管理](/administer/use-source-control-and-environments/set-up-source-control/) 进一步了解如何把 n8n 实例连接到 Git，或按照 [教程：使用源码管理创建环境](/administer/use-source-control-and-environments/tutorial-create-environments-with-source-control/)，用 n8n 推荐的配置之一搭建你的环境。

## 相关资源

* [使用源码管理与环境](/administer/use-source-control-and-environments/)
* [了解源码管理](/administer/use-source-control-and-environments/understand-source-control/)
* [在 n8n 中使用 Git](/administer/use-source-control-and-environments/use-git-in-n8n/)
* [选择分支模式](/administer/use-source-control-and-environments/choose-branching-patterns/)
* [设置源码管理](/administer/use-source-control-and-environments/set-up-source-control/)
* [推送与拉取更改](/administer/use-source-control-and-environments/push-and-pull-changes/)
* [比较版本](/administer/use-source-control-and-environments/compare-versions/)
* [在环境之间迁移工作](/administer/use-source-control-and-environments/move-work-between-environments/)
* [通过 public API 以编程方式使用环境](/administer/use-source-control-and-environments/use-environments-via-api/)
* [教程：使用源码管理创建环境](/administer/use-source-control-and-environments/tutorial-create-environments-with-source-control/)
