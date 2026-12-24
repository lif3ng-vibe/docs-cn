---
title: "Trello Trigger"
---


了解如何在 n8n 中使用 Trello Trigger 节点。参考技术文档，把 Trello Trigger 节点集成到你的工作流中。

[Trello](https://trello.com/) 是一款基于 Web 的看板（Kanban）式列表应用，隶属于 Atlassian。用户可以创建带有不同列的任务板，并在各列之间移动任务。

:::note
**凭据**

本节点的身份验证信息参见 [Trello 凭据文档](/integrations/builtin/credentials/trello/)。
:::

:::note
**示例与模板**

帮助你上手的用法示例和模板，参见 n8n 的 [Trello Trigger 集成](https://n8n.io/integrations/trello-trigger/) 页面。
:::

## 查找 Model ID <a id="find-the-model-id"></a>

Model ID 是 Trello 中任意模型（model）的 ID。视使用场景而定，它可以是 User ID、List ID 等。

在这个具体示例中，List ID 就是 Model ID：

1. 打开包含该列表的 Trello 看板。
2. 如果该列表中没有任何卡片，请向列表添加一张卡片。
3. 打开该卡片，在 URL 末尾加上 `.json`，然后按回车。
4. 在 JSON 文件中，你会看到一个名为 `idList` 的字段。
5. 复制 `idList` 并粘贴到 n8n 的 **Model ID** 字段中。
