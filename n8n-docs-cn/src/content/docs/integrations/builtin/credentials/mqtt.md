---
title: "MQTT 凭据"
---


MQTT 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 MQTT 的身份验证。

这些凭据可用于以下节点的身份验证：

* [MQTT](/integrations/builtin/app-nodes/n8n-nodes-base-mqtt/)
* [MQTT Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-mqtttrigger/)

## 前置条件 <a id="prerequisites"></a>

安装一个 [MQTT broker](https://mqtt.org/)。

MQTT 在 [MQTT Software](https://mqtt.org/software/) 页面提供了服务器/broker 清单。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* Broker connection

## 相关资源 <a id="related-resources"></a>

更多关于 MQTT 协议的信息，参见 [MQTT 的文档](https://mqtt.org/)。

更详细的配置和细节参见你的 broker 提供商的文档。

## 使用 broker connection <a id="using-broker-connection"></a>

要配置此凭据，你需要：

* 你的 MQTT broker 的 **Protocol**
* **Host**
* **Port**
* 用于身份验证的 **Username** 和 **Password**
* 如果使用 **SSL**，还需要相关证书和密钥

设置步骤：

1. 选择 broker 的 **Protocol**，它决定 n8n 使用的 URL。选项包括：
   * **Mqtt**：URL 以标准 `mqtt:` 协议开头。
   * **Mqtts**：URL 以安全的 `mqtts:` 协议开头。
   * **Ws**：URL 以 WebSocket 的 `ws:` 协议开头。
2. 输入 broker 的 **Host**。
3. 输入 n8n 连接 broker 主机要用的 **Port** 端口号。
4. 输入登录 broker 要用的 **Username**。
5. 输入该用户的 **Password**。
6. 如果你想在离线时也接收 QoS 1 和 QoS 2 消息，请关闭 **Clean Session** 开关。
7. 输入你想让凭据使用的 **Client ID**。留空则 n8n 会自动生成一个。可以使用固定的或基于表达式的 Client ID。
   * Client ID 有助于识别和追踪连接访问。n8n 建议使用包含 `n8n` 字样的名称，便于审计。
8. 如果你的 MQTT broker 使用 SSL，请打开 **SSL** 开关。打开后：
   1. 选择是否使用带证书的 **Passwordless** 连接，类似 SASL 的 EXTERNAL 机制。如果开启：
      1. 选择是否 **Reject Unauthorized Certificate**：关闭时，即使证书验证失败 n8n 也会继续连接。
      2. 添加一个 SSL **Client Certificate**。
      3. 为 Client Certificate 添加一个 SSL **Client Key**。
   2. 一个或多个 SSL **CA Certificates**。

更详细的配置说明参见你的 MQTT broker 提供商的文档。
