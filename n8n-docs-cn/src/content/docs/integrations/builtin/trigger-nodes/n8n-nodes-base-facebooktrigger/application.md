---
title: "Application"
---


了解如何在 n8n 中使用 Facebook Trigger 节点的 Application 对象。参考技术文档，把 Facebook Trigger 节点的 Application 对象集成到你的工作流中。

使用此对象接收发送到特定应用的更新。触发器本身的更多信息参见 [Facebook Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-facebooktrigger/)。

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
3. **Object** 选择 **Application**。
4. **Field Names or IDs**：默认情况下，节点会使用 `*` 通配符过滤器对所有可用事件触发。如果你想限制事件范围，用 `X` 移除星号，再通过下拉框或表达式选择你感兴趣的更新。选项包括：
   * **Add Account**
   * **Ads Rules Engine**
   * **Async Requests**
   * **Async Sessions**
   * **Group Install**
   * **Oe Reseller Onboarding Request Created**
   * **Plugin Comment**
   * **Plugin Comment Reply**
5. 在 **Options** 中，打开 **Include Values** 开关。未启用该选项时，此对象类型会执行失败。

## 相关资源 <a id="related-resources"></a>

更多信息参见 Meta 的 [Application](https://developers.facebook.com/docs/graph-api/webhooks/reference/application/) Graph API 参考文档。
