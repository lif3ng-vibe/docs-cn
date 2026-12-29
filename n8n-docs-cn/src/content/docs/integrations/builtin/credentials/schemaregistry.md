---
title: "Schema Registry 凭据"
---


Schema Registry 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Schema Registry 的身份验证。

在启用 **Use Schema Registry** 的情况下，这些凭据可用于以下节点的身份验证：

* [Kafka](/integrations/builtin/app-nodes/n8n-nodes-base-kafka/)
* [Kafka Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-kafkatrigger/)

Kafka 节点和 Kafka Trigger 使用 Schema Registry 来编码和解码 Avro 消息。此凭据与你的 [Kafka 凭据](/integrations/builtin/credentials/kafka/)相互独立：registry 有自己的端点和身份验证，与 Kafka broker 相互独立。

## 支持的身份验证方式

* None
* Basic Auth（用户名和密码），例如 Confluent Cloud Schema Registry 的 API key 和 secret
* OAuth2 Client Credentials（由你的身份提供方签发的 bearer token），Confluent Platform 7.7 及更高版本支持。自 n8n 3.5.0 起可用，n8n 2.x 各版本均不包含该功能。

以上任意方式都可以与 TLS 组合使用：自定义证书颁发机构、用于双向 TLS（mTLS）的客户端证书，或两者兼用。这些字段需要 `https` 的 registry URL。**CA Certificate**、**Client Certificate** 和 **Client Private Key** 字段自 n8n 3.4.1 起可用，n8n 2.x 各版本均不包含。

## 相关资源

更多关于使用该服务的信息，参见 [Confluent Schema Registry 文档](https://docs.confluent.io/platform/current/schema-registry/index.html)。

## 设置凭据

配置此凭据需要你的 Schema Registry 的 URL；如果它要求身份验证，还需要访问所需的详细信息。

1. 在 **URL** 字段中输入你的 Schema Registry 的基础 URL，例如 `https://psrc-xxxxx.region.aws.confluent.cloud`。
2. 选择 **Authentication** 方式：
   * **None**：用于不需要身份验证的 Schema Registry。
   * **Basic Auth**：用于要求 HTTP Basic Auth 的 Schema Registry，比如 Confluent Cloud。然后填写：
     1. **Username**：Confluent Cloud 中即为 Schema Registry API key。
     2. **Password**：Confluent Cloud 中即为 Schema Registry API secret。
   * **OAuth2 Client Credentials**（自 n8n 3.5.0 起可用）：用于位于身份提供方之后的 Schema Registry。然后填写：
     1. 签发 bearer token 的令牌端点的 **Token URL**。
     2. 你在该提供方注册的应用的 **Client ID** 和 **Client Secret**。
     3. **Client Authentication** 方式。**Authorization Header** 会以 HTTP Basic 方式发送 client ID 和 secret，Okta 和 PingFederate 默认要求这种形式。如果你的提供方要求以表单字段的形式提交这对凭据，则选择 **Request Body**。
     4. **Scope**（如果你的提供方要求）。多个 scope 之间用空格分隔。留空则不请求任何 scope。
3. 如果你的 registry 使用 `https` 且出示的证书不是由公共证书颁发机构签署，请输入签署该证书的 **CA Certificate**（PEM 编码）。它会整体替换 n8n 默认信任的证书颁发机构，而不是在原有基础上追加，因此请把 registry 证书链中的每一个颁发机构都包含进来。
4. 如果你的 registry 要求双向 TLS（mTLS），请输入 **Client Certificate** 和 **Client Private Key**，两者均为 PEM 编码。要么都填，要么都不填。
5. 选择 **Save**。n8n 会调用 registry 的 `/subjects` 端点来测试凭据。

凭据测试不会用到 **CA Certificate**、**Client Certificate** 或 **Client Private Key** 字段。需要其中任一字段才能访问的 registry 会测试失败，即使凭据本身是正确的。这类报错通常会提到证书或 TLS 握手。要求客户端证书的 registry 还可能直接断开连接。除此之外的任何报错（比如 URL 错误或密码错误）都是真实的失败。要确认凭据可用，运行一个使用该凭据的 Kafka 节点即可。

设置 **CA Certificate**、**Client Certificate** 或 **Client Private Key** 时，registry URL 必须使用 `https`。只要其中任一字段被设置，n8n 就会拒绝连接 `http` URL。

n8n 会在首次需要时获取令牌，并在其过期前续期，因此保持激活状态的 Kafka Trigger 可以持续工作。令牌 URL 所在的主机通常与 registry 不同。如果你在此凭据上把 **Allowed HTTP Request Domains** 设为 **Specific Domains**，请把令牌 URL 的主机加入 **Allowed Domains**。

要使用此凭据，打开你的 Kafka 或 Kafka Trigger 节点，启用 **Use Schema Registry**，然后选择此凭据。
