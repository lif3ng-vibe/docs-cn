---
title: "常见问题"
---


自动化工作流平台 n8n 中 WhatsApp Business Cloud 节点的常见问题与疑问文档。包含问题的详细信息与建议的解决方案。

以下是 [WhatsApp Business Cloud 节点](/integrations/builtin/app-nodes/n8n-nodes-base-whatsapp/)的一些常见错误与问题，以及解决或排查步骤。

## Bad request - please check your parameters <a id="bad-request-please-check-your-parameters"></a>

当 WhatsApp Business Cloud 因请求参数存在问题而拒绝请求时，就会出现这个错误。使用 **Send Template** 操作时，如果发送的数据与模板格式不匹配，很容易出现这个错误。

要解决这个问题，请检查你的[消息模板](https://www.facebook.com/business/help/2055875911147364?id=2129163877102343)中的参数。注意每个参数的数据类型，以及它们在模板中的定义顺序。

检查 n8n 映射到模板参数的数据。如果你在用表达式设置参数值，请检查输入数据，确保每个条目都能解析出有效值。你可能需要使用 [Edit Fields (Set) 节点](/integrations/builtin/core-nodes/n8n-nodes-base-set/)或设置回退值，以确保发送的值格式正确。

## 处理非文本媒体 <a id="working-with-non-text-media"></a>

WhatsApp Business Cloud 节点可以处理非文本消息和媒体，例如图像、音频、文档等。

如果你的操作包含 **Input Data Field Name** 或 **Property Name** 参数，请将其设置为字段名本身，而不是用表达式去引用数据。

例如，如果你想发送一条 **MessageType** 为 "Image"、**Take Image From** 设为 "n8n" 的消息，请把 **Input Data Field Name** 设置为 `data` 这样的字段名，而不是 `{{ $json.input.data }}` 这样的表达式。
