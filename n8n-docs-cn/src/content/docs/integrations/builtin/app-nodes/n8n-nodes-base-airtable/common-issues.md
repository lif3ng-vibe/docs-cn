---
title: "常见问题"
---


自动化工作流平台 n8n 中 Airtable 节点的常见问题与疑问文档。包含问题详情和建议的解决方案。

以下是 [Airtable 节点](/integrations/builtin/app-nodes/n8n-nodes-base-airtable/)的一些常见错误与问题，以及解决或排查它们的步骤。

## Forbidden——或许该检查你的凭据 <a id="forbidden-perhaps-check-your-credentials"></a>

当尝试执行当前访问级别不允许的操作时，就会显示此错误。完整文本大致如下：

```
There was a problem loading the parameter options from server: "Forbidden - perhaps check your credentials?"
```

此错误最常见的出现原因是：你使用的凭据在你要管理的资源上缺少所需的权限范围（scope）。

更多信息参见 [Airtable 凭据](/integrations/builtin/credentials/airtable/)与 [Airtables scopes 文档](https://airtable.com/developers/web/api/scopes)。

## 服务收到来自你的过多请求 <a id="service-is-receiving-too-many-requests-from-you"></a>

Airtable 对使用个人访问令牌（personal access token）生成的请求数设有硬性 API 限制。

如果每个 base 每秒发送超过 5 个请求，你会收到 429 错误，表示发送的请求过多。你必须等待 30 秒才能继续发请求。同样的限制也适用于每个访问令牌在所有 base 上总共发送超过 50 个请求的情况。

更多信息参见 [Airtable 的速率限制文档](https://airtable.com/developers/web/api/rate-limits)。如果你在使用 Airtable 节点时遇到速率限制，可以考虑采用[处理速率限制](/integrations/builtin/handle-rate-limits/)页面上的建议之一。
