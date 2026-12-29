---
title: "Cortex 凭据"
---


Cortex 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Cortex 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Cortex](/integrations/builtin/app-nodes/n8n-nodes-base-cortex/)

## 前置条件 <a id="prerequisites"></a>

在你的服务器上安装 [Cortex](https://docs.strangebee.com/cortex/installation-and-configuration/)。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API key

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Cortex 的 API 文档](https://docs.strangebee.com/cortex/api/api-guide/)。

## 使用 API key <a id="using-api-key"></a>

要配置此凭据，你需要：

* 一个 **API Key**：生成 API key 的详细说明参见 [Cortex API 身份验证文档](https://docs.strangebee.com/cortex/api/api-guide/#authentication)。
* 你的 **Cortex Instance** 的 URL/服务器地址（默认为 `http://<your_server_address>:9001/`）

