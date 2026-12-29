---
title: "引用先前节点"
description: "处理当前节点输入与先前节点输出的方法。"
---


处理当前节点输入与先前节点输出的方法。

在 n8n 中处理数据时，你经常需要引用当前节点或工作流中先前节点的信息。

## 常用引用方式 <a id="common-ways-of-referencing"></a>

最常用的数据访问方法有：

* **`$json`**：访问当前输入条目的 JSON 数据
* **`$('<node-name>').item.json`**：访问先前节点中某个[关联条目](/build/work-with-data/reference-data/link-data-items/)的 JSON 数据
* **`$('<node-name>').item.binary`**：访问先前节点中某个[关联条目](/build/work-with-data/reference-data/link-data-items/)的二进制数据（文件、图片）

## 其他引用方法 <a id="other-referencing-methods"></a>

以下方法在表达式和 Code 节点中均可使用：

| 方法                         | 说明                                    |
| -------------------------- | ---------------------------------------------- |
| `$binary`                  | 访问当前输入条目的二进制数据 |
| `$input.item`              | 当前正在处理的输入条目       |
| `$('<node-name>').first()` | 获取指定节点的第一个条目       |
| `$('<node-name>').last()`  | 获取指定节点的最后一个条目        |
| `$('<node-name>').all()`   | 获取指定节点的全部条目            |

## 当前节点的输入 <a id="current-node-input"></a>

处理当前节点输入的方法。部分方法和变量在 Code 节点中不可用。

:::note
**Python 支持**

你可以在 Code 节点中使用 Python。表达式不支持 Python。
:::

**JavaScript**


| 方法                       | 说明                                                                                                                                                                                                           |       在 Code 节点中可用？       |
| ---------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :---------------------------------: |
| `$binary`                    | `$input.item.binary` 的简写。节点传入的二进制数据                                                                                                                                                  |                  ❌                  |
| `$input.item`                | 当前节点正在处理的输入条目。成对条目与条目关联的更多信息请参考[条目关联](/build/work-with-data/reference-data/link-data-items/)。 |                  ✅                  |
| `$input.all()`               | 当前节点中的全部输入条目。                                                                                                                                                                                      |                  ✅                  |
| `$input.first()`             | 当前节点中的第一个输入条目。                                                                                                                                                                                     |                  ✅                  |
| `$input.last()`              | 当前节点中的最后一个输入条目。                                                                                                                                                                                      |                  ✅                  |
| `$input.params`              | 包含前一个节点查询设置的对象。其中包括它执行的操作、结果限制等数据。                                                                                 |                  ✅                  |
| `$json`                      | `$input.item.json` 的简写。节点传入的 JSON 数据。条目结构请参考[数据结构](/build/work-with-data/understand-n8ns-data-structure/)。            | ✅（每个条目运行一次时） |
| `$input.context.noItemsLeft` | 布尔值。仅在使用 Loop Over Items 节点时可用。提供节点内部运行状况的信息。可用它判断节点是否仍在处理条目。                        |                  ✅                  |


**Python**


| 方法                       | 说明                                                                                                                                                                                                                                                               |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `_input.item`                | 当前节点正在处理的输入条目。成对条目与条目关联的更多信息请参考[条目关联](/build/work-with-data/reference-data/link-data-items/)。                                                     |
| `_input.all()`               | 当前节点中的全部输入条目。                                                                                                                                                                                                                                          |
| `_input.first()`             | 当前节点中的第一个输入条目。                                                                                                                                                                                                                                         |
| `_input.last()`              | 当前节点中的最后一个输入条目。                                                                                                                                                                                                                                              |
| `_input.params`              | 包含前一个节点查询设置的对象。其中包括它执行的操作、结果限制等数据。                                                                                                                                     |
| `_json`                      | `_input.item.json` 的简写。节点传入的 JSON 数据。条目结构请参考[数据结构](/build/work-with-data/understand-n8ns-data-structure/)。把 **Mode** 设为 **Run Once for Each Item** 时可用。 |
| `_input.context.noItemsLeft` | 布尔值。仅在使用 Loop Over Items 节点时可用。提供节点内部运行状况的信息。可用它判断节点是否仍在处理条目。                                                                            |


## 其他节点的输出 <a id="output-of-other-nodes"></a>

处理其他节点输出的方法。部分方法和变量在 Code 节点中不可用。

| 方法                                                 | 说明                                                                                                                                                                                                                            | 在 Code 节点中可用？ |
| ------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :---------------------: |
| `$("<node-name>").all(branchIndex?, runIndex?)`        | 返回指定节点的全部条目。如果不传 `branchIndex`，默认使用把 `node-name` 连接到你使用表达式或代码的节点的那条输出。                                                          |            ✅            |
| `$("<node-name>").first(branchIndex?, runIndex?)`      | 指定节点输出的第一个条目。如果不传 `branchIndex`，默认使用把 `node-name` 连接到你使用表达式或代码的节点的那条输出。                                                      |            ✅            |
| `$("<node-name>").last(branchIndex?, runIndex?)`       | 指定节点输出的最后一个条目。如果不传 `branchIndex`，默认使用把 `node-name` 连接到你使用表达式或代码的节点的那条输出。                                                       |            ✅            |
| `$("<node-name>").item`                                | 关联条目。即指定节点中用于生成当前条目的那个条目。条目关联的更多信息请参考[条目关联](/build/work-with-data/reference-data/link-data-items/)。    |            ✅            |
| `$("<node-name>").item.binary`                         | 关联条目的二进制数据，以二进制属性名为键（默认为 `data`）。可用属性请参考 [`BinaryFile`](/build/work-with-data/transform-data/expression-reference/binaryfile/)。 |            ✅            |
| `$("<node-name>").params`                              | 包含指定节点查询设置的对象。其中包括它执行的操作、结果限制等数据。                                                                                                     |            ✅            |
| `$("<node-name>").context`                             | 布尔值。仅在使用 Loop Over Items 节点时可用。提供节点内部运行状况的信息。可用它判断节点是否仍在处理条目。                                         |            ✅            |
| `$("<node-name>").itemMatching(currentNodeInputIndex)` | 在 Code 节点中，如果你需要从输入条目回溯，请用它代替 `$("<node-name>").item`。                                                                                                                                  |            ✅            |

## 引用先前节点的二进制数据

`$('<node-name>').item` 返回完整的[关联条目](/build/work-with-data/reference-data/link-data-items/)，所以读取它的二进制数据和读取 JSON 数据的方式一样：用 `.item.json` 访问条目的 JSON 对象，用 `.item.binary` 访问它的二进制数据（文件、图片及其他附件）。

一个条目可以携带多个二进制属性，各自有独立的名称，因此 `.item.binary` 返回的是这些属性组成的对象，而不是单个值。大多数节点在名为 `data` 的属性下输出二进制数据，但具体名称取决于上游节点。每个二进制属性都是一个 `BinaryFile`，包含 `fileName`、`mimeType`、`fileExtension` 等字段。

例如，获取 **HTTP Request** 节点产生的二进制属性 `data` 的文件名：

```js
{{ $('HTTP Request').item.binary.data.fileName }}
```

二进制数据以及产生二进制数据的节点的更多信息，请参考[二进制数据](/build/work-with-data/handle-special-data-types/work-with-files-and-images/)。

## 相关资源

* [数据引用](/build/work-with-data/reference-data/)
* [使用 UI 映射器](/build/work-with-data/reference-data/use-the-ui-mapper/)
* [链接数据条目](/build/work-with-data/reference-data/link-data-items/)
