---
title: "身份验证"
description: "n8n 公共 REST API 的身份验证。"
---


n8n 公共 REST API 的身份验证。

n8n 使用 API key 对 API 调用进行身份验证。

:::note
**功能可用性**

n8n API 可用于：

* **n8n Cloud**：Starter、Pro、Enterprise
* **自托管**：所有版本

免费试用不包含此功能。
:::

## 创建 API key <a id="create-an-api-key"></a>

1. 登录 n8n。
2. 进入 **Instance settings** > **n8n API**。
3. 选择 **Create an API key**。
4. 为 key 选择一个 **Label** 并设置 **Expiration** 过期时间。
5. 如果你的实例是 n8n 2.14.0 或更新版本，或者你在更早版本上拥有 Enterprise 套餐，请为该 key 选择 **Scopes**。完整可用范围（scope）列表请参考 [API Scopes](#api-scopes)。
6. 复制 **My API Key**，并使用这个 key 对你的调用进行身份验证。

## 使用你的 key 调用 API <a id="call-the-api-using-your-key"></a>

在 API 调用中，把 API key 放在名为 `X-N8N-API-KEY` 的请求头里发送。

例如，你想获取所有已激活的工作流，你的 curl 请求会是这样：

```shell
# 自托管 n8n 实例 <a id="for-a-self-hosted-n8n-instance"></a>
curl -X 'GET' \
  '<N8N_HOST>:<N8N_PORT>/<N8N_PATH>/api/v<version-number>/workflows?active=true' \
  -H 'accept: application/json' \
  -H 'X-N8N-API-KEY: <your-api-key>'

# n8n Cloud <a id="for-n8n-cloud"></a>
curl -X 'GET' \
  '<your-cloud-instance>/api/v<version-number>/workflows?active=true' \
  -H 'accept: application/json' \
  -H 'X-N8N-API-KEY: <your-api-key>'
```

## 节点配置 <a id="node-configuration"></a>

要在工作流内部调用 n8n API，请使用 [n8n 节点](/integrations/builtin/core-nodes/n8n-nodes-base-n8n/)。创建凭据时，填写以下字段：

* **API Key**：粘贴你在 [创建 API key](#create-an-api-key) 中创建的 key。
* **Base URL**：按以下格式之一填入你实例的 API 根地址：
  * n8n Cloud：`https://<name>.app.n8n.cloud/api/v1`，其中 `<name>` 是你的 n8n Cloud 子域名。
  * 自托管：`https://<your-instance-url>/api/v1`。

可用操作和参数请参考 [n8n 节点](/integrations/builtin/core-nodes/n8n-nodes-base-n8n/)文档。

## 删除 API key <a id="delete-an-api-key"></a>

1. 登录 n8n。
2. 进入 **Instance settings** > **n8n API**。
3. 在要删除的 key 旁边选择 **Delete**。
4. 选择 **Delete Forever** 确认删除。

## API 权限范围 <a id="api-scopes"></a>

你可以用权限范围（scope）限制 API key 能访问哪些资源和操作。从 n8n 2.14.0 起，所有套餐都支持 scopes。在更早的版本上，使用 scopes 需要 Enterprise 套餐。请按 key 的预期用途选择所需的最小 scopes 集合。

在 2.14.0 之前的版本上，非 Enterprise 的 API key 对账户的所有资源和功能拥有完整访问权限。

:::note
**API key scopes 与项目角色 scopes 的区别**

API key scopes 控制 API key 在实例层面能做什么。它们与用于在项目内定义自定义角色的**项目角色 scopes**不同。项目角色 scopes 请参考[自定义项目角色](/administer/manage-users-and-access/set-permissions-and-roles-rbac/create-custom-project-roles/)。
:::

以下表格列出了创建带 scopes 的 API key 时可用的 scopes，按资源分组。

### 社区包 scopes <a id="community-package-scopes"></a>

| Scope                        | 说明                                       |
| ---------------------------- | ------------------------------------------------- |
| `communityPackage:install`   | 在实例上安装社区节点包。 |
| `communityPackage:list`      | 列出已安装的社区节点包。           |
| `communityPackage:uninstall` | 卸载一个社区节点包。               |
| `communityPackage:update`    | 更新一个已安装的社区节点包。       |

### 凭据 scopes <a id="credential-scopes"></a>

| Scope               | 说明                                |
| ------------------- | ------------------------------------------ |
| `credential:create` | 创建凭据。                        |
| `credential:read`   | 检索一个凭据及其数据 schema。 |
| `credential:list`   | 列出凭据。                          |
| `credential:update` | 更新凭据。                       |
| `credential:delete` | 删除凭据。                       |
| `credential:move`   | 把凭据转移到另一个项目。  |

### 数据表 scopes <a id="data-table-scopes"></a>

| Scope              | 说明                     |
| ------------------ | ------------------------------- |
| `dataTable:create` | 创建数据表。            |
| `dataTable:read`   | 检索一个数据表。          |
| `dataTable:list`   | 列出数据表。               |
| `dataTable:update` | 更新数据表的元数据。 |
| `dataTable:delete` | 删除数据表。            |

### 数据表列 scopes <a id="data-table-column-scopes"></a>

| Scope                    | 说明                   |
| ------------------------ | ----------------------------- |
| `dataTableColumn:create` | 向数据表添加一列。 |
| `dataTableColumn:read`   | 检索数据表的一列。 |
| `dataTableColumn:update` | 更新数据表的一列。   |
| `dataTableColumn:delete` | 删除数据表的一列。   |

### 数据表行 scopes <a id="data-table-row-scopes"></a>

| Scope                 | 说明                                                                                          |
| --------------------- | ---------------------------------------------------------------------------------------------------- |
| `dataTableRow:create` | 向数据表插入行。                                                                       |
| `dataTableRow:read`   | 从数据表读取行。                                                                         |
| `dataTableRow:update` | 更新数据表中已有的行。                                                                |
| `dataTableRow:delete` | 从数据表删除行。                                                                       |
| `dataTableRow:upsert` | 更新数据表中已有的行，若没有行匹配过滤条件则插入新行。 |

### 执行 scopes <a id="execution-scopes"></a>

| Scope              | 说明                            |
| ------------------ | -------------------------------------- |
| `execution:read`   | 检索一次执行及其详情。 |
| `execution:list`   | 列出执行。                       |
| `execution:retry`  | 重试一次失败的执行。              |
| `execution:stop`   | 停止一次正在运行的执行。              |
| `execution:delete` | 删除一次执行。                   |

### 执行限制 scopes <a id="execution-limit-scopes"></a>

这些 scopes 需要 Enterprise 套餐。功能可用性请参考[执行限制与用量](/connect/n8n-api/execution-limits/)。

| Scope                   | 说明                                                                             |
| ----------------------- | --------------------------------------------------------------------------------------- |
| `executionLimit:read`   | 读取执行限制、命名策略（named policy）和执行用量。                             |
| `executionLimit:update` | 设置和移除执行限制，创建、更改、分配和删除命名策略。 |

### 执行标签 scopes <a id="execution-tags-scopes"></a>

| Scope                  | 说明                                          |
| ---------------------- | ---------------------------------------------------- |
| `executionTags:list`   | 读取分配给某次执行的标注标签。   |
| `executionTags:update` | 更新分配给某次执行的标注标签。 |

### 文件夹 scopes <a id="folder-scopes"></a>

| Scope           | 说明                   |
| --------------- | ----------------------------- |
| `folder:create` | 在项目中创建文件夹。 |
| `folder:read`   | 检索一个文件夹。            |
| `folder:list`   | 列出项目中的文件夹。    |
| `folder:update` | 更新文件夹。              |
| `folder:delete` | 删除文件夹。              |

### 洞察 scopes <a id="insights-scopes"></a>

| Scope           | 说明                                                                                               |
| --------------- | --------------------------------------------------------------------------------------------------------- |
| `insights:read` | 读取实例洞察数据，包括执行次数、失败率、节省的时间和平均运行时长。 |

### 项目 scopes <a id="project-scopes"></a>

| Scope            | 说明       |
| ---------------- | ----------------- |
| `project:create` | 创建项目。 |
| `project:list`   | 列出项目。    |
| `project:update` | 更新项目。 |
| `project:delete` | 删除项目。 |

### 安全审计 scopes <a id="security-audit-scopes"></a>

| Scope                    | 说明                                        |
| ------------------------ | -------------------------------------------------- |
| `securityAudit:generate` | 为实例生成一份安全审计报告。 |

### 源码管理 scopes <a id="source-control-scopes"></a>

| Scope                | 说明                                                                  |
| -------------------- | ---------------------------------------------------------------------------- |
| `sourceControl:pull` | 从已连接的源码管理仓库拉取变更到实例。 |

### 标签 scopes <a id="tag-scopes"></a>

| Scope        | 说明                              |
| ------------ | ---------------------------------------- |
| `tag:create` | 在全局标签注册表中创建标签。 |
| `tag:read`   | 检索一个标签。                          |
| `tag:list`   | 列出标签。                               |
| `tag:update` | 更新标签。                            |
| `tag:delete` | 删除标签。                            |

### 用户 scopes <a id="user-scopes"></a>

| Scope             | 说明                                                                                                                  |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `user:create`     | 在实例上邀请或创建用户。                                                                                      |
| `user:read`       | 检索一个用户。                                                                                                             |
| `user:list`       | 列出用户。                                                                                                                  |
| `user:changeRole` | 更改用户的全局（实例级）角色。                                                                                |
| `user:enforceMfa` | 保留 scope。没有任何 `/api/v1/` 端点使用它，因此在 Public API key 上勾选此 scope 不会产生任何对外效果。 |
| `user:delete`     | 从实例中删除一个用户。                                                                                             |

### 变量 scopes <a id="variable-scopes"></a>

| Scope             | 说明                  |
| ----------------- | ---------------------------- |
| `variable:create` | 创建实例变量。 |
| `variable:list`   | 列出实例变量。     |
| `variable:update` | 更新实例变量。 |
| `variable:delete` | 删除实例变量。 |

### 工作流 scopes <a id="workflow-scopes"></a>

| Scope               | 说明                                                                                                                                                 |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `workflow:create`   | 创建工作流。                                                                                                                                          |
| `workflow:read`     | 检索一个工作流及其详情。                                                                                                                        |
| `workflow:list`     | 列出工作流。                                                                                                                                             |
| `workflow:update`   | 更新工作流。                                                                                                                                          |
| `workflow:delete`   | 删除、归档或取消归档工作流。                                                                                                                   |
| `workflow:move`     | 把工作流转移到另一个项目。                                                                                                                     |
| `workflow:activate` | 激活或停用工作流。在公共 API 中也称为 "publish/unpublish"（`/workflows/{id}/activate` 和 `/workflows/{id}/deactivate`）。 |

### 工作流标签 scopes <a id="workflow-tags-scopes"></a>

| Scope                 | 说明                             |
| --------------------- | --------------------------------------- |
| `workflowTags:list`   | 读取分配给工作流的标签。   |
| `workflowTags:update` | 更新分配给工作流的标签。 |

## 相关资源

* [n8n API](/connect/n8n-api/)
* [分页](/connect/n8n-api/pagination/)
* [幂等性](/connect/n8n-api/idempotency/)
* [速率限制](/connect/n8n-api/rate-limits/)
* [执行限制与用量](/connect/n8n-api/execution-limits/)
* [使用 API playground](/connect/n8n-api/use-an-api-playground/)
* [端点参考](/connect/n8n-api/api-reference/)
