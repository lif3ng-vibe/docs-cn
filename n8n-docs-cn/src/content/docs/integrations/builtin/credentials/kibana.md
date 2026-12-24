---
title: "Kibana 凭据"
---


Kibana 凭据的文档。使用 [HTTP Request 节点](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/) 发起[自定义 API 调用](/integrations/builtin/custom-api-actions-for-existing-nodes/)时，用这些凭据完成身份验证。

## 前置条件 <a id="prerequisites"></a>

* 创建一个 [Elasticsearch](https://www.elastic.co/) 账户。
* 如果你要新建账户用于测试，请往 Kibana 里载入一些示例数据。更多信息参见 [Kibana quick start](https://www.elastic.co/guide/en/kibana/current/get-started.html)。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* Basic auth

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Kibana 的 API 文档](https://www.elastic.co/guide/en/kibana/current/api.html)。

这是一个仅支持凭据的节点。更多信息参见[自定义 API 操作](/integrations/builtin/custom-api-actions-for-existing-nodes/)。在 n8n 网站上查看[示例工作流和相关内容](https://n8n.io/integrations/kibana/)。

## 使用 Basic auth <a id="using-basic-auth"></a>

配置此凭据需要：

* 你访问 Kibana 用的 **URL**，例如 `http://localhost:5601`
* 一个 **Username**：使用登录 Elastic 时的同一用户名。
* 一个 **Password**：使用登录 Elastic 时的同一密码。
