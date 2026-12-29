---
title: "QuestDB"
---


了解如何在 n8n 中使用 QuestDB 节点。参考技术文档，把 QuestDB 节点集成到你的工作流中。

用 QuestDB 节点自动化 QuestDB 中的工作，并把 QuestDB 与其他应用集成。n8n 支持通过 QuestDB 执行 SQL 查询，并在数据库中插入行。

本页列出 QuestDB 节点支持的操作，并提供更多资源的链接。

:::note
**凭据**

身份验证的设置指引参见 [QuestDB 凭据](/integrations/builtin/credentials/questdb/)。
:::

## 操作 <a id="operations"></a>

* Executes a SQL query.
* Insert rows in database.

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 QuestDB 节点的集成模板](https://n8n.io/integrations/questdb)或[搜索全部模板](https://n8n.io/workflows/)

## 节点参考 <a id="node-reference"></a>

### 指定列的数据类型 <a id="specify-a-columns-data-type"></a>

要指定列（column）的数据类型，在列名后面加上 `:type`，其中 `type` 是你希望该列使用的类型。例如，要为列 **id** 指定 `int` 类型、为列 **name** 指定 `text` 类型，可以在 **Columns** 字段中使用以下片段：`id:int,name:text`。
