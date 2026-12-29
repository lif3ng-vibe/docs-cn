---
title: "PostHog 凭据"
---


PostHog 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 PostHog 的身份验证。

这些凭据可用于以下节点的身份验证：

* [PostHog](/integrations/builtin/app-nodes/n8n-nodes-base-posthog/)

## 前置条件 <a id="prerequisites"></a>

创建一个 [PostHog](https://posthog.com/) 账户，或在你自己的服务器上托管 PostHog。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API key

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [PostHog 的 API 文档](https://posthog.com/docs/api)。

## 使用 API key <a id="using-api-key"></a>

配置此凭据需要：

* API **URL**：输入 API 请求所用的正确域名：
  * US Cloud 上，仅支持 POST 的公开端点使用 `https://us.i.posthog.com`，私有端点使用 `https://us.posthog.com`。
  * EU Cloud 上，仅支持 POST 的公开端点使用 `https://eu.i.posthog.com`，私有端点使用 `https://eu.posthog.com`。
  * 自托管实例使用你自己的自托管域名。
  * 查看你的 PostHog 实例 URL 即可确认自己的域名。
* 一个 **API Key**：使用哪个 API key 取决于你访问的是公开端点还是私有端点：
  * 仅支持 POST 的公开端点，使用项目 **General** 设置中的 [Project API key](https://app.posthog.com/project/settings)。
  * 私有端点，使用用户账户 **Personal API Keys** 设置中的 [Personal API key](https://app.posthog.com/settings/user-api-keys)。更多信息参见 [How to obtain a personal API key](https://posthog.com/docs/api#private-endpoint-authentication)。
