---
title: "Kafka 凭据"
---


Kafka 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Kafka 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Kafka](/integrations/builtin/app-nodes/n8n-nodes-base-kafka/)
* [Kafka Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-kafkatrigger/)

:::note
**Schema Registry**

这些凭据用于对 Kafka broker 进行身份验证。要连接到需要身份验证的 Confluent Schema Registry 来做 Avro 编解码，请使用单独的 [Schema Registry 凭据](/integrations/builtin/credentials/schemaregistry/)。
:::

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* Client ID

## 相关资源 <a id="related-resources"></a>

更多关于使用该服务的信息，参见 [Kafka 的文档](https://kafka.apache.org/documentation/)。

如果你刚接触 Kafka，初始设置参见 [Apache Kafka Quickstart](https://kafka.apache.org/quickstart)。

在 Kafka 中使用 SSL 的内容参见 [Encryption and Authentication using SSL](https://kafka.apache.org/documentation/#security_ssl)。

## 使用 Client ID <a id="using-client-id"></a>

配置此凭据需要一个运行中的 Kafka 环境，以及：

* 一个 **Client ID**
* 相关 **Brokers** 的列表
* 如果你的 Kafka 环境启用了身份验证，还需要用户名/密码验证信息

设置步骤：

1. 在凭据的 **Client ID** 字段中填入客户端或消费者组的 `CLIENT-ID`。
2. 以 `<broker-service-name>:<port>` 格式填入供此凭据使用的相关 **Brokers** 列表（逗号分隔）。名称用你在 `services` 列表中定义 broker 时起的名字。例如 `kafka-1:9092,kafka-2:9092` 会添加端口 `9092` 上的 `kafka-1` 和 `kafka-2` 两个 broker。
3. 如果你的 Kafka 环境不使用 SSL，关闭 **SSL** 开关。
4. 如果你的 Kafka 环境启用了基于 SASL 的身份验证，打开 **Authentication** 开关。然后添加：
   1. **Username**
   2. **Password**
   3. 选择 broker 配置的 **SASL Mechanism**。更多信息参见 [SASL configuration](https://kafka.apache.org/documentation/#security_sasl_config)。选项包括：
      * `Plain`
      * `scram-sha-256`
      * `scram-sha-512`
