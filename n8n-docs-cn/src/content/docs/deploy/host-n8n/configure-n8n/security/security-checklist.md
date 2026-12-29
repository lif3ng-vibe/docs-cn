---
title: "生产环境安全清单"
description: "检查保障生产环境自托管 n8n 实例安全所需的网络、密钥、访问和运维设置。"
---


检查保障生产环境自托管 n8n 实例安全所需的网络、密钥、访问和运维设置。

使用这份清单，确认自托管的 n8n 实例在上线前后都满足基线安全要求。每一项都链接到说明具体做法的页面。

:::note
**功能可用性**

这份清单适用于自托管的 n8n，不适用于 n8n Cloud（那里的基础设施设置由 n8n 管理）。标记 **(Business, Enterprise)** 或 **(Enterprise)** 的条目需要相应套餐，其余条目适用于所有自托管版本。
:::

## 网络与 TLS

* [ ] TLS 1.2 或更高版本，证书有效，在反向代理或负载均衡器上终止。参阅[配置 SSL](/deploy/host-n8n/configure-n8n/security/set-up-ssl/)。
* [ ] HTTP 重定向到 HTTPS，并且代理设置 HSTS 等安全响应头。参阅[配置 SSL](/deploy/host-n8n/configure-n8n/security/set-up-ssl/)。
* [ ] n8n 不直接暴露在互联网上，只开放需要的端口。参阅[生产环境要求](/deploy/host-n8n/install-options/production-requirements/#网络)。
* [ ] `N8N_PROXY_HOPS`、`N8N_EDITOR_BASE_URL` 和 Webhook URL 相关变量与你的代理配置一致。参阅[用反向代理配置 n8n Webhook](/deploy/host-n8n/configure-n8n/basic-configuration/configuration-examples/configure-webhook-urls-with-reverse-proxy/)。
* [ ] 内容安全策略（CSP）在 n8n 中配置，而不是在代理上。n8n 3.0 之前，n8n 默认只通过 `N8N_CONTENT_SECURITY_POLICY_REPORT_ONLY` 上报违规。先审阅这些违规，再用 `N8N_CONTENT_SECURITY_POLICY=default` 强制执行。自 n8n 3.0 起，n8n 默认强制执行策略。参阅[安全环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/security/)。
* [ ] 把节点发出的出站请求限制到所需的主机。参阅 [SSRF 防护](/deploy/host-n8n/configure-n8n/security/enable-ssrf-protection/)。
* [ ] 在合适的地方（例如防火墙或代理上）把敏感端点限制到经过批准的 IP 段。

## 密钥与凭据

* [ ] `N8N_ENCRYPTION_KEY` 是强随机值，在每个 main 实例、worker 和 Webhook 处理器上都相同，且每个环境各不相同。参阅[设置自定义加密密钥](/deploy/host-n8n/configure-n8n/basic-configuration/configuration-examples/set-a-custom-encryption-key/)。
* [ ] 加密密钥备份在与实例不同的位置。丢失它，n8n 将无法解密你存储的凭据。
* [ ] 不在既有数据库上更换 `N8N_ENCRYPTION_KEY`。更换会导致 n8n 无法启动。
* [ ] 数据加密密钥轮换已开启，并有轮换计划。参阅[加密密钥轮换](/deploy/host-n8n/configure-n8n/security/rotate-encryption-keys/)。
* [ ] **(Enterprise)** 用外部密钥存储保存生产凭据。参阅[外部密钥](/administer/manage-credentials/use-external-secret-stores/)。
* [ ] 不把凭据存放在工作流参数、纳入 Git 跟踪的配置文件或 Kubernetes values 文件中。
* [ ] **(Business, Enterprise)** 只把凭据共享给需要的项目。参阅[安全地共享凭据](/administer/manage-credentials/share-credentials-securely/)。

## 认证与访问

* [ ] 用户使用 SAML **(Business, Enterprise)**、OIDC **(Enterprise)** 或 LDAP **(Business, Enterprise)** 登录。参阅[设置单点登录（SSO）](/deploy/host-n8n/configure-n8n/security/configure-sso/)。
* [ ] **(Enterprise)** 所有使用邮箱和密码登录的用户都必须启用双因素认证。参阅[安全设置](/deploy/host-n8n/configure-n8n/security/manage-security-policies/)。
* [ ] 用户只拥有所需的最小权限，且不把实例拥有者账号用于日常工作。参阅[理解实例角色](/administer/manage-users-and-access/set-permissions-and-roles-rbac/understand-instance-roles/)。
* [ ] 移除不活跃的用户。参阅[添加和移除用户](/administer/manage-users-and-access/manage-users/add-and-remove-users/)。
* [ ] 会话时长符合你的策略。参阅 [用户管理、SMTP 与双因素认证环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/user-management-and-2fa/)中的 `N8N_USER_MANAGEMENT_JWT_DURATION_HOURS` 变量。
* [ ] 没人使用公共 API 时将其禁用。参阅[禁用公共 REST API](/deploy/host-n8n/configure-n8n/security/disable-the-public-api/)。

## 节点与代码执行

* [ ] 屏蔽能运行命令或访问宿主的节点，例如 Execute Command、SSH 和 Read/Write Files from Disk。如果设置了 `NODES_EXCLUDE`，它会替换默认列表，因此要把 n8n 默认屏蔽的节点也包含进来。参阅[屏蔽节点访问](/deploy/host-n8n/configure-n8n/security/block-specific-nodes/)。
* [ ] 加固任务运行器。参阅[加固任务运行器](/deploy/host-n8n/configure-n8n/security/harden-task-runners/)。
* [ ] 接受外部输入的 Webhook 需要认证。参阅 [Webhook](/integrations/builtin/core-nodes/n8n-nodes-base-webhook/#supported-authentication-methods)。

## 治理与运维

* [ ] **(Enterprise)** 日志流把事件发送到你的日志或 SIEM 工具。参阅[日志流](/administer/observe-and-log/stream-logs-to-external-systems/)。
* [ ] 执行数据保留期符合你的合规策略。参阅[执行数据](/deploy/host-n8n/configure-n8n/scaling/manage-execution-data/)。
* [ ] **(Enterprise)** 在需要的地方脱敏敏感执行数据。参阅[脱敏执行数据](/deploy/host-n8n/configure-n8n/security/redact-execution-data/)。
* [ ] 如果你的策略要求，关闭遥测、版本通知和模板。参阅[控制遥测](/deploy/host-n8n/configure-n8n/security/control-telemetry/)以及 [部署环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/deployment/)中的 `N8N_TEMPLATES_ENABLED` 变量。
* [ ] 已运行安全审计并审阅了发现的问题。参阅[安全审计](/deploy/host-n8n/configure-n8n/security/run-security-audits/)。
* [ ] 开发和生产实例相互独立。
* [ ] **(Enterprise)** 用环境（Environments）在实例之间晋升变更，并保护生产实例不在 UI 中被直接编辑。参阅[规划你的环境](/administer/environments/plan-your-environments/)和[保护生产实例](/administer/environments/protect-a-production-instance/)（后者处于预览阶段）。
* [ ] 已建立备份和更新流程。参阅[备份与还原](/deploy/host-n8n/keep-n8n-running/backup-and-restore/)和[更新自托管 n8n](/deploy/host-n8n/keep-n8n-running/update-n8n/)。

## 相关资源

* [安全](/deploy/host-n8n/configure-n8n/security/)
* [生产环境要求](/deploy/host-n8n/install-options/production-requirements/)
