---
title: "环境（经典版）"
description: "n8n 中源码管理与环境的概览"
---


n8n 中源码管理与环境的概览

n8n 使用基于 Git 的源码管理来支持环境。把你的 n8n 实例连接到一个 Git 仓库，就可以创建多个由 Git 分支支撑的 n8n 环境。

:::note
**功能可用性**

环境（经典版）可用于：

* **n8n Cloud**：企业版
* **自托管**：Business、企业版

环境（经典版）自 n8n 1.1.0 起可用。

* 你必须是 n8n 实例所有者或实例管理员才能启用和配置源码管理。
* 实例所有者和实例管理员可以向已连接的仓库推送更改、从仓库拉取更改。
* 项目管理员可以向已连接的仓库推送更改，但不能从仓库拉取更改。
  :::

:::note
**新版本已推出**

这些页面介绍的是环境（经典版）。新版本参见 [环境](/administer/environments/)。环境自 n8n 2.47.0 起在 n8n Cloud 企业版和自托管企业版上可用。环境目前处于 Preview 阶段，未来版本可能变化。要对比两个版本并升级实例，参见 [从环境（经典版）升级](/administer/environments/upgrade-from-environments-classic/)。
:::

## 本节内容

* [了解源码管理](/administer/use-source-control-and-environments/understand-source-control/)：n8n 中源码管理与环境的工作原理。
* [使用环境](/administer/use-source-control-and-environments/work-with-environments/)：环境的用途，以及它在 n8n 中的运作方式。
* [在 n8n 中使用 Git](/administer/use-source-control-and-environments/use-git-in-n8n/)：n8n 如何使用 Git。
* [选择分支模式](/administer/use-source-control-and-environments/choose-branching-patterns/)：n8n 实例与 Git 分支之间可能的对应关系。
* [设置源码管理](/administer/use-source-control-and-environments/set-up-source-control/)：如何把你的 n8n 实例连接到 Git。
* [推送与拉取更改](/administer/use-source-control-and-environments/push-and-pull-changes/)：把工作发送到 Git，以及把 Git 上的工作拉取到你的实例。
* [比较版本](/administer/use-source-control-and-environments/compare-versions/)：使用工作流差异（diff）比较本地与远程的更改。
* [在环境之间迁移工作](/administer/use-source-control-and-environments/move-work-between-environments/)：如何在不同的 n8n 实例之间复制工作。
* [通过 public API 以编程方式使用环境](/administer/use-source-control-and-environments/use-environments-via-api/)：使用 n8n public API 预览、推送和拉取源码管理更改。
* [教程：使用源码管理创建环境](/administer/use-source-control-and-environments/tutorial-create-environments-with-source-control/)：一个端到端教程，使用 n8n 推荐的配置搭建环境。

## 相关章节

* [变量](/build/code-in-n8n/define-custom-variables/)：可复用的值。
* [外部密钥](/administer/manage-credentials/use-external-secret-stores/)：用外部密钥保管库管理凭据[^1]。

## 相关资源

* [管理运维](/administer/readme/)
* [管理用户与访问权限](/administer/manage-users-and-access/)
* [管理凭据](/administer/manage-credentials/)
* [观测与日志](/administer/observe-and-log/)

[^1]: 在 n8n 中，凭据存储用于连接特定应用和服务的认证信息。用你的认证信息（用户名和密码、API key、OAuth 密钥等）创建凭据之后，就可以使用对应的应用节点与服务交互。
