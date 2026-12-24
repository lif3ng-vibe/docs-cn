---
title: "Ad Account"
---


了解如何在 n8n 中使用 Facebook Trigger 节点的 Ad Account 对象。参考技术文档，把 Facebook Trigger 节点的 Ad Account 对象集成到你的工作流中。

使用此对象接收广告账户（Ad Account）中某些广告变更的更新。触发器本身的更多信息参见 [Facebook Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-facebooktrigger/)。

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
3. **Object** 选择 **Ad Account**。
4. **Field Names or IDs**：默认情况下，节点会使用 `*` 通配符过滤器对所有可用的广告账户事件触发。如果你想限制事件范围，用 `X` 移除星号，再通过下拉框或表达式选择你感兴趣的更新。选项包括：
   * **In Process Ad Objects**：当某个 campaign、ad set 或广告退出 `IN_PROCESS` 状态时通知你。更多信息参见 Meta 的 [广告创建与编辑的后处理](https://developers.facebook.com/docs/marketing-api/using-the-api/post-processing/)。
   * **With Issues Ad Objects**：当广告账户下的某个 campaign、ad set 或广告收到 `WITH_ISSUES` 状态时通知你。
5. 在 **Options** 中，打开 **Include Values** 开关。未启用该选项时，此对象类型会执行失败。

## 相关资源 <a id="related-resources"></a>

更多信息参见 [Webhooks for Ad Accounts](https://developers.facebook.com/docs/graph-api/webhooks/getting-started/webhooks-for-ad-accounts) 和 Meta 的 [Ad Account](https://developers.facebook.com/docs/graph-api/webhooks/reference/ad-account/) Graph API 参考文档。
