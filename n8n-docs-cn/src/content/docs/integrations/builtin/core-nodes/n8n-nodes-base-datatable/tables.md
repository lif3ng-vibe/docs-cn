---
title: "表操作"
---


Data Table 节点表操作的参考文档，包括创建、删除、列出和更新。

用表操作创建、删除、列出和更新数据表。节点本身的更多信息参见 [Data Table 节点](/integrations/builtin/core-nodes/n8n-nodes-base-datatable/)文档。

### 创建数据表 <a id="create-a-data-table"></a>

用此操作新建数据表。

输入以下参数：

* **Resource**：选择 **Table**。
* **Operation**：选择 **Create**。
* **Name**：输入数据表名称，或用表达式定义。
* **Columns**：点击 **Add Column** 为数据表的列定义参数。可以添加多列。每一列：
  * **Name**：设置列名，或用表达式定义。
  * **Type**：选择列的数据类型：**Boolean**、**Date**、**Number** 或 **String**。

#### 创建数据表选项 <a id="create-a-data-table-options"></a>

用这些选项进一步细化操作行为：

* **Reuse Existing Tables**：开启后，如果已存在同名表，直接返回现有表而不报错。

### 删除数据表 <a id="delete-a-data-table"></a>

用此操作永久删除现有数据表。此操作无法撤销。

输入以下参数：

* **Resource**：选择 **Table**。
* **Operation**：选择 **Delete**。
* **Data table**：选择标识待删除数据表的方式：
  * **From list**：从所有数据表的下拉列表中选择。
  * **By Name**：输入数据表名称。
  * **By ID**：输入数据表 ID

### 列出数据表 <a id="list-data-tables"></a>

用此操作列出现有数据表。可以返回全部表、按上限返回部分表，或过滤要返回的表。

输入以下参数：

* **Resource**：选择 **Table**。
* **Operation**：选择 **List**。
* **Return All**：开启后返回所有匹配的表。也可以关闭它，在 **Limit** 中输入返回的表数量，例如 `50`。

#### 列出数据表选项 <a id="list-data-tables-options"></a>

用这些选项进一步细化操作行为：

* **Filter by Name**：输入值或表达式，返回名称包含指定文本的数据表。匹配不区分大小写。
* **Sort Field**：选择用于排序的字段。
* **Sort Direction**：选择按 **Ascending** 还是 **Descending** 方向排序。

### 更新数据表 <a id="update-a-data-table"></a>

用此操作更新现有数据表的名称。

输入以下参数：

* **Resource**：选择 **Table**。
* **Operation**：选择 **Update**。
* **Data table**：选择标识待更新数据表的方式：
  * **From list**：从所有数据表的下拉列表中选择。
  * **By Name**：输入数据表名称。
  * **By ID**：输入数据表 ID
* **New name**：输入值或表达式，为数据表设置新名称。
