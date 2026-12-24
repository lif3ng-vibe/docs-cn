---
title: "Airtable"
---


了解如何在 n8n 中使用 Airtable 节点。参考技术文档，把 Airtable 节点集成到你的工作流中。

用 Airtable 节点自动化 Airtable 中的工作，并把 Airtable 与其他应用集成。n8n 内置支持丰富的 Airtable 功能，包括创建、读取、列举、更新和删除表（table）。

本页列出 Airtable 节点支持的操作，并提供更多资源的链接。

:::note
**凭据**

身份验证的设置指引参见 [Airtable 凭据](/integrations/builtin/credentials/airtable/)。
:::

## 操作 <a id="operations"></a>

* Append the data to a table
* Delete data from a table
* List data from a table
* Read data from a table
* Update data in a table

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 n8n-nodes-base.airtable 的集成模板](https://n8n.io/integrations/airtable)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

n8n 为 Airtable 提供了触发器节点。更多信息参见 [Airtable Trigger 节点文档](/integrations/builtin/trigger-nodes/n8n-nodes-base-airtabletrigger/)。

更多关于该服务的信息，参见 [Airtable 的文档](https://airtable.com/developers/web/api/introduction)。

### 操作不受支持时怎么办 <a id="what-to-do-if-your-operation-isnt-supported"></a>

如果此节点不支持你想执行的操作，可以使用 [HTTP Request 节点](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/)调用该服务的 API。

你可以在 HTTP Request 节点中使用为该服务创建的凭据：

1. 在 HTTP Request 节点中，选择 **Authentication** > **Predefined Credential Type**。
2. 选择你要连接的服务。
3. 选择你的凭据。

更多信息参见[自定义 API 操作](/integrations/builtin/custom-api-actions-for-existing-nodes/)。

## 节点参考 <a id="node-reference"></a>

### 获取 Record ID <a id="get-the-record-id"></a>

要获取特定记录的数据，你需要 Record ID。获取 Record ID 有两种方式。

### 在 Airtable 中创建 Record ID 列 <a id="create-a-record-id-column-in-airtable"></a>

要在表中创建 `Record ID` 列，参见这篇[文章](https://support.airtable.com/docs/finding-airtable-ids)。之后你就可以在 Airtable 节点中使用这个 Record ID。

### 使用 List 操作 <a id="use-the-list-operation"></a>

要获取记录的 Record ID，可以使用 Airtable 节点的 **List** 操作。该操作会连同字段一起返回 Record ID。之后你就可以在 Airtable 节点中使用这个 Record ID。

### 使用 List 操作时过滤记录 <a id="filter-records-when-using-the-list-operation"></a>

要从你的 Airtable base 中过滤记录，请使用 **Filter By Formula** 选项。例如，如果你想返回属于 `n8n` 组织的所有用户，请按照以下步骤操作：

1. 从 **Operation** 下拉列表中选择 "List"。
2. 在 **Base ID** 和 **Table** 字段中分别输入 base ID 和表名。
3. 点击 **Add Option**，然后从下拉列表中选择 "Filter By Formula"。
4. 在 **Filter By Formula** 字段中输入以下公式：`{Organization}='n8n'`。

同样，如果你想返回不属于 `n8n` 组织的所有用户，请使用以下公式：`NOT({Organization}='n8n')`。

更多关于公式的信息，参见 Airtable 的[文档](https://support.airtable.com/docs/formula-field-reference)。

## 常见问题 <a id="common-issues"></a>

常见错误、问题及建议的解决步骤参见[常见问题](/integrations/builtin/app-nodes/n8n-nodes-base-airtable/common-issues/)。
