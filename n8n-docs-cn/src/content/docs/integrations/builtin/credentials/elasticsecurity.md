---
title: "Elastic Security 凭据"
---


Elastic Security 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Elastic Security 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Elastic Security](/integrations/builtin/app-nodes/n8n-nodes-base-elasticsecurity/)

## 前置条件 <a id="prerequisites"></a>

* 创建一个 [Elastic Security](https://www.elastic.co/security) 账户。
* [部署](https://www.elastic.co/guide/en/cloud/current/ec-create-deployment.html)一个应用。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* Basic auth
* API Key

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Elastic Security 的文档](https://www.elastic.co/guide/en/security/current/es-overview.html)。

## 使用 basic auth <a id="using-basic-auth"></a>

要配置此凭据，你需要：

* 一个 **Username**：你登录 Elasticsearch 所用的用户账户。
* 一个 **Password**：你登录 Elasticsearch 所用的用户账户。
* 你的 Elasticsearch 应用的 **Base URL**（也称 Elasticsearch application endpoint）：
  1. 在 Elasticsearch 中，选择 **Manage this deployment** 选项。
  2. 在 **Applications** 部分，复制 **Elasticsearch** 应用的 endpoint。
  3. 在 n8n 中把它填入 **Base URL**。

:::note
**自定义 endpoint 别名**

如果你给部署添加了[自定义 endpoint 别名](https://www.elastic.co/guide/en/cloud/current/ec-regional-deployment-aliases.html)，请用新的 endpoint 更新你 n8n 凭据中的 **Base URL**。
:::

## 使用 API key <a id="using-api-key"></a>

要配置此凭据，你需要：

* 一个 **API Key**：属于你登录 Elasticsearch 所用的用户账户。更多信息参见 Elasticsearch 的 [Create API key 文档](https://www.elastic.co/guide/en/elasticsearch/reference/current/security-api-create-api-key.html)。
* 你的 Elasticsearch 应用的 **Base URL**（也称 Elasticsearch application endpoint）：
  1. 在 Elasticsearch 中，选择 **Manage this deployment** 选项。
  2. 在 **Applications** 部分，复制 **Elasticsearch** 应用的 endpoint。
  3. 在 n8n 中把它填入 **Base URL**。

