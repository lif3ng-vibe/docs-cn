---
title: "Jina AI 凭据"
---


Jina AI 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Jina AI 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Jina AI](/integrations/builtin/app-nodes/n8n-nodes-base-jinaai/)

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API key

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Jina AI 的 reader API 文档](https://r.jina.ai/docs) 和 [Jina AI 的 search API 文档](https://s.jina.ai/docs)。

## 使用 API key <a id="using-api-key"></a>

配置此凭据需要：

* **API key**：一个 Jina AI API key。无需创建账户即可按以下步骤获取免费 API key：
  1. 访问 [Jina AI 网站](https://jina.ai/)。
  2. 在页面上选择 **API**。
  3. 在 API 应用组件中选择 **API KEY & BILLING**。
  4. 复制标注为 "This is your unique key. Store it securely!" 的 key。

Jina AI API key 自带 1000 万个免费 token，可供非商业用途。要为 key 充值或用于商业用途，请在 **API** 组件的 **API KEY & BILLING** 标签页中向下滚动，选择最适合你需求的充值选项。
