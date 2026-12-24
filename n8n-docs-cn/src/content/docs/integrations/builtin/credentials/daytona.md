---
title: "Daytona 凭据"
---


Daytona 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Daytona 的身份验证。

## 前置条件

创建一个 [Daytona](https://app.daytona.io/) 账户。

## 支持的身份验证方式

* API key

## 相关资源

更多关于该服务的信息，参见 [Daytona 的 API 文档](https://www.daytona.io/docs/en/tools/api/)。

## 使用 API key

要配置此凭据，你需要：

* 一个 **API URL**：你的 Daytona API endpoint 的 URL。
* 一个 **API Key**：你的 Daytona API key。

获取 API key 的步骤：

1. 登录 [Daytona Dashboard](https://app.daytona.io/dashboard/keys)。
2. 选择 **Create Key**。
3. 为 key 输入一个名称，例如 `n8n integration`。
4. 设置过期日期，并选择你的 key 所需的权限。
5. 选择 **Create** 生成该 key。
6. 复制 API key，作为 **API Key** 填入你的 n8n 凭据。

**API URL** 方面，Daytona 托管服务使用 `https://app.daytona.io/api`，自托管的 Daytona 实例则使用其实例 URL。

更多信息参见 [Daytona 的 API Keys 文档](https://www.daytona.io/docs/en/api-keys/)。

