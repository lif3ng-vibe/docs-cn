---
title: "Postgres 凭据"
---


Postgres 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Postgres 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Postgres](/integrations/builtin/app-nodes/n8n-nodes-base-postgres/)
* [Postgres Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-postgrestrigger/)
* [Agent](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-agent/)
* [Postgres Chat Memory](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-memorypostgreschat/)
* [PGVector Vector Store](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-vectorstorepgvector/)

:::note
**Agent 节点用户**

Agent 节点不支持 SSH 隧道，也不支持 **CA Certificate**、**Client Private Key** 和 **Client Certificate** 字段。
:::

## 前置条件 <a id="prerequisites"></a>

在 Postgres 服务器上[创建一个用户账户](https://www.postgresql.org/docs/current/sql-createuser.html)。

如果将该凭据用于 **Postgres** 节点，你的服务器需要运行 PostgreSQL 15 至 19 的大版本（截至 2026 年 12 月）。n8n 如何更新这个范围，参见 [Postgres 节点支持的 PostgreSQL 版本](/integrations/builtin/app-nodes/n8n-nodes-base-postgres/#支持的-postgresql-版本-)。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* Database connection

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Postgres 的文档](https://www.postgresql.org/docs/current/index.html)。

## 使用 database connection <a id="using-database-connection"></a>

配置此凭据需要：

* 服务器的 **Host** 或域名。
* **Database** 名称。
* 一个 **User** 名称。
* 一个用户 **Password**。
* **Maximum Number of Connections**：每个连接池的最大容量。
* **Ignore SSL Issues (Insecure)**：设置 SSL 校验失败时凭据是否仍然连接。
* **SSL**：选择连接是否使用 SSL。
* 可选 SSL 证书（自 n8n 2.47.0 和 n8n 3.0.1 起可用）：**CA Certificate**、**Client Private Key** 和 **Client Certificate**。
* 连接要使用的 **Port** 端口号。
* **SSH Tunnel**：选择是否使用 SSH 加密与 Postgres 服务器的网络连接。

设置数据库连接的步骤：

1. 输入 Postgres 服务器的 **Host** 或域名。可以运行 `/conninfo` 命令确认主机名，或运行以下查询：

   ```
   SELECT inet_server_addr();
   ```
2. 输入 **Database** 名称。运行 `/conninfo` 命令确认数据库名称。
3. 输入你要用于连接的用户 **User** 名称。
4. 输入该用户的 **Password**。
5. **Maximum Number of Connections**：输入 n8n 使用此凭据打开的每个连接池的最大连接数。默认为 `100`。在队列模式下，主实例和每个 worker 各自维护自己的连接池。同一个 n8n 进程也可能为同一凭据打开多个连接池，例如用于不同版本的 Postgres 节点或 **Postgres Chat Memory** 节点。请把所有连接池的连接总数控制在你的 Postgres 服务器允许的最大值之下。
6. **Ignore SSL Issues (Insecure)**：开启后，凭据会通过 SSL 连接但不校验服务器证书，并且 n8n 会隐藏 **SSL** 设置。
7. **SSL**：选择连接是否使用 SSL。可选值包括：
   * **Allow**：通过 SSL 连接并校验服务器证书，与 **Require** 相同。n8n 不会回退到不带 SSL 的连接。
   * **Disable**：不使用 SSL 连接。
   * **Require**：仅通过 SSL 连接，并校验服务器证书是否由受信任的证书颁发机构（CA）签发。要信任私有 CA，请在 **CA Certificate** 中添加其根证书。不添加时，n8n 信任 Node.js 内置的公共证书颁发机构，以及你[添加到自托管实例](/deploy/host-n8n/configure-n8n/basic-configuration/configuration-examples/configure-custom-ssl-certificate-authorities/)中的任何证书颁发机构。
8. 如果 **SSL** 设为 **Allow** 或 **Require**，可以添加以下 PEM 格式的证书（自 n8n 2.47.0 和 n8n 3.0.1 起可用）：
   * **CA Certificate**：签发服务器证书的 CA 的根证书。当你的 Postgres 服务器使用来自私有 CA 的证书时添加它，例如自行签发证书的托管数据库服务。如果服务器证书来自公共 CA，此字段留空。如果你的服务商给你一个包含多张证书的 bundle，请粘贴整个 bundle。
   * **Client Private Key** 和 **Client Certificate**：n8n 向服务器出示的私钥和证书。当服务器要求客户端证书身份验证时，两者都需添加。私钥不能带有口令。
9. 输入连接要使用的 **Port** 端口号。可以运行 `/conninfo` 命令确认主机名，或运行以下查询：

   ```
   SELECT inet_server_port();
   ```
10. **SSH Tunnel**：开启此设置即可通过 SSH 连接数据库。此时 n8n 会连接 SSH 服务器视角下的 **Host** 和 **Port**。请按 SSH 服务器所见填写它们，例如 Postgres 运行在 SSH 服务器上时填 `localhost`。使用 SSH 前请先阅读 [SSH 隧道的限制](#ssh-tunnel-limitations)。开启后：
    1. 选择 **SSH Authenticate with**，设置要建立的 SSH Tunnel 类型：
       * 使用密码连接 SSH 时选择 **Password**。
       * 使用身份文件（私钥）和口令连接 SSH 时选择 **Private Key**。
    2. 在 **SSH Host** 中输入 SSH 服务器的地址。
    3. **SSH Port**：输入 SSH 服务器的端口。默认为 `22`。
    4. **SSH User**：输入用于登录的用户名。
    5. 如果 **SSH Authenticate with** 选择的是 **Password**，请填写该用户的 **SSH Password**。
    6. 如果 **SSH Authenticate with** 选择的是 **Private Key**：
       1. 填写用于 SSH 的 **Private Key** 或身份文件的内容。
       2. 如果生成私钥时设置了口令，请在 **Passphrase** 中输入；私钥没有口令时，**Passphrase** 留空。

更多信息参见 [Secure TCP/IP Connections with SSH Tunnels](https://www.postgresql.org/docs/current/ssh-tunnels.html)。

### SSH 隧道的限制 <a id="ssh-tunnel-limitations"></a>

仅在以下情况下使用 **SSH Tunnel** 设置：

* 你将该凭据用于 [Postgres](/integrations/builtin/app-nodes/n8n-nodes-base-postgres/) 节点（Agent 节点不支持 SSH 隧道）。
* SSH 服务器与 Postgres 服务器运行在同一台机器上。
* 你拥有一个能用 `ssh` 登录的用户账户。
