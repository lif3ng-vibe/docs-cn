---
title: "AWS IAM"
---


了解如何在 n8n 中使用 AWS IAM 节点。参考技术文档，把 AWS IAM 节点集成到你的工作流中。

用 AWS IAM 节点自动化 AWS Identity and Access Management（IAM）中的工作，并把 AWS IAM 与其他应用集成。n8n 内置支持丰富的 AWS IAM 功能，包括创建、更新、获取和删除用户（user）与组（group），以及管理组成员关系。

本页列出 AWS IAM 节点支持的操作，并提供更多资源的链接。

:::note
**凭据**

此节点的身份验证信息参见 [AWS 凭据文档](/integrations/builtin/credentials/aws/)。
:::

## 操作 <a id="operations"></a>

* **User**:
  * **Add to Group**: Add an existing user to a group.
  * **Create**: Create a new user.
  * **Delete**: Delete a user.
  * **Get**: Retrieve a user.
  * **Get Many**: Retrieve a list of users.
  * **Remove From Group**: Remove a user from a group.
  * **Update**: Update an existing user.
* **Group**:
  * **Create**: Create a new group.
  * **Delete**: Create a new group.
  * **Get**: Retrieve a group.
  * **Get Many**: Retrieve a list of groups.
  * **Update**: Update an existing group.

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 AWS IAM 节点的集成模板](https://n8n.io/integrations/aws-iam)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [AWS IAM 文档](https://docs.aws.amazon.com/IAM/latest/APIReference/welcome.html)。

### 操作不受支持时怎么办 <a id="what-to-do-if-your-operation-isnt-supported"></a>

如果此节点不支持你想执行的操作，可以使用 [HTTP Request 节点](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/)调用该服务的 API。

你可以在 HTTP Request 节点中使用为该服务创建的凭据：

1. 在 HTTP Request 节点中，选择 **Authentication** > **Predefined Credential Type**。
2. 选择你要连接的服务。
3. 选择你的凭据。

更多信息参见[自定义 API 操作](/integrations/builtin/custom-api-actions-for-existing-nodes/)。
