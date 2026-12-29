---
title: "SSH 凭据"
---


SSH 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 SSH 的身份验证。

这些凭据可用于以下节点的身份验证：

* [SSH](/integrations/builtin/core-nodes/n8n-nodes-base-ssh/)

## 前置条件 <a id="prerequisites"></a>

* 创建一台启用了 SSH 的远程服务器。
* 创建一个能 `ssh` 登录该服务器的用户账户，使用以下方式之一：
  * 该用户自己的[密码](#using-password)
  * 一个 SSH [私钥](#using-private-key)

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* [Password](#using-password)：如果你的用户账户可以使用自己的密码 `ssh` 登录服务器，请用这种方式。
* [Private key](#using-private-key)：如果你的用户账户为该服务器或服务使用 SSH 密钥，请用这种方式。

## 相关资源 <a id="related-resources"></a>

Secure Shell（SSH）协议是一种通过网络安全地发送命令的方法。SSH 配置示例参见 [Connecting to GitHub with SSH](https://docs.github.com/en/github/authenticating-to-github/connecting-to-github-with-ssh)。

## 使用密码 <a id="using-password"></a>

如果你的用户账户可以使用自己的密码 `ssh` 登录服务器，请用这种方式。

配置此凭据需要：

1. 在 **Host** 中输入你要连接的服务器的 IP 地址。
2. 输入连接要使用的 **Port**。SSH 默认使用端口 `22`。
3. 输入服务器上具有 `ssh` 访问权限的用户账户的 **Username**。
4. 输入该用户账户的 **Password**。

## 使用私钥 <a id="using-private-key"></a>

如果你的用户账户为该服务器或服务使用 SSH 密钥，请用这种方式。

配置此凭据需要：

1. 在 **Host** 中输入你要连接的服务器的 IP 地址。
2. 输入连接要使用的 **Port**。SSH 默认使用端口 `22`。
3. 输入生成私钥的账户的 **Username**。
4. 输入你的 SSH **Private Key** 的完整内容。
5. 如果你为 **Private Key** 设置了 **Passphrase**，请输入该口令。
   * 如果没有为密钥设置口令，请留空。
