---
title: "SIGNL4 凭据"
---


SIGNL4 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 SIGNL4 的身份验证。

这些凭据可用于以下节点的身份验证：

* [SIGNL4](/integrations/builtin/app-nodes/n8n-nodes-base-signl4/)

## 前置条件 <a id="prerequisites"></a>

创建一个 [SIGNL4](https://www.signl4.com/) 账户。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* Webhook secret

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [SIGNL4 的 Inbound Webhook 文档](https://connect.signl4.com/webhook/docs/index.html)。

## 使用 webhook secret <a id="using-webhook-secret"></a>

配置此凭据需要：

* 一个 **Team Secret**：SIGNL4 会把这个 secret 放在 "✅ Sign up complete" 邮件里，作为 webhook URL 的最后一段。如果你的 webhook URL 是 `https://connect.signl4.com/webhook/helloworld`，那么你的 team secret 就是 `helloworld`。
