---
title: "Azure Cosmos DB 凭据"
---


Azure Cosmos DB 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Azure Cosmos DB 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Azure Cosmos DB](/integrations/builtin/app-nodes/n8n-nodes-base-azurecosmosdb/)

## 前置条件 <a id="prerequisites"></a>

* 创建一个 [Azure](https://azure.microsoft.com) 订阅。
* 创建一个 [Azure Cosmos DB 账户](https://learn.microsoft.com/en-us/azure/cosmos-db/how-to-manage-database-account)。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API Key

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Azure Cosmos DB 的 API 文档](https://learn.microsoft.com/en-us/rest/api/cosmos-db/)。

## 使用 API Key <a id="using-api-key"></a>

要配置此凭据，你需要：

* 一个 **Account**：你的 Azure Cosmos DB 账户名。
* 一个 **Key**：你的 Azure Cosmos DB 账户的 key。在 Azure 门户中你的 Azure Cosmos DB 下选择 **Overview** > **Keys**。两个账户 key 任选其一即可。
* 一个 **Database**：要连接的 Azure Cosmos DB 数据库名称。

更详细的步骤参见 [Get your primary key | Microsoft](https://learn.microsoft.com/en-us/previous-versions/azure/cosmos-db/how-to-obtain-keys?tabs=azure-portal)。

## 常见问题 <a id="common-issues"></a>

以下是 Azure Cosmos DB 凭据的已知常见错误和问题。

#### 需要管理员批准 <a id="need-admin-approval"></a>

在为 Microsoft360 或 Microsoft Entra 账户添加凭据时，按照流程操作可能会看到提示：此操作需要管理员批准。

当试图为凭据授予权限的账户由 Microsoft Entra 管理时，就会出现这条消息。要签发凭据，管理员账户需要为该应用向用户（即"租户"）授予权限。

具体流程参见 [Microsoft Entra 文档](https://learn.microsoft.com/en-us/entra/identity/enterprise-apps/grant-admin-consent)。
