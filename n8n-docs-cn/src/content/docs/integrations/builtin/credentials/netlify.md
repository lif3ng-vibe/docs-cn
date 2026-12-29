---
title: "Netlify 凭据"
---


Netlify 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Netlify 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Netlify](/integrations/builtin/app-nodes/n8n-nodes-base-netlify/)
* [Netlify Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-netlifytrigger/)

## 前置条件 <a id="prerequisites"></a>

创建一个 [Netlify](https://netlify.com/) 账户。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API access token

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Netlify 的 API 文档](https://docs.netlify.com/api/get-started/)。

## 使用 API access token <a id="using-api-access-token"></a>

要配置此凭据，你需要：

* 一个 **Access Token**：在 **Applications > Personal Access Tokens** 中生成 Access Token。更详细的操作说明参见 [Netlify API Authentication](https://docs.netlify.com/api/get-started/#authentication)。
