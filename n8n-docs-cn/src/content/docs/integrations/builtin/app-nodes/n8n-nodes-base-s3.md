---
title: "S3"
---


了解如何在 n8n 中使用 S3 节点。参考技术文档，把 S3 节点集成到你的工作流中。

用 S3 节点自动化非 AWS S3 存储中的工作，并把 S3 与其他应用集成。n8n 内置支持丰富的 S3 功能，包括创建、删除和获取存储桶（bucket）、文件和文件夹。对于 AWS S3，请使用 [AWS S3](/integrations/builtin/app-nodes/n8n-nodes-base-awss3/)。

S3 节点可用于以下非 AWS S3 方案：

* [MinIO](https://min.io/)
* [Wasabi](https://wasabi.com/)
* [Digital Ocean spaces](https://www.digitalocean.com/products/spaces)

本页列出 S3 节点支持的操作，并提供更多资源的链接。

:::note
**凭据**

身份验证的设置指引参见 [S3 凭据](/integrations/builtin/credentials/s3/)。
:::

:::note
**此节点可用作 AI 工具**

此节点可用于增强 AI 智能体的能力。以这种方式使用时，许多参数可以自动设置，或根据 AI 提供的信息设置——更多信息参见 [AI 工具参数文档](/build/integrate-ai/ai-examples/use-ai-for-parameters/)。
:::

## 操作 <a id="operations"></a>

* Bucket
  * Create a bucket
  * Delete a bucket
  * Get all buckets
  * Search within a bucket
* File<br>

  * Copy a file
  * Delete a file
  * Download a file
  * Get all files
  * Upload a file

  <div data-gb-custom-block data-tag="hint" data-style="info" class="hint hint-info"><p><strong>上传时附加文件</strong></p><p>要附加待上传的文件，请使用另一个节点把文件作为 data 属性传入。<a href="/integrations/builtin/core-nodes/n8n-nodes-base-readwritefile/">Read/Write Files from Disk</a> 节点或 <a href="/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/">HTTP Request</a> 节点都可以。</p></div>
* Folder
  * Create a folder
  * Delete a folder
  * Get all folders

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 S3 节点的集成模板](https://n8n.io/integrations/s3)或[搜索全部模板](https://n8n.io/workflows/)

## 节点参考 <a id="node-reference"></a>

### 在 Wasabi 中设置文件权限 <a id="setting-file-permissions-in-wasabi"></a>

向 [Wasabi](https://wasabi.com/) 上传文件时，必须使用 **ACL** 下拉框（而不是开关按钮）来设置文件权限。

![通过 Wasabi 使用 S3 节点时的文件权限](/img/Rvd24ucG5n-acl_dropdown.png)
