---
title: "Action Network 凭据"
---


Action Network 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Action Network 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Action Network](/integrations/builtin/app-nodes/n8n-nodes-base-actionnetwork/)

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API key

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Action Network 的 API 文档](https://actionnetwork.org/docs/)。

## 使用 API key <a id="using-api-key"></a>

要配置此凭据，你需要一个已[启用 API key 访问](#request-api-access)的 [Action Network](https://actionnetwork.org/) 账户，以及：

* 一个 **API Key**

获取 API key 的步骤：

1. 登录你的 Action Network 账户。
2. 从 **Start Organizing** 菜单中，选择 **Details >** [**API & Sync**](https://actionnetwork.org/apis)。
3. 选择你要为其生成 API key 的列表。
4. 为该列表生成一个 API key。
5. 复制 **API Key**，并填入你的 n8n 凭据。

更多信息参见 [Action Network API Authentication instructions](https://actionnetwork.org/docs/v2/#auth)。

## 申请 API 访问权限 <a id="request-api-access"></a>

Action Network 上的每个用户账户和群组都有单独的 API key，用于访问该用户或群组的数据。

你必须向 Action Network 明确申请 API 访问权限，可以通过以下两种方式之一：

1. 如果你已经是付费客户，可以[联系他们](https://actionnetwork.org/contact)申请合作伙伴访问权限。合作伙伴访问权限包含 API key 访问。
2. 如果你是开发者，可以[申请开发者账户](https://actionnetwork.org/developers)。账户申请通过后，你就拥有了 API key 访问权限。
