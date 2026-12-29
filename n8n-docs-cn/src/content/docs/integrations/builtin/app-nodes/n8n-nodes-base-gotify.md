---
title: "Gotify"
---


了解如何在 n8n 中使用 Gotify 节点。参考技术文档，把 Gotify 节点集成到你的工作流中。

用 Gotify 节点自动化 Gotify 中的工作，并把 Gotify 与其他应用集成。n8n 内置支持丰富的 Gotify 功能，包括创建、删除和获取消息。

本页列出 Gotify 节点支持的操作，并提供更多资源的链接。

:::note
**凭据**

身份验证的设置指引参见 [Gotify 凭据](/integrations/builtin/credentials/gotify/)。
:::

:::note
**此节点可用作 AI 工具**

此节点可用于增强 AI 智能体的能力。以这种方式使用时，许多参数可以自动设置，或根据 AI 提供的信息设置——更多信息参见 [AI 工具参数文档](/build/integrate-ai/ai-examples/use-ai-for-parameters/)。
:::

## 操作 <a id="operations"></a>

* Message
  * Create
  * Delete
  * Get All

## 创建消息

创建消息时，你可以配置以下内容：

### 附加字段

* **Priority**：消息的优先级（默认：1）
* **Title**：消息的标题

### 选项

* **Content Type**：消息的内容类型。可选：
  * **Plain**：消息以纯文本渲染（默认）
  * **Markdown**：消息以 Markdown 渲染
* **Click URL**：点击通知时打开此 URL
* **Big Image URL**：在通知中显示一张大图
* **Intent URL**：通知送达后打开一个 intent URL（仅限 Android）

/// note | 消息附加信息（message extras）
**Options** 中的字段（**Click URL**、**Big Image URL**、**Intent URL**）使用了 Gotify 的 message extras 功能。通过它们，你可以自定义通知在 Gotify 客户端中的显示方式和行为。更多细节参见 [Gotify 的 message extras 文档](https://gotify.net/docs/msgextras){:target="\_blank" .external-link}。
///

## 模板与示例

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Gotify 节点的集成模板](https://n8n.io/integrations/gotify)或[搜索全部模板](https://n8n.io/workflows/)
