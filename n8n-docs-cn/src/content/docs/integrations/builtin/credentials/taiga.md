---
title: "Taiga 凭据"
---


Taiga 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Taiga 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Taiga](/integrations/builtin/app-nodes/n8n-nodes-base-taiga/)
* [Taiga Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-taigatrigger/)

## 前置条件 <a id="prerequisites"></a>

创建一个 [Taiga](https://taiga.io/) 账户。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* Basic auth

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Taiga 的 API 文档](https://docs.taiga.io/api.html)。

## 使用 basic auth <a id="using-basic-auth"></a>

配置此凭据需要：

* **Username**（用户名）：填入你的用户名或用户邮箱地址。更多信息参见 [Normal login](https://docs.taiga.io/api.html#auth-normal-login)。
* **Password**（密码）：填入你的密码。
* **Environment**（环境）：在 **Cloud** 和 **Self-Hosted** 之间选择。若为 **Self-Hosted**（自托管）实例，还需填写：
  * **URL**：填入你的 Taiga URL。
