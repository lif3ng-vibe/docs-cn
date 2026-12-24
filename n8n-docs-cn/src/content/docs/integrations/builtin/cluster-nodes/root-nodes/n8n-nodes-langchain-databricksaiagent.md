---
title: "Databricks AI Agent"
---

了解如何在 n8n 中使用 Databricks AI Agent 节点：运行 AI 智能体，并把每次运行导出到 Databricks 工作区的 MLflow Tracing。

用 Databricks AI Agent 节点构建一个 AI 智能体[^1]，它的每次运行都会出现在 Databricks 工作区的 [MLflow Tracing](https://docs.databricks.com/aws/en/mlflow3/genai/tracing/) 中。该节点运行的智能体与 [AI Agent](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-agent/) 节点相同：接受相同的聊天模型、记忆、工具[^2]和输出解析器子节点，并提供相同的选项。它额外提供的是 **Export Traces to MLflow**。开启该选项后，每次运行会在一个 MLflow 实验中生成一条追踪（trace），模型调用和工具调用各对应一个 span，因此运维 Databricks 工作区的团队可以把 n8n 智能体与其他 AI 系统一并查看。

本页内容包括前置条件、设置步骤、节点参数、追踪数据包含的内容，以及导出失败时的行为。

:::note
**凭据**

身份验证的设置指引参见 [Databricks 凭据](/integrations/builtin/credentials/databricks/)。此节点上的凭据是可选的。智能体使用所连接聊天模型子节点的凭据运行。此节点自己的 **Databricks OAuth2 API** 凭据只用于导出追踪，所以在开启 **Export Traces to MLflow** 时才需要选择一个。
:::

## 前置条件

要运行智能体，需要一个带自己凭据的聊天模型子节点，例如 [Databricks Chat Model](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-lmchatdatabricks/) 节点。要导出追踪，还需要：

* n8n 中有一个 [Databricks OAuth2 凭据](/integrations/builtin/credentials/databricks/#supported-authentication-methods)，带服务主体或用户登录。服务主体必须是工作区成员，并拥有 **Workspace access** 权限。
* 对接收追踪数据的实验拥有 **CAN EDIT** 权限。**CAN READ** 不够：导出会失败，返回一个 `403`，提示该身份没有编辑实验的权限。
* 对于节点在 `/Shared` 下创建的默认实验，无需额外授权。Databricks 默认给所有工作区用户对 `/Shared` 文件夹中对象的 **CAN MANAGE** 权限，因此该身份可以创建实验并写入。同样的默认设置也意味着每个工作区用户都能打开和删除这些追踪数据。对于处理个人或机密数据的工作流，请把 **Experiment** 设为受你控制的文件夹中的路径。或者，先创建实验并设置好权限，再开启导出。

权限变更需要一分钟或更久才会同步到追踪服务。变更后紧接着的一次运行可能仍使用旧权限。

## 设置节点

1. 在工作流中添加一个 **Databricks AI Agent** 节点，例如放在 [Chat Trigger](/integrations/builtin/core-nodes/n8n-nodes-langchain-chattrigger/) 节点之后。
2. 点击 **Chat Model** 连接点上的 **+**，添加一个聊天模型，例如 [Databricks Chat Model](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-lmchatdatabricks/) 节点。然后像为 [AI Agent](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-agent/) 节点那样添加记忆、工具和输出解析器。[Databricks Vector Store](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-vectorstoredatabricks/) 节点和 [Databricks Genie One MCP server](/integrations/builtin/cluster-nodes/sub-nodes/n8n-mcp-registry-databricksgenie/) 都可以充当工具。
3. 设置 **Source for Prompt (User Message)** 和[节点选项](#节点选项)。
4. 要导出追踪，在 **Credential to connect with** 下选择一个 Databricks OAuth2 凭据，并打开 **Export Traces to MLflow**。
5. 在 **Experiment** 中，留空名称让节点为该工作流自动创建一个实验，或输入现有实验的路径或 ID。参见[节点参数](#节点参数)。
6. 运行工作流。在 Databricks 中，从侧边栏打开 **Experiments**，选择该实验，再进入 **Traces** 标签页。智能体的每次运行都会显示为一条追踪，带问题和答案的预览。

## 节点参数

* **Source for Prompt (User Message)**：用户消息的来源：**Connected Chat Trigger Node** 或 **Define below**。其行为与 [AI Agent](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-agent/) 节点上的同名字段一致。该节点不提供 **Connected Guardrails Node** 来源。
* **Require Specific Output Format**：打开后可连接一个输出解析器子节点来塑造智能体的输出。
* **Enable Fallback Model**：打开后可连接第二个聊天模型，在主模型失败时由智能体改用它。
* **Export Traces to MLflow**：是否把每次运行发送到此节点所选凭据所属工作区的 MLflow Tracing。默认关闭。
* **Experiment**：追踪数据的存放位置。在 **Export Traces to MLflow** 打开时显示。
  * **By Name**：实验路径，例如 `/Shared/my-agent-traces`。实验不存在时节点会自动创建。留空则使用 `/Shared/n8n-workflows-<workflow-id>`，每个工作流一个实验。
  * **By ID**：现有实验的数字 ID，即它在 Databricks 中 URL 显示的 ID。不存在的 ID 不会让运行失败：智能体照常回答，随后导出失败并在 n8n 日志中留下警告。

## 节点选项

这些选项与 AI Agent 节点的选项相同。**System Message**、**Max Iterations**（默认 `10`）、**Return Intermediate Steps**、**Automatically Passthrough Binary Images**、**Tracing Metadata** 和 **Enable Streaming** 的说明参见 [Tools Agent](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-agent/tools-agent/)。另外两个选项：

* **Automatically Passthrough Binary PDFs**：是否把输入中的二进制 PDF 文档作为消息的一部分传给模型。默认关闭。需搭配接受 PDF 输入的模型使用。
* **Batch Processing**：**Batch Size** 设置智能体一次处理多少个输入条目（默认 `1`），**Delay Between Batches** 设置批与批之间等待的毫秒数（默认 `0`）。用它来避免超过按 token 计费的模型服务的速率限制。

## 节点导出的内容 <a id="what-the-node-exports"></a>

节点处理的每个条目都成为一条追踪。一条追踪包含一棵 span 树：

* 顶层是智能体运行本身，输入为用户消息，输出为最终答案。
* 每次模型调用一个 span，包含发送给模型的完整消息列表和它的 OpenAI 格式补全。消息列表包括系统消息、从记忆加载的会话历史，以及作为 base64 传给模型的图像或 PDF。该 span 还记录工具调用和这次调用的 token 用量。
* 每次工具调用一个 span，包含参数和结果。向量存储工具的 span 会展示它返回的文档。
* 每次检索器调用一个 span，出现在 Vector Store Question Answer Tool 这类工具通过检索器查询向量存储时。

每个 span 都带有开始和结束时间。追踪本身携带：

* `client_request_id`：n8n 执行 ID，因此工作区里的一条追踪可以对应回 n8n 中的一次执行。
* 标签 `n8n.source`（`n8n`）、`n8n.workflowId` 和 `n8n.node`（节点名称）。
* 请求预览和响应预览，即问题和答案的前 1,000 个字符，显示为追踪列表的两列。
* 整次运行的总 token 用量，因此追踪列表无需点开 span 就能显示每次运行的成本。
* 一个状态：`OK`，运行失败时为 `ERROR`。模型调用失败会把追踪标记为 `ERROR`，并把 Databricks 错误消息放在模型 span 上。抛异常的工具会被记录为 `ERROR` 工具 span，而智能体恢复并完成回答时，追踪仍是 `OK`。

流式运行的导出内容相同，只是补齐了结束时间和 token 数。取消运行时，导出也随之停止。此时实验中该次运行要么没有追踪，要么只有一条不带 span 的追踪。无论哪种情况，n8n 都会记录一次导出失败。模型 span 被命名为 `ChatOpenAI` 而不是以模型服务命名，因为 Databricks Chat Model 节点是通过 OpenAI 兼容客户端调用网关的。

:::caution
**追踪数据包含你的数据**

追踪导出会把每次运行的真实提示词（包括系统消息和记忆）、模型输出、工具结果和检索到的文档，发送到所选凭据所属的 Databricks 工作区。在 span 内部，n8n 只对已知的令牌格式和带有标签的机密（如 `password=...`）做脱敏处理，其余内容一律原样发送。追踪列表中显示的问题和答案预览不做脱敏。导出默认关闭，而且数据只发送到你自己的工作区，绝不会发给 n8n 或第三方。对于处理个人或机密数据的工作流，开启之前请先与你的安全团队达成一致。
:::

## 导出失败时的行为

追踪导出属于可观测性功能，因此永远不会改变运行的结果：

* 当节点无法准备导出（凭据不可用、实验查找失败，或身份缺少权限）时，智能体仍会运行并回答。n8n 会把 `Databricks AI Agent: could not prepare MLflow trace export` 连同原因写入日志。
* 当运行结束后写入追踪失败时，运行结果不受影响，n8n 会记录 `Databricks AI Agent: MLflow trace export failed` 并附带 Databricks 错误。该警告只出现在 n8n 服务器日志中，不会出现在执行结果里。
* 可能出现部分导出：Databricks 注册了追踪，但拒绝了 span 的上传。此时追踪会出现在列表里，但没有 span。
* 唯一会让运行硬性失败的是缺少凭据。在 **Export Traces to MLflow** 开启且未选择凭据时，节点会在任何模型调用之前失败，报错 `Select a Databricks credential to export traces to MLflow`。

每条追踪的导出包含三次调用：在实验中注册追踪、请求一个签名上传 URL，然后把 span 上传到该 URL。上传 URL 自带一个短期有效的凭据，因此工作区令牌永远不会发送给它。

## 相关资源

* [AI Agent](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-agent/) 和 [Tools Agent](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-agent/tools-agent/)：智能体的选项与常见问题
* [Databricks Chat Model](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-lmchatdatabricks/)
* [Databricks Vector Store](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-vectorstoredatabricks/)，其中包括一个智能体从 Databricks 索引回答问题的[完整示例](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-vectorstoredatabricks/#example-answer-questions-from-a-databricks-index-with-an-ai-agent)
* [Embeddings Databricks](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-embeddingsdatabricks/)
* [Databricks Genie One MCP server](/integrations/builtin/cluster-nodes/sub-nodes/n8n-mcp-registry-databricksgenie/)
* [Databricks 凭据](/integrations/builtin/credentials/databricks/)
* 从社区包迁移：参见 [Migrate from the n8n-nodes-databricks community package](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-vectorstoredatabricks/migrate-from-the-community-package/)
* Databricks 文档中的 [MLflow Tracing](https://docs.databricks.com/aws/en/mlflow3/genai/tracing/) 和 [MLflow 实验权限](https://docs.databricks.com/aws/en/security/auth/access-control/#mlflow-experiment-acls)

查看 n8n 的 [Advanced AI](/build/integrate-ai/) 文档。

## 常见问题

### Select a Databricks credential to export traces to MLflow

**Export Traces to MLflow** 已开启，但节点上没有凭据。请在 **Credential to connect with** 下选择一个 Databricks OAuth2 凭据，或关闭该选项。

### 实验中没有出现追踪数据

运行成功，但实验仍是空的。检查 n8n 服务器日志中是否有以 `Databricks AI Agent:` 开头的行。它会指出原因：`403` 表示该身份缺少对实验的 **CAN EDIT** 权限；`404` 加 `RESOURCE_DOES_NOT_EXIST` 表示 **By ID** 指定的实验不存在；令牌错误表示凭据无法访问工作区。授予权限后，等一分钟再重新运行。

### 追踪数据缺少 span

Databricks 注册了追踪但拒绝了 span 上传，因此追踪列表里该次运行没有 span 树。检查 n8n 服务器日志中的上传错误，以及该身份对实验的 **CAN EDIT** 权限。

### 智能体问题

智能体本身的问题（例如模型不调用工具或触发速率限制），参见 Databricks Chat Model 页面的 [Choose a model for agents](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-lmchatdatabricks/#choose-a-model-for-agents) 和 AI Agent 的[常见问题](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-agent/common-issues/)。

[^1]: AI 智能体是能够响应用户请求、做出决策并执行现实任务的人工智能系统。它们使用大语言模型（LLM）解读用户输入，并根据手头的信息和资源决定如何最好地处理请求。

[^2]: 在 AI 语境中，工具是 AI 在响应请求时可以调用的附加资源，用于获取特定信息或功能。AI 模型可以用工具与外部系统交互，或完成特定、聚焦的任务。
