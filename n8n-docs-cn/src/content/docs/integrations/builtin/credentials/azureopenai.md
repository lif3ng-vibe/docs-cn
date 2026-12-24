---
title: "Microsoft Foundry 凭据"
---


Microsoft Foundry 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Microsoft Foundry 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Microsoft Foundry Chat Model](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-lmchatazureopenai/)
* [Microsoft Foundry Embeddings](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-embeddingsazureopenai/)

这些凭据此前的名称是 **Azure OpenAI credentials**（API key）和 **Azure Entra ID (Azure Active Directory) API**（Entra ID）。

## 前置条件 <a id="prerequisites"></a>

* 创建一个 [Azure](https://azure.microsoft.com) 订阅。
* 在该订阅中可访问 Azure OpenAI 或 Microsoft Foundry。如果你的组织还没有 Azure OpenAI 的访问权限，可能需要[申请访问](https://aka.ms/oai/access)。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API key
* Microsoft Foundry (Entra ID)：应用使用 client ID 和 secret 登录，无需用户登录。

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Azure OpenAI 的 API 文档](https://learn.microsoft.com/en-us/azure/ai-services/openai/reference)。

## Endpoint 类型 <a id="endpoint-type"></a>

两种凭据类型都有 **Endpoint Type** 设置，用于决定节点调用哪个 Azure endpoint。

* **Classic**：用于 `*.openai.azure.com` 的 Azure OpenAI 资源。凭据需要 **Resource Name** 和 **API Version**。也可以选择填写 **Endpoint**。
* **Microsoft Foundry**：用于 `*.services.ai.azure.com` 的 Microsoft Foundry 资源。凭据需要完整的 **Endpoint** URL，例如 `https://<resource>.services.ai.azure.com/openai/v1`。也可以选择填写 [**Project**](#项目)。

### 项目

**Project** 字段是可选的，只在 **Microsoft Foundry** endpoint 类型下显示。填写拥有你的部署（deployment）的 Microsoft Foundry 项目名称。Foundry 门户的项目概览页会显示该名称。

n8n 使用该项目来列出你的部署。在 Chat Model 节点中，节点自身的 **Project** 字段会覆盖此值。把节点字段留空即可使用凭据中的项目。

Chat Model 节点的部分功能需要 **Microsoft Foundry** endpoint 类型：部署列表、Claude 模型和 Responses API。详情参见 [Microsoft Foundry Chat Model](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-lmchatazureopenai/)。

## 使用 API key <a id="using-api-key"></a>

要配置此凭据，你需要：

* 一个 **Endpoint Type**：**Classic** 或 **Microsoft Foundry**。
* 一个 **API key**：**Key 1** 即可。部署前可在 **Keys and Endpoint** 中获取。
* 如果 endpoint 类型为 **Classic**：
  * 一个 **Resource Name**：你为资源起的 **Name**。
  * 凭据要使用的 **API Version**。Azure OpenAI API 版本管理的更多信息参见 [Azure OpenAI API preview lifecycle 文档](https://learn.microsoft.com/en-us/azure/ai-services/openai/api-version-deprecation)。
* 如果 endpoint 类型为 **Microsoft Foundry**：资源的完整 **Endpoint** URL，以及可选的 **Project**。

获取上述信息需要先创建并部署资源：

* **Classic**：[创建并部署 Azure OpenAI Service 资源](https://learn.microsoft.com/en-us/azure/ai-services/openai/how-to/create-resource)。
* **Microsoft Foundry**：[创建 Microsoft Foundry 资源](https://learn.microsoft.com/en-us/azure/foundry/tutorials/quickstart-create-foundry-resources)并向其部署一个模型。

:::note
**Microsoft Foundry 节点的模型名称**

部署资源后，在使用此凭据的 Microsoft Foundry 节点中，用 **Deployment name** 作为模型名称。
:::

## 使用 Microsoft Foundry (Entra ID) <a id="using-azure-entra-id-oauth2"></a>

Microsoft Foundry (Entra ID) 凭据以你的 Entra 应用身份登录，使用 client credentials grant。无需浏览器登录，也没有 **Connect** 按钮或重定向 URI。

要配置此凭据，你需要：

* 一个 **Endpoint Type** 及对应的 endpoint 字段。参见 [Endpoint 类型](#endpoint-type)。
* 一个 **Tenant ID**：应用注册的 **Directory (tenant) ID**，没有默认值。
* 应用注册的 **Client ID** 和 **Client Secret**。

按以下步骤操作：

1. 在 Microsoft Identity Platform 中[注册一个应用](#register-an-application)。
2. 为该应用[生成一个 client secret](#generate-a-client-secret)。
3. [为应用授予资源访问权限](#give-the-application-access)。

现有凭据继续可用。**Connect** 按钮和 scope 设置不再显示，已存储的登录 token 不再使用。

### 注册应用 <a id="register-an-application"></a>

在 Microsoft Identity Platform 中注册一个应用：

1. 打开 [Microsoft Application Registration Portal](https://aka.ms/appregistrations)。
2. 选择 **Register an application**。
3. 为应用输入一个 **Name**。
4. 在 **Supported account types** 中，选择一个包含你的租户的选项。
5. 选择 **Register** 完成应用创建。你不需要 **Redirect URI**。
6. 复制 **Application (client) ID**，作为 **Client ID** 粘贴到 n8n。
7. 复制 **Directory (tenant) ID**，作为 **Tenant ID** 粘贴到 n8n。

更多信息参见 [Register an application with the Microsoft Identity Platform](https://learn.microsoft.com/en-us/graph/auth-register-app-v2)。

### 生成 client secret <a id="generate-a-client-secret"></a>

应用创建好后，为它生成一个 client secret：

1. 在你的 Microsoft 应用页面中，从左侧导航选择 **Certificates & secrets**。
2. 在 **Client secrets** 中，选择 **+ New client secret**。
3. 为 client secret 输入一个 **Description**，例如 `n8n credential`。
4. 选择 **Add**。
5. 复制 **Value** 列中的 **Secret**。
6. 将其作为 **Client Secret** 粘贴到 n8n。

添加 client secret 的更多信息参见 Microsoft 的 [Add credentials](https://learn.microsoft.com/en-us/graph/auth-register-app-v2#add-credentials)。

### 为应用授予资源访问权限 <a id="give-the-application-access"></a>

应用需要在你的 Azure 资源上拥有一个角色。没有角色时，模型调用会报 `403` 错误。角色分配最长可能需要五分钟才生效。

在 Azure 门户中打开你的资源，前往 **Access control (IAM)**，将角色分配给你的应用。成员类型选择 **User, group, or service principal**。

* **Classic** endpoint 类型：分配 **Cognitive Services OpenAI User** 角色。
* **Microsoft Foundry** endpoint 类型：在 Foundry 资源上分配 **Foundry User** 角色。该角色此前名为 **Azure AI User**，门户中可能仍显示旧名称。

更多信息参见 Microsoft 关于 [Azure OpenAI 的 Entra ID 身份验证](https://learn.microsoft.com/en-us/azure/ai-foundry/openai/how-to/managed-identity) 和 [Microsoft Foundry 基于角色的访问控制](https://learn.microsoft.com/en-us/azure/foundry/concepts/rbac-foundry) 的文档。
