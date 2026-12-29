---
title: "CrateDB"
---


了解如何在 n8n 中使用 CrateDB 节点。参考技术文档，把 CrateDB 节点集成到你的工作流中。

用 CrateDB 节点自动化 CrateDB 中的工作，并把 CrateDB 与其他应用集成。n8n 内置支持丰富的 CrateDB 功能，包括在数据库中执行、插入和更新行。

本页列出 CrateDB 节点支持的操作，并提供更多资源的链接。

:::note
**凭据**

身份验证的设置指引参见 [CrateDB 凭据](/integrations/builtin/credentials/cratedb/)。
:::

## 操作 <a id="operations"></a>

* Execute an SQL query
* Insert rows in database
* Update rows in database

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 CrateDB 节点的集成模板](https://n8n.io/integrations/cratedb)或[搜索全部模板](https://n8n.io/workflows/)

## 节点参考 <a id="node-reference"></a>

### 指定列的数据类型 <a id="specify-a-columns-data-type"></a>

要指定列的数据类型，在列名后面追加 `:type`，其中 `type` 是你想要该列使用的数据类型。例如，想给 **id** 列指定 `int` 类型、给 **name** 列指定 `text` 类型，可以在 **Columns** 字段中使用这样一段：`id:int,name:text`。
