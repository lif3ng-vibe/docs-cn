---
title: "OpenWeatherMap 凭据"
---


OpenWeatherMap 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 OpenWeatherMap 的身份验证。

这些凭据可用于以下节点的身份验证：

* [OpenWeatherMap](/integrations/builtin/app-nodes/n8n-nodes-base-openweathermap/)

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API access token

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [OpenWeatherMap 的 API 文档](https://openweathermap.org/api)。

## 使用 API access token <a id="using-api-access-token"></a>

要配置此凭据，你需要一个 [OpenWeatherMap](https://openweathermap.org/) 账户，以及：

* 一个 **Access Token**

获取 **Access Token**：

1. 验证电子邮箱后，OpenWeatherMap 会在欢迎邮件中附上一个 **API Key**。
2. 复制该 key，填入你的 n8n 凭据。

如果想新建一个 key：

1. 前往 **Account >** [**API Keys**](https://home.openweathermap.org/api_keys) 创建新 key。
2. 在 **Create Key** 部分输入一个 **API Key Name**，例如 `n8n integration`。
3. 选择 **Generate** 生成你的 key。
4. 复制生成的 key，填入你的 n8n 凭据。
