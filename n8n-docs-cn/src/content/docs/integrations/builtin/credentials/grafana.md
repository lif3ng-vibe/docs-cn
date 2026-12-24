---
title: "Grafana 凭据"
---


Grafana 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Grafana 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Grafana](/integrations/builtin/app-nodes/n8n-nodes-base-grafana/)

## 前置条件 <a id="prerequisites"></a>

* 创建一个 [Grafana](https://grafana.com/) 账户。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API key

## 相关资源 <a id="related-resources"></a>

更多关于该服务身份验证的信息，参见 [Grafana 的 API 文档](https://grafana.com/docs/grafana/latest/developers/http_api/)。

## 使用 API key <a id="using-api-key"></a>

配置此凭据需要：

* 一个 **API Key**：创建 API key 的详细步骤参见 [Create an API key 文档](https://grafana.com/docs/grafana/latest/administration/api-keys/#create-an-api-key)。
* 你的 Grafana 实例的 **Base URL**，例如：`https://n8n.grafana.net`。
