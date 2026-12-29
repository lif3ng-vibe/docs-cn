---
title: "LDAP 凭据"
---


LDAP 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 LDAP 的身份验证。

这些凭据可用于以下节点的身份验证：

* [LDAP](/integrations/builtin/core-nodes/n8n-nodes-base-ldap/)

## 前置条件 <a id="prerequisites"></a>

使用 Lightweight Directory Access Protocol（LDAP）创建一个服务器目录。

常见的 LDAP 服务商包括：

* [Jumpcloud](https://jumpcloud.com/blog/how-to-connect-your-application-to-ldap)
* [Azure ADDS](https://learn.microsoft.com/en-us/azure/active-directory-domain-services/tutorial-configure-ldaps)
* [Okta](https://help.okta.com/en-us/Content/Topics/Directory/LDAP-interface-connection-settings.htm)

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* **LDAP server details**：使用 simple bind，通过 **Binding DN** 和 **Binding Password** 连接。

n8n 只支持 simple bind，不支持 SASL bind（包括 GSSAPI 和 Kerberos）。如果你的 LDAP 服务器要求基于 Kerberos 的绑定（在 Active Directory 环境中很常见），则无法用此凭据连接它。

## 相关资源 <a id="related-resources"></a>

详细信息参见你的 LDAP 服务商自己的文档。

LDAP 的一般信息：基本概览参见 [Basic LDAP concepts](https://ldap.com/basic-ldap-concepts/)，bind 操作与身份验证的工作方式参见 [The LDAP Bind Operation](https://ldap.com/the-ldap-bind-operation/)。

## 使用 LDAP server details <a id="using-ldap-server-details"></a>

配置此凭据需要：

* **LDAP Server Address**：填入你的 LDAP 服务器的 IP 地址或域名。
* **LDAP Server Port**：填入连接 LDAP 服务器所用端口号。
* **Binding DN**：填入你的 LDAP 服务器的 Binding Distinguished Name（Bind DN）。这是此凭据用来登录的用户账户。如果你用的是 Active Directory，它可能形如 `cn=administrator, cn=Users, dc=n8n, dc=io`。如何确定这个 DN 及对应密码，参见你的 LDAP 服务商文档。
* **Binding Password**：填入 **Binding DN** 用户的密码。
* 选择 **Connection Security**：选项包括：
  * `None`
  * `TLS`
  * `STARTTLS`
* 如果选择 `TLS` 或 `STARTTLS`，会多出两个设置：
  * **Ignore SSL/TLS Issues**：打开此项后，即使 LDAP 服务器的 SSL/TLS 证书校验失败也能连接。
  * **CA Certificate**：粘贴你的 LDAP 服务器的证书颁发机构（CA）证书。
* *可选：* 填入以秒为单位的数字来设置 **Timeout**。默认值为 300。
