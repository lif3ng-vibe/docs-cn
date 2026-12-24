---
title: "Rundeck"
---


了解如何在 n8n 中使用 Rundeck 节点。参考技术文档，把 Rundeck 节点集成到你的工作流中。

用 Rundeck 节点自动化 Rundeck 中的工作，并把 Rundeck 与其他应用集成。n8n 内置支持执行作业（job）和获取元数据。

本页列出 Rundeck 节点支持的操作，并提供更多资源的链接。

:::note
**凭据**

身份验证的设置指引参见 [Rundeck 凭据](/integrations/builtin/credentials/rundeck/)。
:::

## 操作 <a id="operations"></a>

* **Job**
  * Execute a job
  * Get metadata of a job

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Rundeck 节点的集成模板](https://n8n.io/integrations/rundeck)或[搜索全部模板](https://n8n.io/workflows/)

### 操作不受支持时怎么办 <a id="what-to-do-if-your-operation-isnt-supported"></a>

如果此节点不支持你想执行的操作，可以使用 [HTTP Request 节点](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/)调用该服务的 API。

你可以在 HTTP Request 节点中使用为该服务创建的凭据：

1. 在 HTTP Request 节点中，选择 **Authentication** > **Predefined Credential Type**。
2. 选择你要连接的服务。
3. 选择你的凭据。

更多信息参见[自定义 API 操作](/integrations/builtin/custom-api-actions-for-existing-nodes/)。

## 查找作业 ID <a id="find-the-job-id"></a>

1. 访问你的 Rundeck 仪表盘。
2. 打开包含你要在 n8n 中使用的作业的项目。
3. 在侧边栏中选择 **JOBS**。
4. 在 **All Jobs** 下，选择你要在 n8n 中使用的作业名称。
5. 在左上角作业名称下方，复制以较小字号显示在作业名称下面的字符串。这就是你的作业 ID。
6. 把这个作业 ID 粘贴到 n8n 的 **Job Id** 字段中。
