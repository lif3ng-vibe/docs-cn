---
title: "Box 凭据"
---


Box 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Box 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Box](/integrations/builtin/app-nodes/n8n-nodes-base-box/)
* [Box Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-boxtrigger/)

## 前置条件 <a id="prerequisites"></a>

创建一个 [Box](https://www.box.com/) 账户。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* OAuth2

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Box 的 API 文档](https://developer.box.com/reference/)。

## 使用 OAuth2 <a id="using-oauth2"></a>

:::note
**n8n Cloud 用户注意事项**

n8n Cloud 用户无需提供连接详情。选择 **Connect my account** 即可通过浏览器完成连接。
:::

如果你需要从零开始配置 OAuth2，或想了解 OAuth web 流程的更多细节，你需要创建一个 Custom App。更多信息参见 [Box OAuth2 Setup 文档](https://developer.box.com/guides/authentication/oauth2/oauth2-setup/)。
