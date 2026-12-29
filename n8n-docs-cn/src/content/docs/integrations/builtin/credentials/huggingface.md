---
title: "Hugging Face 凭据"
---


Hugging Face 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Hugging Face 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Hugging Face Inference](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-lmopenhuggingfaceinference/)
* [Embeddings Hugging Face Inference](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-embeddingshuggingfaceinference/)

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API key

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Hugging Face 的文档](https://huggingface.co/docs/api-inference/quicktour)。

查看 n8n 的 [Advanced AI](/build/integrate-ai/) 文档。

## 使用 API key <a id="using-api-key"></a>

配置此凭据需要一个 [Hugging Face](https://huggingface.co/) 账户，以及：

* 一个 **API Key**：Hugging Face 将其称为 API token。

获取 API token 的步骤：

1. 打开你的 Hugging Face 个人资料，进入 [**Tokens**](https://huggingface.co/settings/tokens) 部分。
2. 复制其中列出的 token。它应以 `hf_` 开头。
3. 把这个 API token 作为 n8n 凭据的 **API Key** 填入。

更多信息参见 [Get your API token](https://huggingface.co/docs/api-inference/quicktour#get-your-api-token)。
