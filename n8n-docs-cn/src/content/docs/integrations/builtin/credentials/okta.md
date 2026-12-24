---
title: "Okta 凭据"
---


Okta 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Okta 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Okta](/integrations/builtin/app-nodes/n8n-nodes-base-okta/)

## 前置条件 <a id="prerequisites"></a>

创建一个 [Okta 免费试用](https://www.okta.com/free-trial/)，或在现有的 Okta org 上创建一个管理员账户。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* SSWS API Access token

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Okta 的文档](https://developer.okta.com/docs/reference/)。

## 使用 SSWS API access token <a id="using-ssws-api-access-token"></a>

要配置此凭据，你需要：

* **URL**：你的 Okta org 的基础 URL，也就是你的唯一子域。有两种快捷方式可以获取它：
  1. 在 Admin Console 中选择你的 **Profile**，把鼠标悬停在用户名下方列出的域上，点击 **Copy** 图标。把它粘贴到 n8n 中，注意前面要加上 `https://`。
  2. 复制 Admin Console URL 的基础 URL，例如 `https://dev-123456-admin.okta.com`。粘贴到 n8n 中并去掉 `-admin`，例如：`https://dev-123456.okta.com`。
* 一个 **SSWS Access Token**：前往 **Security > API > Tokens > Create token** 创建 token。更多信息参见 [Create Okta API tokens](https://help.okta.com/en-us/content/topics/security/api.htm?cshid=ext-create-api-token#create-okta-api-token)。
