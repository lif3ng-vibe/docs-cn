---
title: "Microsoft SharePoint"
---


了解如何在 n8n 中使用 Microsoft SharePoint 节点。参考技术文档，把 Microsoft SharePoint 节点集成到你的工作流中。

用 Microsoft SharePoint 节点自动化 Microsoft SharePoint 中的工作，并把 Microsoft SharePoint 与其他应用集成。n8n 内置支持广泛的 Microsoft SharePoint 功能，包括下载、上传和更新文件，管理列表中的条目，以及获取列表和列表条目。

本页列出 Microsoft SharePoint 节点支持的操作、登录与选择站点的指引、节点版本 2 的变更内容，以及更多资源的链接。

:::note
**功能可用性**

自 n8n 2.37.0 起，把 Microsoft SharePoint 节点添加到工作流会创建节点版本 2，它使用 Microsoft Graph API。用版本 1 构建的工作流继续停留在版本 1，使用原有凭据原样运行。参见[与版本 1 相比的变更](#与版本-1-相比的变更)。
:::

:::note
**凭据**

节点的版本 2 通过 **Authentication** 下拉框提供两种登录方式：

* **Microsoft OAuth2 (Graph)**：以个人身份登录，使用通用的 [Microsoft OAuth2 凭据](/integrations/builtin/credentials/microsoft/)。在凭据的 **Scope** 字段中填入节点需要的 scope：读取用 `Sites.Read.All`，写入用 `Sites.ReadWrite.All`。还要包含 `openid offline_access`，凭据才能刷新 token。例如，要执行此节点的全部操作，可填写：`openid offline_access Sites.ReadWrite.All`。如果你的组织按站点逐一授权，请改用 `openid offline_access Sites.Selected`，并参见[按站点授权](#按站点授权)。
* **Microsoft Entra Service Principal (App-Only)**：以应用身份登录，适用于没有用户在场的无人值守工作流，使用 [Microsoft Entra Service Principal 凭据](/integrations/builtin/credentials/microsoftentraserviceprincipal/)。为应用注册授予 `Sites.Read.All` 应用程序权限（读取）和 `Sites.ReadWrite.All`（写入），并取得管理员同意。如果只想让应用访问特定站点，请改为授予 `Sites.Selected`，并[按站点授予访问权限](/integrations/builtin/credentials/microsoftentraserviceprincipal/#grant-access-per-site)。

节点的版本 1 使用节点专用的 [Microsoft SharePoint 凭据](/integrations/builtin/credentials/microsoft/#sharepoint)。版本 2 不再提供该凭据：它的 token 面向较旧的 SharePoint REST API，无法用于 Microsoft Graph。
:::

## 选择登录方式

两种登录方式都支持所有操作。请根据工作流的运行方式选择：

|                    | Microsoft OAuth2 (Graph)                                                                             | Microsoft Entra Service Principal (App-Only)                                                                                           |
| ------------------ | ---------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| 登录身份            | 个人                                                                                                 | 应用注册                                                                                                                    |
| 最适合             | 以你的身份操作的工作流，或试用节点                                                                     | 无人值守、共享或无用户在场的生产工作流                                                                       |
| 可访问范围          | 已登录用户能访问的内容，以你授予的 scope 为限                                      | 租户中的所有站点，除非你使用[按站点授权](#按站点授权)                                                           |
| 同意方式            | 登录的用户在登录时同意（可能需要管理员允许）                              | 管理员一次性授予管理员同意                                                                                             |
| 失效条件            | 用户的会话被撤销，例如用户离开组织或重置密码之后 | 客户端密钥或证书过期                                                                                               |
| 设置指南            | [Microsoft OAuth2 凭据](/integrations/builtin/credentials/microsoft/)     | [Microsoft Entra Service Principal 凭据](/integrations/builtin/credentials/microsoftentraserviceprincipal/) |

## 操作 <a id="operations"></a>

* **File**：
  * Download：下载文件。
  * Update：重命名文件、替换其内容，或两者都做。
  * Upload：把文件上传到文档库。
* **Item**：
  * Create：在现有列表中创建条目。
  * Create or Update：创建新条目；如果已存在则更新当前条目（upsert）。
  * Delete：从列表中删除条目。
  * Get：从列表中获取条目。
  * Get Many：获取列表中的特定条目，或列出大量条目。
  * Update：更新现有列表中的条目。
* **List**：
  * Get：获取单个列表的详情。
  * Get Many：获取列表的列表。

## 选择站点

每个操作都从 **Site** 开始。有三种设置方式：

* **From List**：按名称搜索你组织的站点。站点搜索需要租户级读取权限（`Sites.Read.All` 或 `Sites.ReadWrite.All`）；按站点授权下不可用。
* **By URL**：粘贴完整的站点地址，例如 `https://contoso.sharepoint.com/sites/mysite`。
* **By ID**：粘贴 Microsoft Graph 文档支持的任一形式的站点 ID：站点选择器和 Graph 返回的复合 ID（`contoso.sharepoint.com,<site-GUID>,<web-GUID>`）、纯站点 GUID、主机名（租户根站点），或 `root`。要找到站点的复合 ID，可以按地址请求：`GET https://graph.microsoft.com/v1.0/sites/contoso.sharepoint.com:/sites/mysite`。

## 按站点授权

一些组织不会给应用授予租户级的 SharePoint 访问权限，而是使用 `Sites.Selected` 权限，把应用授权到单个站点。此节点完全支持这种方式：所有操作和选择器都能正常工作，只有站点搜索除外——没有租户级读取权限时 Microsoft Graph 不支持它。这时请把 **Site** 字段设为 **By URL** 或 **By ID**，两者都不需要搜索。

设置按站点授权：

* **以应用身份登录**：给应用注册授予 `Sites.Selected` 应用程序权限并取得管理员同意，然后为每个站点授予应用 `read` 或 `write` 访问权限。参见 [Grant access per site](/integrations/builtin/credentials/microsoftentraserviceprincipal/#grant-access-per-site)，或 [Provision a SharePoint app registration with the Azure CLI](/integrations/builtin/credentials/microsoftentraserviceprincipal-sharepoint/)——后者提供包含权限清单的复制即用配置。
* **以个人身份登录**：把凭据的 **Scope** 字段设为 `openid offline_access Sites.Selected`。按站点的授权同样要授予应用注册，且已登录的账户也需要能访问该站点。

## 与版本 1 相比的变更

版本 2 是基于 Microsoft Graph API 重建的节点。现有工作流继续使用构建时所用的版本，因此在你添加新节点或切换工作流之前，一切都不会变。届时：

* **凭据改变**。版本 2 使用通用的 Microsoft OAuth2 凭据登录；版本 2 还新增了 Microsoft Entra Service Principal 凭据，用于无人值守的应用级工作流。版本 1 的 **Microsoft SharePoint** 凭据在版本 2 中不再提供：其 token 面向较旧的 SharePoint REST API，无法用于 Microsoft Graph。版本 1 的工作流可以继续原样使用它。
* **条目更新改用微软文档记载的路由**。版本 1 更新条目所用的路由虽然能用，但未出现在微软文档中。版本 2 把更新发送到文档记载的 Microsoft Graph 端点，输出与之前相同，工作流不会察觉差异。当匹配列命中多个条目时，版本 2 也更严格：**Update** 和 **Create or Update** 都会报出清晰的错误并停止，而不像版本 1 的 **Create or Update** 那样创建重复条目。
* **文件下载先获取下载链接**。版本 2 会先向 Microsoft Graph 请求文件的元数据和一个短期预授权的下载链接，再从该链接取回内容。由于链接本身已获授权，n8n 不会在请求该链接时附带你的登录信息。下载的文件与版本 1 完全一致，包括文件名。

## 常见问题

* **按站点权限下站点搜索失败**。只有按站点访问权限的凭据无法通过 Microsoft Graph 列出站点。请把 **Site** 字段切换到 **By URL** 或 **By ID** 模式；如果需要搜索，则授予租户级读取权限（`Sites.Read.All` 或 `Sites.ReadWrite.All`）。
* **403 错误指明了缺失的权限**。节点的权限错误会指出该操作所需的 Microsoft Graph 权限，例如 `Sites.ReadWrite.All (or Sites.Selected granted with write access for this site)`。授予该权限（应用程序权限需要管理员同意），然后重试。使用按站点授权时，还要确认应用已被授权访问你正在使用的站点。
* **Service Principal 凭据测试通过但操作失败**。自 n8n 2.40.0 起，连接测试只检查应用注册能否登录，不检查它持有哪些权限。请确认 SharePoint 应用程序权限已取得管理员同意；使用按站点授权时，还要确认应用已被授权访问该站点。参见 [Microsoft Entra Service Principal 凭据文档](/integrations/builtin/credentials/microsoftentraserviceprincipal/)。
* **连接凭据时报 AADSTS 错误码**。Microsoft 拒绝了登录或 token 交换，例如 AADSTS7000215（客户端密钥无效）、AADSTS7000222（客户端密钥过期）或 AADSTS700027（证书断言被拒绝）。参见 [Microsoft Entra Service Principal 凭据文档中的常见问题](/integrations/builtin/credentials/microsoftentraserviceprincipal/#common-issues)。
* **上传超过 250 MB 的文件失败**。**File: Upload** 和 **File: Update** 在单个请求中发送内容，上限为 250 MB。目前不支持分段上传更大的文件。
* **过滤大列表失败**。SharePoint 只对超过 5,000 条的列表在索引列上过滤。请在 SharePoint 中添加索引（**List settings** > **Indexed columns**），或改用已建索引的列过滤。
* **创建或更新条目时报唯一性约束错误**。列表中的某列强制唯一值，而你要写入的值已存在于另一个条目上。请更改该值，或在 SharePoint 中放宽该列的 **Enforce unique values**。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Microsoft SharePoint 节点的集成模板](https://n8n.io/integrations/microsoft-sharepoint)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

节点的版本 2 使用 Microsoft Graph API。更多关于该服务的信息，参见 [Microsoft 面向 SharePoint 的 Graph 文档](https://learn.microsoft.com/en-us/graph/api/resources/sharepoint)。版本 1 使用 [SharePoint REST API](https://learn.microsoft.com/en-us/sharepoint/dev/sp-add-ins/get-to-know-the-sharepoint-rest-service)。
