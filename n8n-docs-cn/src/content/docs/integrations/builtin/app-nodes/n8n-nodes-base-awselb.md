---
title: "AWS Elastic Load Balancing"
---


了解如何在 n8n 中使用 AWS Elastic Load Balancing 节点。参考技术文档，把 AWS Elastic Load Balancing 节点集成到你的工作流中。

用 AWS Elastic Load Balancing 节点自动化 AWS ELB 中的工作，并把 AWS ELB 与其他应用集成。n8n 内置支持丰富的 AWS ELB 功能，包括添加、获取、移除和删除证书（certificate）与负载均衡器（load balancer）。

本页列出 AWS ELB 节点支持的操作，并提供更多资源的链接。

:::note
**凭据**

身份验证的设置指引参见 [AWS ELB 凭据](/integrations/builtin/credentials/aws/)。
:::

## 操作 <a id="operations"></a>

* Listener Certificate
  * Add
  * Get Many
  * Remove
* Load Balancer
  * Create
  * Delete
  * Get
  * Get Many

此节点支持创建和管理应用负载均衡器与网络负载均衡器，目前不支持网关负载均衡器。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 AWS Elastic Load Balancing 节点的集成模板](https://n8n.io/integrations/aws-elb)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [AWS ELB 的文档](https://docs.aws.amazon.com/elasticloadbalancing/latest/userguide/what-is-load-balancing.html)。

### 操作不受支持时怎么办 <a id="what-to-do-if-your-operation-isnt-supported"></a>

如果此节点不支持你想执行的操作，可以使用 [HTTP Request 节点](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/)调用该服务的 API。

你可以在 HTTP Request 节点中使用为该服务创建的凭据：

1. 在 HTTP Request 节点中，选择 **Authentication** > **Predefined Credential Type**。
2. 选择你要连接的服务。
3. 选择你的凭据。

更多信息参见[自定义 API 操作](/integrations/builtin/custom-api-actions-for-existing-nodes/)。
