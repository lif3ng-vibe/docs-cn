---
title: "Nodeinputdata"
---


## `$input`.**`all()`** <a id="dollarinputall"></a>

**说明**：返回当前节点输入条目组成的数组

**语法**：`$input`.all(branchIndex?, runIndex?)

**返回**：Array

**来源**：n8n 自定义功能

**参数**：

* `branchIndex` (Number) - 可选 - 要使用的节点输出分支索引。默认为第一个分支（索引 0）
* `runIndex` (Number) - 可选 - 要使用的节点运行轮次。默认为第一次运行（索引 0）

## `$input`.**`first()`** <a id="dollarinputfirst"></a>

**说明**：返回当前节点的第一个输入条目

**语法**：`$input`.first(branchIndex?, runIndex?)

**返回**：Item

**来源**：n8n 自定义功能

**参数**：

* `branchIndex` (Number) - 可选 - 要使用的节点输出分支索引。默认为第一个分支（索引 0）
* `runIndex` (Number) - 可选 - 要使用的节点运行轮次。默认为第一次运行（索引 0）

## `$input`.**`item`** <a id="dollarinputitem"></a>

**说明**：返回当前正在处理的输入条目

**语法**：`$input`.`$input`.**`item`**

**返回**：Item

**来源**：n8n 自定义功能

## `$input`.**`last()`** <a id="dollarinputlast"></a>

**说明**：返回当前节点的最后一个输入条目

**语法**：`$input`.last(branchIndex?, runIndex?)

**返回**：Item

**来源**：n8n 自定义功能

**参数**：

* `branchIndex` (Number) - 可选 - 要使用的节点输出分支索引。默认为第一个分支（索引 0）
* `runIndex` (Number) - 可选 - 要使用的节点运行轮次。默认为第一次运行（索引 0）

## `$input`.**`params`** <a id="dollarinputparams"></a>

**说明**：当前节点的配置设置。即你在配置节点时在节点内填写的参数（例如它的操作）。

**语法**：`$input`.`$input`.**`params`**

**返回**：NodeParams

**来源**：n8n 自定义功能

## 相关资源

* [表达式参考](/build/work-with-data/transform-data/expression-reference/)
