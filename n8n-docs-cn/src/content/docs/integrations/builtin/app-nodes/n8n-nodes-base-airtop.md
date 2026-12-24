---
title: "Airtop"
---


了解如何在 n8n 中使用 Airtop 节点。参考技术文档，把 Airtop 节点集成到你的工作流中。

用 Airtop 节点自动化 Airtop 中的工作，并把 Airtop 与其他应用集成。n8n 内置支持丰富的 Airtop 功能，让你能控制云端浏览器，执行查询、抓取以及与网页交互等任务。

本页列出 Airtop 节点支持的操作，并提供更多资源的链接。

:::note
**凭据**

身份验证的设置指引参见 [Airtop 凭据](/integrations/builtin/credentials/airtop/)。
:::

## 操作 <a id="operations"></a>

* Agent
  * Run an agent
* Session
  * Create session
  * Save profile on termination
  * Terminate session
  * Wait for download
* Window
  * Create a new browser window
  * Load URL
  * Take screenshot
  * Get live view
  * List windows
  * Close window
* Extraction
  * Query page
  * Query page with pagination
  * Smart scrape page
* Interaction
  * Click an element
  * Fill form
  * Hover on an element
  * Scroll
  * Type
* File
  * Upload a file
  * Get a file
  * Get many files
  * Load a file
  * Delete a file

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Airtop 节点的集成模板](https://n8n.io/integrations/airtop)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Airtop 的文档](https://docs.airtop.ai/api-reference/airtop-api)。

### 操作不受支持时怎么办 <a id="what-to-do-if-your-operation-isnt-supported"></a>

如果此节点不支持你想执行的操作，可以使用 [HTTP Request 节点](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/)调用该服务的 API。

你可以在 HTTP Request 节点中使用为该服务创建的凭据：

1. 在 HTTP Request 节点中，选择 **Authentication** > **Predefined Credential Type**。
2. 选择你要连接的服务。
3. 选择你的凭据。

更多信息参见[自定义 API 操作](/integrations/builtin/custom-api-actions-for-existing-nodes/)。

如需帮助或提交功能请求，请联系 [Airtop 的支持团队](https://docs.airtop.ai/guides/misc/support)。

## 节点参考 <a id="node-reference"></a>

### 运行智能体（agent）

运行已发布的 Airtop 智能体。在 **Agent** 字段中选择要运行的智能体，然后映射它的输入参数。要让智能体针对特定的浏览器配置文件（profile）运行，可在可选的 **Browser Profile ID** 字段中输入其 ID。留空则使用智能体的默认配置文件。

### 创建会话与窗口 <a id="create-a-session-and-window"></a>

创建 Airtop 浏览器会话以获得 **Session ID**，然后用它创建新的浏览器窗口。之后，你就可以使用任何提取或交互操作。

### 管理窗口

处理会话中的浏览器窗口：

* **Load URL**：将窗口导航到某个页面。
* **Get live view**：获取 Live View URL，实时查看并控制窗口。
* **Take screenshot**：截取窗口图像。
* **List windows**：列出会话中打开的窗口。
* **Close window**：关闭特定窗口。

### 提取内容 <a id="extract-content"></a>

使用以下操作从浏览器中提取内容：

* **Query page**：从当前窗口提取信息。
* **Query page with pagination**：从带分页或无限滚动的页面提取信息。
* **Smart scrape page**：以 markdown 格式获取窗口内容。

在查询操作中使用 **JSON Output Schema** 参数即可获得 JSON 响应。

### 与页面交互 <a id="interacting-with-pages"></a>

用自然语言描述你想操作的元素，即可与会话中的页面进行交互：

* **Click an element**（点击元素）、**Hover on an element**（悬停元素）或 **Type**（输入文本）。
* **Fill form**：根据对取值的自然语言描述，一次填写多个字段。
* **Scroll**：滚动到所描述的元素，或朝页面边缘滚动设定的距离。

### 处理文件

把文件上传到 Airtop 并在浏览器自动化中使用它们：

* **Upload a file**：从 URL 或二进制数据上传文件，并可选择将其附加到会话中某个页面的文件输入框。
* **Load a file**：把之前上传的文件附加到现有会话中某个页面的文件输入框。
* **Get a file** 与 **Get many files**：获取文件详情，或把已就绪的文件下载为二进制数据。
* **Delete a file**：通过 **File ID** 永久删除已上传的文件。

### 等待下载

在会话中触发下载后，使用 **Wait for download** 等待文件就绪，然后获取它的文件 ID 和下载 URL。

### 终止会话 <a id="terminate-a-session"></a>

结束会话以节省资源。会话会根据 **Create Session** 操作中设置的 **Idle Timeout** 自动终止，也可以通过 **Terminate Session** 操作手动终止。
