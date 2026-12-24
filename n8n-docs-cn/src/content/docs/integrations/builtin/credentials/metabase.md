---
title: "Metabase 凭据"
---


Metabase 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Metabase 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Metabase 节点](/integrations/builtin/app-nodes/n8n-nodes-base-metabase/)

## 前置条件 <a id="prerequisites"></a>

创建一个可以访问 Metabase 实例的 [Metabase](https://www.metabase.com/) 账户。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* Basic auth

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Metabase 的 API 文档](https://www.metabase.com/docs/latest/api-documentation)。

## 使用 Basic auth <a id="using-basic-auth"></a>

要配置此凭据，你需要：

* 一个 **URL**：输入 Metabase 实例的基础 URL。如果你使用自定义域名，则填该自定义域名的 URL。
* 一个 **Username**：输入你的 Metabase 用户名。
* 一个 **Password**：输入你的 Metabase 密码。
