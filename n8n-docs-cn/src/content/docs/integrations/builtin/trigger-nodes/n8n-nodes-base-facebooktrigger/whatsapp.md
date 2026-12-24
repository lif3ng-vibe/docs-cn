---
title: "WhatsApp Business Account"
---


了解如何在 n8n 中使用 Facebook Trigger 节点的 WhatsApp Business Account 对象。参考技术文档，把 Facebook Trigger 节点的 WhatsApp Business Account 对象集成到你的工作流中。

使用此对象在你的 WhatsApp Business Account（WABA）发生变更时接收更新。触发器本身的更多信息参见 [Facebook Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-facebooktrigger/)。

:::caution
**使用 WhatsApp Trigger**

n8n 建议使用 [WhatsApp Trigger 节点](/integrations/builtin/trigger-nodes/n8n-nodes-base-whatsapptrigger/) 搭配 [WhatsApp 凭据](/integrations/builtin/credentials/whatsapp/)，而不是 Facebook Trigger 节点。该触发器节点可订阅的事件数量是 Facebook Trigger 的两倍。
:::

:::note
**凭据**

本节点的身份验证信息参见 [Facebook App 凭据文档](/integrations/builtin/credentials/facebookapp/)。
:::

:::note
**示例与模板**

帮助你上手的用法示例和模板，参见 n8n 的 [Facebook Trigger 集成](https://n8n.io/integrations/facebook-trigger/) 页面。
:::

## 前置条件 <a id="prerequisites"></a>

在使用此触发器之前，需要先对你的应用和 WhatsApp 账户做一些配置：

1. 在你的 WhatsApp Business Account 下订阅你的应用。你必须订阅由你的企业所有的应用。与企业共享的应用无法接收 Webhook 通知。
2. 如果你以 Solution Partner（解决方案合作伙伴）身份工作，请确保你的应用已通过 App Review，并已申请 `whatsapp_business_management` 权限。

## 触发器配置 <a id="trigger-configuration"></a>

使用此对象配置触发器的步骤：

1. 选择 **Credential to connect with**。选择已有的，或新建一个 [Facebook App 凭据](/integrations/builtin/credentials/facebookapp/)。
2. 输入凭据所连接应用的 **APP ID**。更多信息参见 [Facebook App 凭据](/integrations/builtin/credentials/facebookapp/) 文档。
3. **Object** 选择 **WhatsApp Business Account**。
4. **Field Names or IDs**：默认情况下，节点会使用 `*` 通配符过滤器对所有可用事件触发。如果你想限制事件范围，用 `X` 移除星号，再通过下拉框或表达式选择你感兴趣的更新。选项包括：
   * **Message Template Status Update**
   * **Phone Number Name Update**
   * **Phone Number Quality Update**
   * **Account Review Update**
   * **Account Update**
5. 在 **Options** 中，打开 **Include Values** 开关。未启用该选项时，此对象类型会执行失败。

更多信息参见 [Webhooks for WhatsApp Business Accounts](https://developers.facebook.com/docs/graph-api/webhooks/getting-started/webhooks-for-whatsapp) 以及 Meta 的 [WhatsApp Business Account](https://developers.facebook.com/docs/graph-api/webhooks/reference/whatsapp-business-account/) Graph API 参考文档。
