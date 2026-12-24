---
title: "使用 Chat Hub"
---


## 概览 <a id="overview"></a>

Chat Hub 是一个集中式的 AI 对话界面，你可以在这里访问多个 AI 模型、与 n8n 智能体（AI agent）交互，并创建自己的智能体。Chat Hub 还引入了聊天用户（Chat user）这一角色，让用户可以与聊天界面交互，而无需访问 n8n 工作流。

## 如何使用 <a id="how-to-use"></a>

要使用 Chat Hub，请在导航栏中找到**聊天**（Chat）选项，选择一个模型，然后开始对话。

### 创建简单的个人智能体 <a id="creating-simple-personal-agents"></a>

为了让 AI 在简单、重复的任务上更可靠，你可以创建带自定义指令的自定义智能体（Custom Agent）。要创建一个简单的个人智能体：

1. 点击**个人智能体**（Personal Agents），然后点击 **+新建智能体**（+New Agent）。
2. 定义名称、描述、系统提示词（system prompt）、首选模型以及对工具的访问权限。
3. 选择**保存**（Save）。

创建完成后，你就可以在模型选择器中选用这个个人智能体。

### 使用 n8n 工作流智能体 <a id="using-n8n-workflows-agents"></a>

对于更复杂的场景，可以使用 n8n 工作流智能体（由你或你的同事构建），把你的工作流开放到 Chat Hub 中。目前，只有启用了流式输出且在**智能体**（Agent）节点中带有**聊天触发器**（Chat Trigger）的工作流才能使用。要让你的工作流可用：

1. 打开你选定的工作流。
2. 打开**聊天触发器**（Chat Trigger）。<br>

   <div data-gb-custom-block data-tag="hint" data-style="info" class="hint hint-info"><p>只有最新版本的聊天触发器才能生效。要获取最新的聊天触发器版本，请删除现有的聊天触发器并重新插入一个。</p></div>
3. 启用**在 n8n Chat 中可用**（Make Available in n8n Chat）选项，并设置个人智能体的名称和描述。
4. 确保你的 AI Agent 节点已启用**启用流式输出**（Enable Streaming）选项。
5. 发布你的工作流。

定义完成后，你就可以在 Chat Hub 的模型选择器中选用你的工作流。你的同事需要能访问这个工作流：通过共享给他们，或把它放到他们至少拥有查看者权限的项目中。

## 管理权限 <a id="managing-permissions"></a>

你可以通过 n8n 的角色系统定义哪些用户可以执行哪些操作。Chat Hub 还提供了更多方式来控制谁可以使用什么。

### 聊天用户角色 <a id="chat-user-role"></a>

聊天用户（Chat user）是面向组织中只想使用工作流而不构建工作流的人的角色。聊天用户只能看到聊天界面，默认不能添加凭据或工作流。

:::note
**功能可用性**

聊天用户角色在以下版本可用：

* **n8n Cloud**：Pro、企业版（Enterprise）
* **自托管**：Business、企业版（Enterprise）
  :::

### 服务商设置 <a id="provider-settings"></a>

管理员可以控制用户在 Chat Hub 中可以访问哪些模型和服务商，包括：

* 启用或禁用特定模型和服务商
* 阻止用户添加自己的模型
* 为每个服务商设置默认凭据
* 限制用户添加自己的凭据（通过 n8n 的权限系统）

要管理这些设置，请前往**实例设置**（Instance settings）> **聊天**（Chat），然后编辑各服务商。

## 注意事项与限制 <a id="considerations-and-limitations"></a>

1. 创建简单的个人智能体时无法添加文件知识。
2. 工具选择仅限少数几个选项。
3. 只有带[聊天触发器节点](/integrations/builtin/core-nodes/n8n-nodes-langchain-chattrigger/)且启用流式输出的 [AI Agent 节点](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-agent/)的工作流才能作为工作流智能体使用。你的工作流必须满足特定要求。

## 相关资源

* [构建工作流的方式](/build/ways-of-building-workflows/)
* [使用 n8n Assistant](/build/ways-of-building-workflows/n8n-assistant/)
* [使用 n8n MCP 服务器](/build/ways-of-building-workflows/connect-to-n8n-mcp-server/)
* [使用模板](/build/ways-of-building-workflows/use-templates/)
* [使用 Ask n8n AI](/build/ways-of-building-workflows/use-the-ai-assistant/)
