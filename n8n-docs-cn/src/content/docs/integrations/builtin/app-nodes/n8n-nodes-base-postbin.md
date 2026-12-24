---
title: "PostBin"
---


了解如何在 n8n 中使用 PostBin 节点。参考技术文档，把 PostBin 节点集成到你的工作流中。

PostBin 是一项帮助你测试 API 客户端和 Webhook 的服务。用 PostBin 节点自动化 PostBin 中的工作，并把 PostBin 与其他应用集成。n8n 内置支持丰富的 PostBin 功能，包括创建和删除 bin，以及获取和发送请求。

本页列出 PostBin 节点支持的操作，并提供更多资源的链接。

## 操作 <a id="operations"></a>

* Bin
  * Create
  * Get
  * Delete
* Request
  * Get
  * Remove First
  * Send

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 PostBin 节点的集成模板](https://n8n.io/integrations/postbin)或[搜索全部模板](https://n8n.io/workflows/)

## 发送请求 <a id="send-requests"></a>

要向 PostBin 的 bin 发送请求：

1. 前往 [PostBin](https://www.toptal.com/developers/postbin/)，按步骤生成一个新 bin。PostBin 会给你一个唯一 URL，其中包含 bin ID。
2. 在 PostBin 节点中，选择 **Request** 资源。
3. 选择你要执行的 **Operation** 类型。
4. 在 **Bin ID** 中输入你的 bin ID。

## 创建和管理 bin <a id="create-and-manage-bins"></a>

你可以使用 PostBin 节点创建和管理 PostBin 的 bin。

1. 在 **Resource** 中选择 **Bin**。
2. 选择一个 **Operation**。你可以创建、删除或获取 bin。
