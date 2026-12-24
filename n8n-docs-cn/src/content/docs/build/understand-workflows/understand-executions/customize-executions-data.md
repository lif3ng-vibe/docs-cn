---
title: "自定义执行数据"
description: "用 Code 节点给工作流执行添加自定义数据。之后即可按这些数据过滤执行。"
---


用 Code 节点给工作流执行添加自定义数据。之后即可按这些数据过滤执行。

你可以用 Code 节点或 [Execution Data 节点](/integrations/builtin/core-nodes/n8n-nodes-base-executiondata/)为工作流设置自定义数据。n8n 会把数据记录到每次执行上。之后你可以在过滤执行列表时使用这些数据，或在你的工作流里用 Code 节点取回它们。

:::note
**功能可用性**

自定义执行数据在以下环境可用：

* **n8n Cloud**：Pro、Enterprise
* **自托管**：Registered Community、Enterprise
  :::

## 用 Code 节点设置和访问自定义数据 <a id="set-and-access-custom-data-using-the-code-node"></a>

本节介绍如何用 Code 节点设置和访问数据。用 Execution Data 节点设置数据的信息参见 [Execution Data 节点](/integrations/builtin/core-nodes/n8n-nodes-base-executiondata/)。你无法用 Execution Data 节点读取自定义数据。

### 设置自定义执行数据 <a id="set-custom-executions-data"></a>

设置一条额外的数据：

**JavaScript**


```js
$execution.customData.set("key", "value");
```


**Python**


```python
_execution.customData.set("key", "value");
```


设置全部额外数据。这会覆盖该执行的自定义数据对象整体：

**JavaScript**


```js
$execution.customData.setAll({"key1": "value1", "key2": "value2"})
```


**Python**


```python
_execution.customData.setAll({"key1": "value1", "key2": "value2"})
```


有一些限制：

* 必须是字符串
* `key` 最长 50 个字符
* `value` 最长 255 个字符
* n8n 最多支持 10 条自定义数据

### 在执行期间访问自定义数据对象 <a id="access-the-custom-data-object-during-execution"></a>

你可以在执行期间读取自定义数据对象，或其中的某个具体值：

**JavaScript**


```js
// Access the current state of the object during the execution
const customData = $execution.customData.getAll();

// Access a specific value set during this execution
const customData = $execution.customData.get("key");
```


**Python**


```python
# Access the current state of the object during the execution
customData = _execution.customData.getAll();

# Access a specific value set during this execution
customData = _execution.customData.get("key");
```


## 相关资源

* [理解执行](/build/understand-workflows/understand-executions/)
* [手动、部分与生产执行](/build/understand-workflows/understand-executions/types-of-executions/)
* [查看全部执行](/build/understand-workflows/understand-executions/view-all-executions/)
* [查看单个工作流的执行](/build/understand-workflows/understand-executions/view-executions-for-a-single-workflow/)
* [调试并重跑历史执行](/build/understand-workflows/understand-executions/debug-executions/)
* [流式返回实时响应](/build/understand-workflows/understand-executions/stream-real-time-responses/)
* [脏节点](/build/understand-workflows/understand-executions/understand-dirty-nodes/)

