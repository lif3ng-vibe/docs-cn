---
title: "Microsoft Excel (SharePoint)"
---


了解如何在 n8n 中使用 Microsoft Excel (SharePoint) 节点。参考技术文档，把 Microsoft Excel (SharePoint) 节点集成到你的工作流中。

用 Microsoft Excel (SharePoint) 节点读写存储在 SharePoint 文档库中的 Excel 工作簿，包括通过 Microsoft Teams 站点共享的工作簿。

本页列出 Microsoft Excel (SharePoint) 节点支持的操作、选择工作簿的指引，以及更多资源的链接。

:::note
**凭据**

此节点通过 **Authentication** 下拉框选择两种登录方式之一：

* **Microsoft OAuth2 (Graph)**：以个人身份登录，使用通用的 [Microsoft OAuth2 凭据](/integrations/builtin/credentials/microsoft/)。在凭据的 **Scope** 字段中填入节点需要的 scope：浏览和读取用 `Sites.Read.All`，写入用 `Sites.ReadWrite.All`。还要包含 `openid offline_access`，凭据才能刷新 token。例如，要执行此节点的全部操作，可填写：`openid offline_access Sites.ReadWrite.All`。
* **Microsoft Entra Service Principal (App-Only)**：以应用身份登录，适用于没有用户在场的无人值守工作流，使用 [Microsoft Entra Service Principal 凭据](/integrations/builtin/credentials/microsoftentraserviceprincipal/)。为应用注册授予 `Sites.Read.All`（读取）和 `Sites.ReadWrite.All`（写入）权限，并取得管理员同意。如果只想让应用访问特定站点，可以改为对每个站点授予 `Sites.Selected`。

此节点只接受以上两种凭据。节点专用的 **Microsoft Excel** 和 **Microsoft SharePoint** 凭据都无法用于它：Excel 凭据不包含 SharePoint（`Sites.*`）scope，而 SharePoint 凭据签发的是面向 SharePoint REST API 的 token，不是此节点所用的 Microsoft Graph token。
:::

## 该用哪个 Excel 节点？

n8n 有两个 Excel 节点：

* **Microsoft Excel (OneDrive)**：用于存储在个人或企业 OneDrive 中的工作簿。
* **Microsoft Excel (SharePoint)**（本节点）：用于存储在 SharePoint 文档库中的工作簿，包括位于 Teams 站点后面的文件。此节点还支持应用级登录，因此适合无人值守的工作流。

如果有人把工作簿链接分享给你，且链接指向 SharePoint 站点，就用这个节点。

## 选择工作簿

让节点指向某个工作簿有三种方式：

* **粘贴工作簿地址**（默认）：从 SharePoint 或 Excel 复制链接（**Share** > **Copy link**），粘贴到 **Workbook** 字段。直接从复制按钮得到的链接无需修改即可使用，你也不需要先选择站点或文档库。
* **从列表中选择**：先选择 **Site** 和 **Document Library**，再按名称搜索工作簿。
* **按 ID**：直接粘贴工作簿的 ID。

## 操作

* **Sheet**：
  * Append：把行追加到工作表末尾。
  * Append or Update：追加新行；如果已存在则更新当前行。
  * Clear：清空工作表或某个范围。
  * Delete：删除工作表。
  * Get Many：获取工作簿的工作表列表。
  * Get Rows：从某个范围或工作表已用范围中读取行。
  * Update：更新按列值匹配到的行。
* **Table**：
  * Append：把行追加到表末尾。
  * Convert to Range：把表转换为普通的单元格区域。
  * Create：从单元格区域创建表。
  * Delete：删除表。
  * Get Columns：获取表的列列表。
  * Get Many：获取工作簿的表列表。
  * Get Rows：获取表的行列表。
  * Lookup：查找特定列值并返回匹配的行。
* **Workbook**：
  * Add Sheet：向工作簿添加新工作表。
  * Delete：删除工作簿。
  * Get Many：获取文档库中的工作簿列表。

更多操作还在开发中，上线后本页会随之更新。

## 模板与示例

[搜索全部模板](https://n8n.io/workflows/)，查找使用此节点的示例。

## 相关资源

更多关于该服务的信息，参见 [Microsoft 的 Excel Graph API 文档](https://learn.microsoft.com/en-us/graph/api/resources/excel)。
