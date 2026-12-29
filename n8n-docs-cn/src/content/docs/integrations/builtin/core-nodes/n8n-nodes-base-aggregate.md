---
title: "聚合（Aggregate）"
---


本文介绍 n8n（一个工作流自动化平台）中的 Aggregate 节点，包含使用指引和示例链接。

用 Aggregate 节点把相互独立的条目（或其中的一部分内容）聚合到一起，形成单个条目。

## 节点参数 <a id="node-parameters"></a>

开始使用节点时，先选择要使用的 **Aggregate** 模式：

* [**Individual Fields**](#individual-fields)：单独聚合各个字段。
* [**All Item Data**](#all-item-data)：把全部条目数据聚合为一个列表。

### Individual Fields <a id="individual-fields"></a>

* **Input Field Name**：输入输入数据中要聚合到一起的字段名。
* **Rename Field**：此开关控制是否在聚合输出数据中为字段另取名称。打开后即可添加新的字段名。如果要聚合多个字段，必须提供新的输出字段名，不能让多个字段都保持未定义。
  * **Output Field Name**：打开 **Rename Field** 后会显示此字段。输入聚合输出数据的字段名。

更多配置选项参见 [Node options](#node-options)。

### All Item Data <a id="all-item-data"></a>

* **Put Output in Field**：输入用于输出数据的字段名。
* **Include**：选择输出中包含哪些字段，可选：
  * **All fields**：输出包含所有字段的数据，无需其他参数。
  * **Specified Fields**：选择此选项后，在 **Fields To Include** 参数中输入逗号分隔的字段列表，输出只包含列表中的这些字段。
  * **All Fields Except**：选择此选项后，在 **Fields To Exclude** 参数中输入逗号分隔的字段列表，输出包含不在列表中的所有字段。

更多配置选项参见 [Node options](#node-options)。

## 节点选项 <a id="node-options"></a>

你可以用这些 **Options** 进一步配置该节点：

* **Disable Dot Notation**：选择 **Individual Fields** 聚合模式时会显示此开关。它控制是否禁止在字段名中用 `parent.child` 引用子字段（开启为禁止，默认关闭即允许）。
* **Merge Lists**：选择 **Individual Fields** 聚合模式时会显示此开关。如果要聚合的字段本身是列表，而你希望输出单个扁平列表而不是列表的列表，就打开它。
* **Include Binaries**：两种聚合模式都会显示此开关。如果要把输入中的二进制数据包含进新输出，就打开它。
* **Keep Missing And Null Values**：选择 **Individual Fields** 聚合模式时会显示此开关。打开后，当输入中存在空值或缺失值时，输出列表会加入一个 null（空）条目；关闭时输出会忽略空值或缺失值。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Aggregate 节点的集成模板](https://n8n.io/integrations/aggregate)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

进一步了解 n8n 工作流中的[数据结构与数据流](/build/work-with-data/)。
