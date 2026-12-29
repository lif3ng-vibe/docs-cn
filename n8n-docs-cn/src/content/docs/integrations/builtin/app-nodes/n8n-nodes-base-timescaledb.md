---
title: "TimescaleDB"
---


了解如何在 n8n 中使用 TimescaleDB 节点。参考技术文档，把 TimescaleDB 节点集成到你的工作流中。

用 TimescaleDB 节点自动化 TimescaleDB 中的工作，并把 TimescaleDB 与其他应用集成。n8n 内置支持丰富的 TimescaleDB 功能，包括执行 SQL 查询，以及向数据库插入和更新行。

本页列出 TimescaleDB 节点支持的操作，并提供更多资源的链接。

:::note
**凭据**

身份验证的设置指引参见 [TimescaleDB 凭据](/integrations/builtin/credentials/timescaledb/)。
:::

## 操作 <a id="operations"></a>

* Execute an SQL query
* Insert rows in database
* Update rows in database

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 TimescaleDB 节点的集成模板](https://n8n.io/integrations/timescaledb)或[搜索全部模板](https://n8n.io/workflows/)

## 指定列的数据类型 <a id="specify-a-columns-data-type"></a>

要指定列的数据类型，请在列名后附加 `:type`，其中 `type` 是你希望该列使用的类型。例如，要把 **id** 列指定为 `int`、**name** 列指定为 `text`，可以在 **Columns** 字段中使用如下片段：`id:int,name:text`。
