---
title: "你可以做什么"
description: "使用 n8n 时，你可以做些什么来提升隐私与数据安全。"
---


使用 n8n 时，你可以做些什么来提升隐私与数据安全。

作为客户，确保自己的代码和数据得到安全保护也是你的责任。本文档列出了你可以采取的一些步骤。

## 所有用户 <a id="all-users"></a>

* 向 <security@n8n.io> 报告安全问题以及[服务条款](https://n8n.io/legal/#terms)违规行为。
* 如果你的 n8n 实例有不止一人使用，请设置[用户管理](/administer/manage-users-and-access/)并遵循[最佳实践](/administer/manage-users-and-access/follow-best-practices/)。
* 尽可能使用 OAuth 连接集成。

## 自托管用户 <a id="self-hosted-users"></a>

如果你自托管 n8n，还可以采取以下额外步骤：

* 设置反向代理来处理 TLS，确保数据在传输过程中加密。
* 通过使用加密分区或硬件级加密来确保数据静态加密，并确保 n8n 及其数据库写入该位置。
* 运行一次[安全审计](/deploy/host-n8n/configure-n8n/security/run-security-audits/)。
* 安装社区节点时注意相关[风险](/integrations/community-nodes/risks/)，或选择禁用它们。
* 确保用户无法在 Code 节点中导入外部模块。更多信息参见[环境变量 | 节点](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/nodes/)。
* 可以选择排除某些节点。例如，你可以禁用 Execute Command 或 SSH 等节点。更多信息参见[环境变量 | 节点](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/nodes/)。
* 为获得最大程度的隐私，你可以[隔离 n8n](/deploy/host-n8n/configure-n8n/basic-configuration/configuration-examples/isolate-n8n/)。

### 自托管用户的 GDPR <a id="gdpr-for-self-hosted-users"></a>

如果你自托管 n8n，删除用户数据是你的责任。如果你需要代表某个用户删除数据，可以删除相应的执行。n8n 建议将 n8n 配置为每隔几天自动清理执行数据，以尽可能减少繁琐的 GDPR 请求处理。使用 `EXECUTIONS_DATA_MAX_AGE` 环境变量进行配置。更多信息参见[环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/)。
