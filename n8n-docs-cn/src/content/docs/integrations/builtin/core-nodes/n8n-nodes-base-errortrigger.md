---
title: "错误触发器（Error Trigger）"
---


了解如何在 n8n 中使用 Error Trigger 节点。参考技术文档，把 Error Trigger 节点集成到你的工作流中。

当工作流的自动运行失败时，**Error Trigger** 节点会启动该工作流设置中选定的错误工作流，并把失败的详细信息传给它。

你可以用 Error Trigger 节点创建错误工作流。当其他关联工作流失败时，此节点会获取失败工作流和错误的详细信息，并运行错误工作流。

## 用法 <a id="usage"></a>

1. 新建一个工作流，把 Error Trigger 作为第一个节点。
2. 给工作流命名，例如 `Error Handler`。
3. 选择 **Save**。
4. 在要使用此错误工作流的工作流中：
   1. 选择 **Options** <img src="/img/ZW51LnBuZw-three-dot-options-menu.png" alt="Options menu icon" data-size="line"> > **Settings**。
   2. 在 **Error workflow** 中选择刚创建的工作流。例如，如果命名为 Error Handler，就选择 **Error handler**。
   3. 选择 **Save**。此后该工作流出错时，对应的错误工作流就会运行。

请注意以下几点：

* 使用 **Error Trigger** 节点的工作流必须发布。
* 如果工作流包含 Error Trigger 节点，默认情况下工作流会把自身用作错误工作流。
* 手动运行工作流时无法测试错误工作流。Error Trigger 只在工作流自动运行出错时触发。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Error Trigger 节点的集成模板](https://n8n.io/integrations/error-trigger)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

可以用 [Stop And Error](/integrations/builtin/core-nodes/n8n-nodes-base-stopanderror/) 节点向 Error Trigger 发送自定义消息。

进一步了解 n8n 工作流中的[错误工作流](/build/flow-logic/handle-errors-gracefully/)。

## 错误数据 <a id="error-data"></a>

Error Trigger 收到的默认错误数据如下：

```json
[
	{
		"execution": {
			"id": "231",
			"url": "https://n8n.example.com/execution/231",
			"retryOf": "34",
			"error": {
				"message": "Example Error Message",
				"stack": "Stacktrace"
			},
			"lastNodeExecuted": "Node With Error",
			"mode": "manual"
		},
		"workflow": {
			"id": "1",
			"name": "Example Workflow"
		}
	}
]

```

所有信息始终存在，以下除外：

* `execution.id`：需要执行已保存到数据库。如果错误发生在主工作流的触发器节点中则不存在，因为工作流没有执行。
* `execution.url`：需要执行已保存到数据库。如果错误发生在主工作流的触发器节点中则不存在，因为工作流没有执行。
* `execution.retryOf`：仅当该执行是对某次失败执行的重试时才存在。

如果错误由主工作流的触发器节点引起，而不是后续阶段，发送到错误工作流的数据会有所不同：`execution{}` 中的信息更少，`trigger{}` 中的信息更多：

```json
{
  "trigger": {
    "error": {
      "context": {},
      "name": "WorkflowActivationError",
      "cause": {
        "message": "",
        "stack": ""
      },
      "timestamp": 1654609328787,
      "message": "",
      "node": {
        . . . 
      }
    },
    "mode": "trigger"
  },
  "workflow": {
    "id": "",
    "name": ""
  }
}
```
