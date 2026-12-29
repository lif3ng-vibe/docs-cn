---
title: "Calendly Trigger"
---


了解如何在 n8n 中使用 Calendly Trigger 节点。参考技术文档，把 Calendly Trigger 节点集成到你的工作流中。

[Calendly](https://calendly.com/) 是一款自动化排期软件，旨在帮助用户找到合适的会议时间。

:::note
**凭据**

本节点的身份验证信息参见 [Calendly 凭据文档](/integrations/builtin/credentials/calendly/)。
:::

:::note
**示例与模板**

帮助你上手的用法示例和模板，参见 n8n 的 [Calendly Trigger 集成](https://n8n.io/integrations/calendly-trigger/) 页面。
:::

## 事件 <a id="events"></a>

* Event created
* Event canceled

## 常见问题 <a id="common-issues"></a>

以下是 Calendly Trigger 节点的一些常见错误和问题，以及相应的解决或排查步骤。

### 节点仅对 Calendly 管理的预约触发 <a id="node-only-triggers-for-calendly-managed-bookings"></a>

Calendly 的 Webhook 只会针对由 Calendly 管理的预约和取消事件触发。直接在已连接的日历（例如 Google Calendar）中创建或编辑活动，不会触发 Calendly Trigger 节点。

### Webhook 回调 URL 必须是公网 HTTPS <a id="webhook-callback-url-must-be-public-https"></a>

Calendly Trigger 节点使用 Calendly 的 Webhook，而 Calendly 要求 Webhook 回调 URL 必须是公网 HTTPS URL。本地测试时，请使用 [ngrok](https://ngrok.com/) 或 [Cloudflare Tunnel](https://www.cloudflare.com/products/tunnel/) 之类的隧道，并配置 n8n 将该公网 HTTPS URL 用于 Webhook。设置详情参见 [配置 > Webhook URL](/deploy/host-n8n/configure-n8n/basic-configuration/configuration-examples/configure-webhook-urls-with-reverse-proxy/)。
