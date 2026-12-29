---
title: "Message an Agent"
---


了解如何在 n8n 中使用 Message an Agent 节点。参考技术文档，把 Message an Agent 节点集成到你的工作流中。

使用 Message an Agent 节点从工作流中向智能体发送消息，然后在后续节点中使用智能体的回复。智能体会运行自己的推理循环，调用自己的工具和技能，并向工作流返回响应。

你可以向已构建的智能体发送消息，也可以在节点中内联定义一个智能体。

:::note
智能体目前处于预览阶段。构建、发布和管理智能体的方法参见[构建和管理智能体](/build/build-and-manage-agents/)。
:::

你发送的每条消息都计为一次执行，与其他工作流执行一样。

:::note
**节点版本**

本页描述的是 3.1 版本。部分控件在更早的版本中不可用：

* 版本 1 使用列表加 ID 的智能体选择方式。版本 2 引入了智能体选择器。
* **Require Specific Output Format** 在版本 3 中加入。
* **Session** 设置在版本 3.1 中加入。

节点版本可以在节点设置面板的底部找到。
:::

## 节点参数

### Agent

选择你要发消息的智能体。

列表会显示与工作流属于同一项目的智能体。如果列表为空，说明该项目还没有任何智能体。可以在该项目中创建一个，或把工作流移动到包含目标智能体的项目。

运行哪个版本的智能体取决于你如何运行工作流：

* 手动执行和聊天执行使用智能体当前的草稿，因此测试时总是采用你的最新更改。
* 生产执行使用智能体已发布的版本。

修改智能体后请发布它，否则生产运行会继续使用上一个版本。

### Message

输入要发送给智能体的消息。像向人提请求那样来写，并使用表达式包含前序节点中的数据。

例如：

```
Process the refund for order {{ $json.order_id }}, then confirm with the customer that it was approved.
```

### Require Specific Output Format

当后续节点需要可预期的结构而不是自由文本时，打开此选项。此后智能体会在 `structuredOutput` 字段上返回一个符合你所定义 schema 的对象。

通过 **Schema Type** 选择定义 schema 的方式：

* **Generate From JSON Example**：在 **JSON Example** 中粘贴一个示例对象，n8n 会据此构建 schema。示例中的每个属性都会成为必填项。
* **Define Using JSON Schema**：在 **Output Schema** 中用 [JSON Schema](https://json-schema.org/) 格式自行编写 schema。

:::caution
模型提供方会强制执行结构化输出，因此支持情况不一。要把每个属性都标记为必填，以获得最可靠的结果。部分提供方会拒绝可选字段或高级关键字，还有一些完全不支持结构化输出。
:::

## 节点选项

在 **Advanced** 下选择 **Add Option** 来添加这些选项。

### Enable Streaming

是否在智能体生成文本时以流式方式返回其响应，而不是等待完整回复。默认启用。

只有触发器本身支持时，流式输出才能到达调用方。在所连接的 [Chat Trigger](/integrations/builtin/core-nodes/n8n-nodes-langchain-chattrigger/) 或 [Webhook](/integrations/builtin/core-nodes/n8n-nodes-base-webhook/) 节点上把 **Response Mode** 设置为 **Streaming**。使用其他响应模式时，工作流会等待完整回复，开启此选项不会有可见差别。

### Invoke Agent

是对所有输入条目调用一次智能体，还是对每个输入条目各调用一次：

* **Once for All Items**：只调用智能体一次。智能体可以读取每个输入条目。这是默认设置。
* **Once Per Item**：对每个输入条目各进行一次智能体调用。

此选项不适用于内联智能体。

### Session

会话（session）让智能体记住之前的消息。没有会话时，每次执行都会开始一个全新的对话。

设置 **Session ID** 来选择会话键的来源：

* **Connected Chat Trigger Node**：复用直接相连的 Chat Trigger 的会话。这是默认设置，因此 Chat Trigger 无需额外配置即可使用。
* **Define below**：在 **Key** 中输入你自己的键，可以是静态文本或表达式。用它把多次运行归入同一个对话，例如按客户 ID 分组。

会话键最长 74 个字符。

### Allow Agent to Access Other Nodes' Data

是否为智能体提供一个工具，用于读取工作流中其他节点的执行数据。默认关闭，这会把智能体限制在自己的输入范围内。

此选项不适用于内联智能体。

## 节点输出

节点为每次智能体调用返回一个条目，包含以下字段：

| 字段               | 说明                                                                                             |
| ------------------ | ------------------------------------------------------------------------------------------------ |
| `text`             | 智能体的响应。                                                                                   |
| `structuredOutput` | 当 **Require Specific Output Format** 开启时，为符合你 schema 的对象，否则为 `null`。            |
| `usage`            | 此次调用的 token 用量。                                                                          |
| `toolCalls`        | 智能体在生成响应过程中调用的工具。                                                               |
| `finishReason`     | 智能体停止的原因。                                                                               |
| `session`          | 此次调用所在的会话。                                                                             |

:::note
节点版本 1 在名为 `response` 的字段上返回响应。版本 2 将其更名为 `text`。使用版本 1 的现有工作流仍保留旧字段名。
:::

## 将节点用作工具

此节点还可以作为 **Message an Agent Tool** 使用，让 AI 智能体把工作交给你的某个智能体。把它连线到 AI Agent 节点的 **Tool** 输入，并按相同方式配置。

## 相关资源

* [构建和管理智能体](/build/build-and-manage-agents/)
* [AI Agent 节点](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-agent/)
* [Execute Sub-workflow 节点](/integrations/builtin/core-nodes/n8n-nodes-base-executeworkflow/)

## 常见问题

以下是 Message an Agent 节点的常见错误和问题，以及解决或排查步骤。

### 智能体列表为空

**Agent** 列表只显示工作流所属项目中的智能体。其他项目中的智能体不会出现。

在同一个项目中构建智能体，或把工作流移动到包含该智能体的项目。

### 找不到智能体或无法访问

节点只能访问拥有该工作流的项目中的智能体。如果有人删除了智能体，或工作流与智能体位于不同项目，你就会看到此错误。

请检查智能体是否仍存在于与工作流相同的项目中。

### Session ID 不能超过 74 个字符

n8n 会把会话存储在一个由项目 ID 与你的会话 ID 组合而成的键下，存储值有固定的长度限制。

缩短 **Key** 中的值。如果你映射的是前序数据中的长 ID，请先对其进行哈希或截断。

### 提示词为空

当 **Message** 解析为空值或非文本内容时，节点会返回 `Prompt cannot be empty`。

检查 **Message** 中的表达式。返回对象或数字的表达式会解析为空提示词，请先把它转换为文本。
