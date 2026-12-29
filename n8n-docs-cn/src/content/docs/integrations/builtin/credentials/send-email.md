---
title: "Send Email"
---


Send Email 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Send Email 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Send Email](/integrations/builtin/core-nodes/n8n-nodes-base-sendemail/)

## 前置条件 <a id="prerequisites"></a>

* 在支持 SMTP 的服务上创建一个电子邮件账户。
* 一些电子邮件服务商要求你启用或配置出站 SMTP，或生成应用专用密码。请查阅你的服务商文档，确认是否还有其他必需步骤。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* SMTP account

## 相关资源 <a id="related-resources"></a>

简单邮件传输协议（SMTP，Simple Message Transfer Protocol）是用于收发电子邮件的标准协议。大多数电子邮件服务商都会提供用 SMTP 接入其服务的说明，请参阅你所用服务商的 SMTP 指引。

## 使用 SMTP account <a id="using-smtp-account"></a>

配置此凭据需要：

* 一个 **User** 电子邮件地址
* 一个 **Password**：可能是用户密码，也可能是应用专用密码。请查阅你的电子邮件服务商的文档。
* **Host**：你的电子邮件服务商的 SMTP 主机地址，通常形如 `smtp.<provider>.com`。请向你的服务商确认。
* 一个 **Port** 端口号：端口取决于加密方式：
  * 端口 `465`，对应 SSL/TLS（隐式加密）
  * 端口 `587`，对应 STARTTLS（显式加密）
  * 端口 `25`，不加密（不推荐）。请向你的电子邮件服务商确认其具体要求。
* **SSL/TLS**：此开关控制加密方式：
  * 端口 `465` 设为**开启**（使用隐式 SSL/TLS 加密）
  * 端口 `587` 设为**关闭**（使用 STARTTLS 显式加密）
  * 端口 `25` 设为**关闭**（不加密）
* **Disable STARTTLS**：当 SSL/TLS 被禁用时，SMTP 服务器仍可能尝试[用 STARTTLS 升级 TCP 连接](https://en.wikipedia.org/wiki/Opportunistic_TLS)。开启此选项可阻止该行为。
* **Client Host Name**：此名称用于向服务器标识客户端。Gmail、Outlook.com 或 Yahoo 可能不需要。除非你的电子邮件服务商或管理员明确要求，否则请将此字段留空。如果确实需要填写，请使用完全限定域名（FQDN），例如 `mail.yourdomain.com`，避免使用 `localhost` 这类通用值。

### 服务商操作指引 <a id="provider-instructions"></a>

以下是常见电子邮件服务商的快速开始指引。

#### Gmail <a id="gmail"></a>

参见 [Gmail](/integrations/builtin/credentials/send-email/gmail/)。

#### Outlook.com <a id="outlookcom"></a>

参见 [Outlook.com](/integrations/builtin/credentials/send-email/outlook/)。

#### Yahoo <a id="yahoo"></a>

参见 [Yahoo](/integrations/builtin/credentials/send-email/yahoo/)。

### 我的服务商不在列表中 <a id="my-provider-isnt-listed"></a>

如果你的电子邮件服务商不在上面的列表中，可以搜索 `SMTP settings` 找到其指引。（这些指引有时也会出现在 `IMAP settings` 或 `POP settings` 相关内容里。）
