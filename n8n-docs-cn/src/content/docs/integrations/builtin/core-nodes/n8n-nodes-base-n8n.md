---
title: "n8n"
---


这里是 n8n（工作流自动化平台）n8n 节点的文档，包含使用指引和示例链接。

一个与 n8n 自身集成的节点。此节点让你能在工作流中使用 [n8n API](/connect/n8n-api/)。

使用 n8n API 的更多信息参见 [n8n REST API 文档](/connect/n8n-api/)。直接操作 API 端点参见 [API 端点参考](/connect/n8n-api/api-reference/)。

:::note
**凭据**

此节点的身份验证信息参见 [API 身份验证文档](/connect/n8n-api/authentication/)。
:::

:::caution
**SSL**

此节点不支持 SSL。如果你的服务器要求 SSL 连接，请使用 [HTTP Request 节点](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/)调用 [n8n API](/connect/n8n-api/)。HTTP Request 节点有[提供 SSL 证书](/integrations/builtin/credentials/httprequest/#provide-an-ssl-certificate)的选项。
:::

:::note
**速率限制**

从 n8n 2.47.0 起，你的实例可以限制对 n8n 公共 API 的请求。当限制开启且你的工作流发送过多请求时，此节点会因 `429` 响应而失败。要一次发送更少的请求，请在 **Request Options** 中添加 **Batching**。参见 [API 速率限制](/connect/n8n-api/rate-limits/#从-n8n-工作流中调用)。
:::

## 操作 <a id="operations"></a>

* Audit
  * [**Generate** 安全审计](#generate-audit)
* Credential
  * [**Create** 凭据](#create-credential)
  * [**Delete** 凭据](#delete-credential)
  * [**Get Schema**](#get-credential-schema)：使用此操作获取指定类型的凭据数据 schema
* Execution
  * [**Get** 一次执行](#get-execution)
  * [**Get Many** 执行](#get-many-executions)
  * [**Delete** 一次执行](#delete-execution)
* Workflow
  * [**Publish** 工作流](#activate-deactivate-delete-and-get-workflow)
  * [**Create** 工作流](#create-workflow)
  * [**Unpublish** 工作流](#activate-deactivate-delete-and-get-workflow)
  * [**Delete** 工作流](#activate-deactivate-delete-and-get-workflow)
  * [**Get** 工作流](#activate-deactivate-delete-and-get-workflow)
  * [**Get Many** 工作流](#get-many-workflows)
  * [**Update** 工作流](#update-workflow)

## 生成审计 <a id="generate-audit"></a>

此操作没有参数。使用以下选项进行配置：

* **Categories**：选择你希望审计包含的风险类别。选项包括：
  * **Credentials**
  * **Database**
  * **Filesystem**
  * **Instance**
  * **Nodes**
* **Days Abandoned Workflow**：使用此选项设置多少天没有执行后，工作流应被视为已放弃。输入天数。默认值为 `90`。

## 创建凭据 <a id="create-credential"></a>

使用以下参数配置此操作：

* **Name**：输入要创建的凭据名称。
* **Credential Type**：输入凭据的类型。可用类型取决于 n8n 实例上安装的节点。部分内置类型包括 `githubApi`、`notionApi` 和 `slackApi`。
* **Data**：输入包含此 **Credential Type** 所需属性的有效 JSON 对象。要查看预期格式，请使用 **Get Schema** 操作。

## 删除凭据 <a id="delete-credential"></a>

使用以下参数配置此操作：

* **Credential ID**：输入要删除的凭据的 ID。

## 获取凭据 schema <a id="get-credential-schema"></a>

使用以下参数配置此操作：

* **Credential Type**：输入凭据的类型。可用类型取决于 n8n 实例上安装的节点。部分内置类型包括 `githubApi`、`notionApi` 和 `slackApi`。

## 获取执行 <a id="get-execution"></a>

使用以下参数配置此操作：

* **Execution ID**：输入要获取的执行的 ID。

### 获取执行选项 <a id="get-execution-option"></a>

还可以使用此 **Option** 进一步配置此操作：

* **Include Execution Details**：使用此控件设置是否包含详细的执行数据（开启为包含，关闭为不包含）。

## 获取多条执行 <a id="get-many-executions"></a>

使用以下参数配置此操作：

* **Return All**：设置是返回全部结果（开启），还是将结果限制为输入的 **Limit**（关闭）。
* **Limit**：当 **Return All** 控件关闭时，设置要返回的结果数量。

### 获取多条执行的过滤器 <a id="get-many-executions-filters"></a>

还可以使用这些 **Filters** 进一步配置此操作：

* **Workflow**：按工作流过滤执行。选项包括：
  * **From list**：选择一个工作流作为过滤器。
  * **By URL**：输入工作流 URL 作为过滤器。
  * **By ID**：输入工作流 ID 作为过滤器。
* **Status**：按状态过滤执行。选项包括：
  * **Error**
  * **Success**
  * **Waiting**

### 获取多条执行的选项 <a id="get-many-execution-options"></a>

还可以使用此 **Option** 进一步配置此操作：

* **Include Execution Details**：使用此控件设置是否包含详细的执行数据（开启为包含，关闭为不包含）。

## 删除执行 <a id="delete-execution"></a>

使用以下参数配置此操作：

* **Execution ID**：输入要删除的执行的 ID。

## 发布、取消发布、删除和获取工作流 <a id="activate-deactivate-delete-and-get-workflow"></a>

**Publish**、**Unpublish**、**Delete** 和 **Get** 工作流操作都包含相同的参数，用于选择要对其执行操作的 **Workflow**。选项包括：

* **From list**：从列表中选择工作流。
* **By URL**：输入工作流的 URL。
* **By ID**：输入工作流的 ID。

## 创建工作流 <a id="create-workflow"></a>

使用以下参数配置此操作：

* **Workflow Object**：输入包含新工作流详情的有效 JSON 对象。该对象需要以下字段：
  * `name`
  * `nodes`
  * `connections`
  * `settings`

更多信息参见 [n8n API 参考](/connect/n8n-api/api-reference/)。

## 获取多条工作流 <a id="get-many-workflows"></a>

使用以下参数配置此操作：

* **Return All**：设置是返回全部结果（开启），还是将结果限制为输入的 **Limit**（关闭）。
* **Limit**：当 **Return All** 控件关闭时，设置要返回的结果数量。

### 获取多条工作流的过滤器 <a id="get-many-workflows-filters"></a>

还可以使用这些 **Filters** 进一步配置此操作：

* **Return Only Published Workflows**：选择是只返回已发布的工作流（开启），还是返回已发布和未发布的工作流（关闭）。
* **Tags**：输入以逗号分隔的标签列表，返回的工作流必须具有这些标签。

## 更新工作流 <a id="update-workflow"></a>

使用以下参数配置此操作：

* **Workflow**：选择要更新的工作流。选项包括：
  * **From list**：从列表中选择工作流。
  * **By URL**：输入工作流的 URL。
  * **By ID**：输入工作流的 ID。
* **Workflow Object**：输入用于更新工作流的有效 JSON 对象。该对象需要以下字段：
  * `name`
  * `nodes`
  * `connections`
  * `settings`

更多信息参见 [n8n API | 更新工作流文档](/connect/n8n-api/build-and-run/workflows/)。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 n8n 的集成模板](https://n8n.io/integrations/n8n)或[搜索全部模板](https://n8n.io/workflows/)
