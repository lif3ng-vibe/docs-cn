---
title: "行操作"
---


Data Table 节点行操作的参考文档，包括删除、获取、插入、更新和 upsert。

用行操作删除、获取、插入、更新、upsert 或过滤数据表中的行。节点本身的更多信息参见 [Data Table 节点](/integrations/builtin/core-nodes/n8n-nodes-base-datatable/)文档。

### 删除行 <a id="delete-row"></a>

用此操作根据定义的条件从数据表中删除一行或多行。

输入以下参数：

* **Resource**：选择 **Row**。
* **Operation**：选择 **Delete**。
* **Data table**：选择标识要操作的数据表的方式：
  * **From list**：从所有数据表的下拉列表中选择。
  * **By Name**：输入数据表名称。
  * **By ID**：输入数据表 ID
* **Must Match**：选择删除时匹配下一步中定义的 **Any Condition** 还是 **All Conditions**。
* **Conditions**：点击 **Add Condition** 定义要操作的数据表行。可以添加多个条件。每个条件：
  * **Column**：选择要比较的列。
  * **Condition**：选择列值的比较方式：**Equals**、**Not Equals**、**Greater Than**、**Greater Than or Equal**、**Less Than**、**Less Than or Equal**、**Is Empty** 或 **Is Not Empty**。
  * **Value**：输入与列比较的值。可以用固定值，也可以用引用前序节点数据的表达式。**Is Empty** 和 **Is Not Empty** 条件没有此字段。

#### 删除行选项 <a id="delete-row-options"></a>

用这些选项进一步细化操作行为：

* **Dry Run**：开启后模拟删除而不修改表。节点会返回将被删除的行，包括操作前后的状态。

### 获取行 <a id="get-row"></a>

用此操作根据定义的条件从数据表中获取一行或多行。

输入以下参数：

* **Resource**：选择 **Row**。
* **Operation**：选择 **Get**。
* **Data table**：选择标识要操作的数据表的方式：
  * **From list**：从所有数据表的下拉列表中选择。
  * **By Name**：输入数据表名称。
  * **By ID**：输入数据表 ID
* **Must Match**：选择获取时匹配下一步中定义的 **Any Condition** 还是 **All Conditions**。
* **Conditions**：点击 **Add Condition** 定义要操作的数据表行。可以添加多个条件。每个条件：
  * **Column**：选择要比较的列。
  * **Condition**：选择列值的比较方式：**Equals**、**Not Equals**、**Greater Than**、**Greater Than or Equal**、**Less Than**、**Less Than or Equal**、**Is Empty** 或 **Is Not Empty**。
  * **Value**：输入与列比较的值。可以用固定值，也可以用引用前序节点数据的表达式。**Is Empty** 和 **Is Not Empty** 条件没有此字段。
* **Return All**：开启后返回所有匹配的行。也可以关闭它，在 **Limit** 中输入返回的行数量，例如 `50`。
* **Order By**：开启后定义结果排序的列和方向（升序或降序）。关闭则不对结果排序。

#### 表数据变化时读取行

一次性请求大量结果时，n8n 会分批（"页"）依次获取，而不是一次全部取回。

这一过程需要一点时间，如果获取期间有人改动了底层数据（新增、编辑或删除记录），拿回的结果可能有偏差：有些记录可能缺失，有些可能出现两次，结果的不同部分也可能反映的是略微不同时刻的数据。

* **要得到完全准确的结果**：在获取完全结束前，确保没有人新增、编辑或删除记录。
* **如果你在使用 "Return All"**：获取运行期间如果不断有新的匹配记录写入，**Return All** 可能永远无法完成，因为总有更多数据要取。遇到这种情况可以取消操作，它会在当前批次结束后停止。

### 确认行存在 <a id="if-row-exists"></a>

用此操作检查数据表中是否存在匹配定义条件的行。找到匹配行时，节点原样输出收到的输入条目；不存在匹配行时，不输出任何内容。

输入以下参数：

* **Resource**：选择 **Row**。
* **Operation**：选择 **If Row Exists**。
* **Data table**：选择标识要操作的数据表的方式：
  * **From list**：从所有数据表的下拉列表中选择。
  * **By Name**：输入数据表名称。
  * **By ID**：输入数据表 ID
* **Must Match**：选择行必须匹配下一步中定义的 **Any Condition** 还是 **All Conditions**。
* **Conditions**：点击 **Add Condition** 定义要操作的数据表行。可以添加多个条件。每个条件：
  * **Column**：选择要比较的列。
  * **Condition**：选择列值的比较方式：**Equals**、**Not Equals**、**Greater Than**、**Greater Than or Equal**、**Less Than**、**Less Than or Equal**、**Is Empty** 或 **Is Not Empty**。
  * **Value**：输入与列比较的值。可以用固定值，也可以用引用前序节点数据的表达式。**Is Empty** 和 **Is Not Empty** 条件没有此字段。

### 确认行不存在 <a id="if-row-does-not-exist"></a>

用此操作确认数据表中不存在匹配定义条件的行。没有匹配行时，节点原样输出收到的输入条目；存在匹配行时，不输出任何内容。

输入以下参数：

* **Resource**：选择 **Row**。
* **Operation**：选择 **If Row Does Not Exist**。
* **Data table**：选择标识要操作的数据表的方式：
  * **From list**：从所有数据表的下拉列表中选择。
  * **By Name**：输入数据表名称。
  * **By ID**：输入数据表 ID
