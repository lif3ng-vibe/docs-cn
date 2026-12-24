---
title: "Microsoft Entra ID"
---


了解如何在 n8n 中使用 Microsoft Entra ID 节点。参考技术文档，把 Microsoft Entra ID 节点集成到你的工作流中。

用 Microsoft Entra ID 节点自动化 Microsoft Entra ID 中的工作，并把 Microsoft Entra ID 与其他应用集成。n8n 内置支持广泛的 Microsoft Entra ID 功能，包括创建、获取、更新和删除用户与组，以及把用户加入组或从组中移除。

本页列出 Microsoft Entra ID 节点支持的操作，并提供更多资源的链接。

:::note
**凭据**

此节点的身份验证信息参见 [Microsoft Entra ID 凭据文档](/integrations/builtin/credentials/microsoftentra/)。
:::

:::note
**政府云支持**

如果你使用的是政府云租户（US Government、US Government DOD 或 China），请务必在 Microsoft Entra ID 凭据配置中选择合适的 **Microsoft Graph API Base URL**。
:::

## 操作 <a id="operations"></a>

* **Group**
  * **Create**：创建新组
  * **Delete**：删除现有组
  * **Get**：获取特定组的数据
  * **Get Many**：获取组列表
  * **Update**：更新组
* **User**
  * **Create**：创建新用户
  * **Delete**：删除现有用户
  * **Get**：获取特定用户的数据
  * **Get Many**：获取用户列表
  * **Update**：更新用户
  * **Add to Group**：把用户加入组
  * **Remove from Group**：把用户从组中移除

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Microsoft Entra ID 节点的集成模板](https://n8n.io/integrations/microsoft-entra-id-azure-active-directory)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Microsoft Entra ID 的文档](https://learn.microsoft.com/en-us/graph/api/resources/identity-network-access-overview?view=graph-rest-1.0)。

### 节点不支持你要用的操作时怎么办 <a id="what-to-do-if-your-operation-isnt-supported"></a>

如果该节点不支持你要做的操作，可以用 [HTTP Request 节点](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/)调用该服务的 API。

你可以在 HTTP Request 节点中使用为该服务创建的凭据：

1. 在 HTTP Request 节点中选择 **Authentication** > **Predefined Credential Type**。
2. 选择你要连接的服务。
3. 选择你的凭据。

更多信息参见 [Custom API operations](/integrations/builtin/custom-api-actions-for-existing-nodes/)。

## 常见问题 <a id="common-issues"></a>

以下是 Microsoft Entra ID 节点的一些常见错误和问题，以及解决或排查步骤。

### 更新 Allow External Senders 和 Auto Subscribe New Members 选项失败 <a id="updating-the-allow-external-senders-and-auto-subscribe-new-members-options-fails"></a>

创建新组之后，你无法立即更新 **Allow External Senders** 和 **Auto Subscribe New Members** 选项。必须先等待一段时间，才能更改这两个选项的值。

在设计先创建组、再更新这些选项的多个 Microsoft Entra ID 节点组成的工作流时，请在两个操作之间加一个 [Wait](/integrations/builtin/core-nodes/n8n-nodes-base-wait/) 节点。Wait 节点配置为至少暂停两秒，即可给组留出完全初始化的时间。等待之后，更新操作就能顺利完成，不会报错。
