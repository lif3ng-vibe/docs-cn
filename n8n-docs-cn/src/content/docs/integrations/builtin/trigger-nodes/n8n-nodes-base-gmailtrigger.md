---
title: "Gmail Trigger"
---


了解如何在 n8n 中使用 Gmail Trigger 节点。参考技术文档，把 Gmail Trigger 节点集成到你的工作流中。

[Gmail](https://www.gmail.com) 是 Google 开发的电子邮件服务。Gmail Trigger 节点可以基于 Gmail 中的事件启动工作流。

:::note
**凭据**

本节点的身份验证信息参见 [Google 凭据文档](/integrations/builtin/credentials/google/)。
:::

:::note
**示例与模板**

帮助你上手的用法示例和模板，参见 n8n 的 [Gmail Trigger 集成](https://n8n.io/integrations/gmail-trigger/) 页面。
:::

## 事件 <a id="events"></a>

* **Message Received**：节点在所选的 **Poll Time** 对新消息触发。

## 节点参数 <a id="node-parameters"></a>

用这些参数配置节点：

* **Credential to connect with**：选择或新建一个用于触发器的 Google 凭据。新建凭据的更多信息参见 [Google 凭据](/integrations/builtin/credentials/google/)。
* **Poll Times**：选择轮询 **Mode** 来设置轮询触发频率。**Mode** 的选择会相应增删相关字段。每种模式类型的参数配置参见 [轮询模式选项](/integrations/builtin/trigger-nodes/n8n-nodes-base-gmailtrigger/poll-mode-options/)。
* **Simplify**：选择返回简化版响应（开启，默认）还是原始数据（关闭）。
  * 简化版返回邮件消息 ID、标签和邮件标头，包括：From、To、CC、BCC 和 Subject。
* **Max Emails per Poll**：输入节点在每个轮询周期获取的邮件数上限。默认为 10，最大为 50。如果未读邮件数超过该上限，节点会把剩余邮件排队，在下一个轮询周期获取。

## 节点过滤器 <a id="node-filters"></a>

用这些过滤器进一步细化节点的行为：

* **Include Spam and Trash**：选择节点是否对 Spam 和 Trash 文件夹中的新消息触发（开启）或不触发（关闭）。
* **Label Names or IDs**：仅对添加了所选标签的消息触发。选择要应用的标签名称，或输入表达式来指定 ID。下拉选项基于你所选的 **Credential** 填充。
* **Search**：输入 Gmail 搜索过滤条件（如 `from:`），使节点仅对过滤出的条件触发。更多信息参见 [在 Gmail 中细化搜索](https://support.google.com/mail/answer/7190?hl=en)。
* **Read Status**：选择接收 **Unread and read emails**、**Unread emails only**（默认）还是 **Read emails only**。
* **Sender**：输入一个邮箱地址或发件人名称的一部分，仅对该发件人的消息触发。

## 相关资源 <a id="related-resources"></a>

n8n 为 Gmail 提供了一个应用节点。更多信息参见 [Gmail 节点文档](/integrations/builtin/app-nodes/n8n-nodes-base-gmail/)。

在 n8n 网站上查看[示例工作流和相关内容](https://n8n.io/integrations/gmail-trigger/)。

Gmail API 的详细信息参见 [Google 的 Gmail API 文档](https://developers.google.com/gmail/api/guides)。

## 常见问题 <a id="common-issues"></a>

常见问题或故障及建议解决方案参见 [常见问题](/integrations/builtin/trigger-nodes/n8n-nodes-base-gmailtrigger/common-issues/)。
