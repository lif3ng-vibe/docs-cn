---
title: "Redis 凭据"
---


Redis 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Redis 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Redis](/integrations/builtin/app-nodes/n8n-nodes-base-redis/)
* [Redis Chat Memory](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-memoryredischat/)
* [Redis Vector Store](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-vectorstoreredis/)

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* Database connection

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Redis 的开发者文档](https://redis.readthedocs.io/en/stable/index.html)。

## 使用 database connection <a id="using-database-connection"></a>

你需要在 [Redis](https://redis.io/) 服务器上拥有一个用户账户，以及：

* 一个 **Password**
* **Host** 名称
* **Port** 端口号
* 一个 **Database Number**
* **SSL**

配置此凭据的步骤：

1. 输入用户账户的 **Password**。
2. 输入 Redis 服务器的 **Host** 名称。默认为 `localhost`。
3. 输入连接要使用的 **Port** 端口号。默认为 `6379`。
   * 该端口号应与运行 `INFO` 命令时列出的 `tcp_port` 一致。
4. 输入 **Database Number**。默认为 `0`。
5. 如果连接需要使用 SSL，打开 **SSL** 开关。该开关关闭时，连接仅使用 TCP。
6. 如果启用了 **SSL**，可以选择**禁用 TLS 验证**。打开开关即可使用自签名证书。警告：这会降低连接的安全性。

更多信息参见 [Connecting to Redis | Generic client](https://redis.readthedocs.io/en/stable/connections.html)。
