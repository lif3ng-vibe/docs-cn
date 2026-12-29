---
title: "Ollama 凭据"
---


Ollama 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Ollama 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Ollama](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-lmollama/)
* [Chat Ollama](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-lmchatollama/)
* [Embeddings Ollama](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-embeddingsollama/)

## 前置条件 <a id="prerequisites"></a>

创建并运行一个带一个用户的 [Ollama](https://ollama.com/) 实例。更多信息参见 Ollama 的 [Quick Start](https://github.com/ollama/ollama/blob/main/README.md#quickstart)。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* Instance URL

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Ollama 的 API 文档](https://github.com/ollama/ollama/blob/main/docs/api.md)。

查看 n8n 的 [Advanced AI](/build/integrate-ai/) 文档。

## 使用 Instance URL <a id="using-instance-url"></a>

要配置此凭据，你需要：

* 你的 Ollama 实例或远程需要身份验证的 Ollama 实例的 **Base URL**。
* （可选）连接远程需要身份验证的代理时，用于 Bearer token 身份验证的 **API Key**。

**Base URL** 默认为 `http://localhost:11434`；如果你设置过 `OLLAMA_HOST` 环境变量，就填那个值。如果连接本地 n8n 服务器有问题，试试用 `127.0.0.1` 代替 `localhost`。

如果你通过需要身份验证的代理服务（例如 [Open WebUI](https://docs.openwebui.com/getting-started/api-endpoints/#-ollama-api-proxy-support)）连接 Ollama，必须填写 API key。不需要身份验证的话，此字段留空。填了 API key 时，它会作为 Bearer token 放在对 Ollama API 请求的 `Authorization` 头中发送。

更多信息参见 [How do I configure Ollama server?](https://github.com/ollama/ollama/blob/main/docs/faq.mdx#how-do-i-configure-ollama-server)。

### Ollama 和自托管 n8n <a id="ollama-and-self-hosted-n8n"></a>

如果 Ollama 和 n8n 运行在不同的 Docker 容器中，把两个容器都连接到同一个用户自定义的 bridge 网络。把 **Base URL** 设为 `http://<ollama-container>:11434`，把 `<ollama-container>` 替换为你的 Ollama 容器名。例如，名为 `ollama` 的容器就用 `http://ollama:11434`。

设置步骤参见 [Ollama Chat Model 节点常见问题](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-lmchatollama/common-issues/#if-ollama-and-n8n-are-running-in-separate-docker-containers)。
