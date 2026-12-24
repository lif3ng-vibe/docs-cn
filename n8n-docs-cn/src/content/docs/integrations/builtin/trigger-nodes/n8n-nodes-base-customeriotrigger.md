---
title: "Customer.io Trigger"
---


了解如何在 n8n 中使用 Customer.io Trigger 节点。参考技术文档，把 Customer.io Trigger 节点集成到你的工作流中。

[Customer.io](https://customer.io/) 让用户利用网站数据向选定的客户细分（segment）发送新闻通讯。你可以发送定向邮件、推送通知和短信，以降低流失率、建立更牢固的客户关系并推动订阅增长。

:::note
**凭据**

本节点的身份验证信息参见 [Customer.io 凭据文档](/integrations/builtin/credentials/customerio/)。
:::

:::note
**示例与模板**

帮助你上手的用法示例和模板，参见 n8n 的 [Customer.io Trigger 集成](https://n8n.io/integrations/customerio-trigger/) 页面。
:::

## 事件 <a id="events"></a>

* Customer
  * Subscribed
  * Unsubscribe
* Email
  * Bounced
  * Clicked
  * Converted
  * Delivered
  * Drafted
  * Failed
  * Opened
  * Sent
  * Spammed
* Push
  * Attempted
  * Bounced
  * Clicked
  * Delivered
  * Drafted
  * Failed
  * Opened
  * Sent
* Slack
  * Attempted
  * Clicked
  * Drafted
  * Failed
  * Sent
* Sms
  * Attempted
  * Bounced
  * Clicked
  * Delivered
  * Drafted
  * Failed
  * Sent

## 相关资源 <a id="related-resources"></a>

n8n 为 Customer.io 提供了应用节点。更多信息参见 [Customer.io 节点文档](/integrations/builtin/app-nodes/n8n-nodes-base-customerio/)。

在 n8n 网站上查看[示例工作流和相关内容](https://n8n.io/integrations/customerio-trigger/)。

Customer.io API 的详细信息参见 [Customer.io 的文档](https://docs.customer.io/api/)。
