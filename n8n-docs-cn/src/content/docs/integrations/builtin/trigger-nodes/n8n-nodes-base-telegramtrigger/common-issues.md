---
title: "常见问题"
---


自动化工作流平台 n8n 中 Telegram Trigger 节点常见问题与疑问的文档。包含问题的详情和对应的解决建议。

以下是 [Telegram Trigger 节点](/integrations/builtin/trigger-nodes/n8n-nodes-base-telegramtrigger/)的一些常见错误和问题，以及解决或排查它们的步骤。

## 一直卡在等待触发事件 <a id="stuck-waiting-for-trigger-event"></a>

使用 **Execute step** 或 **Execute workflow** 按钮测试 Telegram Trigger 节点时，执行可能看起来卡住了，无法停止监听事件。如果出现这种情况，你可能需要退出工作流并重新打开，以重置画布。

监听事件卡住通常是由于 n8n 之外的网络配置问题导致的。具体来说，当你在反向代理后面运行 n8n 而没有配置 websocket 代理时，经常会出现这种情况。

要解决这个问题，请检查你的反向代理配置（Nginx、Caddy、Apache HTTP Server、Traefik 等），启用 websocket 支持。

## Bad request: bad webhook：必须为 Webhook 提供 HTTPS URL <a id="bad-request-bad-webhook-an-https-url-must-be-provided-for-webhook"></a>

当你在反向代理后面运行 n8n，而实例的 Webhook URL 存在问题时，就会出现这个错误。

在反向代理后面运行 n8n 时，你必须[配置 `WEBHOOK_URL` 环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/configuration-examples/configure-webhook-urls-with-reverse-proxy/)，指向你的 n8n 实例运行所在的公开 URL。对 Telegram 来说，该 URL 必须使用 HTTPS。

要解决这个问题，请在你的反向代理中配置 TLS/SSL 终结（termination）。之后，把 `WEBHOOK_URL` 环境变量更新为 HTTPS 地址。

## 工作流只在测试或生产环境之一生效 <a id="workflow-only-works-in-testing-or-production"></a>

Telegram 只允许每个应用注册一个 Webhook。这意味着每次你从测试 URL 切换到生产 URL（或反向切换）时，Telegram 都会覆盖已注册的 Webhook URL。

如果你尝试测试一个已发布的工作流，可能会因此遇到问题。Telegram 机器人只会把事件发送到两个 Webhook URL 中的一个，因此另一个永远收不到事件通知。

要绕开这个问题，你可以在测试时停用工作流，或者为测试和生产分别创建不同的 Telegram 机器人。

要创建一个用于测试的独立 Telegram 机器人，请重复你创建第一个机器人时完成的流程。更多信息参见 [Telegram 的 bot 文档](https://core.telegram.org/bots)和 [Telegram Bot API 参考](https://core.telegram.org/bots/api)。

要在测试时停用工作流，请尝试以下步骤：

:::caution
**中断生产流量**

这一变通方法会在测试期间临时停用你的生产工作流。工作流处于未发布状态时，将不再接收生产流量。
:::

1. 前往你的工作流页面。
2. 在工作流设置下拉菜单中，点击 **Unpublish** 临时停用工作流。
3. 使用测试 Webhook URL 测试你的工作流。
4. 测试完成后，点击 **Publish**。生产 Webhook URL 应会恢复工作。
