---
title: "Grist"
---


了解如何在 n8n 中使用 Grist 节点。参考技术文档，把 Grist 节点集成到你的工作流中。

用 Grist 节点自动化 Grist 中的工作，并把 Grist 与其他应用集成。n8n 内置支持丰富的 Grist 功能，包括创建、更新、删除和读取表中的行。

本页列出 Grist 节点支持的操作，并提供更多资源的链接。

:::note
**凭据**

身份验证的设置指引参见 [Grist 凭据](/integrations/builtin/credentials/grist/)。
:::

## 操作 <a id="operations"></a>

* Create rows in a table
* Delete rows from a table
* Read rows from a table
* Update rows in a table

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Grist 节点的集成模板](https://n8n.io/integrations/grist)或[搜索全部模板](https://n8n.io/workflows/)

## 获取 Row ID <a id="get-the-row-id"></a>

要更新或删除某条记录，你需要 Row ID。获取 Row ID 有两种方式：

**在 Grist 中创建一个 Row ID 列**

在 Grist 表中新建一个列，公式为 `$id`。

**使用 Get All 操作**

**Get All** 操作会随字段一起返回每条记录的 Row ID。

你可以用表达式 `{{$("GristNodeName").item.json.id}}` 获取它。

## 使用 Get All 操作时过滤记录 <a id="filter-records-when-using-the-get-all-operation"></a>

* 选择 **Add Option**，然后从下拉列表中选择 **Filter**。
* 你可以为任意数量的列添加过滤条件。结果只会包含匹配所有列的记录。
* 对于每一列，你可以输入任意多个以逗号分隔的值。结果会包含匹配该列任意一个值的记录。
