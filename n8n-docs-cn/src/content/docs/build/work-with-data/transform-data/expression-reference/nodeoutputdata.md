---
title: "Nodeoutputdata"
---


## `$()`.**`all()`** <a id="dollarall"></a>

**说明**：返回该节点输出条目组成的数组

**语法**：`$()`.all(branchIndex?, runIndex?)

**返回**：Array

**来源**：n8n 自定义功能

**参数**：

* `branchIndex` (Number) - 可选 - 要使用的节点输出分支。默认为第一个分支（索引 0）
* `runIndex` (Number) - 可选 - 要使用的节点运行轮次。默认为第一次运行（索引 0）

## `$()`.**`first()`** <a id="dollarfirst"></a>

**说明**：返回该节点输出的第一个条目

**语法**：`$()`.first(branchIndex?, runIndex?)

**返回**：Item

**来源**：n8n 自定义功能

**参数**：

* `branchIndex` (Number) - 可选 - 要使用的节点输出分支。默认为第一个分支（索引 0）
* `runIndex` (Number) - 可选 - 要使用的节点运行轮次。默认为第一次运行（索引 0）

## `$()`.**`isExecuted`** <a id="dollarisexecuted"></a>

**说明**：节点已执行则为 `true`，否则为 `false`

**语法**：`$()`.`$()`.**`isExecuted`**

**返回**：Boolean

**来源**：n8n 自定义功能

## `$()`.**`item`** <a id="dollaritem"></a>

**说明**：返回匹配的条目，即用于在当前节点中生成当前条目的那个条目。[更多信息](/build/work-with-data/reference-data/link-data-items/)

**语法**：`$()`.`$()`.**`item`**

**返回**：Item

**来源**：n8n 自定义功能

## `$()`.**`itemMatching()`** <a id="dollaritemmatching"></a>

**说明**：返回匹配的条目，即用于在当前节点中生成指定索引处条目的那个条目。[更多信息](/build/work-with-data/reference-data/link-data-items/)

**语法**：`$()`.itemMatching(currentItemIndex?)

**返回**：Item

**来源**：n8n 自定义功能

**参数**：

* `currentItemIndex` (Number) - 当前节点中要与之匹配的条目的索引。

## `$()`.**`last()`** <a id="dollarlast"></a>

**说明**：返回该节点输出的最后一个条目

**语法**：`$()`.last(branchIndex?, runIndex?)

**返回**：Item

**来源**：n8n 自定义功能

**参数**：

* `branchIndex` (Number) - 可选 - 要使用的节点输出分支。默认为第一个分支（索引 0）
* `runIndex` (Number) - 可选 - 要使用的节点运行轮次。默认为第一次运行（索引 0）

## `$()`.**`params`** <a id="dollarparams"></a>

**说明**：指定节点的配置设置。即你在该节点的 UI 中填写的参数（例如它的操作）。

**语法**：`$()`.`$()`.**`params`**

**返回**：NodeParams

**来源**：n8n 自定义功能

## 相关资源

* [表达式参考](/build/work-with-data/transform-data/expression-reference/)
