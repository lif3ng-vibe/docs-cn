---
title: "Lemonade 凭据"
---


Lemonade 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Lemonade 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Lemonade Chat Model](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-lmchatlemonade/)
* [Lemonade Model](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-lmlemonade/)
* [Embeddings Lemonade](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-embeddingslemonade/)

## 前置条件 <a id="prerequisites"></a>

Lemonade 在本地运行 AI 推理。这些节点直接连接运行在你机器或网络上的 Lemonade 服务器进程。在 n8n 中创建凭据前，请先[安装并运行 Lemonade server](https://lemonade-server.ai/install_options.html)。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* Lemonade server 连接

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Lemonade 的文档](https://lemonade-server.ai/docs/)。

查看 n8n 的 [Advanced AI](/build/integrate-ai/) 文档。

## 配置 Lemonade server 连接 <a id="configuring-lemonade-server-connection"></a>

配置此凭据需要：

* **Base URL**：你的 Lemonade 服务器的 URL，包含 API 路径。本地安装的默认值是 `http://localhost:8000/api/v1`。如果你在 Docker 中运行 n8n，改用 `http://host.docker.internal:8000/api/v1`。如果 Lemonade 服务器在远程机器上，把 `localhost` 换成服务器地址。
* **API key**（可选）：用于 Lemonade 服务器身份验证的可选 API key。默认的 Lemonade 安装无需此项。
