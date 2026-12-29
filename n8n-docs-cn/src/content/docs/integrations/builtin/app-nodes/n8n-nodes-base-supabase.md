---
title: "Supabase"
---


了解如何在 n8n 中使用 Supabase 节点。参考技术文档，把 Supabase 节点集成到你的工作流中。

用 Supabase 节点自动化 Supabase 中的工作，并把 Supabase 与其他应用集成。n8n 内置支持丰富的 Supabase 功能，包括创建、删除和获取行。

本页列出 Supabase 节点支持的操作，并提供更多资源的链接。

:::note
**凭据**

身份验证的设置指引参见 [Supabase 凭据](/integrations/builtin/credentials/supabase/)。
:::

:::note
**此节点可用作 AI 工具**

此节点可用于增强 AI 智能体的能力。以这种方式使用时，许多参数可以自动设置，或根据 AI 提供的信息设置——更多信息参见 [AI 工具参数文档](/build/integrate-ai/ai-examples/use-ai-for-parameters/)。
:::

## 操作 <a id="operations"></a>

* Row
  * Create a new row
  * Delete a row
  * Get a row
  * Get all rows
  * Update a row

## 使用自定义 schema <a id="using-custom-schemas"></a>

默认情况下，Supabase 节点只获取 `public` schema。要获取[自定义 schema](https://supabase.com/docs/guides/api/using-custom-schemas)，请启用 **Use Custom Schema**。

在新增的 **Schema** 字段中，填入 Supabase 节点应使用的自定义 schema。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 n8n-nodes-base.supabase 的集成模板](https://n8n.io/integrations/supabase)或[搜索全部模板](https://n8n.io/workflows/)

### 操作不受支持时怎么办 <a id="what-to-do-if-your-operation-isnt-supported"></a>

如果此节点不支持你想执行的操作，可以使用 [HTTP Request 节点](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/)调用该服务的 API。

你可以在 HTTP Request 节点中使用为该服务创建的凭据：

1. 在 HTTP Request 节点中，选择 **Authentication** > **Predefined Credential Type**。
2. 选择你要连接的服务。
3. 选择你的凭据。

更多信息参见[自定义 API 操作](/integrations/builtin/custom-api-actions-for-existing-nodes/)。

## 常见问题 <a id="common-issues"></a>

常见错误或问题及建议的解决步骤，参见[常见问题](/integrations/builtin/app-nodes/n8n-nodes-base-supabase/common-issues/)。
