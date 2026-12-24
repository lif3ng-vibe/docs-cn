---
title: "Confluence"
---


了解如何在 n8n 中使用 Confluence 节点。参考技术文档，把 Confluence 节点集成到你的工作流中。

用 Confluence 节点自动化 [Confluence Cloud](https://www.atlassian.com/software/confluence) 中的工作，并把 Confluence 与其他应用集成。n8n 内置支持创建、读取、更新和删除页面，处理页面标签与评论，上传和下载附件，列出空间，以及使用 CQL 搜索内容。

本页列出 Confluence 节点支持的操作、选择站点与页面的指引，以及更多资源的链接。

:::note
**凭据**

该节点提供两种登录方式，通过 **Authentication** 下拉框选择：

* **Cloud OAuth2**：以个人身份登录，使用 [Confluence Cloud OAuth2 API 凭据](/integrations/builtin/credentials/confluence/)。该凭据保存 OAuth 应用的 client ID 和 secret。
* **Service Account**：以 Atlassian 服务账号身份登录，使用 **Atlassian Service Account** 凭据，适用于没有用户在场的无人值守工作流。该凭据的权限范围（scope）在创建时即固定，空间权限会在其上叠加生效，与其他用户一样。

无论使用哪种方式，你都在节点本身中选择 Confluence 站点。
:::

## 选择站点

每个操作都从 **Site** 参数开始，它用于选择要操作的 Confluence Cloud 站点：

* **Pick from a list**（默认）：从连接可访问的站点中选择。
* **By URL**：粘贴站点地址，例如 `https://example.atlassian.net`。
* **留空**：如果连接恰好只能访问一个站点，节点会自动使用它。如果能访问多个站点，节点会请你选择一个，并在报错中列出这些站点。

## 选择页面

针对页面的操作提供四种定位方式：

* **Pick from a list**（默认）：按标题搜索页面。先选择一个 **Space**，可以把列表缩小到单个空间。
* **By URL**：直接粘贴浏览器地址栏或 Confluence **Share** 按钮给出的页面链接。
* **By ID**：粘贴页面的数字 ID。
* **By Title**：输入页面标题。标题必须恰好匹配一个页面；如果多个页面同名，请选择一个 **Space** 来限定查找范围。

## 页面正文

写入页面或评论内容的操作提供 **Body Format** 选项：

* **Plain Text**（默认）：输入纯文本；每一行会成为一个段落。无需任何标记。
* **Storage**：输入 Confluence 存储格式的 XHTML，例如 `<h2>Title</h2><p>Text</p>`。
* **Atlas Doc Format**：输入原始的 [Atlassian Document Format](https://developer.atlassian.com/cloud/jira/platform/apis/document/structure/) JSON 文档。

读取内容的操作会以 **Storage**（默认）或 **Atlas Doc Format** 返回正文，也可以返回从文档中提取的 **Plain Text**，这对于把页面内容喂给 AI 和搜索类工作流很有用。

**Append** 操作会以你选择的格式写入页面，无论页面原本以什么格式保存。两种格式不一致时，Confluence 会转换整个页面。内容和宏（macro）都会保留，但 Confluence 会重写存储的标记，因此页面的版本历史会显示整个页面的变更，而不只是被追加的内容。想让变更尽量小，就选择页面已在使用的格式。

## 创建并发布 Confluence 页面草稿

Confluence 会在页面的已发布版本旁边保留一份草稿，因此草稿永远不会替换读者看到的内容：

* 启用 **Create as Draft** 的 **Create** 会创建一个未发布的页面。其作者能在空间树中看到它，并带有 **Draft** 徽标。
* 把 **Status** 设为 **Draft** 的 **Update** 会把改动保存为未发布的草稿。这不会取消页面的发布状态。线上页面继续显示最后一次发布的版本，Confluence 会把该页面标记为 **Unpublished changes**。

要发布草稿，对它执行 **Update**，并把 **Status** 设为 **Published**。

## 操作

* **Attachment**：
  * Delete：把附件移入回收站，或永久删除。
  * Get Many：列出页面上的附件，可选一并下载每个文件。
  * Upload：把文件作为附件上传到页面。上传与现有附件同名的文件会为它创建新版本。
* **Page**：
  * Add Comment：给页面添加页脚评论，或回复已有评论。
  * Add Labels：给页面添加一个或多个标签。
  * Append：把内容追加到现有页面底部。
  * Create：在空间中创建新页面，可选创建为草稿、私有页面、空间根级页面，或放在父页面之下。
  * Delete：把页面移入回收站，或永久删除。子页面不会被删除，它们会上移到被删页面的父页面之下。
  * Delete Comment：永久删除页脚评论。
  * Get：获取页面，可选包含其完整子树，按树的顺序每个页面返回一个条目，页面本身排在最前。
  * Get Comments：列出页面上的顶级页脚评论。
  * Get Labels：列出页面上的标签。
  * Get Many by Label：获取带有某标签的全部页面，可选限定在单个空间内。
  * Remove Label：从页面移除标签。
  * Update：替换现有页面的标题和正文，或更改其草稿/已发布状态。
* **Search**：
  * Query：使用 [CQL](https://developer.atlassian.com/cloud/confluence/advanced-searching-using-cql/) 查询搜索内容，可在同一次请求中获取每条结果的完整页面内容。
* **Space**：
  * Get：获取一个空间。
  * Get Many：获取多个空间。

## 模板与示例

[搜索全部模板](https://n8n.io/workflows/)，查看使用此节点的示例。

## 相关资源

更多关于该服务的信息，参见 [Atlassian 的 Confluence Cloud REST API 文档](https://developer.atlassian.com/cloud/confluence/rest/v2/intro/)。
