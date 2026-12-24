---
title: "Facebook Lead Ads Trigger"
---


了解如何在 n8n 中使用 Facebook Lead Ads Trigger 节点。参考技术文档，把 Facebook Lead Ads Trigger 节点集成到你的工作流中。

用 Facebook Lead Ads Trigger 节点响应 [Facebook Lead Ads](https://www.facebook.com/business/ads/lead-ads/) 中的事件，并把 Facebook Lead Ads 与其他应用集成。n8n 内置支持响应新的潜在客户（lead）。

本页列出 Facebook Lead Ads Trigger 节点可以响应的事件，并提供更多资源的链接。

:::note
**凭据**

本节点的身份验证信息参见 [Facebook Lead Ads 凭据文档](/integrations/builtin/credentials/facebookleadads/)。
:::

:::note
**示例与模板**

帮助你上手的用法示例和模板，参见 n8n 的 [Facebook Lead Ads Trigger 集成](https://n8n.io/integrations/facebook-lead-ads-trigger/) 页面。
:::

## 事件 <a id="events"></a>

* New lead

## 相关资源 <a id="related-resources"></a>

在 n8n 网站上查看[示例工作流和相关内容](https://n8n.io/integrations/facebook-lead-ads-trigger/)。

Facebook Lead Ads API 的详细信息参见 [Facebook Lead Ads 的文档](https://developers.facebook.com/docs/marketing-api/guides/lead-ads/)。

## 常见问题 <a id="common-issues"></a>

以下是 Facebook Lead Ads Trigger 节点的一些常见错误和问题，以及相应的解决或排查步骤。

### 工作流只在测试或生产环境之一生效 <a id="workflow-only-works-in-testing-or-production"></a>

Facebook Lead Ads 只允许每个应用注册一个 Webhook。这意味着每次你从测试 URL 切换到生产 URL（或反向切换）时，Facebook Lead Ads 都会覆盖已注册的 Webhook URL。

如果你尝试测试一个已发布的工作流，可能会因此遇到问题。Facebook Lead Ads 只会把事件发送到两个 Webhook URL 中的一个，因此另一个永远收不到事件通知。

要绕开这个问题，你可以在测试时停用工作流：

:::caution
**中断生产流量**

这一变通方法会在测试期间临时停用你的生产工作流。工作流处于未发布状态时，将不再接收生产流量。
:::

1. 前往你的工作流页面。
2. 在工作流设置下拉菜单中，点击 **Unpublish** 临时停用工作流。
3. 使用测试 Webhook URL 测试你的工作流。
4. 测试完成后，点击 **Publish**。生产 Webhook URL 应会恢复工作。
