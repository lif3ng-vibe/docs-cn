---
title: "Enterprise Hub"
description: "在整个组织中规划、部署并扩展 n8n 企业版。"
---


在整个组织中规划、部署并扩展 n8n 企业版。

n8n 企业版提供了组织在多个团队中运行 n8n 所需的安全性、治理与扩展能力。你可以在 n8n Cloud 上使用企业版（由 n8n 替你托管），也可以在自己的基础设施上自托管。

:::note
**还没有注册 n8n 企业版？**

了解更多[定价与套餐](https://n8n.io/pricing/)信息，或[联系销售团队](https://n8n.io/contact/)获取更多详情。
:::

## 你的 Enterprise 之旅

按照以下五个步骤，从最初的安装配置走到随组织共同成长的 Enterprise 全面落地。

**第 1 步**


#### [安装并配置 n8n](#安装与配置)

先准备好一个安全、可靠的 n8n Enterprise 实例。在自己的基础设施上自托管 n8n，或者用 [n8n Cloud](/deploy/use-n8n-cloud/) 跳过安装环节。

**第 2 步**


#### [发布第一个工作流](#发布第一个工作流)

实例就绪后，构建并发布一个能创造价值的工作流。

**第 3 步**


#### [设置治理、角色与所有权](#设置治理角色与所有权)

随着使用范围扩大，定义团队如何访问 n8n、共享工作以及管理变更。

**第 4 步**


#### [确认业务价值](#确认业务价值)

衡量你的工作流创造的价值，然后在整个组织中分享这些成果。

**第 5 步**


#### [扩展与培训](#扩展与培训)

利用早期成果，把更多团队和使用场景带到 n8n 上。为用户提供所需的培训，让他们能够放心地搭建。

## n8n 提供哪些企业版功能？

这些功能帮助你在整个组织中保障 n8n 的安全、治理与扩展。Enterprise 套餐提供这些功能，其中一部分在其他套餐中也可用。各套餐的完整可用情况请查看[定价与套餐](https://n8n.io/pricing/)。

| 功能                             | 作用                                                                                                                 | 了解更多                                                                                                                  |
| -------------------------------- | -------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| 单点登录（SSO）                  | 让用户使用 SAML、OIDC 或 LDAP 通过你的身份提供商登录。                                                               | [验证用户身份](/administer/manage-users-and-access/verify-user-identity/)                            |
| 基于角色的访问控制（RBAC）       | 用内置和自定义角色控制每个用户能做什么。                                                                             | [设置权限与角色](/administer/manage-users-and-access/set-permissions-and-roles-rbac/)                |
| 项目                             | 按团队对工作流和凭据分组，并控制谁能访问它们。                                                                       | [在项目中组织工作](/administer/manage-users-and-access/organize-work-in-projects/)                   |
| 源码管理与环境                   | 用 Git 为工作做版本管理，并在开发与生产环境之间迁移。                                                                | [使用源码管理与环境](/administer/use-source-control-and-environments/)                               |
| 外部密钥                         | 把凭据保存在你自己的密钥库中，而不是放在 n8n 里。                                                                    | [使用外部密钥存储](/administer/manage-credentials/use-external-secret-stores/)                       |
| 日志流                           | 把 n8n 事件发送到你的外部日志与监控工具。                                                                            | [把日志流式传输到外部系统](/administer/observe-and-log/stream-logs-to-external-systems/)             |
| 洞察                             | 跟踪整个实例的工作流性能与节省的时间。                                                                               | [用洞察跟踪使用情况](/administer/observe-and-log/track-usage-with-insights/)                         |
| 多主模式                         | 在自托管的 n8n 上运行多个主实例以实现高可用。                                                                        | [设置多主模式](/deploy/host-n8n/configure-n8n/scaling/enable-queue-mode/#multi-main-setup)           |
| 安全策略                         | 在整个实例范围内强制执行双因素认证、个人空间、工作流审查与数据脱敏等控制。                                           | [管理安全策略](/deploy/host-n8n/configure-n8n/security/manage-security-policies/)                    |
| 数据脱敏                         | 隐藏工作流执行数据，同时保留执行状态和耗时细节。                                                                     | [对执行数据脱敏](/deploy/host-n8n/configure-n8n/security/redact-execution-data/)                     |
| 工作流历史                       | 查看、恢复、对比并命名历史工作流版本。                                                                               | [查看变更历史](/build/manage-workflows/view-change-history/)                                         |

## 安装与配置

你的 Enterprise 之旅从可靠的基础开始。这些指南帮助自托管团队准备、加固、扩展并监控他们的 n8n 实例。如果你使用 n8n Cloud，基础设施由 n8n 替你管理。

<table data-view="cards"><thead><tr><th></th><th></th></tr></thead><tbody><tr><td> <strong>准备工作</strong></td><td><ul><li><a href="/deploy/host-n8n/understand-the-architecture/">理解架构</a></li><li><a href="/deploy/host-n8n/install-options/production-requirements/">生产环境要求</a></li></ul></td></tr><tr><td> <strong>安装</strong></td><td><ul><li><a href="/deploy/host-n8n/install-options/">安装选项</a></li><li><a href="/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-aws-with-terraform/">使用 Terraform 部署</a></li><li><a href="/deploy/host-n8n/install-options/use-a-cloud-provider/">使用云服务商部署</a></li><li><a href="/deploy/host-n8n/configure-n8n/choose-n8ns-database/">选择 n8n 的数据库</a></li><li><a href="/deploy/host-n8n/configure-n8n/manage-your-license/">添加你的许可证密钥</a></li></ul></td></tr><tr><td> <strong>设置扩容与队列模式</strong></td><td><ul><li><a href="/deploy/host-n8n/configure-n8n/scaling/enable-queue-mode/">启用队列模式</a></li><li><a href="/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/queue-mode/">队列模式环境变量</a></li><li><a href="/deploy/host-n8n/configure-n8n/scaling/control-concurrency/">控制并发</a></li><li><a href="/deploy/host-n8n/configure-n8n/scaling/use-external-storage/">使用外部存储</a></li><li><a href="/deploy/host-n8n/configure-n8n/set-up-task-runners/">设置任务运行器</a></li></ul></td></tr><tr><td><p> <strong>加固你的部署</strong></p><ul><li><a href="/deploy/host-n8n/configure-n8n/security/security-checklist/">生产环境安全清单</a></li><li><a href="/deploy/host-n8n/configure-n8n/security/set-up-ssl/">设置 SSL</a></li><li><a href="/deploy/host-n8n/configure-n8n/security/run-security-audits/">运行安全审计</a></li><li><a href="/deploy/host-n8n/configure-n8n/basic-configuration/configuration-examples/set-a-custom-encryption-key/">设置自定义加密密钥</a></li><li><a href="/deploy/host-n8n/configure-n8n/security/rotate-encryption-keys/">轮换加密密钥</a></li></ul></td><td></td></tr><tr><td> <strong>设置监控与日志</strong></td><td><ul><li><a href="/deploy/host-n8n/keep-n8n-running/set-up-logging/">设置日志</a></li><li><a href="/administer/observe-and-log/stream-logs-to-external-systems/">把日志流式传输到外部系统</a></li><li><a href="/deploy/host-n8n/keep-n8n-running/monitor-n8n/">监控你的实例</a></li><li><a href="/deploy/host-n8n/configure-n8n/basic-configuration/configuration-examples/enable-prometheus-metrics/">启用 Prometheus 指标</a></li><li><a href="/deploy/host-n8n/keep-n8n-running/visualize-metrics-with-grafana/">用 Grafana 可视化指标</a></li></ul></td></tr><tr><td> <strong>备份与升级</strong></td><td><ul><li><a href="/deploy/host-n8n/keep-n8n-running/update-n8n/">更新 n8n</a></li><li><a href="/deploy/host-n8n/keep-n8n-running/backup-and-restore/">备份你的实例</a></li></ul></td></tr></tbody></table>

## 发布第一个工作流

Enterprise 实例就绪后，从安装配置迈向自动化。构建并发布一个生产工作流，验证从想法到可靠成果的完整路径。

* [构建你的第一个工作流](/build-your-first-workflow/)
* [理解工作流](/build/understand-workflows/)

## 设置治理、角色与所有权

发布第一个工作流之后，为更大范围的使用建立防护栏。设置安全的访问方式、清晰的所有权，以及受控的工作共享与变更方式。

<table data-view="cards"><thead><tr><th></th><th></th></tr></thead><tbody><tr><td> <strong>管理用户</strong></td><td><ul><li><a href="/administer/manage-users-and-access/">n8n Cloud 上的用户管理</a></li><li><a href="/deploy/host-n8n/configure-n8n/user-management/">托管 n8n 上的用户管理</a></li><li><a href="/deploy/host-n8n/configure-n8n/security/configure-sso/">配置 SSO</a></li><li><a href="/administer/manage-users-and-access/set-permissions-and-roles-rbac/">设置权限与角色（RBAC）</a></li><li><a href="/administer/manage-users-and-access/organize-work-in-projects/">在项目中组织工作</a></li></ul></td></tr><tr><td> <strong>设置源码管理与环境</strong></td><td><ul><li><a href="/administer/use-source-control-and-environments/understand-source-control/">理解源码管理</a></li><li><a href="/administer/use-source-control-and-environments/">使用源码管理与环境</a></li><li><a href="/administer/use-source-control-and-environments/set-up-source-control/">设置源码管理</a></li><li><a href="/administer/use-source-control-and-environments/work-with-environments/">使用环境</a></li><li><a href="/administer/use-source-control-and-environments/move-work-between-environments/">在环境之间迁移工作</a></li></ul></td></tr><tr><td> <strong>监控与记录日志</strong></td><td><ul><li><a href="/administer/observe-and-log/track-usage-with-insights/">用洞察跟踪使用情况</a></li><li><a href="/administer/observe-and-log/stream-logs-to-external-systems/">把日志流式传输到外部系统</a></li></ul></td></tr><tr><td> <strong>管理安全</strong></td><td><ul><li><a href="/deploy/host-n8n/configure-n8n/security/manage-security-policies/">管理安全策略</a></li><li><a href="/deploy/host-n8n/configure-n8n/security/run-security-audits/">运行安全审计</a></li><li><a href="/deploy/host-n8n/configure-n8n/security/redact-execution-data/">对执行数据脱敏</a></li></ul></td></tr><tr><td> <strong>管理凭据</strong></td><td><ul><li><a href="/administer/manage-credentials/share-credentials-securely/">安全地共享凭据</a></li><li><a href="/administer/manage-credentials/use-external-secret-stores/">使用外部密钥存储</a></li><li><a href="/administer/manage-credentials/credential-overwrites/">凭据覆盖 </a>（仅限自托管）</li></ul></td></tr></tbody></table>

## 确认业务价值

工作流运行时，衡量它们创造的价值并与组织分享。在自动化每个流程之前，先为其建立基线。然后[跟踪每个 n8n 工作流节省的时间](/administer/observe-and-log/track-usage-with-insights/#setting-the-time-saved-by-a-workflow)，让洞察随时间显示累计节省的小时数。或者使用 [Time Saved 节点](/integrations/builtin/core-nodes/n8n-nodes-base-timesaved/)，在节省时间因执行而异时动态记录。

## 扩展与培训

有了治理和可衡量的成果，你就可以放心地扩展 n8n。把更多团队和使用场景带到 n8n 上，然后用以下资源帮助用户搭建。

* [n8n Academy](https://learn.n8n.io/) 提供交互式课程、动手练习和测验。
* [n8n YouTube 频道](https://www.youtube.com/c/n8n-io)分享产品教程、工作流示例和网络研讨会。
* [n8n 文档](//)解释 n8n 的功能与配置。使用 **Ask AI**（AI 问答）可以获得关于 n8n 工作原理的任何问题的解答。
* [n8n 社区论坛](https://community.n8n.io/?tl=en)让你与其他 n8n 用户和 n8n 团队建立联系。

## 相关资源

* [n8n 文档]()
* [选择 n8n 的使用方式](/choose-how-to-use-n8n/)
* [构建你的第一个工作流](/build-your-first-workflow/)
* [学习路径](/learning-paths/)
* [关键概念术语表](/key-concept-glossary/)
