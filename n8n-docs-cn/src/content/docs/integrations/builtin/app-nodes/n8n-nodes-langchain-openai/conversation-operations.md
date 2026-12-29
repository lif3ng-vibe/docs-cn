---
title: "Conversation operations"
---


自动化工作流平台 n8n 中 OpenAI 节点 Conversation 操作的文档。包含操作与配置的详细信息，以及示例和凭据信息的链接

使用这个操作可以在 OpenAI 中创建、获取、更新或删除会话。关于 OpenAI 节点本身的更多信息，参见 [OpenAI](/integrations/builtin/app-nodes/n8n-nodes-langchain-openai/)。

## Create a Conversation <a id="create-a-conversation"></a>

使用这个操作可以创建新会话。

输入这些参数：

* **Credential to connect with**：创建或选择一个已有的 [OpenAI 凭据](/integrations/builtin/credentials/openai/)。
* **Resource**：选择 **Conversation**。
* **Operation**：选择 **Create a Conversation**。
* **Messages**：输入给模型的消息。`system` 角色的消息优先于 `user` 角色给出的指令。`assistant` 角色的消息会被视为模型在之前交互中生成的内容。

### 选项 <a id="options"></a>

* **Metadata**：一组用于存储结构化信息的键值对。一个对象最多可以附加 16 对，便于添加可通过 API 或仪表盘搜索的自定义数据。

更多信息参见 [Conversations | OpenAI](https://platform.openai.com/docs/api-reference/conversations/create) 文档。

## Get a Conversation <a id="get-a-conversation"></a>

使用这个操作可以获取已有会话。

输入这些参数：

* **Credential to connect with**：创建或选择一个已有的 [OpenAI 凭据](/integrations/builtin/credentials/openai/)。
* **Resource**：选择 **Conversation**。
* **Operation**：选择 **Get Conversation**。
* **Conversation ID**：要获取的会话的 ID。

更多信息参见 [Conversations | OpenAI](https://platform.openai.com/docs/api-reference/conversations/create) 文档。

## Remove a Conversation <a id="remove-a-conversation"></a>

使用这个操作可以删除已有会话。

输入这些参数：

* **Credential to connect with**：创建或选择一个已有的 [OpenAI 凭据](/integrations/builtin/credentials/openai/)。
* **Resource**：选择 **Conversation**。
* **Operation**：选择 **Remove Conversation**。
* **Conversation ID**：要删除的会话的 ID。

更多信息参见 [Conversations | OpenAI](https://platform.openai.com/docs/api-reference/conversations/create) 文档。

## Update a Conversation <a id="update-a-conversation"></a>

使用这个操作可以更新已有会话。

输入这些参数：

* **Credential to connect with**：创建或选择一个已有的 [OpenAI 凭据](/integrations/builtin/credentials/openai/)。
* **Resource**：选择 **Conversation**。
* **Operation**：选择 **Update a Conversation**。
* **Conversation ID**：要更新的会话的 ID。

### 选项 <a id="options"></a>

* **Metadata**：一组用于存储结构化信息的键值对。一个对象最多可以附加 16 对，便于添加可通过 API 或仪表盘搜索的自定义数据。

更多信息参见 [Conversations | OpenAI](https://platform.openai.com/docs/api-reference/conversations/create) 文档。
