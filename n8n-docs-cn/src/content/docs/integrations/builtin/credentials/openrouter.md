---
title: "OpenRouter 凭据"
---


OpenRouter 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 OpenRouter 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Chat OpenRouter](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-lmchatopenrouter/)

## 前置条件 <a id="prerequisites"></a>

创建一个 [OpenRouter](https://openrouter.ai/) 账户。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API key

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [OpenRouter 的 API 文档](https://openrouter.ai/docs/quick-start)。

## 使用 API key <a id="using-api-key"></a>

要配置此凭据，你需要：

* 一个 **API Key**

生成 API Key 的步骤：

1. 登录你的 OpenRouter 账户，或[创建](https://openrouter.ai/)一个账户。
2. 打开你的 [API keys](https://openrouter.ai/keys) 页面。
3. 选择 **Create new secret key** 创建 API key，可以为 key 起个名字（可选）。
4. 复制你的 key，填入 n8n 作为 **API Key**。

更多信息参见 [OpenRouter Quick Start](https://openrouter.ai/docs/quick-start) 页面。
