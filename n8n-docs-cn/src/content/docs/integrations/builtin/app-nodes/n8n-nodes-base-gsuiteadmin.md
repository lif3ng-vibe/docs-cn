---
title: "Google Workspace Admin"
---


了解如何在 n8n 中使用 Google Workspace Admin 节点。参考技术文档，把 Google Workspace Admin 节点集成到你的工作流中。

用 Google Workspace Admin 节点自动化 Google Workspace Admin 中的工作，并把 Google Workspace Admin 与其他应用集成。n8n 内置支持丰富的 Google Workspace Admin 功能，包括创建、更新、删除和获取用户（user）、群组（group）和 ChromeOS 设备。

本页列出 Google Workspace Admin 节点支持的操作，并提供更多资源的链接。

:::note
**凭据**

身份验证的设置指引参见 [Google 凭据](/integrations/builtin/credentials/google/)。
:::

:::note
**此节点可用作 AI 工具**

此节点可用于增强 AI 智能体的能力。以这种方式使用时，许多参数可以自动设置，或根据 AI 提供的信息设置——更多信息参见 [AI 工具参数文档](/build/integrate-ai/ai-examples/use-ai-for-parameters/)。
:::

## 操作 <a id="operations"></a>

* ChromeOS Device
  * Get a ChromeOS device
  * Get many ChromeOS devices
  * Update a ChromeOS device
  * Change the status of a ChromeOS device
* Group
  * Create a group
  * Delete a group
  * Get a group
  * Get many groups
  * Update a group
* User
  * Add an existing user to a group
  * Create a user
  * Delete a user
  * Get a user
  * Get many users
  * Remove a user from a group
  * Update a user

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Google Workspace Admin 节点的集成模板](https://n8n.io/integrations/google-workspace-admin)或[搜索全部模板](https://n8n.io/workflows/)

## 如何控制获取用户时要提取哪些自定义字段 <a id="how-to-control-which-custom-fields-to-fetch-for-a-user"></a>

获取用户信息时，有三种不同的方式来控制要提取哪些自定义字段。使用 **Custom Fields** 参数选择以下选项之一：

* **Don't Include**：不包含任何自定义字段。
* **Custom**：包含 **Custom Schema Names or IDs** 中各 schema 的自定义字段。
* **Include All**：包含与该用户关联的所有字段。

要包含自定义字段，请按以下步骤操作：

1. 从 **Custom Fields** 下拉列表中选择 **Custom**。
2. 在 **Custom Schema Names or IDs** 下拉列表中选择要包含的 schema 名称。
