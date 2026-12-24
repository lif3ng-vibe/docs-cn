---
title: "Qwen Cloud 凭据"
---


Qwen Cloud 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Qwen Cloud 的身份验证。

:::note
在 n8n Cloud 上，在支持该功能的节点的凭据字段中选择 **Use Gateway credits**，即可跳过 Qwen Cloud 凭据的设置。详情参见[网关额度](/deploy/use-n8n-cloud/gateway-credits/)。
:::

这些凭据可用于以下节点的身份验证：

* [Qwen Cloud](/integrations/builtin/app-nodes/n8n-nodes-langchain-alibabacloud/)
* [Qwen Cloud Chat Model](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-lmchatalibabacloud/)

## 前置条件 <a id="prerequisites"></a>

创建一个 [Qwen Cloud](https://qwencloud.com/) 账户。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API key

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Qwen Cloud API key 文档](https://docs.qwencloud.com/developer-guides/administration/api-keys)。

查看 n8n 的 [Advanced AI](/build/integrate-ai/) 文档。

## 使用 API key <a id="using-api-key"></a>

要配置此凭据，你需要：

* 一个 **API Key**

1. 登录 [Qwen Cloud](https://qwencloud.com/)。
2. 前往 **API Keys**。
3. 使用侧边栏底部的工作区切换器，选择你要创建 key 的工作区。
4. 选择 **Create API key**。
5. 输入描述，然后选择 **Generate Key**。
6. 复制 API key。它只显示一次。
7. 将 API key 填入你的 n8n 凭据。
8. 对于 Qwen Cloud 账户，将 **Region** 设置为 **Singapore**。只有在你使用 Alibaba Cloud Model Studio 时才选择其他区域。

更多信息参见 [Qwen Cloud API key 文档](https://docs.qwencloud.com/developer-guides/administration/api-keys)。
