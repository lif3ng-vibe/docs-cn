---
title: "MySQL 凭据"
---


MySQL 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 MySQL 的身份验证。

这些凭据可用于以下节点的身份验证：

* [MySQL](/integrations/builtin/app-nodes/n8n-nodes-base-mysql/)
* [Agent](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-agent/)

:::note
**Agent 节点用户**

Agent 节点不支持 SSH 隧道。
:::

## 前置条件 <a id="prerequisites"></a>

在 [MySQL](https://www.mysql.com/) 服务器数据库上创建一个用户账户。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* Database connection

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [MySQL 的文档](https://dev.mysql.com/doc/refman/8.3/en/)。

## 使用 Database connection <a id="using-database-connection"></a>

要配置此凭据，你需要：

* 服务器 **Host**：数据库的主机名或 IP 地址。
* **Database** 名称。
* **User** 名称。
* 该用户的 **Password**。
* MySQL 服务器使用的 **Port** 端口号。
* **Connect Timeout**：初始数据库连接在超时前等待的毫秒数。
* **SSL**：如果你的数据库使用 SSL，开启此项并填写 SSL 证书信息。
* **SSH Tunnel**：选择是否通过 SSH 隧道连接。SSH 隧道让未加密的流量通过加密连接传输，并支持以授权方式远程访问受防火墙保护、无法从外部连接的服务器。

设置数据库连接凭据：

1. 在 n8n 凭据的 **Host** 中输入数据库主机名。运行这条查询确认主机名：

   ```
   SHOW VARIABLES WHERE Variable_name = 'hostname';
   ```
2. 在 n8n 凭据的 **Database** 中输入数据库名称。运行这条查询确认数据库名：

   ```
   SHOW DATABASES;
   ```
3. 输入数据库中某个 **User** 的用户名。该用户应具有 n8n 要执行的操作所需的相应权限。
4. 输入该用户的 **Password**。
5. 输入 MySQL 服务器使用的 **Port** 端口号（默认为 `3306`）。运行这条查询确认端口号：

   ```
   SHOW VARIABLES WHERE Variable_name = 'port';
   ```
6. 输入你希望节点使用的 **Connect Timeout**。Connect Timeout 是初始数据库连接阶段节点在超时前应等待的毫秒数。n8n 默认为 `10000`，对应 MySQL 默认的 10 秒。如果想与数据库的 `connect_timeout` 保持一致，运行这条查询获取它，然后乘以 1000 再填入 n8n：

   ```
   SHOW VARIABLES WHERE Variable_name = 'connect_timeout';
   ```
7. 如果你的数据库使用 SSL，并且你想在连接中使用 **SSL**，在凭据中开启此选项。开启后，把 MySQL SSL 证书的信息填入以下字段：
   1. 把 `ca.pem` 文件内容填入 **CA Certificate** 字段。
   2. 把 `client-key.pem` 文件内容填入 **Client Private Key** 字段。
   3. 把 `client-cert.pem` 文件内容填入 **Client Certificate** 字段。
8. 如果想在连接中使用 **SSH Tunnel**，在凭据中开启此选项；否则跳过。开启后：
   1. 选择 **SSH Authenticate with**，设定要构建的 SSH 隧道类型：
      * 用密码连接 SSH 时选择 **Password**。
      * 用身份文件（私钥）和口令连接 SSH 时选择 **Private Key**。
   2. 输入 **SSH Host**。n8n 用这个主机构造格式为 `[user@]host:port` 的 SSH URI。
   3. 输入 **SSH Port**。n8n 用这个端口构造格式为 `[user@]host:port` 的 SSH URI。
   4. 输入用于连接的 **SSH User**。n8n 用这个用户构造格式为 `[user@]host:port` 的 SSH URI。
   5. 如果 **SSH Authenticate with** 选择的是 **Password**，填写 **SSH Password**。
   6. 如果 **SSH Authenticate with** 选择的是 **Private Key**：
      1. 填写用于 SSH 的 **Private Key** 或身份文件内容。效果等同于在 MySQL 中把 `ssh-identity-file` 选项与 `shell-connect()` 命令配合使用。
      2. 如果 **Private Key** 创建时设置了口令，填写该 **Passphrase**。效果等同于在 MySQL 中把 `ssh-identity-pass` 选项与 `shell-connect()` 命令配合使用。**Private Key** 没有口令的话，此字段留空。

在 MySQL 中使用 SSL 证书的更多信息参见 [MySQL | Creating SSL and RSA Certificates and Keys](https://dev.mysql.com/doc/refman/8.0/en/creating-ssl-rsa-files.html)。在 MySQL 中使用 SSH 隧道的更多信息参见 [MySQL | Using an SSH Tunnel](https://dev.mysql.com/doc/mysql-shell/8.0/en/mysql-shell-connection-ssh.html)。
