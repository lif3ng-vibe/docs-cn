---
title: "使用 Ask n8n AI"
---


Ask n8n AI 帮你构建、调试和优化工作流。从解答 n8n 相关问题，到协助编写代码和表达式[^1]，Ask n8n AI 在你探索 n8n 各项能力的过程中为你提供支持。

:::note
**功能可用性**

Ask n8n AI 在以下版本可用：

* **n8n Cloud**：所有套餐

自托管环境不可用。
:::

:::note
Ask n8n AI 是 n8n 内置的帮助助手，已不再积极开发。要通过对话构建、编辑和运行工作流，请查看[使用 n8n Assistant](/build/ways-of-building-workflows/n8n-assistant/)。
:::

## 当前能力 <a id="current-capabilities"></a>

Ask n8n AI 提供一系列工具为你提供支持：

* **调试助手**（Debug helper）：定位并排查工作流中的节点执行问题，让它顺畅运行。
* **解答 n8n 问题**（Answer n8n questions）：即时解答你的 n8n 相关问题，无论是针对具体功能还是整体功能。
* **编码支持**（Coding support）：提供包括 SQL 和 JSON 在内的编码指导，优化你的节点和数据处理。
* **表达式协助**（Expression assistance）：学习如何创建和完善[表达式](/build/work-with-data/expressions-versus-data-nodes/)，充分发挥工作流的潜力。
* **凭据配置提示**（Credential setup tips）：了解如何安全、高效地设置和管理节点[凭据](/integrations/builtin/credentials/)。

## 充分使用助手的小技巧 <a id="tips-for-getting-the-most-out-of-the-assistant"></a>

1. **像对话一样交流**：Ask n8n AI 可以与你一步步协作。如果它的建议不符合你的需求，直接告诉它！你提供的上下文越多，推荐就越准确。
2. **提出具体问题**：为获得最佳效果，请提出聚焦的问题（例如"如何为 Google Sheets 配置凭据？"）。助手在处理清晰的提问时表现最好。
3. **在建议上迭代**：不妨在助手的回答基础上继续推进。尝试不同的思路，并根据助手的反馈持续打磨，逐步逼近你理想的方案。
4. **可以试试这些**：
   * 调试你看到的任何错误
   * 询问如何配置凭据
   * "解释一下这个工作流是做什么的。"
   * "我需要你帮忙写代码：\[在此解释你的代码]"
   * "在 n8n 里怎么实现 X？"

## AI 用量设置 <a id="ai-usage-settings"></a>

:::note
**功能可用性**

AI 用量设置自 n8n 2.7.0 起可用。
:::

AI 用量设置控制 n8n 向 Ask n8n AI 和 [n8n Assistant](/build/ways-of-building-workflows/n8n-assistant/) 发送哪些数据。设置的位置取决于你的实例：

* 如果你的实例有 **Assistant** 设置页面，请前往**实例设置**（Instance settings）> **Assistant**，查看**发送给模型的数据**（Data sent to the model）和**模型训练**（Model training）分区。
* 否则，请前往**实例设置**（Instance settings）> **AI 用量**（AI usage）。

这些设置只有实例所有者和管理员可以使用，并对实例上的所有用户生效。

![Assistant 设置页面，"发送给模型的数据"分区中的"发送字段名和类型"与"发送实际数据值"开关，以及"模型训练"分区中的"帮助改进 n8n 的 LLM"开关](/img/W5ncy5wbmc-ai_usage_settings.png)

n8n 总会发送你数据的字段名和类型（即模式）。**发送实际数据值**（Send actual data values）控制 n8n 是否还会发送你的工作流和执行中的真实值（例如节点参数）。关闭该选项时，Ask n8n AI 无法基于你的工作流提供有上下文的帮助。

由于访问工作流数据是 AI Workflow Builder 和 n8n Assistant 正常运作的前提，**保持该选项关闭也会同时停用 AI Workflow Builder**，并让 n8n Assistant 进入受限模式——它将无法创建或编辑工作流。

