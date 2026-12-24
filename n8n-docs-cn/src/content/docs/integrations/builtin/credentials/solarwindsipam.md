---
title: "SolarWinds IPAM 凭据"
---


SolarWinds IPAM 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 SolarWinds IPAM 的身份验证。

使用 [HTTP Request 节点](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/)发起 [Custom API call](/integrations/builtin/custom-api-actions-for-existing-nodes/) 时，可用这些凭据完成身份验证。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* Username & Password

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [SolarWinds IPAM 的 API 文档](https://github.com/solarwinds/OrionSDK/wiki/REST)。

## 使用 Username & Password <a id="using-username-and-password"></a>

配置此凭据需要一个 SolarWinds IPAM 账户，以及：

* **URL**：你的 SolarWinds IPAM 服务器的基础 URL
* **Username**：你访问 SolarWinds IPAM 所用的用户名
* **Password**：你访问 SolarWinds IPAM 所用的密码

关于如何向该服务进行身份验证的更多信息，参见 [SolarWinds IPAM 的 API 文档](https://github.com/solarwinds/OrionSDK/wiki/REST)。
