---
title: "常见问题"
---


n8n（自动化工作流平台）中 Gmail 节点常见问题与疑问的文档。包含问题的详细说明和建议的解决方案。

以下是 [Gmail 节点](/integrations/builtin/app-nodes/n8n-nodes-base-gmail/)的一些常见错误和问题，以及解决或排查它们的步骤。

## 去除已发送邮件中的 n8n 署名 <a id="remove-the-n8n-attribution-from-sent-messages"></a>

如果你用节点[发送消息](/integrations/builtin/app-nodes/n8n-nodes-base-gmail/message-operations/#send-a-message)或[回复消息](/integrations/builtin/app-nodes/n8n-nodes-base-gmail/message-operations/#reply-to-a-message)，节点会把这句话附加到邮件末尾：

> This email was sent automatically with n8n

要去除这个署名：

1. 在节点的 **Options** 部分，选择 **Add option**。
2. 选择 **Append n8n attribution**。
3. 关闭开关。

更多信息参见[发送选项](/integrations/builtin/app-nodes/n8n-nodes-base-gmail/message-operations/#send-options)和[回复选项](/integrations/builtin/app-nodes/n8n-nodes-base-gmail/message-operations/#reply-options)。

## Forbidden——可能需要检查你的凭据 <a id="forbidden-perhaps-check-your-credentials"></a>

该错误会显示在节点中某些下拉框旁边，例如 **Label Names or IDs** 下拉框。完整文本类似这样：

```
There was a problem loading the parameter options from server: "Forbidden - perhaps check your credentials?"
```

最常见的情形是：你使用 Google Service Account 作为凭据，而凭据没有开启 **Impersonate a User**。

更多信息参见 [Google Service Account：完成 n8n 凭据设置](/integrations/builtin/credentials/google/service-account/#finish-your-n8n-credential)。

## 401 unauthorized 错误 <a id="id-401-unauthorized-error"></a>

错误的完整文本如下：

```
401 - {"error":"unauthorized_client","error_description":"Client is unauthorized to retrieve access tokens using this method, or client not authorized for any of the scopes requested."}
```

出现此错误，说明你使用的凭据及其权限范围（scope）或权限有问题。

解决方法：

1. 对于 [OAuth2](/integrations/builtin/credentials/google/oauth-single-service/) 凭据，请确认已在 **APIs & Services > Library** 中启用 Gmail API。更多信息参见 [Google OAuth2 Single Service——启用 API](/integrations/builtin/credentials/google/oauth-single-service/#enable-apis)。
2. 对于 [Service Account](/integrations/builtin/credentials/google/service-account/) 凭据：
   1. [启用全网域委托](/integrations/builtin/credentials/google/service-account/#enable-domain-wide-delegation)。
   2. 确保把 Gmail API 加入全网域委托的配置中。

## Bad request——请检查你的参数 <a id="bad-request-please-check-your-parameters"></a>

此错误最常在输入了不存在的 Message ID、Thread ID 或 Label ID 时出现。

用该 ID 执行一次 **Get** 操作，确认它是否存在。
