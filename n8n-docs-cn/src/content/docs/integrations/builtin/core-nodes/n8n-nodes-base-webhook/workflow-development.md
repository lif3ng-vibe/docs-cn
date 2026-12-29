---
title: "工作流开发"
---


了解如何在 n8n 工作流中构建、测试和使用 Webhook 节点。

[Webhook 节点](/integrations/builtin/core-nodes/n8n-nodes-base-webhook/)的工作方式与其他核心节点略有不同。n8n 建议按照以下流程在生产环境中构建、测试和使用 Webhook 节点。

n8n 会为每个 Webhook 节点生成两个 **Webhook URL**：**Test URL** 和 **Production URL**。

## 构建并测试工作流 <a id="build-and-test-workflows"></a>

构建或测试工作流时，使用 **Test** webhook URL。

使用测试 webhook 可以在编辑器 UI 中查看传入的数据，便于调试。在把数据发送到测试 webhook 之前，先选择 **Listen for test event** 注册 webhook。测试 webhook 会保持活跃 120 秒。

在[自托管](/deploy/host-n8n/) n8n 实例的 localhost 上使用 Webhook 节点时，以隧道模式运行 n8n：

* [npm 使用隧道](/deploy/host-n8n/install-options/install-with-npm/#n8n-with-tunnel)
* [Docker 使用隧道](/deploy/host-n8n/install-options/install-with-docker/#n8n-with-tunnel)

## 生产工作流 <a id="production-workflows"></a>

工作流就绪后，切换为使用 **Production** webhook URL。然后发布工作流，当外部服务调用该 webhook URL 时，n8n 会自动运行它。

使用 Production webhook 时，确保已保存并发布工作流。生产 webhook 中流经的数据不会显示在编辑器 UI 中。

更多关于发布工作流的信息，参见[创建工作流](/build/understand-workflows/create-and-run-workflows/)。
