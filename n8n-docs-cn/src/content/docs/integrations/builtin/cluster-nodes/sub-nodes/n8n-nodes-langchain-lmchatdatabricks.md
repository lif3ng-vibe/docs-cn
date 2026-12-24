---
title: "Databricks Chat Model"
---


了解如何在 n8n 中使用 Databricks Chat Model 节点。参考技术文档，把 Databricks Chat Model 节点集成到你的工作流中。

用 Databricks Chat Model 节点可以在 Databricks 工作区提供的模型上运行智能体（AI agent）和链（chain）。该节点查询 [Unity AI Gateway model services](https://docs.databricks.com/aws/en/ai-gateway/model-services)，因此既支持 Databricks 托管的基础模型（foundation model），也支持你通过网关路由的外部提供商。

本页介绍 Databricks Chat Model 节点的前置条件、设置步骤、节点参数和已知限制。

:::note
**凭据**

身份验证的设置指引参见 [Databricks 凭据](/integrations/builtin/credentials/databricks/)。
:::

:::note
**子节点中的参数解析**

在处理多个条目时，子节点使用表达式的方式与其他节点不同。

大多数节点（包括根节点）接受任意数量的条目作为输入，逐个处理这些条目并输出结果。你可以用表达式引用输入条目，节点会依次为每个条目解析表达式。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 会依次解析为每个名称。

而在子节点中，表达式始终解析为第一个条目。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 始终解析为第一个名称。
:::

## 前置条件 <a id="prerequisites"></a>

* 一个已启用 Unity AI Gateway 的 Databricks 工作区。
* n8n 中的一个 [Databricks OAuth2 凭据](/integrations/builtin/credentials/databricks/#supported-authentication-methods)，使用服务主体或用户登录。节点不支持个人访问令牌。
* 凭据所用的身份需要在承载模型服务的 catalog 和 schema 上具备 **USE CATALOG** 和 **USE SCHEMA** 权限，并在模型服务上具备 **EXECUTE** 权限。默认情况下，Databricks 会向所有工作区用户授予 `system.ai` 下模型服务的 **EXECUTE** 权限。

## 设置节点 <a id="set-up-the-node"></a>

1. 在工作流中添加一个 [AI Agent](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-agent/) 节点（或任何接受聊天模型的其他根节点）。
2. 点击节点 **Chat Model** 连接点上的 **+**，然后选择 **Databricks Chat Model**。
3. 在 **Credential to connect with** 下，选择一个已有的 Databricks OAuth2 凭据，或新建一个。然后按照下面对应你身份验证类型的步骤操作。
4. 在 **Model** 中打开列表并选择一个模型服务。n8n 会加载该凭据可访问的、支持聊天的模型服务。要使用列表之外的服务，切换到 **ID** 并输入其完整名称，例如 `system.ai.databricks-meta-llama-3-3-70b-instruct`。

### 使用服务主体设置 <a id="set-up-with-a-service-principal"></a>

对于无人值守的工作流（例如定时触发或 Webhook 触发的智能体），请使用服务主体（service principal）。

1. 让 Databricks 管理员[创建服务主体和 OAuth 密钥](/integrations/builtin/credentials/databricks/#create-a-service-principal-and-oauth-secret)，并为其授予你要使用的模型服务的 **EXECUTE** 权限。
2. 在 n8n 凭据中，把工作区 URL 填入 **Host**，**Grant Type** 保持为 **Client Credentials (Service Principal)**，并填入 **Client ID** 和 **Client Secret**。
3. 保存凭据，并在节点中选择它。

### 使用用户登录设置 <a id="set-up-with-user-login"></a>

当智能体需要以你自己的 Databricks 权限运行，并在 Databricks 审计日志中显示为你的身份时，请使用用户登录。

1. 让 Databricks 账户管理员[创建自定义 OAuth 应用连接](/integrations/builtin/credentials/databricks/#create-a-custom-oauth-app-connection)，并把它的 client ID 和 secret 分享给你。
2. 在 n8n 凭据中，把工作区 URL 填入 **Host**，把 **Grant Type** 设为 **Authorization Code (User)**，并填入 **Client ID** 和 **Client Secret**。
3. 选择 **Connect** 并登录 Databricks。
4. 在节点中选择该凭据。n8n 会在长时间执行期间刷新访问令牌，因此智能体的运行时间可以超过一小时的令牌有效期。

## 节点参数 <a id="node-parameters"></a>

* **Model**：生成补全内容的 Unity AI Gateway 模型服务，名称形如 `catalog.schema.service`。
  * **From List**：从凭据可访问且支持聊天补全的模型服务中选择。`system.ai` 中 Databricks 托管的基础模型和外部提供商路由都会显示。
  * **ID**：直接输入模型服务的完整名称。适用于实际支持聊天、但未被标记为支持聊天的服务。

## 节点选项 <a id="node-options"></a>

* **Frequency Penalty**：根据新 token 在文本中已出现的频率对其进行惩罚，以减少逐字重复。取值范围 `-2` 到 `2`，默认 `0`。
* **Maximum Number of Tokens**：补全中最多生成的 token 数量。默认 `-1`（n8n 不另设限制）。
* **Response Format**：**Text**（默认）或 **JSON**。JSON 模式要求提示词中包含 `json` 一词，且模型服务需支持 JSON 模式。
* **Presence Penalty**：根据新 token 是否已出现在目前的文本中对其进行惩罚，以鼓励引入新话题。取值范围 `-2` 到 `2`，默认 `0`。
* **Sampling Temperature**：控制随机性。值越低，补全越确定。取值范围 0 到 2，默认 0.7。
* **Timeout**：单个请求允许的最长时间，单位毫秒。默认 360000（六分钟）。
* **Max Retries**：失败请求的重试次数。默认 2。
* **Top P**：核采样（nucleus sampling）。调整此项或 **Sampling Temperature**，不要同时调整两者。取值范围 0 到 1，默认 1。

## 为智能体选择模型 <a id="choose-a-model-for-agents"></a>

并非所有模型服务都能通过此节点充当智能体的工具调用模型。模型必须支持工具调用，而有些声明支持工具调用的端点，并不会返回智能体可执行的工具调用。在 n8n 的测试中：

* **Llama 3.3 70B** 和 **Qwen 3.5** 能可靠地调用工具，是 [Databricks Genie One MCP server](/integrations/builtin/cluster-nodes/sub-nodes/n8n-mcp-registry-databricksgenie/) 和其他工具的良好默认选择。
* **gpt-oss** 和 **Llama 4 Maverick** 端点不会返回智能体可执行的工具调用。使用它们的智能体会不断循环，直到达到 **Max Iterations**，期间没有调用任何工具。

你的工作区可能还列出了其他模型服务。要测试某个服务，向智能体提一个需要调用工具的问题，然后查看执行日志。不可用的模型都表现出同样的症状：智能体用尽了全部迭代次数，却没有调用任何工具。

按 token 计费的模型服务受工作区级速率限制。三个并发的智能体运行就足以触达上限，节点会在几秒内用完默认的两次重试。对于演示、试点和生产环境的智能体，请使用[预置吞吐量](https://docs.databricks.com/aws/en/machine-learning/foundation-model-apis/deploy-prov-throughput-foundation-model-apis)端点，或把智能体并发保持在较低水平。

## 相关资源 <a id="related-resources"></a>

* [Databricks 凭据](/integrations/builtin/credentials/databricks/)
* [Databricks 节点](/integrations/builtin/app-nodes/n8n-nodes-base-databricks/)——用于 SQL、Unity Catalog 和 Genie Agent REST 操作
* [Databricks Genie One MCP server](/integrations/builtin/cluster-nodes/sub-nodes/n8n-mcp-registry-databricksgenie/)——让智能体访问 Genie One
* [Databricks Vector Store](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-vectorstoredatabricks/) 和 [Embeddings Databricks](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-embeddingsdatabricks/)——让智能体搜索 Databricks Vector Search 索引
* [Databricks AI Agent](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-databricksaiagent/)——把智能体运行导出到 MLflow Tracing
* Databricks 文档中的 [Unity AI Gateway model services](https://docs.databricks.com/aws/en/ai-gateway/model-services)

查看 n8n 的 [Advanced AI](/build/integrate-ai/) 文档。

## 常见问题 <a id="common-issues"></a>

### 未找到模型服务 <a id="no-model-services-found"></a>

模型列表为空，节点报错 `No model services found`。工作区未启用 Unity AI Gateway，或者凭据的身份无法访问任何模型服务。检查工作区设置，然后至少为一个模型服务授予 **USE CATALOG**、**USE SCHEMA** 和 **EXECUTE** 权限。

### 未找到支持聊天的模型服务 <a id="no-chat-capable-model-services-found"></a>

凭据能看到模型服务，但没有一个声明支持聊天补全。把 **Model** 切换到 **ID**，直接输入服务名称。此节点不支持仅用于嵌入的服务。

### 达到速率限制 <a id="rate-limit-reached"></a>

执行失败，报 `Rate limit reached` 或 429 状态码。请求超出了按 token 计费端点的工作区速率限制，Databricks 以 `REQUEST_LIMIT_EXCEEDED` 拒绝了请求。降低并发的智能体运行数，或改用预置吞吐量端点。报错文本中出现 OpenAI 是因为节点使用 OpenAI 兼容客户端来调用网关。

### 主机必须使用 HTTPS <a id="host-must-use-https"></a>

节点失败，报 `Databricks host must use https`，因为凭据的 **Host** 以 `http://` 开头。每个请求都携带令牌，所以节点拒绝纯 HTTP。把主机改为 `https://`。

### 凭据此前可用，但请求出现 403 失败 <a id="requests-fail-with-403-after-the-credential-worked-before"></a>

对用户登录凭据，刷新令牌或 OAuth 应用的绝对会话生存期已过期。在 n8n 中打开该凭据，选择 **Switch account**，然后重新登录。要避免定时工作流出现此问题，请使用服务主体，或让管理员[延长令牌生存期](/integrations/builtin/credentials/databricks/#configure-token-lifetimes)。
