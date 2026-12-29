---
title: "Text operations"
---


自动化工作流平台 n8n 中 OpenAI 节点 Text 操作的文档。包含操作与配置的详细信息，以及示例和凭据信息的链接。

使用这个操作可以在 OpenAI 中向模型发消息，或对文本做违规分类。关于 OpenAI 节点本身的更多信息，参见 [OpenAI](/integrations/builtin/app-nodes/n8n-nodes-langchain-openai/)。

:::note
**以前的节点版本**

n8n 1.117.0 引入了支持 OpenAI Responses API 的 OpenAI 节点 V2。它把 'Message a Model' 操作改名为 'Generate a Chat Completion'，以明确其与 Chat Completions API 的关联，并新增了一个使用 Responses API 的独立操作 'Generate a Model Response'。
:::

## Generate a Chat Completion <a id="generate-a-chat-completion"></a>

使用这个操作可以向 OpenAI 模型发送消息或提示词——使用 Chat Completions API——并接收响应。

输入这些参数：

* **Credential to connect with**：创建或选择一个已有的 [OpenAI 凭据](/integrations/builtin/credentials/openai/)。
* **Resource**：选择 **Text**。
* **Operation**：选择 **Generate a Chat Completion**。
* **Model**：选择你想用的模型。如果不确定用哪个模型：需要高智能可以试 `gpt-4o`，需要最快速度和最低成本可以试 `gpt-4o-mini`。更多信息参见 [Models overview | OpenAI Platform](https://platform.openai.com/docs/models)。
* **Messages**：输入 **Text** 提示词，并分配模型生成响应时使用的 **Role**。关于如何用这些角色写出更好的提示词，参见 [Prompt engineering | OpenAI](https://platform.openai.com/docs/guides/prompt-engineering)。从以下角色中选择：
  * **User**：以用户身份发送消息，并从模型获得响应。
  * **Assistant**：让模型采用特定的语气或人设。
  * **System**：默认没有系统消息。你可以在用户消息中定义指令，但设置在系统消息中的指令更有效。每个会话可以设置多条系统消息。用它为下一条用户消息设定模型的行为或上下文。
* **Simplify Output**：开启后返回响应的简化版本，而不是原始数据。
* **Output Content as JSON**：开启后尝试以 JSON 格式返回响应。兼容 `GPT-4 Turbo` 和所有比 `gpt-3.5-turbo-1106` 更新的 `GPT-3.5 Turbo` 模型。

### 选项 <a id="options"></a>

* **Frequency Penalty**：施加惩罚以减少模型重复相似句子的倾向。范围在 `0.0` 到 `2.0` 之间。
* **Maximum Number of Tokens**：设置响应的最大 token 数。对标准英文文本来说，一个 token 大约相当于四个字符。用它限制输出长度。
* **Number of Completions**：默认为 1。设置每个提示词要生成的补全数量。请谨慎使用，设置过高的数字会很快消耗你的 token。
* **Presence Penalty**：施加惩罚以引导模型谈论新话题。范围在 `0.0` 到 `2.0` 之间。
* **Output Randomness (Temperature)**：调整响应的随机性。范围在 `0.0`（确定性）到 `1.0`（最大随机性）之间。建议只调整这一项或 **Output Randomness (Top P)**，不要两个都调。从中等温度（约 `0.7`）开始，再根据观察到的输出调整。如果响应太重复或太死板，就调高温度；如果太混乱或跑偏，就调低。默认为 `1.0`。
* **Output Randomness (Top P)**：调整 Top P 设置来控制助手响应的多样性。例如，`0.5` 表示只考虑按可能性加权的一半选项。建议只调整这一项或 **Output Randomness (Temperature)**，不要两个都调。默认为 `1.0`。

更多信息参见 [Chat Completions | OpenAI](https://platform.openai.com/docs/api-reference/chat) 文档。

## Generate a Model Response <a id="generate-a-model-response"></a>

使用这个操作可以向 OpenAI 模型发送消息或提示词——使用 Responses API——并接收响应。

输入这些参数：

* **Credential to connect with**：创建或选择一个已有的 [OpenAI 凭据](/integrations/builtin/credentials/openai/)。
* **Resource**：选择 **Text**。
* **Operation**：选择 **Generate a Model Response**。
* **Model**：选择你想用的模型。概览参见 [Models overview | OpenAI Platform](https://platform.openai.com/docs/models)。
* **Messages**：从这些 **Message Types** 中选择：
  * **Text**：输入 **Text** 提示词，并分配模型生成响应时使用的 **Role**。关于如何用这些角色写出更好的提示词，参见 [Prompt engineering | OpenAI](https://platform.openai.com/docs/guides/prompt-engineering)。
  * **Image**：通过图像 URL、File ID（使用 [OpenAI Files API](https://platform.openai.com/docs/api-reference/files)）或传递工作流中前序节点的二进制数据来提供 **Image**。
  * **File**：以受支持的格式（目前仅支持 PDF）提供 **File**，可以通过 File URL、File ID（使用 [OpenAI Files API](https://platform.openai.com/docs/api-reference/files)）或传递工作流中前序节点的二进制数据。
  * 对任何消息类型，你都可以从以下角色中选择：
    * **User**：以用户身份发送消息，并从模型获得响应。
    * **Assistant**：让模型采用特定的语气或人设。
    * **System**：默认的系统消息为 `"You are a helpful assistant"`。你可以在用户消息中定义指令，但设置在系统消息中的指令更有效。每个会话只能设置一条系统消息。用它为下一条用户消息设定模型的行为或上下文。
* **Simplify Output**：开启后返回响应的简化版本，而不是原始数据。

### 内置工具 <a id="built-in-tools"></a>

OpenAI Responses API 提供了一系列[内置工具](https://platform.openai.com/docs/guides/tools)来丰富模型的响应：

* **Web Search**：允许模型在生成响应之前联网搜索最新信息。
* **MCP Servers**：允许模型连接到远程 MCP 服务器。关于[把远程 MCP 服务器用作工具](https://platform.openai.com/docs/guides/tools-connectors-mcp)的更多信息。
* **File Search**：允许模型在生成响应之前，从之前上传的文件中搜索你的知识库以获取相关信息。更多信息参见 [OpenAI 文档](https://platform.openai.com/docs/guides/tools-file-search)。
* **Code Interpreter**：允许模型在沙箱环境中编写和运行 Python 代码。

### 选项 <a id="options"></a>

* **Maximum Number of Tokens**：设置响应的最大 token 数。对标准英文文本来说，一个 token 大约相当于四个字符。用它限制输出长度。
* **Output Randomness (Temperature)**：调整响应的随机性。范围在 `0.0`（确定性）到 `1.0`（最大随机性）之间。建议只调整这一项或 **Output Randomness (Top P)**，不要两个都调。从中等温度（约 `0.7`）开始，再根据观察到的输出调整。如果响应太重复或太死板，就调高温度；如果太混乱或跑偏，就调低。默认为 `1.0`。
* **Output Randomness (Top P)**：调整 Top P 设置来控制助手响应的多样性。例如，`0.5` 表示只考虑按可能性加权的一半选项。建议只调整这一项或 **Output Randomness (Temperature)**，不要两个都调。默认为 `1.0`。
* **Conversation ID**：这个响应所属的会话。该响应完成后，它的输入条目和输出条目会自动加入这个会话。
* **Previous Response ID**：要接续的上一个响应的 ID。不能与 Conversation ID 同时使用。
* **Reasoning**：模型生成响应时应投入的推理力度。包括返回模型所做推理的**摘要**（**Summary**）的能力（例如用于调试）。
* **Store**：是否存储生成的模型响应，以便之后通过 API 取回。默认为 `true`。
* **Output Format**：以 **Text**、指定的 **JSON Schema** 还是 **JSON Object** 返回响应。
* **Background**：是否以[后台模式](https://platform.openai.com/docs/guides/background)运行模型。这样可以更可靠地执行长时间运行的任务。

更多信息参见 [Responses | OpenAI](https://platform.openai.com/docs/api-reference/responses/create) 文档。

## Classify Text for Violations <a id="classify-text-for-violations"></a>

使用这个操作可以识别并标记可能有害的内容。OpenAI 模型会分析文本并返回包含以下内容的响应：

* `flagged`：布尔字段，标示内容是否有潜在危害。
* `categories`：按类别划分的违规标记列表。
* `category_scores`：每个类别的分数。

输入这些参数：

* **Credential to connect with**：创建或选择一个已有的 [OpenAI 凭据](/integrations/builtin/credentials/openai/)。
* **Resource**：选择 **Text**。
* **Operation**：选择 **Classify Text for Violations**。
* **Text Input**：输入要判断是否违反内容审核政策的文本。
* **Simplify Output**：开启后返回响应的简化版本，而不是原始数据。

### 选项 <a id="options"></a>

* **Use Stable Model**：开启后使用模型的稳定版本而不是最新版本，准确率可能略低。

更多信息参见 [Moderations | OpenAI](https://platform.openai.com/docs/api-reference/moderations) 文档。

## 常见问题 <a id="common-issues"></a>

常见错误或问题及建议的解决步骤，参见[常见问题](/integrations/builtin/app-nodes/n8n-nodes-langchain-openai/common-issues/)。
