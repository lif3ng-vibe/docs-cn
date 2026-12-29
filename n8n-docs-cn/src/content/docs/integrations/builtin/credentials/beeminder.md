---
title: "Beeminder 凭据"
---


Beeminder 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Beeminder 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Beeminder](/integrations/builtin/app-nodes/n8n-nodes-base-beeminder/)

## 前置条件 <a id="prerequisites"></a>

创建一个 [Beeminder](https://www.beeminder.com/) 账户。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API user token

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Beeminder 的 API 文档](https://api.beeminder.com/#beeminder-api-reference)。

## 使用 API user token <a id="using-api-user-token"></a>

要配置此凭据，你需要：

* 一个 **User** 名称：必须与生成 Auth Token 的用户一致。
* 该用户的个人 **Auth Token**。可通过以下任一方式生成：
  * 图形界面：在 **Account Settings** 中的 [Apps & API](https://help.beeminder.com/article/110-apps-and-api#API-token) 选项里获取
  * API：调用 [`auth_token` API endpoint](https://api.beeminder.com/#auth) 获取
