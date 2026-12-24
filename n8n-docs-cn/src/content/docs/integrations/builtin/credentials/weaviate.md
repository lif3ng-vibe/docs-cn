---
title: "Weaviate 凭据"
---


Weaviate 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Weaviate 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Weaviate Vector Store](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-vectorstoreweaviate/)

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API key

## 相关资源 <a id="related-resources"></a>

如何连接 Weaviate 的更多信息，参见 [Weaviate 的 connection 文档](https://docs.weaviate.io/weaviate/connections)。

查看 n8n 的 [Advanced AI](/build/integrate-ai/) 文档。

## 使用 API key <a id="using-api-key"></a>

### 连接类型：Weaviate Cloud <a id="connection-type-weaviate-cloud"></a>

创建你的 [Weaviate Cloud Database](https://docs.weaviate.io/cloud/quickstart)，并[按照这些说明](https://docs.weaviate.io/cloud/quickstart#13-connect-to-your-weaviate-cloud-instance)从你的 Weaviate Cloud Database 中获取以下参数值：

* **Weaviate Cloud Endpoint**
* **Weaviate Api Key**

注意：Weaviate 提供免费的 sandbox 选项，可用于测试。

### 连接类型：Custom Connection <a id="connection-type-custom-connection"></a>

使用此连接类型时，你需要在服务器上自行[部署 Weaviate](https://docs.weaviate.io/deploy)，并配置成 n8n 可访问的形式。创建和使用 API key 的信息参见 [Weaviate 的身份验证文档](https://docs.weaviate.io/deploy/configuration/authentication#api-key-authentication)。

然后即可为自定义连接提供以下参数：

* **Weaviate Api Key**：你的 Weaviate API key。
* **Custom Connection HTTP Host**：你的 Weaviate 实例用于 HTTP API 调用的域名或 IP 地址。
* **Custom Connection HTTP Port**：你的 Weaviate 实例用于 HTTP API 调用的端口。默认为 8080。
* **Custom Connection HTTP Secure**：是否通过 HTTPS 连接 Weaviate 执行 HTTP API 调用。
* **Custom Connection gRPC Host**：你的 Weaviate 实例用于 gRPC 的主机名或 IP 地址。
* **Custom Connection gRPC Port**：你的 Weaviate 实例的 gRPC API 端口。默认为 50051。
* **Custom Connection gRPC Secure**：是否通过 HTTPS 连接 Weaviate 执行 gRPC。

社区支持参见 [Weaviate Forums](https://forum.weaviate.io/)。
