---
title: "数据表（Data Table）"
---


本文介绍 n8n（一个工作流自动化平台）中的数据表节点，包含使用指引和示例链接。

用 Data Table 节点创建和管理内部数据表。数据表让你能直接在 n8n 内存储结构化数据，并在多个工作流中使用。

你可以用 Data Table 节点：

* 创建、列出和管理数据表
* 在数据表中插入、更新、删除和 upsert 行
* 用匹配条件查询和获取行

:::note
**使用数据表**

除了在工作流中使用 Data Table 节点，你还可以在项目 **Overview** 的 **Data Tables** 标签页中手动查看和管理数据表。

关于在此标签页中使用数据表的信息，以及何时使用数据表和其局限性的指引，参见[数据表](/build/work-with-data/data-tables/)。
:::

## 资源 <a id="resources"></a>

Data Table 节点支持以下资源：

* **Data Table**：创建、列出、更新和删除表。
* **Row**：在表内插入、获取、更新、删除和 upsert 行。

### 操作 <a id="operations"></a>

可用操作见下方。不同操作类型的参数详情，参见[表操作](/integrations/builtin/core-nodes/n8n-nodes-base-datatable/tables/)和[行操作](/integrations/builtin/core-nodes/n8n-nodes-base-datatable/rows/)页面。

* **Rows**
  * [**Delete:**](/integrations/builtin/core-nodes/n8n-nodes-base-datatable/rows/#delete-row) 删除一行或多行。
  * [**Get:**](/integrations/builtin/core-nodes/n8n-nodes-base-datatable/rows/#get-row) 根据定义的过滤条件从表中获取一行或多行。
  * [**If Row Exists:**](/integrations/builtin/core-nodes/n8n-nodes-base-datatable/rows/#if-row-exists) 指定一组条件，匹配存在于数据表中的输入条目。
  * [**If Row Does Not Exist:**](/integrations/builtin/core-nodes/n8n-nodes-base-datatable/rows/#if-row-does-not-exist) 指定一组条件，匹配不存在于数据表中的输入条目。
  * [**Insert:**](/integrations/builtin/core-nodes/n8n-nodes-base-datatable/rows/#insert-row) 向现有表插入行。
  * [**Update:**](/integrations/builtin/core-nodes/n8n-nodes-base-datatable/rows/#update-row) 更新一或多行。
  * [**Upsert:**](/integrations/builtin/core-nodes/n8n-nodes-base-datatable/rows/#upsert-row) upsert 一行或多行。行存在则更新，否则新建一行。
* **Tables**
  * [**Create:**](/integrations/builtin/core-nodes/n8n-nodes-base-datatable/tables/#create-a-data-table) 新建数据表。
  * [**Delete:**](/integrations/builtin/core-nodes/n8n-nodes-base-datatable/tables/#delete-a-data-table) 删除现有数据表。
  * [**List:**](/integrations/builtin/core-nodes/n8n-nodes-base-datatable/tables/#list-data-tables) 列出现有数据表。
  * [**Update:**](/integrations/builtin/core-nodes/n8n-nodes-base-datatable/tables/#update-a-data-table) 更新现有数据表。

## 相关资源 <a id="related-resources"></a>

[数据表](/build/work-with-data/data-tables/)介绍如何创建和管理数据表。
