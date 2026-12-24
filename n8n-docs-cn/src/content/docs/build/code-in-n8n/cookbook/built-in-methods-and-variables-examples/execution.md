---
title: "execution"
---


## `execution.id` <a id="executionid"></a>

包含当前工作流执行的唯一 ID。

**JavaScript**


```js
let executionId = $execution.id;
```


**Python**


```python
executionId = _execution.id
```


## `execution.resumeUrl` <a id="executionresumeurl"></a>

用于调用以恢复处于[等待](/integrations/builtin/core-nodes/n8n-nodes-base-wait/)状态的工作流的 Webhook URL。

更多信息请参阅 [Wait > On webhook call（Webhook 调用）](/integrations/builtin/core-nodes/n8n-nodes-base-wait/#on-webhook-call)文档。

`execution.resumeUrl` 仅在同时包含 Wait 节点和等待 Webhook 响应的节点的工作流中可用。

## `execution.customData` <a id="executioncustomdata"></a>

仅在 Code 节点中可用。

**JavaScript**


```js
// Set a single piece of custom execution data
$execution.customData.set("key", "value");

// Set the custom execution data object
$execution.customData.setAll({"key1": "value1", "key2": "value2"})

// Access the current state of the object during the execution
var customData = $execution.customData.getAll()

// Access a specific value set during this execution
var customData = $execution.customData.get("key")
```


**Python**


```python
# Set a single piece of custom execution data
_execution.customData.set("key", "value");

# Set the custom execution data object
_execution.customData.setAll({"key1": "value1", "key2": "value2"})

# Access the current state of the object during the execution
customData = _execution.customData.getAll()

# Access a specific value set during this execution
customData = _execution.customData.get("key")
```


更多信息请参阅[自定义执行数据](/build/understand-workflows/understand-executions/customize-executions-data/)。

***

## 相关资源

* [内置方法与变量示例](/build/code-in-n8n/cookbook/built-in-methods-and-variables-examples/)
