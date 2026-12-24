---
title: "Zammad 凭据"
---


Zammad 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Zammad 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Zammad](/integrations/builtin/app-nodes/n8n-nodes-base-zammad/)

## 前置条件 <a id="prerequisites"></a>

* 创建一个托管的 [Zammad](https://zammad.com/) 账户，或者搭建你自己的 Zammad 实例。
* 若使用 token 身份验证，请在 **Settings > System > API** 中启用 **API Token Access**。更多信息参见 [Zammad API introduction](https://docs.zammad.org/en/latest/api/intro.html)。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* Basic auth
* Token auth：Zammad 推荐使用这种身份验证方式。

## 相关资源 <a id="related-resources"></a>

关于该服务身份验证的更多信息，参见 [Zammad 的 API Authentication 文档](https://docs.zammad.org/en/latest/api/intro.html?#authentication)。

## 使用 basic auth <a id="using-basic-auth"></a>

配置此凭据需要：

* **Base URL**：填入你的 Zammad 实例的 URL。
* **Email**（邮箱地址）：填入你登录 Zammad 用的邮箱地址。
* **Password**（密码）：填入你的 Zammad 密码。
* **Ignore SSL Issues**：开启后，即使 SSL 证书校验失败，n8n 也会继续连接。

## 使用 token auth <a id="using-token-auth"></a>

配置此凭据需要：

* **Base URL**：填入你的 Zammad 实例的 URL。
* **Access Token**：为 Zammad 实例启用 **API Token Access** 后，任何拥有 `user_preferences.access_token` 权限的用户都可以前往 **avatar > Profile > Token Access** 并 **Create** 一个新 token 来生成 **Access Token**。
  * access token 的权限取决于你想用这套凭据完成哪些操作。要使用 [Zammad](/integrations/builtin/app-nodes/n8n-nodes-base-zammad/) 节点内的全部功能，请选择：
    * `admin.group`
    * `admin.organization`
    * `admin.user`
    * `ticket.agent`
    * `ticket.customer`
* **Ignore SSL Issues**：开启后，即使 SSL 证书校验失败，n8n 也会继续连接。
