---
title: "HubSpot Trigger"
---


了解如何在 n8n 中使用 HubSpot Trigger 节点。参考技术文档，把 HubSpot Trigger 节点集成到你的工作流中。

[HubSpot](https://www.hubspot.com/) 提供社交媒体营销、内容管理、网站分析、落地页、客户支持和搜索引擎优化等工具。

:::caution
**Webhook**

激活第二个触发器后，前一个触发器会停止工作。这是因为该触发器在激活时会向 HubSpot 注册一个新的 Webhook，而 HubSpot 同一时间只允许一个 Webhook。
:::

:::note
**凭据**

本节点的身份验证信息参见 [HubSpot 凭据文档](/integrations/builtin/credentials/hubspot/)。
:::

:::note
**示例与模板**

帮助你上手的用法示例和模板，参见 n8n 的 [HubSpot Trigger 集成](https://n8n.io/integrations/hubspot-trigger/) 页面。
:::

## 事件 <a id="events"></a>

* Company
  * Created
  * Deleted
  * Property changed
* Contact
  * Created
  * Deleted
  * Privacy deleted
  * Property changed
* Conversation
  * Created
  * Deleted
  * New message
  * Privacy deletion
  * Property changed
* Deal
  * Created
  * Deleted
  * Property changed
* Ticket
  * Created
  * Deleted
  * Property changed

## 相关资源 <a id="related-resources"></a>

n8n 为 HubSpot 提供了一个应用节点。更多信息参见 [HubSpot 节点文档](/integrations/builtin/app-nodes/n8n-nodes-base-hubspot/)。

在 n8n 网站上查看[示例工作流和相关内容](https://n8n.io/integrations/hubspot-trigger/)。

有关其 API 的详细信息，参见 [HubSpot 文档](https://developers.hubspot.com/docs/api/overview)。

