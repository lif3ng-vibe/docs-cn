---
title: "Figma Trigger (Beta)"
---


了解如何在 n8n 中使用 Figma Trigger 节点。参考技术文档，把 Figma Trigger 节点集成到你的工作流中。

[Figma](https://www.figma.com/) 是一款以网页为主的原型设计工具，macOS 和 Windows 桌面应用则提供了更多离线功能。

:::caution
**支持的 Figma 套餐**

Figma 不在免费的 "Starter" 套餐中提供 Webhook。你的团队需要使用 "Professional" 套餐才能使用此节点。
:::

:::note
**凭据**

本节点的身份验证信息参见 [Figma 凭据文档](/integrations/builtin/credentials/figma/)。
:::

:::note
**示例与模板**

帮助你上手的用法示例和模板，参见 n8n 的 [Figma Trigger 集成](https://n8n.io/integrations/figma-trigger-beta/) 页面。
:::

## 事件 <a id="events"></a>

* **File Commented**：当有人评论某个文件时触发。
* **File Deleted**：当有人删除单个文件时触发；删除整个文件夹（连同其中所有文件）时不会触发。
* **File Updated**：当有人保存或删除文件时触发。只要有人在做出更改后 30 秒内关闭文件，就算一次保存。
* **File Version Updated**：当有人在文件的版本历史中创建命名版本时触发。
* **Library Publish**：当有人发布库文件时触发。
