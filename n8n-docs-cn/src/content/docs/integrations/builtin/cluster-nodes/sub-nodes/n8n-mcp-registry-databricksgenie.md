---
title: "Databricks Genie One MCP server"
---


通过 n8n MCP 服务器注册表中的 Databricks Genie One MCP server，把 n8n AI 智能体连接到 Databricks Genie One，并针对 Genie 的轮询调优智能体。

n8n 的 [MCP 服务器](/build/integrate-ai/mcp-servers/)注册表中的 **Databricks Genie One** 磁贴，通过工作区的 AI Gateway 端点，把 AI 智能体连接到 Databricks 工作区中的 [Genie One MCP server](https://docs.databricks.com/aws/en/agents/mcp-tools/genie-mcp)。Genie One 是 Databricks 面向业务用户的助手。它把每个问题路由到你工作区中相关的 Genie Agent，在没有匹配的 agent 时路由到其他受治理的数据资产，然后生成并运行 SQL 来回答。要按 **Agent ID** 调用某个特定的 Genie Agent（旧称 Genie space），请改用 [Databricks 节点](/integrations/builtin/app-nodes/n8n-nodes-base-databricks/)。智能体会在使用了 Genie One 的回复后附上 **Powered by Databricks Genie** 标签，并且每条回答都会链接回 Databricks 中的对话。哪些智能体会添加标签、何时省略标签，参见 [Genie 署名](#genie-署名)。

本页介绍在 n8n 智能体中使用 Genie 的前置条件、设置步骤、智能体配置和已知问题。

:::note
**凭据**

该磁贴使用带用户登录的 [Databricks OAuth2 凭据](/integrations/builtin/credentials/databricks/#using-oauth2-with-user-login)。它不支持服务主体（service principal）或个人访问令牌。
:::

## 前置条件

* Databricks 账户管理员已[创建自定义 OAuth 应用连接](/integrations/builtin/credentials/databricks/#create-a-custom-oauth-app-connection)，其 scope 覆盖该磁贴的请求。磁贴请求 `ai-gateway` 和 `offline_access` 两个 scope。只包含这两个 scope 的应用连接是权限最小的配置；如果该连接只服务于 Genie，n8n 推荐这样做。在 n8n 的测试中，**All APIs** 选项并不涵盖 `ai-gateway`，因此如果该连接同时还要服务 Databricks 节点或 Databricks Chat Model 节点，就需要同时勾选 **All APIs** 和 `ai-gateway`。如果连接或运行智能体时报 `ai-gateway` scope 错误，管理员需要[给应用连接添加 `ai-gateway` scope](/integrations/builtin/credentials/databricks/#add-the-ai-gateway-scope-for-the-genie-one-mcp-server)，然后你重新连接凭据。
* 对于 Genie One 要用来回答问题的每个 Genie Agent，你需要 **CAN RUN** 权限；至少一个 SQL 仓库需要 **CAN USE** 权限；`system.ai.genie_one_mcp` 需要 **EXECUTE** 权限。参见 [Databricks 所需权限](/integrations/builtin/credentials/databricks/#required-databricks-privileges)。
* 一个能可靠调用工具的聊天模型。n8n 推荐使用 [Databricks Chat Model](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-lmchatdatabricks/) 节点搭配 Llama 3.3 70B 或 Qwen 3.5。参见[为智能体选择模型](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-lmchatdatabricks/#choose-a-model-for-agents)。

:::caution
**2026 年 10 月 30 日的端点变更**

Databricks 将于 2026 年 11 月 30 日停用 beta 版 Genie MCP 端点，改为通过 AI Gateway 端点提供 Genie One。自 2026 年 10 月 30 日起，磁贴会调用 AI Gateway 端点，它需要 `ai-gateway` scope 来替代 `genie`。这一点对 n8n Cloud 和自托管实例同样适用，因为磁贴的端点来自 MCP 注册表，而不是你运行的 n8n 版本。每个实例会在下一次注册表刷新时（8 小时内）或重启时获取这一变更。在变更之前连接的凭据仍持有 `genie` 令牌，新端点会以 `Invalid scope, required scopes: ai-gateway` 拒绝它。

**应对措施**：Databricks 账户管理员给应用连接添加 `ai-gateway` scope。然后每个用户打开自己的凭据，选择 **Switch account**，用同一个 Databricks 账户重新登录。参见[已有凭据出现 ai-gateway scope 错误](#已有凭据出现-ai-gateway-scope-错误)。
:::

## 把 Genie 连接到智能体

Genie MCP 服务器只使用一种身份验证类型：用户登录。智能体会以连接凭据的 Databricks 用户身份向 Genie 提问，因此每个 n8n 用户都要创建自己的凭据。

1. 在画布上打开一个 [AI Agent](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-agent/) 节点，在其 **Tool** 连接口上选择 **+**。
2. 搜索 `Databricks Genie One`，或打开 **MCP Servers** 分区浏览注册表。
3. 选择 **Databricks Genie One** 磁贴。n8n 会向智能体添加一个名为 **Databricks Genie One MCP** 的节点，并打开其设置。
4. 在 **Credential to connect with** 下，选择 **Create new credential**。
5. 把你的工作区 URL 填为 **Host**，例如 `https://adb-1234567890123456.7.azuredatabricks.net`。
6. 输入管理员创建的自定义 OAuth 应用连接中的 **Client ID** 和 **Client Secret**。
7. 选择 **Connect** 并登录 Databricks。
8. **Tools to Include** 保持 **All**，这样智能体才能提问、轮询、获取结果和取消。参见[工具](#工具)。
9. 把智能体的 **Max Iterations** 选项设为 30 或更高。参见[为 Genie 配置智能体](#为-genie-配置智能体)。

向智能体提出一个关于你数据的问题，例如"trips 表里有多少条行程？"。回复会包含 Genie 的答案和一个 **Explore in Databricks** 链接。

## 工具

Genie One 向 n8n 暴露四个工具。Databricks 会把每个问题路由到某个 Genie Agent，没有匹配时路由到其他工作区数据，因此没有 agent 参数。表中列出的是 Databricks 的短工具名。在 n8n 中，智能体看到的名称会加上节点名前缀，例如默认节点名对应 `Databricks_Genie_One_MCP_genie_ask`。你重命名过的节点，或在磁贴改名之前添加的节点，会沿用自身名称作为前缀，例如 `Databricks_Genie_MCP_genie_ask`。不要在提示词里引用这些短名称。

| 工具 | 作用 |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `genie_ask` | 用一个提问开启 Genie 对话，或用 `conversation_id` 继续对话。立即返回状态，不等待答案。 |
| `genie_poll_response` | 检查 Genie 是否已完成。Databricks 建议两次轮询之间间隔 2 到 5 秒。 |
| `genie_get_query_result` | 当答案摘要不够用时，获取 Genie 运行的 SQL 的完整结果行。 |
| `genie_cancel_response` | 取消正在进行的 Genie 回合。 |

Databricks 还列出了 `view_ask`，它只向 MCP Apps 客户端提供、用来替代 `genie_ask`，因此 n8n 的智能体看不到它。

## 为 Genie 配置智能体

Genie 异步回答。智能体先调用 `genie_ask`，然后反复调用 `genie_poll_response`，直到 Genie 报告完成。每次轮询消耗一次智能体迭代：一次 `genie_poll_response` 调用加上模型决定是否继续轮询的那一轮。Databricks 表示 Genie 回合通常在 70 到 260 秒内完成，并建议轮询间隔 2 到 5 秒，因此一个答案可能需要 14 到 130 次迭代。

* **调高 Max Iterations**。AI Agent 默认值 10 在真实问题上会不够用。把 **Max Iterations** 设为 30 或更高。落在 Databricks 慢端的问题仍可能触顶，如果看到被截断，就再调高。
* **了解截断时的表现**。AI Agent 节点版本 3 会让执行以 `Max iterations (30) reached` 失败。更早的 AI Agent 版本会以回复 `Agent stopped due to max iterations.` 结束且显示成功，看起来像答案，其实不是。截断后 Genie 仍在 Databricks 侧继续运行该回合。
* **引导模型**。类似下面这样的系统消息能让轮询循环紧凑，并保住署名链接：

  ```
  To answer data questions, ask Genie the question, then poll until the status is completed.
  Fetch the full result rows only if you need them.
  Include any [Explore in Databricks](url) link from the tool result in your reply, verbatim.
  ```

  不要在系统消息里点名工具。照字面执行提示词的模型随后会调用这些短名称，而它们与 n8n 注册的名称不符，结果没有任何工具被调用。
* **留意聊天模型的速率限制**。在 n8n 的测试中 Genie 本身没有限流，但按 token 计费的模型端点会。三个并发的智能体运行就足以让执行因聊天模型的速率限制错误而失败。请使用预置吞吐量（provisioned throughput）端点，或保持低并发。

## Genie 署名

Databricks 要求基于 Genie 的集成标明 Genie 身份。在 n8n 中：

* 当运行调用过 Genie One 工具时，AI Agent 节点（版本 3 及以上）和 n8n Agents 会在回复后附上 **Powered by Databricks Genie** 标签。n8n 在模型回答之后用代码添加标签，因此系统消息无法去掉它。开启 **Require Specific Output Format** 时 AI Agent 节点会跳过标签，因为结构化输出必须保持可解析。
* 每条完成的 Genie 回答都包含一个 **Explore in Databricks** 链接，会在你工作区的 Genie 中打开该对话，用户可以查看 SQL 和结果。Genie 会指示模型原样渲染这个链接，n8n 也原样传递工具结果。不要在系统消息或输出解析中剥离这个链接。

## 相关资源

* [Databricks 凭据](/integrations/builtin/credentials/databricks/)，包括面向管理员的 `ai-gateway` scope 设置
* [Databricks Chat Model 节点](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-lmchatdatabricks/)
* [Databricks 节点](/integrations/builtin/app-nodes/n8n-nodes-base-databricks/)：无需 AI 智能体，直接调用 Genie Agent 的 REST API
* [MCP 服务器](/build/integrate-ai/mcp-servers/)：了解注册表的工作方式
* Databricks 文档中的 [Genie One MCP server](https://docs.databricks.com/aws/en/agents/mcp-tools/genie-mcp)

## 常见问题

### 新建凭据时出现 ai-gateway scope 错误

在某些 Databricks 账户上，在凭据中选择 **Connect** 会失败并报：

```
access_denied: Scopes 'ai-gateway' are not assigned to the client <client-id>
```

在另一些 Databricks 账户上，连接能成功，但智能体一运行就失败并报 `Invalid scope, required scopes: ai-gateway`，因为 n8n 需要连接 Genie One 来加载它的工具。无论哪种情况，都是自定义 OAuth 应用连接缺少 `ai-gateway` scope，而 **All APIs** 选项并不能替代它。Databricks 账户管理员需要在账户控制台的 scope 选择器中（或用 Databricks CLI）[给应用连接添加 `ai-gateway` scope](/integrations/builtin/credentials/databricks/#add-the-ai-gateway-scope-for-the-genie-one-mcp-server)。然后重新连接凭据，n8n 才能拿到带新 scope 的令牌。

### 已有凭据出现 ai-gateway scope 错误

之前一直正常的凭据，会让智能体一运行就失败，报错为：

```
Could not connect to your MCP server. Authentication failed. Streamable HTTP error: Error POSTing to endpoint: Invalid scope, required scopes: ai-gateway
```

该凭据持有的令牌带有磁贴迁移到 AI Gateway 端点之前的 `genie` scope。Databricks 只会签发应用连接允许的 scope，因此修复分两步：Databricks 账户管理员先[给应用连接添加 `ai-gateway` scope](/integrations/builtin/credentials/databricks/#add-the-ai-gateway-scope-for-the-genie-one-mcp-server)，然后你在 n8n 中打开凭据，选择 **Switch account**，重新登录。在管理员添加 scope 之前重连没有用：同意页面可能显示 `ai-gateway`，但 n8n 拿到的令牌仍然缺少它，同样的错误会再次出现。

### 达到最大迭代次数

执行以 `Max iterations (10) reached` 失败，或智能体回复 `Agent stopped due to max iterations.`。原因是智能体迭代用尽时 Genie 还没完成。把 AI Agent 节点上的 **Max Iterations** 调到 30 或更高。参见[为 Genie 配置智能体](#为-genie-配置智能体)。

### 智能体从不调用 Genie

智能体把迭代全部用完，却没有一次工具调用。两种原因在执行日志里看起来一样：

* 你的系统消息点名了工具，例如 `genie_ask`。模型会调用短名称，它们与 n8n 注册的带前缀名称不符，结果没有任何工具被调用。请像[为 Genie 配置智能体](#为-genie-配置智能体)中那样，不点名工具地描述流程。
* 聊天模型没有返回智能体能执行的工具调用。换一个能可靠调用工具的模型，例如通过 [Databricks Chat Model](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-lmchatdatabricks/#choose-a-model-for-agents) 节点使用 Llama 3.3 70B 或 Qwen 3.5。

### Genie 报告 SQL 或权限错误

Genie 会返回它自己的错误文本，例如 `[TABLE_OR_VIEW_NOT_FOUND] The table or view samples.nyctaxi.does_not_exist cannot be found`，智能体会照原样转述。请在 Databricks 中修复底层数据或授权问题。连接用户需要对做出回答的 Genie Agent 拥有 **CAN RUN** 权限，并拥有其所用表的 Unity Catalog 权限。
