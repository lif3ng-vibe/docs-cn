---
title: "OIDC 故障排查"
description: "在 n8n 中使用 OIDC 时需要注意的事项与故障排查方法"
---


在 n8n 中使用 OIDC 时需要注意的事项与故障排查方法

对 OIDC SSO 进行故障排查，可以帮你在 OpenID Connect（OIDC）单点登录在 n8n 中无法工作时找到并修复问题。

:::note
**功能可用性**

OIDC 可用于：

* **n8n Cloud**：企业版
* **自托管**：企业版

你需要是实例所有者或管理员才能启用和配置 OIDC。
:::

## 已知问题 <a id="known-issues"></a>

### 不支持 PKCE <a id="pkce-not-supported"></a>

要求 PKCE（Proof Key for Code Exchange）的 OIDC 提供方可能认证失败，或拒绝 n8n 的授权请求。n8n 当前的 OIDC 实现不支持 PKCE。

唯一的变通办法是，如果你的提供方设置中有该选项，把你的 OIDC 提供方配置为对 n8n 客户端不要求 PKCE。

n8n 计划在未来的版本中添加 PKCE 支持。

## 相关资源

* [使用 OIDC](/administer/manage-users-and-access/verify-user-identity/use-oidc/)
* [设置 OIDC](/administer/manage-users-and-access/verify-user-identity/use-oidc/set-up-oidc/)
