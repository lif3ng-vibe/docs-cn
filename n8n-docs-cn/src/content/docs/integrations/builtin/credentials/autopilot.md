---
title: "Autopilot 凭据"
---


Autopilot 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Autopilot 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Autopilot](/integrations/builtin/app-nodes/n8n-nodes-base-autopilot/)
* [Autopilot Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-autopilottrigger/)

:::caution
**Autopilot 品牌变更**

Autopilot 已更名为 Ortto。Autopilot 凭据和节点只兼容 Autopilot，不兼容新的 Ortto API。
:::

## 前置条件 <a id="prerequisites"></a>

创建一个 [Autopilot](https://app.autopilothq.com) 账户。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API key

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Autopilot 的 API 文档](https://autopilot.docs.apiary.io/#)。

## 使用 API key <a id="using-api-key"></a>

要配置此凭据，你需要：

* 一个 **API Key**：在 **Settings > Autopilot API** 中生成 API key。更多信息参见 [Autopilot API authentication](https://autopilot.docs.apiary.io/#reference/authentication)。
