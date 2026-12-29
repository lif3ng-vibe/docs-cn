---
title: "Stop And Error"
---


本文介绍 n8n（一个工作流自动化平台）中的 Stop And Error 节点，包含使用指引和示例链接。

用 Stop And Error 节点显示自定义错误消息、让执行在特定条件下失败，并向错误工作流发送自定义错误信息。

## 操作 <a id="operations"></a>

* Error Message
* Error Object

## 节点参数 <a id="node-parameters"></a>

两个操作都有一个节点参数：**Error Type**。用它选择要抛出的错误类型。可在两个操作之间选择：**Error Message** 和 **Error Object**。

其余参数取决于你选择的操作。

### Error Message 参数 <a id="error-message-parameters"></a>

Error Message 错误类型会增加一个参数：**Error Message** 字段。输入要抛出的消息。

### Error Object 参数 <a id="error-object-parameters"></a>

Error Object 错误类型会增加一个参数：**Error Object**。输入一个 JSON 对象，包含要抛出的错误属性。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Stop And Error 节点的集成模板](https://n8n.io/integrations/stop-and-error)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

可以把 Stop And Error 节点与 [Error Trigger](/integrations/builtin/core-nodes/n8n-nodes-base-errortrigger/) 节点搭配使用。

进一步了解 n8n 工作流中的[错误工作流](/build/flow-logic/handle-errors-gracefully/)。
