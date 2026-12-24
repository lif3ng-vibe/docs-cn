---
title: "Elasticsearch 凭据"
---


Elasticsearch 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Elasticsearch 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Elasticsearch](/integrations/builtin/app-nodes/n8n-nodes-base-elasticsearch/)

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* Basic auth

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Elasticsearch 的文档](https://www.elastic.co/guide/en/elasticsearch/reference/current/index.html)。

## 使用 basic auth <a id="using-basic-auth"></a>

要配置此凭据，你需要一个带有[部署（deployment）](https://www.elastic.co/guide/en/cloud/current/ec-create-deployment.html)的 [Elasticsearch](https://www.elastic.co/) 账户，以及：

* 一个 **Username**
* 一个 **Password**
* 你的 Elasticsearch 应用的 **Base URL**（也称 Elasticsearch application endpoint）

设置该凭据的步骤：

1. 输入你的 Elasticsearch **Username**。
2. 输入你的 Elasticsearch **Password**。
3. 在 Elasticsearch 中，前往 **Deployments**。
4. 选择你的部署。
5. 选择 **Manage this deployment**。
6. 在 **Applications** 部分，复制 **Elasticsearch** 应用的 endpoint。
7. 在 n8n 中把它填入 **Base URL**。
8. 默认情况下，只有 SSL 证书校验成功时 n8n 才会连接。如果希望 SSL 证书校验失败时仍然连接，请开启 **Ignore SSL Issues**。

:::note
**自定义 endpoint 别名**

如果你给部署添加了[自定义 endpoint 别名](https://www.elastic.co/guide/en/cloud/current/ec-regional-deployment-aliases.html)，请用新的 endpoint 更新你 n8n 凭据中的 **Base URL**。
:::

