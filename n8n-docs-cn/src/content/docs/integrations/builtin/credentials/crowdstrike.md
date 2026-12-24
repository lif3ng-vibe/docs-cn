---
title: "CrowdStrike 凭据"
---


CrowdStrike 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 CrowdStrike 的身份验证。

使用 [HTTP Request 节点](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/)发起 [Custom API call](/integrations/builtin/custom-api-actions-for-existing-nodes/) 时，可用这些凭据完成身份验证。

## 前置条件 <a id="prerequisites"></a>

创建一个 [CrowdStrike](https://www.crowdstrike.com/en-us/) 账户。

## 身份验证方式 <a id="authentication-methods"></a>

* OAuth2

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 CrowdStrike 的文档。其文档需要登录后才能查看，因此你必须先在网站上登录你的账户才能访问 API 文档。

这是一个仅提供凭据的节点。更多信息参见 [Custom API operations](/integrations/builtin/custom-api-actions-for-existing-nodes/)。你可以在 n8n 网站上查看[示例工作流和相关内容](https://n8n.io/integrations/crowdstrike/)。

## 使用 OAuth2 <a id="using-oauth2"></a>

要配置此凭据，你需要：

* 你的 CrowdStrike 实例的 **URL**
* 一个 **Client ID**：在 CrowdStrike 的 **Support > API Clients and Keys** 中创建新的 API Client 后生成。
* 一个 **Client Secret**：在 CrowdStrike 的 **Support > API Clients and Keys** 中创建新的 API Client 后生成。

设置 API client 时，请授予它 `usermgmt:read` scope。n8n 依赖此 scope 来测试凭据是否可用。

CrowdStrike 博客上公开了一篇大致的流程说明：[Getting Access to the CrowdStrike API](https://www.crowdstrike.com/blog/tech-center/get-access-falcon-apis/)。CrowdStrike 的完整文档需要登录后才能查看，因此你必须先登录你的账户才能访问完整的 API 文档。

