---
title: "Google Vertex AI 凭据"
---


使用 service account、Google Cloud 项目和区域来配置 Google Vertex AI 凭据。

使用 Google Vertex AI 凭据，通过 service account、项目和区域把 n8n 连接到 Vertex AI。

这些凭据可用于以下节点：

* [Google Vertex Chat Model](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-lmchatgooglevertex/)
* [Embeddings Google Vertex](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-embeddingsgooglevertex/)

## 前置条件

* 一个 [Google Cloud](https://cloud.google.com/) 账户。
* 一个已启用计费和 Vertex AI API（`aiplatform.googleapis.com`）的 Google Cloud 项目。参见 [Google 的项目设置指南](https://cloud.google.com/vertex-ai/generative-ai/docs/start/quickstarts/quickstart-multimodal)。
* 一个在该项目中拥有 Vertex AI 访问权限的 service account。为该 service account 授予 `roles/aiplatform.user` 角色，或具有所需 Vertex 权限的自定义角色。参见 [Google 的访问控制文档](https://cloud.google.com/vertex-ai/docs/general/access-control)。
* 该 service account 的一个 JSON key。你的组织必须允许使用 service account key。参见 [Create a service account key](https://cloud.google.com/iam/docs/keys-create-delete#creating)。

service account 可以属于另一个项目。请在你凭据中选择的项目里授予它 Vertex AI 权限。

## 支持的身份验证方式

* service account 邮箱和私钥。

## 相关资源

更多关于该服务的信息，参见 [Google 的 Vertex AI 文档](https://cloud.google.com/vertex-ai/generative-ai/docs)。

## 使用 service account

在 n8n 中创建一个 **Google Vertex AI** 凭据。打开你的 service account 的 JSON key 文件，然后填写以下字段：

| Field                     | Value                                                                                                                                                                                               |
| ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Region**                | 一个支持你的模型的位置。默认为 **Global (multi-region) - global**。参见 [Google 的模型位置](https://cloud.google.com/vertex-ai/generative-ai/docs/learn/locations)。 |
| **Service Account Email** | JSON key 文件中的 `client_email` 值。                                                                                                                                                    |
| **Private Key**           | JSON key 文件中完整的 `private_key` 值，包括 `BEGIN PRIVATE KEY` 和 `END PRIVATE KEY` 行。省略外层的 JSON 引号。                                  |
| **Project**               | 选择列表中的某个项目，或选择 **Custom** 手动输入项目 ID。默认为 **Custom**。加载列表前需要先填好邮箱和私钥。                                            |
| **Project ID**            | Google Cloud 项目 ID，例如 `my-project-id`。当 **Project** 为 **Custom** 时会显示此字段。请使用项目 ID，而不是显示名称或项目编号。                        |

选择 **Save** 保存凭据。

### 选择项目

项目列表使用的是 service account 的权限，而不是你个人的 Google 账户。Google 会返回该 service account 拥有 `resourcemanager.projects.get` 权限的项目。参见 [Google 的项目搜索文档](https://docs.cloud.google.com/resource-manager/reference/rest/v3/projects/search)。

如果项目列表为空或加载失败，请选择 **Custom** 并输入 **Project ID**。项目查询是可选的，但 service account 仍然需要在你选择的项目中拥有 Vertex AI 访问权限。

项目出现在列表中并不代表可以访问 Vertex 模型。项目已启用的 API、权限和模型可用性仍然生效。

### 在工作流中使用该凭据

1. 打开一个 **Google Vertex Chat Model** 或 **Embeddings Google Vertex** 节点。
2. 把 **Authentication** 设为 **Google Vertex AI**。
3. 选择你的 **Google Vertex AI** 凭据。
4. 选择一个在你的项目和区域中可用的模型。

使用这种身份验证方式时，节点从凭据中读取项目。凭据还会提供默认区域。节点的 **Region** 设置可以覆盖凭据中的区域。

现有工作流可以继续使用 **Google Service Account** 身份验证。使用那种方式时，项目仍保留在节点上。相关设置参见 [Google Service Account 凭据](/integrations/builtin/credentials/google/service-account/)。

## 常见问题

### 项目查询失败

如果 Google 提示 [Cloud Resource Manager API](https://console.cloud.google.com/apis/library/cloudresourcemanager.googleapis.com) 已停用，请在报错中提到的项目里启用它。检查该 service account 是否在你想选择的项目上拥有 `resourcemanager.projects.get` 权限。在你解决查询访问权限之前，可以先使用 **Custom** 手动填写项目。

### Vertex 返回权限错误

检查该 service account 在凭据中所选项目中的角色。service account 在其所属项目中的角色不会自动授予对其他项目的访问权限。同时，请为所选项目启用计费和 Vertex AI API。

### 模型不可用

检查该模型是否支持凭据的 **Region**（或节点的 **Region** 覆盖值）。支持的 endpoint 参见 [Google 的模型位置](https://cloud.google.com/vertex-ai/generative-ai/docs/learn/locations)。项目查询不会检查模型可用性。

