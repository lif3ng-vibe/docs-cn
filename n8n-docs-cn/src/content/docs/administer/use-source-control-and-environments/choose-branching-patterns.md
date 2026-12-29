---
title: "选择分支模式"
description: "了解使用源码管理时，n8n 实例与 Git 分支之间可能的各种对应关系。"
---


了解使用源码管理时，n8n 实例与 Git 分支之间可能的各种对应关系。

n8n 实例与 Git 分支之间的关系很灵活，你可以根据需要搭建不同的结构。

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
**建议：不要向同一个 n8n 实例既推送又拉取**

你可以把工作从实例推送到分支，再拉取到同一个实例。n8n 不建议这样做。为了降低合并冲突和覆盖工作的风险，请尽量建立工作单向流动的流程：要么只流向 Git，要么只来自 Git，不要两者兼有。
:::

## 多实例、多分支 <a id="multiple-instances-multiple-branches"></a>

这种模式使用多个 n8n 实例，每个实例连接到自己的分支。

你可以用这种模式搭建环境。例如，创建开发和生产两个 n8n 实例，把它们分别连接到各自的分支。把工作从开发实例推送到它的分支，发起一次 pull request 把工作移动到生产分支，然后拉取到生产实例。

这种模式的优势：

* 多了一层保护，避免变更误入生产环境。你必须先在 GitHub 上发起 pull request，才能在环境之间复制工作。
* 支持两个以上的实例。

缺点是在环境之间复制工作需要更多手动步骤。

![开发和生产两个 n8n 实例，各自位于自己的 Git 分支上，两个分支之间有一条 pull request](/img/Wx0aS5wbmc-vc-multi-multi.png)

## 多实例、单分支 <a id="multiple-instances-one-branch"></a>

如果你希望所有地方使用相同的工作流、标签和变量，但要在不同的 n8n 实例中使用它们，就使用这种模式。

你可以用这种模式搭建环境。例如，创建开发和生产两个 n8n 实例，把两者连接到同一个分支。从开发实例推送工作，再拉取到生产实例。

在测试新版 n8n 时，这种模式也很有用：你可以用新版本创建一个新的 n8n 实例，把它连接到 Git 分支进行测试，而生产实例保持在旧版本上，直到你确信升级安全。

这种模式的优势是：当你从一个实例推送时，其他环境立刻就能拿到工作。

缺点是：

* 如果误推送，工作有可能进入你的生产实例。如果你[使用 GitHub Action 自动拉取](/administer/use-source-control-and-environments/tutorial-create-environments-with-source-control/#optional-use-a-github-action-to-automate-pulls)到生产环境，就必须使用多实例多分支模式，或者格外小心，绝不推送不想进入生产的工作。
* 对同一个实例既推送又拉取可能导致数据丢失，因为执行这些操作时更改会被覆盖。你应该建立流程，确保内容单向流动。

![开发和生产两个 n8n 实例都连接到同一个 Git 分支](/img/1vbmUucG5n-vc-multi-one.png)

## 单实例、多分支 <a id="one-instance-multiple-branches"></a>

实例所有者可以更改实例连接哪个 Git 分支。这种场景下的完整结构很可能是[多实例、多分支](#multiple-instances-multiple-branches)模式，只是由一个实例在分支之间切换。

这适用于审查工作。例如，不同的用户可以在各自的实例上工作并推送到自己的分支；审查者则在审查实例中工作，通过切换分支来加载不同用户的工作。

:::note
**不会清理**

切换分支时，n8n 不会清理实例中已有的内容。在这种模式下切换分支，会让每个分支的所有工作流同时留在你的实例里。
:::

![一个 n8n 实例在多个 Git 分支之间切换，以审查不同用户推送的工作](/img/VsdGkucG5n-vc-one-multi.png)

## 单实例、单分支 <a id="one-instance-one-branch"></a>

这是最简单的模式。

![单个 n8n 实例连接到一个 Git 分支](/img/b25lLnBuZw-vc-one-one.png)

## 相关资源

* [使用源码管理与环境](/administer/use-source-control-and-environments/)
* [了解源码管理](/administer/use-source-control-and-environments/understand-source-control/)
* [使用环境](/administer/use-source-control-and-environments/work-with-environments/)
* [在 n8n 中使用 Git](/administer/use-source-control-and-environments/use-git-in-n8n/)
* [设置源码管理](/administer/use-source-control-and-environments/set-up-source-control/)
* [推送与拉取更改](/administer/use-source-control-and-environments/push-and-pull-changes/)
* [比较版本](/administer/use-source-control-and-environments/compare-versions/)
* [在环境之间迁移工作](/administer/use-source-control-and-environments/move-work-between-environments/)
* [通过 public API 以编程方式使用环境](/administer/use-source-control-and-environments/use-environments-via-api/)
* [教程：使用源码管理创建环境](/administer/use-source-control-and-environments/tutorial-create-environments-with-source-control/)
