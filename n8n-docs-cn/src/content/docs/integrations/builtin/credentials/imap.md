---
title: "IMAP"
---


IMAP 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 IMAP 的身份验证。

这些凭据可用于以下节点的身份验证：

* [IMAP Email](/integrations/builtin/core-nodes/n8n-nodes-base-emailimap/)

## 前置条件 <a id="prerequisites"></a>

在支持 IMAP 的服务上创建一个电子邮件账户。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* 用户账户

## 相关资源 <a id="related-resources"></a>

Internet Message Access Protocol（IMAP）是接收电子邮件的标准协议。大多数邮件服务商都提供用 IMAP 接入其服务的说明；请查阅你所用服务商的 IMAP 说明。

## 使用用户账户 <a id="using-user-account"></a>

配置此凭据需要：

* 一个 **User** 名称：你要从中收取邮件的电子邮件地址。
* 一个 **Password**：可以是查收邮件用的密码，也可以是应用专用密码。服务商的说明会告诉你该用自己的密码还是生成应用专用密码。
* 一个 **Host**：你的邮件服务商的 IMAP 主机地址，格式通常是 `imap.<provider>.com`。请向服务商确认。
* 一个 **Port** 号：默认端口是 `993`。除非服务商或邮件管理员要求使用其他端口，否则就用这个端口。

选择是否使用 **SSL/TLS**，以及是否启用 **Allow Self-Signed Certificates**。

### 服务商设置指引 <a id="provider-instructions"></a>

常见邮件服务商的快速开始指引如下。

#### Gmail <a id="gmail"></a>

参见 [Gmail](/integrations/builtin/credentials/imap/gmail/)。

#### Outlook.com <a id="outlookcom"></a>

参见 [Outlook.com](/integrations/builtin/credentials/imap/outlook/)。

#### Yahoo <a id="yahoo"></a>

参见 [Yahoo](/integrations/builtin/credentials/imap/yahoo/)。

### 我的服务商不在列表中 <a id="my-provider-isnt-listed"></a>

如果这里没有列出你的邮件服务商，请搜索其 `IMAP settings` 或 `IMAP instructions`。
