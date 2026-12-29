---
title: "WhatsApp Trigger"
---


了解如何在 n8n 中使用 WhatsApp Trigger 节点。参考技术文档，把 WhatsApp Trigger 节点集成到你的工作流中。

用 WhatsApp Trigger 节点响应 WhatsApp 中的事件，并把 WhatsApp 与其他应用集成。n8n 内置支持多种 WhatsApp 事件，包括账户、消息和电话号码事件。

本页列出 WhatsApp Trigger 节点可以响应的事件，并提供更多资源的链接。

:::note
**凭据**

本节点的身份验证信息参见 [WhatsApp Business Cloud 凭据文档](/integrations/builtin/credentials/whatsapp/)。
:::

:::note
**示例与模板**

帮助你上手的用法示例和模板，参见 n8n 的 [WhatsApp 集成](https://n8n.io/integrations/whatsapp-trigger/) 页面。
:::

## 事件 <a id="events"></a>

* Account Review Update
* Account Update
* Business Capability Update
* Message Template Quality Update
* Message Template Status Update
* Messages
* Phone Number Name Update
* Phone Number Quality Update
* Security
* Template Category Update

## 相关资源 <a id="related-resources"></a>

n8n 为 WhatsApp 提供了一个应用节点。更多信息参见 [WhatsApp Business Cloud 节点文档](/integrations/builtin/app-nodes/n8n-nodes-base-whatsapp/)。

在 n8n 网站上查看[示例工作流和相关内容](https://n8n.io/integrations/whatsapp-trigger/)。

更多关于该 API 的细节，参见 [WhatsApp 文档](https://developers.facebook.com/docs/whatsapp/cloud-api)。

## 常见问题 <a id="common-issues"></a>

以下是 WhatsApp Trigger 节点的一些常见错误和问题，以及相应的解决或排查步骤。

### 工作流只在测试或生产环境之一生效 <a id="workflow-only-works-in-testing-or-production"></a>

WhatsApp 只允许每个应用注册一个 Webhook。这意味着每次你从测试 URL 切换到生产 URL（或反向切换）时，WhatsApp 都会覆盖已注册的 Webhook URL。

如果你尝试测试一个已发布的工作流，可能会因此遇到问题。WhatsApp 只会把事件发送到两个 Webhook URL 中的一个，因此另一个永远收不到事件通知。

要绕开这个问题，你可以在测试时停用工作流：

:::caution
**中断生产流量**

这一变通方法会在测试期间临时停用你的生产工作流。工作流处于未发布状态时，将不再接收生产流量。
:::

1. 前往你的工作流页面。
2. 在工作流设置下拉菜单中，点击 **Unpublish** 临时停用工作流。
3. 使用测试 Webhook URL 测试你的工作流。
4. 测试完成后，点击 **Publish**。生产 Webhook URL 应会恢复工作。

### WhatsApp 消息到达时工作流不运行

Meta 只会把 WhatsApp Business Account（WABA）的 WhatsApp Webhook 发送给已订阅该账户的应用。当你发布带 WhatsApp Trigger 节点的工作流时，n8n 会在你的 Meta 应用上注册你的 Webhook URL，但不会把你的应用订阅到你的 WABA。

如果你的应用没有订阅你的 WABA，发送到你的 WhatsApp 号码的消息将永远到不了 n8n。工作流不会启动，n8n 也不会显示失败的执行记录。从 Meta App Dashboard 发送的测试事件仍然能到达 n8n，因此测试通过并不能排除这个问题。

要检查订阅状态并修复：

1. 在 [Meta for Developers Apps 仪表板](https://developers.facebook.com/apps/)中选择你的应用，然后进入 **WhatsApp** > **API Setup**。复制 **WhatsApp Business Account ID**。不要使用 **Phone number ID**。
2. 获取与你的 n8n WhatsApp Trigger 凭据相同的 Meta 应用的访问令牌（access token）。第 4 步的请求会订阅该令牌所属的应用。令牌需要 `whatsapp_business_management` 权限。例如，在 Meta 的 [Graph API Explorer](https://developers.facebook.com/tools/explorer/) 中，在 **Meta App** 下选择你的应用，添加该权限并生成令牌。
3. 列出已订阅你的 WABA 的应用：

   ```bash
   curl -X GET 'https://graph.facebook.com/<api-version>/<business-account-id>/subscribed_apps' \
   	-H 'Authorization: Bearer <access-token>'
   ```

   每个已订阅的应用都会出现在 `data` 数组中，其 ID 在 `whatsapp_business_api_data.id` 里。你的应用 ID 就是 n8n 凭据中的 **Client ID**。如果响应是 `{"data": []}`，或者没有任何 ID 与你的匹配，说明你的应用未订阅。

   如果你应用的条目中还有 `override_callback_uri`，Meta 会把该 WABA 的消息 Webhook 发送到那个 URL，而不是你应用的 Webhook URL。在商务电话号码上设置的 override 优先级高于以上两者。请确认该 URL 是你期望的那一个。
4. 仅当你的应用未订阅，或其条目带有你想移除的 `override_callback_uri` 时才发送此请求。不带请求体的 `POST` 会订阅你的应用，并从订阅中移除任何 `override_callback_uri`。如果你的应用已订阅且你想保留其 override，请跳过此步。该请求不需要请求体：

   ```bash
   curl -X POST 'https://graph.facebook.com/<api-version>/<business-account-id>/subscribed_apps' \
   	-H 'Authorization: Bearer <access-token>'
   ```

   请求成功会返回 `{"success": true}`。
5. 如果你发送了第 4 步的请求，请重新执行第 3 步的请求。确认你的应用 ID 在列表中，且其条目没有 `override_callback_uri`。如果消息仍然发到错误的 URL，请检查商务电话号码上是否设置了 override。
6. 向你的 WhatsApp 号码发送一条消息，测试已发布的工作流。

:::caution
**不要通过删除订阅来解决 Webhook 冲突**

`already has a webhook subscription` 错误指的是你应用的 Webhook URL，而不是你的 WABA 订阅。不要向 `subscribed_apps` 发送 `DELETE` 请求来清除它。该请求会把你的应用从你的 WABA 取消订阅，Meta 将停止为该账户发送 Webhook。
:::

更多信息参见 Meta 的 [Subscribed Apps API](https://developers.facebook.com/documentation/business-messaging/whatsapp/reference/whatsapp-business-account/subscribed-apps-api/) 参考文档和 [Webhook overrides](https://developers.facebook.com/documentation/business-messaging/whatsapp/webhooks/override/)。
