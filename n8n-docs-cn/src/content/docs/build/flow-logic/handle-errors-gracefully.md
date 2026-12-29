---
title: "优雅地处理错误"
description: "如何处理执行错误。"
---


如何处理执行错误。

在设计[流程逻辑](/build/flow-logic/)时，最好预先考虑可能出现的错误，并设置优雅的处理方式。借助错误工作流（error workflow），你可以控制 n8n 在工作流执行失败时如何响应。

:::note
**排查错误**

要排查失败的执行，你可以：

* 查看[执行记录](/build/understand-workflows/understand-executions/)，既可以看[单个工作流](/build/understand-workflows/understand-executions/view-executions-for-a-single-workflow/)的，也可以看[你有权限访问的所有工作流](/build/understand-workflows/understand-executions/view-all-executions/)的。你还可以把[上一次执行的数据](/build/understand-workflows/understand-executions/debug-executions/)加载到当前工作流中。
* 启用[日志流](/administer/observe-and-log/stream-logs-to-external-systems/)。
  :::

## 如何设置错误工作流？ <a id="create-and-set-an-error-workflow"></a>

对于每个工作流，你都可以在**工作流设置**（Workflow Settings）中指定一个错误工作流。当某次执行失败时，它就会运行。这意味着你可以在工作流执行出错时发送邮件或 Slack 告警。错误工作流必须以 [Error Trigger](/integrations/builtin/core-nodes/n8n-nodes-base-errortrigger/) 作为起始节点。

多个工作流可以共用同一个错误工作流。

1. 新建一个工作流，把 Error Trigger 作为第一个节点。
2. 给工作流命名，例如 `Error Handler`。
3. 点击**保存**（Save）。
4. 在要使用该错误工作流的工作流中：
   1. 点击**选项**（Options） <img src="/img/ZW51LnBuZw-three-dot-options-menu.png" alt="选项菜单图标" data-size="line"> > **设置**（Settings）。
   2. 在**错误工作流**（Error workflow）中选择你刚创建的工作流。例如，如果你用的名字是 Error Handler，就选择 **Error handler**。
   3. 点击**保存**。此后该工作流出错时，对应的错误工作流就会运行。

## 错误工作流会收到哪些数据？ <a id="error-data"></a>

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

所有信息通常都会存在，但以下情况除外：

* `execution.id`：要求该执行已保存到数据库中。如果错误发生在主工作流的触发器节点上，则不会存在该字段，因为工作流并未执行。
* `execution.url`：要求该执行已保存到数据库中。如果错误发生在主工作流的触发器节点上，则不会存在该字段，因为工作流并未执行。
* `execution.retryOf`：仅当该执行是对某次失败执行的重试时才会存在。

如果错误是由主工作流的触发器节点（而非后续环节）引起的，发送给错误工作流的数据会有所不同：`execution{}` 中的信息更少，`trigger{}` 中的信息更多：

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

## 如何用 Stop and Error 节点让工作流故意失败？ <a id="cause-a-workflow-execution-failure-using-stop-and-error"></a>

设置好错误工作流后，只要某次执行失败，n8n 就会运行它。失败通常源于节点配置错误或工作流内存耗尽等问题。

你可以在工作流中添加 [Stop And Error](/integrations/builtin/core-nodes/n8n-nodes-base-stopanderror/) 节点，在你指定的条件下强制执行失败，从而触发错误工作流。

## 相关资源

* [流程逻辑](/build/flow-logic/)
* [用条件分流](/build/flow-logic/split-with-conditionals/)
* [合并数据](/build/flow-logic/merge-data/)
* [循环](/build/flow-logic/loop/)
* [等待](/build/flow-logic/wait/)
* [理解执行顺序](/build/flow-logic/understand-execution-order/)
* [把工作流拆分成更小的部分](/build/flow-logic/break-workflows-into-smaller-parts/)
* [转换为子工作流](/build/flow-logic/convert-to-sub-workflows/)

