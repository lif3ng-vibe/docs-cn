---
title: "DeepL 凭据"
---


DeepL 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 DeepL 的身份验证。

这些凭据可用于以下节点的身份验证：

* [DeepL](/integrations/builtin/app-nodes/n8n-nodes-base-deepl/)

## 前置条件 <a id="prerequisites"></a>

创建一个 [DeepL developer](https://www.deepl.com/pro-api) 账户。n8n 同时支持 Free 和 Pro API 套餐。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API key

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [DeepL 的 API 文档](https://developers.deepl.com/docs)。

## 使用 API key <a id="using-api-key"></a>

要配置此凭据，你需要：

* 一个 **API Key**：获取 API key 的更多信息参见 [DeepL 的 Authentication 文档](https://developers.deepl.com/docs/getting-started/auth#authentication)。
* 确认你所用的 **API Plan**。DeepL 为每个套餐提供了不同的 API endpoint，请务必选择正确的那个：
  * Pro Plan
  * Free Plan

