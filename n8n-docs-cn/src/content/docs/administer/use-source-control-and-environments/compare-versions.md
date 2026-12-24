---
title: "比较版本"
description: "使用工作流差异（diff）比较本地与远程的更改"
---


使用工作流差异（diff）比较本地与远程的更改

工作流差异（workflow diff）让你可以直观比较实例上的工作流与已连接 Git 仓库中最新保存版本之间的更改。这能帮你在决定推送或拉取、跨环境迁移之前，确切了解工作流的改动。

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
**功能可用性**

工作流差异可用于：

* **n8n Cloud**：企业版
* **自托管**：Business、企业版

只有在你[为实例启用了环境功能](/administer/use-source-control-and-environments/set-up-source-control/)时，工作流差异才可用。
:::

## 访问工作流差异 <a id="accessing-workflow-diffs"></a>

你可以从两个位置访问工作流差异：

1. **推送更改时**：在提交弹窗中，点击要审查的工作流旁边的工作流差异图标
2. **拉取更改时**：在修改内容弹窗中，点击要审查的工作流旁边的工作流差异图标

## 理解工作流差异视图 <a id="understanding-the-workflow-diff-view"></a>

打开工作流差异时，n8n 会上下堆叠显示两个工作流：

### 推送时 <a id="when-pushing"></a>

* **上面板**（远程分支）：Git 仓库中的最新版本
* **下面板**（本地）：工作流当前的本地保存版本

### 拉取时 <a id="when-pulling"></a>

* **上面板**（本地）：你的 n8n 实例上的当前版本
* **下面板**（远程分支）：你正从 Git 仓库拉取的版本

两种情况下，上面板显示的都是将要被更新的一方。

差异视图会用三种颜色标出更改：

* **新增的节点与连线**：新增的节点或连线显示为绿色，并带一个 "N" 图标
* **修改的节点与连线**：对已有节点或连线的修改显示为橙色，并带一个 "M" 图标
* **删除的节点与连线**：节点或连线的删除显示为红色，并带一个 "D" 图标

## 审查节点更改 <a id="reviewing-node-changes"></a>

对于被修改的节点，你还可以对比具体的更改。点击被修改的节点可以查看更改的 JSON diff，在变更前后逐项审查该节点的确切配置。

## 查看更改摘要 <a id="viewing-the-summary-of-changes"></a>

右上角的 **changes** 按钮会显示更改数量。它表示节点和节点连线上的更改总数，以及工作流常规设置更新的数量。

## 在各项更改之间导航 <a id="navigating-through-each-change"></a>

你可以使用右上角的 **next** 和 **previous** 箭头按合理顺序循环查看各项更改。使用左上角的 **back** 按钮可以返回提交或拉取弹窗，另选一个工作流来审查更改。

## 谁可以使用工作流差异 <a id="who-can-use-workflow-diffs"></a>

只有能为实例推送或拉取提交的用户才能访问工作流差异：

* 实例所有者
* 实例管理员
* 项目管理员

## 相关资源

* [使用源码管理与环境](/administer/use-source-control-and-environments/)
* [了解源码管理](/administer/use-source-control-and-environments/understand-source-control/)
* [使用环境](/administer/use-source-control-and-environments/work-with-environments/)
* [在 n8n 中使用 Git](/administer/use-source-control-and-environments/use-git-in-n8n/)
* [选择分支模式](/administer/use-source-control-and-environments/choose-branching-patterns/)
* [设置源码管理](/administer/use-source-control-and-environments/set-up-source-control/)
* [推送与拉取更改](/administer/use-source-control-and-environments/push-and-pull-changes/)
* [在环境之间迁移工作](/administer/use-source-control-and-environments/move-work-between-environments/)
* [通过 public API 以编程方式使用环境](/administer/use-source-control-and-environments/use-environments-via-api/)
* [教程：使用源码管理创建环境](/administer/use-source-control-and-environments/tutorial-create-environments-with-source-control/)
