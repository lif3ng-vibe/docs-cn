---
title: "Instagram"
---


了解如何在 n8n 中使用 Facebook Trigger 节点的 Instagram 对象。参考技术文档，把 Facebook Trigger 节点的 Instagram 对象集成到你的工作流中。

使用此对象在以下情况接收更新：有人评论你应用用户的 Media 对象；@提及你应用的用户；或你应用用户的快拍（Stories）到期。触发器本身的更多信息参见 [Facebook Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-facebooktrigger/)。

:::note
**凭据**

本节点的身份验证信息参见 [Facebook App 凭据文档](/integrations/builtin/credentials/facebookapp/)。
:::

:::note
**示例与模板**

帮助你上手的用法示例和模板，参见 n8n 的 [Facebook Trigger 集成](https://n8n.io/integrations/facebook-trigger/) 页面。
:::

## 触发器配置 <a id="trigger-configuration"></a>

使用此对象配置触发器的步骤：

1. 选择 **Credential to connect with**。选择已有的，或新建一个 [Facebook App 凭据](/integrations/builtin/credentials/facebookapp/)。
2. 输入凭据所连接应用的 **APP ID**。更多信息参见 [Facebook App 凭据](/integrations/builtin/credentials/facebookapp/) 文档。
3. **Object** 选择 **Instagram**。
4. **Field Names or IDs**：默认情况下，节点会使用 `*` 通配符过滤器对所有可用事件触发。如果你想限制事件范围，用 `X` 移除星号，再通过下拉框或表达式选择你感兴趣的更新。选项包括：
   * **Comments**：当有人评论你的应用的 Instagram 用户所拥有的 IG Media 时通知你。
   * **Messaging Handover**
   * **Mentions**：当 Instagram 用户在评论或说明文字中 @提及某个 Instagram Business 或 Creator Account 时通知你。
   * **Messages**：当有人给你的应用的 Instagram 用户发消息时通知你。
   * **Messaging Seen**：当有人看到你的应用的 Instagram 用户发送的消息时通知你。
   * **Standby**
   * **Story Insights**：在快拍到期一小时后，用描述该快拍互动情况的指标通知你。
5. 在 **Options** 中，打开 **Include Values** 开关。未启用该选项时，此对象类型会执行失败。

## 相关资源 <a id="related-resources"></a>

更多信息参见 [Webhooks for Instagram](https://developers.facebook.com/docs/graph-api/webhooks/getting-started/webhooks-for-instagram) 以及 Meta 的 [Instagram](https://developers.facebook.com/docs/graph-api/webhooks/reference/instagram/) Graph API 参考文档。
