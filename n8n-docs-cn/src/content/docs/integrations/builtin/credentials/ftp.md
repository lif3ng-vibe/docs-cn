---
title: "FTP 凭据"
---


FTP 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 FTP 的身份验证。

这些凭据可用于以下节点的身份验证：

* [FTP](/integrations/builtin/core-nodes/n8n-nodes-base-ftp/)

## 前置条件 <a id="prerequisites"></a>

在一个文件传输协议（FTP）服务器上创建一个账户，例如 [JSCAPE](https://mft.jscape.com/lp/ftp-server)、[OpenSSH](https://www.openssh.com/) 或 [FileZilla Server](https://filezilla-project.org/)。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* **FTP account**：如果你的 FTP 服务器不支持 SSH 隧道或加密连接，使用这种方式。
* **SFTP account**：如果你的 FTP 服务器支持 SSH 隧道和加密连接，使用这种方式。

## 相关资源 <a id="related-resources"></a>

文件传输协议（FTP）和安全 Shell 文件传输协议（SFTP）是用于在 FTP/SFTP 客户端和服务器之间直接传输文件的协议。

## 使用 FTP account <a id="using-ftp-account"></a>

如果你的 FTP 服务器不支持 SSH 隧道或加密连接，使用这种方式。

配置此凭据需要：

1. 输入你的 FTP 服务器 **Host** 的名称或 IP 地址。
2. 输入连接应使用的 **Port** 端口号。
3. 输入凭据要以哪个 **Username** 身份连接。
4. 输入该用户的 **Password**。

获取所需信息的说明，请查阅你的 FTP 服务器提供商的文档。

## 使用 SFTP account <a id="using-sftp-account"></a>

如果你的 FTP 服务器支持 SSH 隧道和加密连接，使用这种方式。

配置此凭据需要：

1. 输入你的 FTP 服务器 **Host** 的名称或 IP 地址。
2. 输入连接应使用的 **Port** 端口号。
3. 输入凭据要以哪个 **Username** 身份连接。
4. 输入该用户的 **Password**。
5. 在 **Private Key** 中填入用于基于密钥或基于主机的用户身份验证的字符串
   * 以 OpenSSH 格式填写你的 Private Key。这种格式通常用 ssh-keygen 的 `-o` 参数生成，例如：`ssh-keygen -o -a 100 -t ed25519`。
6. 如果 **Private Key** 是加密的，输入解密它的 **Passphrase**。
   * 如果 **Private Key** 没有使用 passphrase，把这个字段留空。

获取所需信息的说明，请查阅你的 FTP 服务器提供商的文档。

