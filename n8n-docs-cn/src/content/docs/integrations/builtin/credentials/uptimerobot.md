---
title: "UptimeRobot 凭据"
---


UptimeRobot 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 UptimeRobot 的身份验证。

这些凭据可用于以下节点的身份验证：

* [UptimeRobot](/integrations/builtin/app-nodes/n8n-nodes-base-uptimerobot/)

## 前置条件 <a id="prerequisites"></a>

创建一个 [UptimeRobot](https://uptimerobot.com/) 账户。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API key

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [UptimeRobot 的 API 文档](https://uptimerobot.com/api/)。

## 使用 API key <a id="using-api-key"></a>

配置此凭据需要：

* **API Key**：从 **My Settings > API Settings** 获取你的 API Key。创建一个 **Main API Key**，把该 key 填入你的 n8n 凭据。

### API key 类型 <a id="api-key-types"></a>

UptimeRobot 支持三种 API key 类型：

* **Account-specific**（也称 **main**）：拉取多个监控项的数据。
* **Monitor-specific**：拉取单个监控项的数据。
* **Read-only**：只能执行 `GET` API 调用。

要完成 UptimeRobot 节点中的全部操作，请使用 **Main** 或 **Account-specific** API key 类型。更多信息参见 [API authentication](https://uptimerobot.com/api/#auth)。
