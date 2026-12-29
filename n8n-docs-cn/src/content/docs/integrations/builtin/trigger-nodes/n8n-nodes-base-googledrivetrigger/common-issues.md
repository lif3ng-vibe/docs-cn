---
title: "常见问题"
---


n8n（自动化工作流平台）中 Google Drive Trigger 节点常见问题与疑问的文档。包含问题的详细说明和建议的解决方案。

以下是 [Google Drive Trigger 节点](/integrations/builtin/trigger-nodes/n8n-nodes-base-googledrivetrigger/)的一些常见错误和问题，以及解决或排查它们的步骤。

## 401 unauthorized 错误 <a id="id-401-unauthorized-error"></a>

完整的报错文本如下：

```
401 - {"error":"unauthorized_client","error_description":"Client is unauthorized to retrieve access tokens using this method, or client not authorized for any of the scopes requested."}
```

当你使用的凭据及其作用域或权限出现问题时，会发生此错误。

解决方法：

1. 对于 [OAuth2](/integrations/builtin/credentials/google/oauth-single-service/) 凭据，请确保你已在 **APIs & Services > Library** 中启用 Google Drive API。更多信息参见 [Google OAuth2 Single Service - 启用 API](/integrations/builtin/credentials/google/oauth-single-service/#enable-apis)。
2. 对于 [Service Account](/integrations/builtin/credentials/google/service-account/) 凭据：
   1. [启用全域委派](/integrations/builtin/credentials/google/service-account/#enable-domain-wide-delegation)。
   2. 确保你把 Google Drive API 加入了全域委派的配置中。

## 处理多个文件变更 <a id="handling-more-than-one-file-change"></a>

Google Drive Trigger 节点按设定间隔轮询 Google Drive 的变更（默认每分钟一次）。

如果在轮询间隔内 **Watch For** 条件发生了多处变更，Google Drive Trigger 会产生一个事件，把这些变更作为条目（item）包含在内。要处理这种情况，你的工作流必须考虑到数据可能包含多个条目的情形。

你可以用 [if 节点](/integrations/builtin/core-nodes/n8n-nodes-base-if/)或 [switch 节点](/integrations/builtin/core-nodes/n8n-nodes-base-switch/)来改变工作流的行为，具体取决于来自 Google Drive Trigger 节点的数据包含单个条目还是多个条目。
