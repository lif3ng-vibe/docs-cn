---
title: "连接 LDAP"
description: "在 n8n 中使用 LDAP。"
---


在 n8n 中使用 LDAP。

:::note
**功能可用性**

LDAP 在以下可用：

* **n8n Cloud：**企业版
* **自托管：**Business、企业版

你需要能访问 n8n 实例的所有者账户。
:::

本页介绍如何在 n8n 中启用 LDAP。它假设你已熟悉 LDAP，并且已有现成的 LDAP 服务器。

LDAP 让用户可以使用组织凭据登录 n8n，而不是使用 n8n 登录。

## 启用 LDAP <a id="enable-ldap"></a>

1. 以实例所有者身份登录 n8n。
2. 选择**实例设置** > **认证** > **LDAP**。
3. 开启**启用 LDAP 登录**（Enable LDAP Login）开关。
4. 用你的 LDAP 服务器的信息填写各字段。参考[连接设置](#连接设置)。
5. 选择**测试连接**检查连接配置，或选择**保存连接**创建连接。

启用 LDAP 后，你的 LDAP 服务器上的任何人都可以登录该 n8n 实例，除非你用**用户过滤器**（User Filter）设置把他们排除在外。

你仍然可以在**实例设置** > **用户**页面上创建非 LDAP 用户（邮箱用户）。

## 连接设置

开启**启用 LDAP 登录**后会出现这些字段。

| 字段                      | 需要填写的内容                                                                                                                                                              |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **LDAP 登录**            | n8n 在登录页用户名字段上显示的标签，取代 **Email**。                                                                                        |
| **LDAP 服务器地址**   | 你的 LDAP 服务器的 IP 地址或域名。                                                                                                                              |
| **LDAP 服务器端口**      | n8n 连接的端口。n8n 预填了 `389`，即标准 LDAP 端口。如果你选择 **TLS**，请改为服务器的 LDAPS 端口，默认为 `636`。            |
| **连接安全**   | **None**、**TLS** 或 **STARTTLS**。**TLS** 通过 `ldaps://` 连接。**None** 和 **STARTTLS** 通过 `ldap://` 连接，**STARTTLS** 随后会把该连接升级为 TLS。 |
| **忽略 SSL/TLS 问题** | 即使证书校验失败也进行连接。该字段只在**连接安全**不是 **None** 时出现。                                                        |
| **Base DN**               | n8n 在目录树中开始查找用户的位置，例如 `o=acme,dc=example,dc=com`。                                                                          |
| **绑定身份**            | **管理员**或**匿名**。参考[绑定方式](#绑定方式)。                                                                                                        |
| **绑定 DN**            | n8n 用来搜索目录的账户，例如 `uid=2da2de69435c,ou=Users,o=Acme,dc=com`。该字段只在**绑定身份**为**管理员**时出现。             |
| **绑定密码**      | **绑定 DN** 用户的密码。该字段只在**绑定身份**为**管理员**时出现。                                                                        |
| **用户过滤器**           | 限制谁能登录的 LDAP 查询，例如 `(ObjectClass=user)`。只有该查询返回的用户才能登录。                                                |

接下来是**属性映射**字段。它们告诉 n8n 应读取哪些 LDAP 属性来获取用户的 ID、登录 ID、邮箱、名字和姓氏。正确的取值取决于你的目录，而且 n8n 在这些字段里展示的示例并不适用于每台服务器。请先用 `ldapsearch` 之类的工具查询你的 LDAP 服务器，然后查看输出中的一个用户条目，记下保存这五个值各自对应的属性名，再把它们填进映射字段。

最后是同步字段。它们只在你开启**启用 LDAP 定期同步**（Enable periodic LDAP synchronization）后出现。

**强制邮箱唯一**（Enforce Email Uniqueness）位于表单底部、同步字段下方。当多个 LDAP 账户使用同一个邮箱地址时，它会阻止登录。

## 绑定方式

n8n 使用简单绑定（simple bind）连接你的 LDAP 服务器。**绑定身份**决定具体方式：

* **管理员**：n8n 用你输入的**绑定 DN** 和**绑定密码**进行绑定。
* **匿名**：n8n 发送空的 DN 和密码，因此你的服务器必须允许匿名搜索。

n8n 不支持 SASL 绑定，包括 GSSAPI 和 Kerberos。没有用于 SASL 机制、keytab 或 Kerberos 票据缓存的字段。如果你的目录需要基于 Kerberos 的绑定（这在 Active Directory 部署中很常见），就无法使用 LDAP 登录。n8n 也支持用 [SAML](/administer/manage-users-and-access/verify-user-identity/use-saml/) 和 [OIDC](/administer/manage-users-and-access/verify-user-identity/use-oidc/) 实现单点登录。

## 合并 n8n 与 LDAP 账户 <a id="merging-n8n-and-ldap-accounts"></a>

如果 n8n 发现邮箱用户和 LDAP 用户有匹配的账户（邮箱相同），该用户必须用 LDAP 账户登录。n8n 实例所有者账户不在此列：n8n 绝不会把所有者账户转换为 LDAP 用户。

## n8n 中的 LDAP 用户账户 <a id="ldap-user-accounts-in-n8n"></a>

首次登录时，n8n 会为该 LDAP 用户创建一个 n8n 用户账户。

你必须 LDAP 服务器上管理用户信息，而不是在 n8n 中。如果你在 LDAP 服务器上更新或删除了某个用户，n8n 账户会在下一次定时同步时更新，或在该用户下次尝试登录时更新，以先发生者为准。

:::note
**用户删除**

如果你从 LDAP 服务器上移除了某个用户，该用户会在下一次同步时失去 n8n 访问权限。
:::

## 关闭 LDAP <a id="turn-ldap-off"></a>

关闭 LDAP 的步骤：

1. 以实例所有者身份登录 n8n。
2. 选择**实例设置** > **认证** > **LDAP**。
3. 关闭**启用 LDAP 登录**开关。

关闭 LDAP 后，n8n 会在已有的 LDAP 用户下次登录时把他们转换为邮箱用户。这些用户必须重置密码。

## 相关资源

* [验证用户身份](/administer/manage-users-and-access/verify-user-identity/)
* [要求两步验证](/administer/manage-users-and-access/verify-user-identity/require-two-factor-auth/)
* [使用 SAML](/administer/manage-users-and-access/verify-user-identity/use-saml/)
* [使用 OIDC](/administer/manage-users-and-access/verify-user-identity/use-oidc/)
* [使用 SCIM 置备用户](/administer/manage-users-and-access/verify-user-identity/provision-users-with-scim/)
