---
title: "Pushcut Trigger"
---


了解如何在 n8n 中使用 Pushcut Trigger 节点。参考技术文档，把 Pushcut Trigger 节点集成到你的工作流中。

[Pushcut](https://pushcut.io) 是一款 iOS 应用，可用于创建智能通知，以启动快捷指令、URL 和在线自动化。

:::note
**凭据**

本节点的身份验证信息参见 [Pushcut 凭据文档](/integrations/builtin/credentials/pushcut/)。
:::

:::note
**示例与模板**

帮助你上手的用法示例和模板，参见 n8n 的 [Pushcut Trigger 集成](https://n8n.io/integrations/pushcut-trigger/) 页面。
:::

## 配置 Pushcut 动作 <a id="configure-a-pushcut-action"></a>

按照以下步骤，将 Pushcut Trigger 节点与你的 Pushcut 应用完成配置。

1. 在 Pushcut 应用中，从 **Notifications** 界面选择一条通知。
2. 点击 **Add Action** 按钮。
3. 在 **Label** 字段中输入动作名称。
4. 选择 **Server** 标签页。
5. 选择 **Integration** 标签页。
6. 选择 **Integration Trigger**。
7. 在 n8n 中为该动作输入名称，并选择 **Execute step**。
8. 在 Pushcut 应用的 **Select Integration Trigger** 界面中选择此动作。
9. 点击右上角的 **Done** 保存该动作。