* **Must Match**：选择行必须匹配下一步中定义的 **Any Condition** 还是 **All Conditions**。
* **Conditions**：点击 **Add Condition** 定义要操作的数据表行。可以添加多个条件。每个条件：
  * **Column**：选择要比较的列。
  * **Condition**：选择列值的比较方式：**Equals**、**Not Equals**、**Greater Than**、**Greater Than or Equal**、**Less Than**、**Less Than or Equal**、**Is Empty** 或 **Is Not Empty**。
  * **Value**：输入与列比较的值。可以用固定值，也可以用引用前序节点数据的表达式。**Is Empty** 和 **Is Not Empty** 条件没有此字段。

### 插入行 <a id="insert-row"></a>

用此操作向数据表插入新行。

输入以下参数：

* **Resource**：选择 **Row**。
* **Operation**：选择 **Insert**。
* **Data table**：选择标识要操作的数据表的方式：
  * **From list**：从所有数据表的下拉列表中选择。
  * **By Name**：输入数据表名称。
  * **By ID**：输入数据表 ID
* **Mapping Column Mode**：选择以下方式之一：
  * **Map Each Column Manually**：手动指定把哪些传入数据字段映射到哪一列。这样即使传入数据字段名与数据表列名不一致也能映射。你可以选择从映射中删除某些值。
  * **Map Automatically**：让节点按名称自动把数据字段匹配到列。要成功映射，传入数据的字段名必须与数据表列名完全一致。所有字段都会被映射。

#### 插入行选项 <a id="insert-row-options"></a>

用这些选项进一步细化操作行为：

* **Optimize Bulk**：开启后不返回插入的数据。可将批量插入性能提升最多 5 倍。

### 更新行 <a id="update-row"></a>

用此操作根据定义的条件更新数据表中的一行或多行。

输入以下参数：

* **Resource**：选择 **Row**。
* **Operation**：选择 **Update**。
* **Data table**：选择标识要操作的数据表的方式：
  * **From list**：从所有数据表的下拉列表中选择。
  * **By Name**：输入数据表名称。
  * **By ID**：输入数据表 ID
* **Must Match**：选择更新时匹配下一步中定义的 **Any Condition** 还是 **All Conditions**。
* **Conditions**：点击 **Add Condition** 定义要操作的数据表行。可以添加多个条件。每个条件：
  * **Column**：选择要比较的列。
  * **Condition**：选择列值的比较方式：**Equals**、**Not Equals**、**Greater Than**、**Greater Than or Equal**、**Less Than**、**Less Than or Equal**、**Is Empty** 或 **Is Not Empty**。
  * **Value**：输入与列比较的值。可以用固定值，也可以用引用前序节点数据的表达式。**Is Empty** 和 **Is Not Empty** 条件没有此字段。
* **Mapping Column Mode**：选择以下方式之一：
  * **Map Each Column Manually**：手动指定把哪些传入数据字段映射到哪一列。这样即使传入数据字段名与数据表列名不一致也能映射。你可以选择从映射中删除某些值。
  * **Map Auomatically**：让节点按名称自动把数据字段匹配到列。要成功映射，传入数据的字段名必须与数据表列名完全一致。所有字段都会被映射。

#### 更新行选项 <a id="update-row-options"></a>

用这些选项进一步细化操作行为：

* **Dry Run**：开启后模拟更新而不修改表。节点会返回将被更新的行，包括操作前后的状态。

### Upsert 行 <a id="upsert-row"></a>

用此操作向数据表执行 upsert。如果存在匹配定义条件的行，就用给定的值更新它；不存在匹配行时，新建一行。

* **Resource**：选择 **Row**。
* **Operation**：选择 **Upsert**。
* **Data table**：选择标识要操作的数据表的方式：
  * **From list**：从所有数据表的下拉列表中选择。
  * **By Name**：输入数据表名称。
  * **By ID**：输入数据表 ID
* **Must Match**：选择 upsert 时匹配下一步中定义的 **Any Condition** 还是 **All Conditions**。
* **Conditions**：点击 **Add Condition** 定义要操作的数据表行。可以添加多个条件。每个条件：
  * **Column**：选择要比较的列。
  * **Condition**：选择列值的比较方式：**Equals**、**Not Equals**、**Greater Than**、**Greater Than or Equal**、**Less Than**、**Less Than or Equal**、**Is Empty** 或 **Is Not Empty**。
  * **Value**：输入与列比较的值。可以用固定值，也可以用引用前序节点数据的表达式。**Is Empty** 和 **Is Not Empty** 条件没有此字段。
* **Mapping Column Mode**：选择以下方式之一：
  * **Map Each Column Manually**：手动指定把哪些传入数据字段映射到哪一列。这样即使传入数据字段名与数据表列名不一致也能映射。你可以选择从映射中删除某些值。
  * **Map Auomatically**：让节点按名称自动把数据字段匹配到列。要成功映射，传入数据的字段名必须与数据表列名完全一致。所有字段都会被映射。

#### Upsert 行选项 <a id="upsert-row-options"></a>

用这些选项进一步细化操作行为：

* **Dry Run**：开启后模拟 upsert 操作而不修改表。节点会返回将被影响的行，包括操作前后的状态。
