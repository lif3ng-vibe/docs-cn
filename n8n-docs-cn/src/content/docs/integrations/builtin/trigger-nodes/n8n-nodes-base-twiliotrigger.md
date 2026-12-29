---
title: "Twilio Trigger"
---


了解如何在 n8n 中使用 Twilio Trigger 节点。参考技术文档，把 Twilio Trigger 节点集成到你的工作流中。

用 Twilio Trigger 节点响应 [Twilio](https://www.twilio.com) 中的事件，并把 Twilio 与其他应用集成。n8n 内置支持多种 Twilio 事件，包括新短信和来电。

本页列出 Twilio Trigger 节点可以响应的事件，并提供更多资源的链接。

:::note
**凭据**

本节点的身份验证信息参见 [Twilio 凭据文档](/integrations/builtin/credentials/twilio/)。
:::

:::note
**示例与模板**

帮助你上手的用法示例和模板，参见 n8n 的 [Twilio 集成](https://n8n.io/integrations/twilio-trigger/) 页面。
:::

## 事件 <a id="events"></a>

* On New SMS
* On New Call

:::note
**New Call Delay**

Twilio 生成已完成通话的摘要可能需要长达三十分钟。
:::

## 相关资源 <a id="related-resources"></a>

n8n 为 Twilio 提供了一个应用节点。更多信息参见 [Twilio 节点文档](/integrations/builtin/app-nodes/n8n-nodes-base-twilio/)。

在 n8n 网站上查看[示例工作流和相关内容](https://n8n.io/integrations/twilio/)。

更多关于该 API 的细节，参见 [Twilio 文档](https://www.twilio.com/docs)。
