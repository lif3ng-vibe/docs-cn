---
title: "Motorhead 凭据"
---


Motorhead 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Motorhead 的身份验证。

:::caution
**功能可用性**

Motorhead 项目已不再维护。[Motorhead 节点](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-memorymotorhead/)自 n8n 2.8.0 起已弃用，并将在未来版本中移除。详情参见 [Deprecated and versioned nodes](/integrations/builtin/deprecated-nodes/)。
:::

这些凭据可用于以下节点的身份验证：

* [Motorhead](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-memorymotorhead/)

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API key

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Motorhead 的 API 文档](https://docs.getmetal.io/rest-api/introduction)。

查看 n8n 的 [Advanced AI](/build/integrate-ai/) 文档。

## 使用 API key <a id="using-api-key"></a>

要配置此凭据，你需要一个 [Motorhead](https://www.metal.ai/) 账户，以及：

* 你的 **Host** URL
* 一个 **API Key**
* 一个 **Client ID**

设置时需要先生成一个 API key：

1. 如果你自托管 Motorhead，把 **Host** URL 改成你的 Motorhead URL。
2. 在 Motorhead 中，前往 **Settings > Organization**。
3. 在 **API Keys** 部分，选择 **Create**。
4. 为 API key 输入一个 **Name**，例如 `n8n integration`。
5. 选择 **Generate**。
6. 复制 **apiKey**，填入你的 n8n 凭据。
7. 回到 API key 列表。
8. 复制该 key 的 **clientID**，填入 n8n 凭据的 **Client ID**。

更多信息参见 [Generate an API key](https://docs.getmetal.io/guides/misc-get-keys)。
