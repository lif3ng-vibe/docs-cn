---
title: "AMQP 凭据"
---


AMQP 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 AMQP 的身份验证。

这些凭据可用于以下节点的身份验证：

* [AMQP Sender](/integrations/builtin/app-nodes/n8n-nodes-base-amqp/)
* [AMQP Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-amqptrigger/)

## 前置条件 <a id="prerequisites"></a>

安装一个兼容 AMQP 1.0 的消息代理（message broker），例如 [ActiveMQ](https://activemq.apache.org/)。可选方案列表参见 [AMQP Products](https://www.amqp.org/about/examples.html)。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* AMQP 连接

## 相关资源 <a id="related-resources"></a>

Advanced Message Queuing Protocol（AMQP）是一种面向消息中间件的开放标准应用层协议。AMQP 的核心特性包括面向消息、队列、路由、可靠性和安全性。更多信息参见 [OASIS AMQP Version 1.0 Standard](https://docs.oasis-open.org/amqp/core/v1.0/amqp-core-overview-v1.0.html)。

更多关于该服务的信息，参见你所用提供商的文档。[ActiveMQ 的 API 文档](https://activemq.apache.org/components/classic/documentation/rest)是其中一个例子。

## 使用 AMQP 连接 <a id="using-amqp-connection"></a>

要配置此凭据，你需要：

* 一个 **Hostname**：输入你的 AMQP 消息代理的主机名。
* 一个 **Port**：输入连接使用的端口号。
* 一个 **User**：输入用于建立连接的用户名。
  * 例如，ActiveMQ 的默认用户名是 `admin`。
* 一个 **Password**：输入该用户的密码。
  * 例如，ActiveMQ 的默认密码是 `admin`。
* *可选：* **Transport Type**：输入 `tcp` 或 `tls`。

更详细的配置说明参见你所用提供商的文档。
