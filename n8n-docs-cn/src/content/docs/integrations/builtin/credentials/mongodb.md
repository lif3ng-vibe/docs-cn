---
title: "MongoDB 凭据"
---


MongoDB 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 MongoDB 的身份验证。

这些凭据可用于以下节点的身份验证：

* [MongoDB](/integrations/builtin/app-nodes/n8n-nodes-base-mongodb/)
* [MongoDB Atlas Vector Store](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-vectorstoremongodbatlas/)
* [MongoDB Chat Memory](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-memorymongochat/)

## 前置条件 <a id="prerequisites"></a>

* 在 [MongoDB](https://www.mongodb.com/) 服务器上创建一个具有相应权限的用户账户。
* 以 Project Owner 身份，把所有 [n8n IP 地址](/deploy/use-n8n-cloud/configure-cloud/find-your-ip-addresses/)添加到项目 **Network Access** 中的 IP Access List Entries 里。详细操作说明参见 [Add IP Access List entries](https://www.mongodb.com/docs/atlas/security/ip-access-list/#add-ip-access-list-entries)。

如果你从零开始搭建 MongoDB，需要先创建一个集群和一个数据库。这些步骤的更详细说明参见 [MongoDB Atlas 文档](https://www.mongodb.com/docs/atlas/)。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* Database connection - Connection string
* Database connection - Values

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [MongoDB Atlas 文档](https://www.mongodb.com/docs/atlas/)。

## 使用 Database connection - Connection string <a id="using-database-connection-connection-string"></a>

要配置此凭据，你需要满足上面列出的[前置条件](#prerequisites)。然后：

1. 将 **Configuration Type** 设为 **Connection String**。
2. 输入你的 MongoDB **Connection String**。要在 MongoDB 中获取连接字符串，前往 **Database > Connect**。
   1. 选择 **Drivers**。
   2. 复制 **Add your connection string into your application code** 中显示的代码，类似于：`mongodb+srv://yourName:yourPassword@clusterName.mongodb.net/?retryWrites=true&w=majority`。
   3. 把连接字符串中的 `<password>` 和 `<username>` 替换为你要使用的数据库用户凭据。
   4. 把该连接字符串填入 n8n。
   5. 查找和格式化连接字符串的信息参见 [Connection String](https://www.mongodb.com/docs/manual/reference/connection-string/)。
3. 输入你的 **Database** 名称，即你在连接字符串中填入的那个用户所登录的数据库的名称。
4. 选择是否 **Use TLS**：开启即使用 TLS。你必须已将 MongoDB 数据库配置为使用 TLS，并生成 x.509 证书。在 n8n 中为以下证书字段填写信息：
   * **CA Certificate**
   * **Public Client Certificate**
   * **Private Client Key**
   * **Passphrase**

更多关于使用 x.509 证书的信息，参见 [MongoDB 的 x.509 文档](https://www.mongodb.com/docs/manual/core/security-x.509/#std-label-client-x509-certificates-requirements)。

## 使用 Database connection - Values <a id="using-database-connection-values"></a>

要配置此凭据，你需要满足上面列出的[前置条件](#prerequisites)。然后：

1. 将 **Configuration Type** 设为 **Values**。
2. 输入数据库的 **Host** 名称或地址。
3. 输入 **Database** 名称。
4. 输入要登录的 **User**。
5. 输入该用户的 **Password**。
6. 输入连接使用的 **Port**，即服务器监听传入连接的端口号。
7. 选择是否 **Use TLS**：开启即使用 TLS。你必须已将 MongoDB 数据库配置为使用 TLS，并生成 x.509 证书。在 n8n 中为以下证书字段填写信息：
   * **CA Certificate**
   * **Public Client Certificate**
   * **Private Client Key**
   * **Passphrase**

更多关于使用 x.509 证书的信息，参见 [MongoDB 的 x.509 文档](https://www.mongodb.com/docs/manual/core/security-x.509/#std-label-client-x509-certificates-requirements)。
