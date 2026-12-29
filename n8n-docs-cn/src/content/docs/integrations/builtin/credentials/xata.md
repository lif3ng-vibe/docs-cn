---
title: "Xata 凭据"
---


Xata 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Xata 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Xata](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-memoryxata/)

## 前置条件 <a id="prerequisites"></a>

创建一个 [Xata](https://xata.io/) 数据库，或在既有数据库上注册一个账户。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API key

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Xata 的文档](https://xata.io/docs/rest-api/authentication)。

查看 n8n 的 [Advanced AI](/build/integrate-ai/) 文档。

## 使用 API key <a id="using-api-key"></a>

配置此凭据需要：

* **Database Endpoint**（数据库端点）：Workspace API 要求你按以下格式标明要请求数据的数据库：`https://{workspace-display-name}-{workspace-id}.{region}.xata.sh/db/{dbname}`。更多信息参见 [Workspace API](https://xata.io/docs/rest-api#workspace-api)。
  * `{workspace-display-name}`：工作区显示名是一个可选标识符，可以包含在 Database Endpoint 中。API 会忽略它，但加上它可以在你保存多个凭据时更容易分辨这个数据库属于哪个工作区。
  * `{workspace-id}`：工作区的唯一 ID，6 位字母数字字符。
  * `{region}`：数据库的托管区域。该值必须与数据库的区域配置一致。
  * `{dbname}`：你要交互的数据库的名称。
* **Branch**（分支）：填入你数据库对应的 GitHub 分支名称。
* **API Key**：要生成 API key，前往 [**Account Settings**](https://app.xata.io/settings) 并选择 **+ Add a key**。更多信息参见 [Generate an API Key](https://xata.io/docs/rest-api#generate-an-api-key)。
