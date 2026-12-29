---
title: "Acuity Scheduling 凭据"
---


Acuity Scheduling 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Acuity Scheduling 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Acuity Scheduling Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-acuityschedulingtrigger/)

## 前置条件 <a id="prerequisites"></a>

创建一个 [Acuity Scheduling](https://acuityscheduling.com/) 账户。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API key
* OAuth2

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Acuity 的 API 文档](https://developers.acuityscheduling.com/reference/quick-start)。

## 使用 API key <a id="using-api-key"></a>

要配置此凭据，你需要：

* 一个数字形式的 **User ID**
* 一个 **API Key**

生成 API key 并查看你的 User ID，请参考 [Acuity API Quick Start 身份验证说明](https://developers.acuityscheduling.com/reference/quick-start#authentication)。

## 使用 OAuth2 <a id="using-oauth2"></a>

:::note
**n8n Cloud 用户注意事项**

n8n Cloud 用户无需提供连接详情。选择 **Connect my account** 即可通过浏览器完成连接。
:::

如果你需要从零开始配置，请完成 [Acuity OAuth2 账户注册页面](https://acuityscheduling.com/oauth2/register)。使用该注册过程提供的 **Client ID** 和 **Client Secret**。
