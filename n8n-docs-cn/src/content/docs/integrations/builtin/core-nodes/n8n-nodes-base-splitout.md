---
title: "Split Out"
---


本文介绍 n8n（一个工作流自动化平台）中的 Split Out 节点，包含使用指引和示例链接。

用 Split Out 节点把一个包含列表的单个数据条目拆分成多个条目。例如，你有一个客户列表，想把它拆开，让每个客户各占一个条目。

## 节点参数 <a id="node-parameters"></a>

使用以下参数配置此节点。

### Field to Split Out <a id="field-to-split-out"></a>

输入包含要拆分成单个条目的列表的字段名。

如果输入是二进制数据，请在表达式中用 `$binary` 来设置要拆分的字段。

### Include <a id="include"></a>

选择是否保留、以及如何保留输入数据中的其他字段，让它们随每个新的单个条目一起输出。

可选项：

* **No Other Fields**：不包含其他字段。
* **All Other Fields**：包含所有其他字段。
* **Selected Other Fields**：仅包含选定的字段。
  * **Fields to Include**：输入要包含的字段，用逗号分隔。

## 节点选项 <a id="node-options"></a>

### Disable Dot Notation <a id="disable-dot-notation"></a>

默认情况下，n8n 启用点号表示法，以 `parent.child` 的格式引用子字段。使用此选项可以禁用点号表示法（开关打开）或继续使用点号（开关关闭）。

### Destination Field Name <a id="destination-field-name"></a>

输入输出中拆分字段内容要写入的目标字段名。

### Include Binary <a id="include-binary"></a>

选择是否把输入中的二进制数据包含到新输出中（开关打开则包含，关闭则不包含）。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Split Out 节点的集成模板](https://n8n.io/integrations/split-out)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

进一步了解 n8n 工作流中的[数据结构与数据流](/build/work-with-data/)。
