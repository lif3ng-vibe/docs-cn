---
title: "邮件触发器（IMAP）"
---


了解如何在 n8n 中使用 Email Trigger (IMAP) 触发器节点。参考技术文档，把 Email Trigger (IMAP) 触发器节点集成到你的工作流中。

用 IMAP Email 节点通过 IMAP 邮件服务器接收邮件。该节点是一个触发器节点。

:::note
**凭据**

此节点的身份验证信息参见 [IMAP 凭据文档](/integrations/builtin/credentials/imap/)。
:::

## 操作 <a id="operations"></a>

* Receive an email

## 节点参数 <a id="node-parameters"></a>

用以下参数配置节点。

### Credential to connect with <a id="credential-to-connect-with"></a>

选择或创建一个 [IMAP 凭据](/integrations/builtin/credentials/imap/)来连接服务器。

### Mailbox Name <a id="mailbox-name"></a>

输入要从中接收邮件的 mailbox。

### Action <a id="action"></a>

选择 n8n 收到邮件后是否将其标记为已读。**None** 会保持未读状态，**Mark as Read** 会标记为已读。

### Download Attachments <a id="download-attachments"></a>

此开关控制是否下载邮件附件（开启为下载，关闭为不下载）。非必要不要打开，因为会增加处理开销。

### Format <a id="format"></a>

从以下选项中选择返回消息的格式：

* **RAW**：返回完整的邮件数据，正文内容以 base64url 编码字符串放在 raw 字段中，不使用 payload 字段。
* **Resolved**：返回解析完所有数据的完整邮件，附件保存为二进制数据。
* **Simple**：返回完整邮件。如果要收集内嵌附件，不要使用此格式。

## 节点选项 <a id="node-options"></a>

你可以用这些 **Options** 进一步配置节点。

### Custom Email Rules <a id="custom-email-rules"></a>

输入自定义邮件获取规则，决定节点抓取哪些邮件。

更多信息参见 [node-imap 的搜索条件说明](https://github.com/mscdex/node-imap)。

### Force Reconnect Every Minutes <a id="force-reconnect-every-minutes"></a>

设置一个以分钟为单位的间隔，强制重新连接。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Email Trigger (IMAP) 节点的集成模板](https://n8n.io/integrations/email-trigger-imap)或[搜索全部模板](https://n8n.io/workflows/)
