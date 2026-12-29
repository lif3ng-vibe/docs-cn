---
title: "现有节点的自定义 API 操作"
---


设置 API 调用最复杂的部分之一是管理身份验证。对于内置节点支持范围之外的操作和服务，n8n 提供了[凭据](/key-concept-glossary/#credential-n8n)支持。

* 现有节点的自定义操作：n8n 提供了数百个节点，用于创建连接多个产品的工作流。但某些节点并未涵盖产品 API 支持的全部操作。你可以用 [HTTP Request](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/) 节点发起自定义 API 调用来解决。
* 仅凭据节点（credential-only nodes）：n8n 提供仅凭据节点。这类集成指 n8n 支持为其设置凭据、以在 HTTP Request 节点中使用，但不提供独立节点。你可以在节点面板中找到仅凭据节点，就像使用其他集成一样。

## 预定义凭据类型 <a id="predefined-credential-types"></a>

预定义凭据类型是 n8n 中已经存在的凭据。在 HTTP Request 和 GraphQL 节点中，你可以使用预定义凭据类型来代替通用凭据。

例如：你创建了一个 Asana 凭据，供 Asana 节点使用。之后，你想用 Asana 的 API 执行一个 Asana 节点不支持的操作。你可以在 HTTP Request 节点中使用现有的 Asana 凭据来执行该操作，无需额外的身份验证设置。

### 使用预定义凭据类型 <a id="using-predefined-credential-types"></a>

要使用预定义凭据类型：

1. 打开你的 HTTP Request 或 GraphQL 节点，或在你的工作流中新建一个。
2. 在 **Authentication** 中，选择 **Predefined Credential Type**。
3. 在 **Credential Type** 中，选择你要使用的 API。
4. 在 **Credential for `<API name>`** 中，你可以：
   1. 选择该平台的现有凭据（如有）。
   2. 选择 **Create New** 创建新凭据。

### 凭据范围（scope） <a id="credential-scopes"></a>

某些现有凭据类型具有特定的范围（scope）：即它们可以访问的 API 部分。选择该凭据类型时，n8n 会就此向你发出警告。

例如，按照[使用预定义凭据类型](#using-predefined-credential-types)中的步骤操作，并选择 **Google Calendar OAuth2 API** 作为你的 **Credential Type**。n8n 会显示一个框，列出此凭据类型涵盖的两个范围：`calendar` 和 `calendar.events`。

![Google Calendar OAuth2 API 凭据类型的范围提示](/img/9wZXMucG5n-scopes.png)
