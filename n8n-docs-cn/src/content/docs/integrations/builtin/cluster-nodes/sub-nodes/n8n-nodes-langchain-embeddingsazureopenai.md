---
title: "Microsoft Foundry Embeddings"
---


了解如何在 n8n 中使用 Microsoft Foundry Embeddings 节点。参考技术文档，把 Microsoft Foundry Embeddings 节点集成到你的工作流中。

用 Microsoft Foundry Embeddings 节点为给定文本生成嵌入（embedding）[^1]。

这个节点此前名为 **Embeddings Azure OpenAI** 节点。

本页列出 Microsoft Foundry Embeddings 节点的节点参数，并提供更多资源的链接。

:::note
**凭据**

身份验证的设置指引参见 [Microsoft Foundry 凭据](/integrations/builtin/credentials/azureopenai/)文档。
:::

:::note
**子节点中的参数解析**

在处理多个条目时，子节点使用表达式的方式与其他节点不同。

大多数节点（包括根节点）接受任意数量的条目作为输入，逐个处理这些条目并输出结果。你可以用表达式引用输入条目，节点会依次为每个条目解析表达式。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 会依次解析为每个名称。

而在子节点中，表达式始终解析为第一个条目。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 始终解析为第一个名称。
:::

## 节点参数 <a id="node-parameters"></a>

* **Authentication**：选择节点登录 Azure 的方式。每个选项使用各自的凭据。
  * **API Key**：使用已存储的 API 密钥。这是默认方式。参见[使用 API key](/integrations/builtin/credentials/azureopenai/#using-api-key)。
  * **Azure Entra ID (OAuth2)**：用客户端 ID 和密钥以你的 Entra 应用身份登录。当你的组织不允许存储 API 密钥时使用此方式。n8n 中不会存储任何 API 密钥。参见[使用 Microsoft Foundry（Entra ID）](/integrations/builtin/credentials/azureopenai/#using-azure-entra-id-oauth2)。

两种方式都适用于 **Classic** 和 **Microsoft Foundry** 端点类型。

## 节点选项 <a id="node-options"></a>

* **Model (Deployment) Name**：选择用于生成嵌入的模型（部署）。
* **Batch Size**：输入每个请求可发送的最大文档数。
* **Strip New Lines**：选择是否从输入文本中移除换行符（开启为移除，关闭为不移除）。n8n 默认开启。
* **Timeout**：输入请求可占用的最长时间（秒）。设为 `-1` 表示不超时。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Microsoft Foundry Embeddings 节点文档集成模板](https://n8n.io/integrations/embeddings-azure-openai)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [LangChain 的 Azure OpenAI 嵌入文档](https://docs.langchain.com/oss/javascript/integrations/embeddings/azure_openai)。

查看 n8n 的 [Advanced AI](/build/integrate-ai/) 文档。

[^1]: 嵌入（embedding）是用向量表示数据的数值形式。AI 通过把值映射到多个维度来解读复杂数据和关系。向量数据库（向量存储）就是为存储和访问嵌入而设计的数据库。
