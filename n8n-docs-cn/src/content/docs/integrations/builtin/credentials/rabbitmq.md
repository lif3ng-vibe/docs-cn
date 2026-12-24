---
title: "RabbitMQ 凭据"
---


RabbitMQ 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 RabbitMQ 的身份验证。

这些凭据可用于以下节点的身份验证：

* [RabbitMQ](/integrations/builtin/app-nodes/n8n-nodes-base-rabbitmq/)
* [RabbitMQ Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-rabbitmqtrigger/)

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* User connection

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [RabbitMQ 的 Connections 文档](https://www.rabbitmq.com/docs/connections)。

## 使用 user connection <a id="using-user-connection"></a>

配置此凭据需要先安装一个 [RabbitMQ broker](https://www.rabbitmq.com/)，然后：

1. 输入 RabbitMQ broker 的 **Hostname**。
2. 输入连接要使用的 **Port**。
3. 输入连接用于登录的 **User**。
   * 默认为 `guest`。RabbitMQ 建议在生产环境中使用其他用户。更多信息参见 [Access Control | The Basics](https://www.rabbitmq.com/docs/access-control#basics)。如果你在非 localhost 连接中使用 `guest` 账户，可参考下方的 [`guest` 用户问题](#guest-user-issues)进行故障排查。
4. 输入该用户的 **Password**。
   * `guest` 用户的默认密码为 `guest`。
5. 在 **Vhost** 中输入连接要使用的[虚拟主机（virtual host）](https://www.rabbitmq.com/docs/vhosts)。默认虚拟主机为 `/`。
6. 选择连接是否使用 **SSL**。开启后还需设置：
   * **Passwordless**：选择 SSL 证书连接是使用 SASL EXTERNAL 机制（关闭时）还是不使用密码（开启时）。开启时还需要填写：
     * **Client Certificate**：粘贴要使用的 SSL 客户端证书文本。
     * **Client Key**：粘贴要使用的 SSL 客户端密钥。
     * **Passphrase**：粘贴要使用的 SSL 口令。
   * **CA Certificates**：粘贴要使用的 SSL CA 证书文本。

## guest 用户问题 <a id="guest-user-issues"></a>

如果凭据使用 `guest` 用户并尝试访问远程主机，你可能会看到连接错误。RabbitMQ 日志中会出现类似这样的报错：

```
[error] <0.918.0> PLAIN login refused: user 'guest' can only connect via localhost
```

这是因为 RabbitMQ 禁止默认的 `guest` 用户从远程主机连接，它只能通过 `localhost` 连接。

要解决这个错误，你可以：

* 更新 `guest` 用户，允许它访问远程主机。
* 创建或使用其他用户连接远程主机。`guest` 是默认情况下唯一受限的用户。

更多信息参见 ["guest" user can only connect from localhost](https://www.rabbitmq.com/docs/access-control#loopback-users)。
