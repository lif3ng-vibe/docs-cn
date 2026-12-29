---
title: "在 n8n 中使用 Git"
description: "n8n 中的 Git 概念与限制。"
---


n8n 中的 Git 概念与限制。

n8n 使用 Git 提供源码管理。要使用该功能，了解一些基本的 Git 概念会有帮助。n8n 并未实现全部 Git 功能：不要把 n8n 的源码管理当成完整的版本控制。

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

:::note
**刚接触 Git 和源码管理**？

如果你是 Git 新手，不必紧张。使用 n8n 不需要专门学 Git，本文会解释你需要的概念。不过，设置源码管理确实需要一些 Git 知识，因为这涉及在你的 Git 提供方那里操作。
:::

:::note
**已经熟悉 Git 和源码管理**？

如果你熟悉 Git，请不要指望行为完全一致。尤其要注意：n8n 的源码管理不支持 pull request 式的审查与合并流程，除非你在 n8n 之外的 Git 提供方里做这件事。
:::

本页介绍 n8n 中用到的 Git 概念和术语，但不覆盖搭建和管理仓库所需的全部内容。执行[设置](/administer/use-source-control-and-environments/set-up-source-control/)的人应当对 Git 和自己的 Git 托管平台有一定了解。

:::note
**这只是简要介绍**

Git 是个复杂的话题。本节只简要介绍在 n8n 中使用环境时需要的关键术语。想深入学习 Git，参见 [GitHub | Git and GitHub learning resources](https://docs.github.com/en/get-started/quickstart/git-and-github-learning-resources)。
:::

## Git 概览 <a id="git-overview"></a>

[Git](https://git-scm.com/) 是一个用于管理、跟踪文档的多个版本并进行协作的工具。它是 [GitHub](https://github.com/) 和 [GitLab](https://about.gitlab.com/) 这类广泛使用的平台的基础。

## 分支：一个项目的多份副本 <a id="branches-multiple-copies-of-a-project"></a>

Git 使用分支让文档的多份副本并行存在。每个分支都有自己的版本。常见模式是设一个 main 分支，每个想为项目做贡献的人都在自己的分支（副本）上工作；完成后，他们的分支会被合并回 main 分支。

![一条 main 分支，以及从它分叉出的两个分支，各自在不同的位置合并回 main](/img/W5jaC5wbmc-simple-git-branch.png)

## 本地与远程：在你的机器与 Git 提供方之间移动工作 <a id="local-and-remote-moving-work-between-your-machine-and-a-git-provider"></a>

使用 Git 的常见模式是：在自己电脑上安装 Git，同时使用 GitHub 这类 Git 提供方在云端操作 Git。实际上，你在 GitHub 上有一个 Git 仓库（项目），并在本地机器上操作它的副本。

n8n 的源码管理采用了这种模式：你在自己的 n8n 实例上处理工作流，但把它们发送到你的 Git 提供方去存储。

## 推送、拉取与提交 <a id="push-pull-and-commit"></a>

n8n 使用三个关键的 Git 流程：

* **推送（Push）**：把工作从你的实例发送到 Git。这会把你的工作流和标签，以及凭据存根和变量存根的副本保存到 Git。你可以选择保存哪些工作流。
* **拉取（Pull）**：从 Git 获取工作流、标签和变量并载入 n8n。你需要为刷新条目中包含的凭据存根或变量存根填好值。<br>

  <div data-gb-custom-block data-tag="hint" data-style="warning" class="hint hint-warning"><p><strong>拉取会覆盖你的工作</strong></p><p>如果你在 n8n 中修改了某个工作流，必须在拉取之前把更改推送到 Git。拉取时，任何没有存入 Git 的更改都会被覆盖。</p></div>
* **提交（Commit）**：n8n 中的提交就是一次向 Git 推送工作。在 n8n 里，提交和推送同时发生。

n8n 如何与 Git 交互的详细信息参见 [推送与拉取](/administer/use-source-control-and-environments/push-and-pull-changes/)。

## 相关资源

* [使用源码管理与环境](/administer/use-source-control-and-environments/)
* [了解源码管理](/administer/use-source-control-and-environments/understand-source-control/)
* [使用环境](/administer/use-source-control-and-environments/work-with-environments/)
* [选择分支模式](/administer/use-source-control-and-environments/choose-branching-patterns/)
* [设置源码管理](/administer/use-source-control-and-environments/set-up-source-control/)
* [推送与拉取更改](/administer/use-source-control-and-environments/push-and-pull-changes/)
* [比较版本](/administer/use-source-control-and-environments/compare-versions/)
* [在环境之间迁移工作](/administer/use-source-control-and-environments/move-work-between-environments/)
* [通过 public API 以编程方式使用环境](/administer/use-source-control-and-environments/use-environments-via-api/)
* [教程：使用源码管理创建环境](/administer/use-source-control-and-environments/tutorial-create-environments-with-source-control/)
