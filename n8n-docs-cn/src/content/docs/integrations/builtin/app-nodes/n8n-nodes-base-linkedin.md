---
title: "LinkedIn"
---


了解如何在 n8n 中使用 LinkedIn 节点。参考技术文档，把 LinkedIn 节点集成到你的工作流中。

用 LinkedIn 节点自动化 LinkedIn 中的工作，并把 LinkedIn 与其他应用集成。n8n 支持创建帖子。

本页列出 LinkedIn 节点支持的操作，并提供更多资源的链接。

:::note
**凭据**

身份验证的设置指引参见 [LinkedIn 凭据](/integrations/builtin/credentials/linkedin/)。
:::

:::note
**此节点可用作 AI 工具**

此节点可用于增强 AI 智能体的能力。以这种方式使用时，许多参数可以自动设置，或根据 AI 提供的信息设置——更多信息参见 [AI 工具参数文档](/build/integrate-ai/ai-examples/use-ai-for-parameters/)。
:::

## 操作 <a id="operations"></a>

* Post
  * Create

## 参数 <a id="parameters"></a>

* **Post As**：选择以 **Person** 还是 **Organization** 身份发帖。
* **Person Name or ID** 和 **Organization URN**：输入个人或组织的标识符。<br>

  <div data-gb-custom-block data-tag="hint" data-style="info" class="hint hint-info"><p><strong>以组织身份发帖</strong></p><p>如果以 Organization 身份发帖，请在 URN 字段中输入组织编号。例如输入 <code>03262013</code>，而不是 <code>urn:li:company:03262013</code>。</p></div>
* **Text**：帖子内容。
* **Media Category**：在帖子中包含图片或文章 URL 时使用。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 LinkedIn 节点的集成模板](https://n8n.io/integrations/linkedin)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [LinkedIn 的 API 文档](https://learn.microsoft.com/en-us/linkedin/)。

### 如果所需操作不受支持 <a id="what-to-do-if-your-operation-isnt-supported"></a>

如果此节点不支持你想执行的操作，可以使用 [HTTP Request 节点](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/)调用该服务的 API。

你可以在 HTTP Request 节点中使用为该服务创建的凭据：

1. 在 HTTP Request 节点中，选择 **Authentication** > **Predefined Credential Type**。
2. 选择你要连接的服务。
3. 选择你的凭据。

更多信息参见[自定义 API 操作](/integrations/builtin/custom-api-actions-for-existing-nodes/)。
