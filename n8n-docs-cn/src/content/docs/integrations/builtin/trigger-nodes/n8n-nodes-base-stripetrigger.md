---
title: "Stripe Trigger"
---


了解如何在 n8n 中使用 Stripe Trigger 节点。参考技术文档，把 Stripe Trigger 节点集成到你的工作流中。

[Stripe](https://stripe.com/) 是一套支付 API，为在线商业提供支持。

:::note
**凭据**

本节点的身份验证信息参见 [Stripe 凭据文档](/integrations/builtin/credentials/stripe/)。
:::

## Webhook 身份验证 <a id="webhook-authentication"></a>

:::note
**功能可用性**

传入请求的验证功能从 n8n 2.25.7 和 n8n 2.26.2 起可用。
:::

Stripe Trigger 节点可以验证传入的 Webhook 请求是否确实来自 Stripe。

在 [Stripe 凭据](/integrations/builtin/credentials/stripe/)上设置 **Signature Secret** 后，节点会检查每个请求的 `Stripe-Signature` 请求头，并以 `401 Unauthorized` 响应拒绝任何未签名、伪造或超过五分钟的请求。被拒绝的请求不会触发 n8n 运行你的工作流。

如果没有设置 **Signature Secret**，节点不会验证传入的请求，任何知道你的 Webhook URL 的人都可以发送伪造事件。n8n 强烈建议设置该密钥。设置步骤参见[验证传入请求](/integrations/builtin/credentials/stripe/#verify-incoming-requests)。

:::note
**示例与模板**

帮助你上手的用法示例和模板，参见 n8n 的 [Stripe Trigger 集成](https://n8n.io/integrations/stripe-trigger/) 页面。
:::
