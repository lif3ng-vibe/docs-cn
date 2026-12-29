---
title: "Anthropic 凭据"
---


Anthropic 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Anthropic 的身份验证。

:::note
在 n8n Cloud 上，在支持该功能的节点的凭据字段中选择 **Use Gateway credits**，即可跳过 Anthropic 凭据的设置。详情参见[网关额度](/deploy/use-n8n-cloud/gateway-credits/)。
:::

这些凭据可用于以下节点的身份验证：

* [Anthropic](/integrations/builtin/app-nodes/n8n-nodes-langchain-anthropic/)
* [Anthropic Chat Model](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-lmchatanthropic/)

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API key

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Anthropic 的文档](https://docs.anthropic.com/claude/reference/getting-started-with-the-api)。

查看 n8n 的 [Advanced AI](/build/integrate-ai/) 文档。

## 使用 API key <a id="using-api-key"></a>

要配置此凭据，你需要一个可访问 Claude 的 [Anthropic Console 账户](https://console.anthropic.com)。

然后：

1. 在 Anthropic Console 中，打开 **Settings >** [**API Keys**](https://console.anthropic.com/settings/keys)。
2. 选择 **+ Create Key**。
3. 为 key 输入一个 **Name**，例如 `n8n-integration`。
4. 选择 **Copy Key** 复制该 key。
5. 将其作为 **API Key** 填入你的 n8n 凭据。
6. （可选）要为 API 请求添加自定义 header：
   1. 启用 **Add Custom Header** 开关。
   2. 输入自定义 header 的 **Header Name**。
   3. 输入自定义 header 的 **Header Value**。

更多信息参见 Anthropic 的 [Intro to Claude](https://docs.anthropic.com/en/docs/intro-to-claude) 和 [Quickstart](https://docs.anthropic.com/en/docs/quickstart)。
