---
title: "Assistant operations"
---


自动化工作流平台 n8n 中 OpenAI 节点 Assistant 操作的文档。包含操作与配置的详细信息，以及示例和凭据信息的链接。

使用这个操作可以在 OpenAI 中创建、删除、列出助手，或向助手发消息、更新助手。关于 OpenAI 节点本身的更多信息，参见 [OpenAI](/integrations/builtin/app-nodes/n8n-nodes-langchain-openai/)。

:::caution
**功能可用性**

Assistant 操作在 OpenAI 节点 V2 中已被弃用，OpenAI 节点 V2 随 n8n 1.117.0 引入。OpenAI 节点 V2 支持 OpenAI Responses API，并移除了对[即将弃用的 Assistants API](https://platform.openai.com/docs/assistants/migration) 的支持。
:::

## Create an Assistant <a id="create-an-assistant"></a>

使用这个操作可以创建新助手。

输入这些参数：

* **Credential to connect with**：创建或选择一个已有的 [OpenAI 凭据](/integrations/builtin/credentials/openai/)。
* **Resource**：选择 **Assistant**。
* **Operation**：选择 **Create an Assistant**。
* **Model**：选择助手要使用的模型。如果不确定用哪个模型：需要高智能可以试 `gpt-4o`，需要最快速度和最低成本可以试 `gpt-4o-mini`。更多信息参见 [Models overview | OpenAI Platform](https://platform.openai.com/docs/models)。
* **Name**：输入助手的名称。最大长度为 256 个字符。
* **Description**：输入助手的描述。最大长度为 512 个字符。

  ```
  A virtual assistant that helps users with daily tasks, including setting reminders, answering general questions, and providing quick information.
  ```
* **Instructions**：输入助手使用的系统指令。最大长度为 32,768 个字符。用它指定模型在回复中使用的人设。

  ```
  Always respond in a friendly and engaging manner. When a user asks a question, provide a concise answer first, followed by a brief explanation or additional context if necessary. If the question is open-ended, offer a suggestion or ask a clarifying question to guide the conversation. Keep the tone positive and supportive, and avoid technical jargon unless specifically requested by the user.
  ```
* **Code Interpreter**：开启后为助手启用代码解释器，它可以在沙箱环境中编写和执行代码。需要计算、数据分析或任何基于逻辑的处理时，启用这个工具。
* **Knowledge Retrieval**：开启后为助手启用知识检索，让它可以访问外部来源或已连接的知识库。更多信息参见 [File Search | OpenAI Platform](https://platform.openai.com/docs/assistants/tools/file-search)。
  * **Files**：选择一个文件上传，作为你的外部知识来源。用 **Upload a File** 操作可以添加更多文件。

### 选项 <a id="options"></a>

* **Output Randomness (Temperature)**：调整响应的随机性。范围在 `0.0`（确定性）到 `1.0`（最大随机性）之间。建议只调整这一项或 **Output Randomness (Top P)**，不要两个都调。从中等温度（约 0.7）开始，再根据观察到的输出调整。如果响应太重复或太死板，就调高温度；如果太混乱或跑偏，就调低。默认为 `1.0`。
* **Output Randomness (Top P)**：调整 Top P 设置来控制助手响应的多样性。例如，`0.5` 表示只考虑按可能性加权的一半选项。建议只调整这一项或 **Output Randomness (Temperature)**，不要两个都调。默认为 `1.0`。
* **Fail if Assistant Already Exists**：开启后，如果同名助手已存在，该操作会失败。

更多信息参见 [Create assistant | OpenAI](https://platform.openai.com/docs/api-reference/assistants/createAssistant) 文档。

## Delete an Assistant <a id="delete-an-assistant"></a>

使用这个操作可以从你的账户中删除已有助手。

输入这些参数：

* **Credential to connect with**：创建或选择一个已有的 [OpenAI 凭据](/integrations/builtin/credentials/openai/)。
* **Resource**：选择 **Assistant**。
* **Operation**：选择 **Delete an Assistant**。
* **Assistant**：**From list** 或 **By ID** 选择要删除的助手。

更多信息参见 [Delete assistant | OpenAI](https://platform.openai.com/docs/api-reference/assistants/deleteAssistant) 文档。

## List Assistants <a id="list-assistants"></a>

使用这个操作可以获取你组织中的助手列表。

* **Credential to connect with**：创建或选择一个已有的 [OpenAI 凭据](/integrations/builtin/credentials/openai/)。
* **Resource**：选择 **Assistant**。
* **Operation**：选择 **List Assistants**。

### 选项 <a id="options"></a>

* **Simplify Output**：开启后返回响应的简化版本，而不是原始数据。这个选项默认开启。

更多信息参见 [List assistants | OpenAI](https://platform.openai.com/docs/api-reference/assistants/listAssistants) 文档。

## Message an Assistant <a id="message-an-assistant"></a>

使用这个操作可以向助手发送消息并接收响应。

输入这些参数：

* **Credential to connect with**：创建或选择一个已有的 [OpenAI 凭据](/integrations/builtin/credentials/openai/)。
* **Resource**：选择 **Assistant**。
* **Operation**：选择 **Message an Assistant**。
* **Assistant**：选择要对话的助手。
* **Prompt**：输入你想发送给助手的文本提示词或消息。
  * **Connected Chat Trigger Node**：自动使用前序节点 `chatInput` 字段中的输入。
  * **Define Below**：手动定义提示词，输入静态文本或使用表达式引用前序节点中的数据。

### 选项 <a id="options"></a>

* **Base URL**：输入助手发起 API 请求时应使用的 base URL。当你想让助手使用其他提供 OpenAI 兼容 API 的 LLM 提供商的端点时，这个选项很有用。
* **Max Retries**：指定操作失败时助手应重试的次数。
* **Timeout**：设置助手等待响应的最长时间，单位为毫秒，超时即失败。用这个选项避免操作期间长时间等待。
* **Preserve Original Tools**：关闭后会移除与该助手关联的原始工具。如果你只想在这次操作中临时移除工具，就用这个。

更多信息参见 [Assistants | OpenAI](https://platform.openai.com/docs/api-reference/assistants) 文档。

## Update an Assistant <a id="update-an-assistant"></a>

使用这个操作可以更新已有助手的详细信息。

输入这些参数：

* **Credential to connect with**：创建或选择一个已有的 [OpenAI 凭据](/integrations/builtin/credentials/openai/)。
* **Resource**：选择 **Assistant**。
* **Operation**：选择 **Update an Assistant**。
* **Assistant**：选择要更新的助手。

### 选项 <a id="options"></a>

* **Code Interpreter**：开启后为助手启用代码解释器，它可以在沙箱环境中编写和执行代码。需要计算、数据分析或任何基于逻辑的处理时，启用这个工具。
* **Description**：输入助手的描述。最大长度为 512 个字符。

  ```
  A virtual assistant that helps users with daily tasks, including setting reminders, answering general questions, and providing quick information.
  ```
* **Instructions**：输入助手使用的系统指令。最大长度为 32,768 个字符。用它指定模型在回复中使用的人设。

  ```
  Always respond in a friendly and engaging manner. When a user asks a question, provide a concise answer first, followed by a brief explanation or additional context if necessary. If the question is open-ended, offer a suggestion or ask a clarifying question to guide the conversation. Keep the tone positive and supportive, and avoid technical jargon unless specifically requested by the user.
  ```
* **Knowledge Retrieval**：开启后为助手启用知识检索，让它可以访问外部来源或已连接的知识库。更多信息参见 [File Search | OpenAI Platform](https://platform.openai.com/docs/assistants/tools/file-search)。
* **Files**：选择一个文件上传，作为你的外部知识来源。用 [**Upload a File**](/integrations/builtin/app-nodes/n8n-nodes-langchain-openai/file-operations/#upload-a-file) 操作可以添加更多文件。注意这只会更新 [Code Interpreter](https://platform.openai.com/docs/assistants/tools/code-interpreter) 工具，不会更新 [File Search](https://platform.openai.com/docs/assistants/tools/file-search) 工具。
* **Model**：选择助手要使用的模型。如果不确定用哪个模型：需要高智能可以试 `gpt-4o`，需要最快速度和最低成本可以试 `gpt-4o-mini`。更多信息参见 [Models overview | OpenAI Platform](https://platform.openai.com/docs/models)。
* **Name**：输入助手的名称。最大长度为 256 个字符。
* **Remove All Custom Tools (Functions)**：开启后移除助手上的所有自定义工具（函数）。
* **Output Randomness (Temperature)**：调整响应的随机性。范围在 `0.0`（确定性）到 `1.0`（最大随机性）之间。建议只调整这一项或 **Output Randomness (Top P)**，不要两个都调。从中等温度（约 0.7）开始，再根据观察到的输出调整。如果响应太重复或太死板，就调高温度；如果太混乱或跑偏，就调低。默认为 `1.0`。
* **Output Randomness (Top P)**：调整 Top P 设置来控制助手响应的多样性。例如，`0.5` 表示只考虑按可能性加权的一半选项。建议只调整这一项或 **Output Randomness (Temperature)**，不要两个都调。默认为 `1.0`。

更多信息参见 [Modify assistant | OpenAI](https://platform.openai.com/docs/api-reference/assistants/modifyAssistant) 文档。

## 常见问题 <a id="common-issues"></a>

常见错误或问题及建议的解决步骤，参见[常见问题](/integrations/builtin/app-nodes/n8n-nodes-langchain-openai/common-issues/)。
