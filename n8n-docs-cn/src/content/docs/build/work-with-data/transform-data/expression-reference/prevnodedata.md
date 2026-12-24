---
title: "Prevnodedata"
---


## **`name`** <a id="name"></a>

**说明**：当前输入来源节点的名称。

如果节点有多个输入连接器（例如 "Merge" 节点），总是使用当前节点的第一个输入连接器。

**语法**：**`name`**

**返回**：String

**来源**：n8n 自定义功能

## **`outputIndex`** <a id="outputindex"></a>

**说明**：当前输入来源输出连接器的索引。当前一个节点有多个输出时使用（例如 "If" 或 "Switch" 节点）。

如果节点有多个输入连接器（例如 "Merge" 节点），总是使用当前节点的第一个输入连接器。

**语法**：**`outputIndex`**

**返回**：Number

**来源**：n8n 自定义功能

## **`runIndex`** <a id="runindex"></a>

**说明**：生成当前输入的前一个节点的运行轮次。

如果节点有多个输入连接器（例如 "Merge" 节点），总是使用当前节点的第一个输入连接器。

**语法**：**`runIndex`**

**返回**：Number

**来源**：n8n 自定义功能

## 相关资源

* [表达式参考](/build/work-with-data/transform-data/expression-reference/)
