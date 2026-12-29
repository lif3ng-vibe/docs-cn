---
title: "Brave Search 凭据"
---


Brave Search 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Brave Search 的身份验证。

:::note
在 n8n Cloud 上，在支持该功能的节点的凭据字段中选择 **Use Gateway credits**，即可跳过 Brave Search 凭据的设置。详情参见[网关额度](/deploy/use-n8n-cloud/gateway-credits/)。
:::

## 前置条件

创建一个 [Brave Search API](https://api.search.brave.com/) 账户。

## 支持的身份验证方式

* API key

## 相关资源

更多关于该服务的信息，参见 [Brave Search 的 API 文档](https://api-dashboard.search.brave.com/documentation)。

## 使用 API key

要配置此凭据，你需要：

* 一个 **API Key**：你的 Brave Search 订阅 token。

获取 API key 的步骤：

1. 前往 [api.search.brave.com](https://api.search.brave.com/) 注册或登录。
2. 选择一个订阅套餐。Brave 提供每月查询次数有限的免费档。
3. 在你的仪表板中前往 [API Keys](https://api-dashboard.search.brave.com/app/keys) 页面。
4. 复制你的 API key，作为 **API Key** 填入你的 n8n 凭据。
