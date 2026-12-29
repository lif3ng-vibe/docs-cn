---
title: "管理运维"
description: "保护、管理和运营你的 n8n 实例。"
---


保护、管理和运营你的 n8n 实例。

通过控制访问、保护凭据、管理变更和监控活动来管理 n8n。

本节帮助你在使用量增长时安全、可靠地运行 n8n。

:::note
企业版团队通常会更频繁地使用本节内容。如需企业版设置的引导式路径，参见 [Enterprise Hub](/enterprise-hub/)。随着规模扩大，SSO、目录集成、变更控制和集中式日志会变得更加重要。本节涵盖的许多功能，包括用户管理基础、凭据安全和运维监控，在企业版之外同样有用。
:::

在你计划升级、或确认某个功能是否适用于你的实例之前，请参见 [了解功能可用性](/administer/understand-feature-availability/)。该页面解释了 Preview、GA、deprecated 和 removed 状态、企业版就绪度、n8n 版本规则，以及套餐与平台限制。

### 典型的管理流程

**第 1 步**


### 控制访问

决定谁能登录、他们能做什么，以及你如何组织工作。从 [管理用户与访问权限](/administer/manage-users-and-access/)开始。

**第 2 步**


### 保护机密信息

安全地存储和共享凭据。使用[管理凭据](/administer/manage-credentials/)来减少机密信息的散落。

**第 3 步**


### 安全地迁移变更

使用基于 Git 的工作流在环境之间推进变更。参见 [使用源码管理与环境](/administer/use-source-control-and-environments/)。

**第 4 步**


### 监控活动

跟踪使用情况，并把信号发送到你的日志工具。使用[观测与日志](/administer/observe-and-log/)来提升可见性。

## 本节内容

* [了解功能可用性](/administer/understand-feature-availability/)：Preview、GA、deprecated 和 removed 各是什么意思，n8n 版本规则如何运作，以及套餐与平台限制如何生效。
* [管理用户与访问权限](/administer/manage-users-and-access/)：控制谁能登录、他们能做什么，以及你如何在项目中组织工作。
* [设置策略与限制](/administer/policies-and-limits/)：控制对节点与凭据类型的访问，并限制工作流执行。
* [环境](/administer/environments/)：把工作流及其依赖从开发环境迁移到生产环境。
* [环境（经典版）](/administer/use-source-control-and-environments/)：使用基于 Git 的源码管理在 n8n 实例之间迁移工作。
* [管理凭据](/administer/manage-credentials/)：存储并共享工作流所需的认证信息，同时避免机密信息四处散落。
* [观测与日志](/administer/observe-and-log/)：跟踪整个实例的使用情况，并把事件发送到你自己的日志工具。
