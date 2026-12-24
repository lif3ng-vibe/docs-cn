---
title: "安全"
---


你可以对自托管的 n8n 实例做安全加固，保护凭据和工作流数据：运行安全审计、配置 SSL 和 SSO、限制节点和公共 API、隐藏执行数据。

n8n 实例的安全加固有多种形式。

## 本节内容

* [生产环境安全清单](/deploy/host-n8n/configure-n8n/security/security-checklist/)：检查保障生产实例安全所需的网络、密钥、访问和运维设置。
* [管理安全策略](/deploy/host-n8n/configure-n8n/security/manage-security-policies/)：管理实例级安全策略，包括 MFA 强制执行和个人空间控制。
* [运行安全审计](/deploy/host-n8n/configure-n8n/security/run-security-audits/)：运行安全审计以识别安全风险。
* [配置 SSL](/deploy/host-n8n/configure-n8n/security/set-up-ssl/)：强制使用安全连接。
* [配置 SSO](/deploy/host-n8n/configure-n8n/security/configure-sso/)：设置 SAML 或 OIDC 单点登录。
* [轮换加密密钥](/deploy/host-n8n/configure-n8n/security/rotate-encryption-keys/)：定期更换用于加密凭据和其他敏感数据的密钥。
* [使用 JWE 解密 OAuth 2.0 令牌](/deploy/host-n8n/configure-n8n/security/decrypt-oauth-20-tokens-with-jwe/)：让你的身份提供程序加密访问令牌和 ID 令牌，且只有你的实例能解密。
* [加固任务运行器](/deploy/host-n8n/configure-n8n/security/harden-task-runners/)：为 Code 节点执行提供更强的隔离。
* [脱敏执行数据](/deploy/host-n8n/configure-n8n/security/redact-execution-data/)：隐藏工作流执行的输入和输出数据。
* [禁用公共 API](/deploy/host-n8n/configure-n8n/security/disable-the-public-api/)：防止他人使用 n8n 公共 REST API。
* [控制遥测](/deploy/host-n8n/configure-n8n/security/control-telemetry/)：退出 n8n 自动收集的匿名数据。
* [屏蔽特定节点](/deploy/host-n8n/configure-n8n/security/block-specific-nodes/)：阻止 n8n 用户访问特定节点。
* [启用 SSRF 防护](/deploy/host-n8n/configure-n8n/security/enable-ssrf-protection/)：控制工作流节点可以连接哪些主机和 IP 段。
* [验证用户邮箱](/deploy/host-n8n/configure-n8n/security/verify-user-emails/)：把账号注册限制给已验证邮箱的用户。

## 相关资源

* [配置 n8n](/deploy/host-n8n/configure-n8n/)
* [设置令牌交换](/deploy/host-n8n/deploy-as-an-oem-integration/set-up-token-exchange/)：嵌入 n8n 时，用你自己的身份提供程序认证用户。
* [要求双因素认证](/administer/manage-users-and-access/verify-user-identity/require-two-factor-auth/)：为你的用户开启 2FA。