### 关闭数据发送 <a id="disable-sending-data"></a>

**发送实际数据值**（Send actual data values）选项已弃用。一旦开启，就无法在设置中关闭。要在自托管实例上保持关闭，请把环境变量 `N8N_AI_ALLOW_SENDING_PARAMETER_VALUES` 设为 `false` 并重启 n8n。该变量同样已弃用，将在 n8n 4 中移除。

### 帮助改进 n8n 的 LLM

实例所有者在**设置**（Settings）> **Assistant** > **模型训练**（Model training）中控制这项设置。它对实例上的所有人生效。

开启后，n8n 会利用你与 n8n Assistant 对话中的用例来改进其背后的模型：

1. n8n 会从对话中移除可识别身份的细节，然后由一个 AI 模型撰写一行用例，描述你想做的事情。
2. n8n 会把相似的用例归为一组。一条用例只有在至少五个不同的人分享过之后才会被使用。
3. 一个 AI 模型会围绕该用例编写一个虚构场景，该场景会成为用于训练和测试的练习任务。

n8n 在撰写用例前会移除姓名、公司名、电子邮箱地址、电话号码、网址、IP 地址、卡号和银行账号、政府证件号码、密码和 API 密钥。n8n 不会使用你的工作流、凭据、文件或数据。

n8n 还会使用元数据，例如工作流使用了哪些类型的节点，以及助手是否完成了任务。

Cloud Trial、Starter 和 Pro 套餐默认开启这项设置。Cloud 企业版（Enterprise）和自托管实例始终被排除在外。

关闭这项设置会阻止 n8n 使用新的对话，但不会删除已收集的用例，也不会改变已经训练好的模型。无论开关与否，助手的工作方式都一样。

## 常见问题 <a id="faqs"></a>

### 助手拥有哪些上下文？ <a id="what-context-does-the-assistant-have"></a>

Ask n8n AI 可以访问你 n8n 界面上显示的所有元素，但不包括实际的输入和输出数据值（例如客户信息）。想进一步了解 n8n 与 Ask n8n AI 共享哪些数据，请参考 [n8n 中的 AI](/privacy-and-security/privacy/#ai-in-n8n)。

### 谁可以使用助手？ <a id="who-can-use-the-assistant"></a>

Ask n8n AI 在所有 n8n Cloud 套餐上都可用。自托管环境不可用。

### 助手是如何工作的？ <a id="how-does-the-assistant-work"></a>

助手的底层逻辑基于 n8n 的高级 AI 能力构建。它结合了多个专门负责 n8n 不同领域的智能体[^2]、用于从文档和社区论坛收集知识的 RAG，以及自定义提示词、记忆[^3]和上下文。

## 相关资源

* [构建工作流的方式](/build/ways-of-building-workflows/)
* [使用 n8n Assistant](/build/ways-of-building-workflows/n8n-assistant/)
* [使用 n8n MCP 服务器](/build/ways-of-building-workflows/connect-to-n8n-mcp-server/)
* [使用模板](/build/ways-of-building-workflows/use-templates/)
* [使用 Chat Hub](/build/ways-of-building-workflows/chat-hub/)

[^1]: 在 n8n 中，表达式让你可以通过执行 JavaScript 代码来动态填充节点参数。你不必提供静态值，而是可以使用 n8n 表达式语法，基于来自先前节点、其他工作流或 n8n 环境的数据来定义值。

[^2]: AI 智能体是能够回应用户请求、做出决策并替用户执行真实任务的人工智能系统。它们使用大语言模型（LLM）来理解用户输入，并利用手头的信息和资源决定如何最好地处理请求。

[^3]: 在 AI 语境下，记忆让 AI 工具能够跨多次交互保留消息上下文。这样一来，例如你可以与 AI 智能体持续对话，而不必在每条消息里重复提交上下文。在 n8n 中，AI 智能体节点可以使用记忆，AI 链则不能。
