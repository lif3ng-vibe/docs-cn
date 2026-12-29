---
title: "Common issues"
---


本文档记录自动化工作流平台 n8n 中 OpenAI Chat Model 节点的常见问题与疑问，包含问题详情和建议的解决方法。

以下是 [OpenAI Chat Model 节点](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-lmchatopenai/)的一些常见错误和问题，以及解决或排查它们的步骤。

## 处理参数 <a id="processing-parameters"></a>

OpenAI Chat Model 节点是一个子节点[^1]。在处理多个条目时，子节点使用表达式的方式与其他节点不同。

大多数节点（包括[根节点](#user-content-fn-2)[^2]）接受任意数量的条目作为输入，逐个处理这些条目并输出结果。你可以用表达式引用输入条目，节点会依次为每个条目解析表达式。例如，输入五个 name 值时，表达式 `{{ $json.name }}` 会依次解析为每个名称。

而在子节点中，表达式始终解析为第一个条目。例如，输入五个 name 值时，表达式 `{{ $json.name }}` 始终解析为第一个名称。

### 服务收到的来自你的请求过多 <a id="the-service-is-receiving-too-many-requests-from-you"></a>

当你超出 [OpenAI 的速率限制](https://platform.openai.com/docs/guides/rate-limits)时，会显示此错误。

有两种方法可以绕过这个问题：

1. 用 [Loop Over Items](/integrations/builtin/core-nodes/n8n-nodes-base-splitinbatches/) 节点把数据拆分成更小的批次，并在末尾添加一个 [Wait](/integrations/builtin/core-nodes/n8n-nodes-base-wait/) 节点，设置一个有帮助的等待时长。复制下面的代码并粘贴到工作流中，作为模板使用。

   ```
   {
       "nodes": [
       {
           "parameters": {},
           "id": "35d05920-ad75-402a-be3c-3277bff7cc67",
           "name": "When clicking ‘Execute workflow’",
           "type": "n8n-nodes-base.manualTrigger",
           "typeVersion": 1,
           "position": [
           880,
           400
           ]
       },
       {
           "parameters": {
           "batchSize": 500,
           "options": {}
           },
           "id": "ae9baa80-4cf9-4848-8953-22e1b7187bf6",
           "name": "Loop Over Items",
           "type": "n8n-nodes-base.splitInBatches",
           "typeVersion": 3,
           "position": [
           1120,
           420
           ]
       },
       {
           "parameters": {
           "resource": "chat",
           "options": {},
           "requestOptions": {}
           },
           "id": "a519f271-82dc-4f60-8cfd-533dec580acc",
           "name": "OpenAI",
           "type": "n8n-nodes-base.openAi",
           "typeVersion": 1,
           "position": [
           1380,
           440
           ]
       },
       {
           "parameters": {
           "unit": "minutes"
           },
           "id": "562d9da3-2142-49bc-9b8f-71b0af42b449",
           "name": "Wait",
           "type": "n8n-nodes-base.wait",
           "typeVersion": 1,
           "position": [
           1620,
           440
           ],
           "webhookId": "714ab157-96d1-448f-b7f5-677882b92b13"
       }
       ],
       "connections": {
       "When clicking ‘Execute workflow’": {
           "main": [
           [
               {
               "node": "Loop Over Items",
               "type": "main",
               "index": 0
               }
           ]
           ]
       },
       "Loop Over Items": {
           "main": [
           null,
           [
               {
               "node": "OpenAI",
               "type": "main",
               "index": 0
               }
           ]
           ]
       },
       "OpenAI": {
           "main": [
           [
               {
               "node": "Wait",
               "type": "main",
               "index": 0
               }
           ]
           ]
       },
       "Wait": {
           "main": [
           [
               {
               "node": "Loop Over Items",
               "type": "main",
               "index": 0
               }
           ]
           ]
       }
       },
       "pinData": {}
   }
   ```
2. 使用带内置批次上限选项的 [HTTP Request](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/) 节点直接调用 [OpenAI API](https://platform.openai.com/docs/quickstart)，而不是使用 OpenAI 节点。

### 配额不足 <a id="insufficient-quota"></a>

:::note
**配额问题**

OpenAI 有不少与配额相关的问题，包括刚充值配额就失败的情况。要避免这些问题，请确保账户中有余额，并在 [API keys 界面](https://platform.openai.com/settings/organization/api-keys)重新生成一个 API 密钥。
:::

当你的 OpenAI 账户没有足够的余额或容量来满足请求时，会显示此错误。这可能意味着你的 OpenAI 试用期已结束、账户需要更多余额，或者你已超出某项使用限额。

要排查此错误，在你的 [OpenAI 设置](https://platform.openai.com/settings/organization/billing/overview)页面上：

* 在左上角第一个选择器中，为你的 API 密钥选择正确的组织。
* 在左上角第二个选择器中，为你的 API 密钥选择正确的项目。
* 查看组织级[账单总览](https://platform.openai.com/settings/organization/billing/overview)页面，确保组织有足够的余额。请再次确认你为该页面选择了正确的组织。
* 查看组织级[使用限额](https://platform.openai.com/settings/organization/limits)页面。请再次确认你为该页面选择了正确的组织，并滚动到 **Usage limits** 部分，确认你没有超出组织的使用限额。
* 检查你的 OpenAI 项目的使用限额。请再次确认你在左上角第二个选择器中选择了正确的项目。选择 **Project** > **Limits** 可查看或更改项目限额。
* 确认 [OpenAI API](https://status.openai.com/) 运行正常。

:::note
**余额生效延迟**

充值之后，OpenAI 账户可能需要一段时间才会显示新余额。
:::

在 n8n 中：

* 检查 [OpenAI 凭据](/integrations/builtin/credentials/openai/)是否为你充值过的账户使用了有效的 [OpenAI API 密钥](https://platform.openai.com/api-keys)
* 确保你把 [OpenAI 节点](/integrations/builtin/app-nodes/n8n-nodes-langchain-openai/)连接到了正确的 [OpenAI 凭据](/integrations/builtin/credentials/openai/)

如果你经常耗尽账户余额，可以考虑在 [OpenAI 账单设置](https://platform.openai.com/settings/organization/billing/overview)中开启自动充值，在余额降到 $0 时自动为账户充值。

### 错误的请求——请检查你的参数 <a id="bad-request-please-check-your-parameters"></a>

当请求出错但 n8n 无法解读 OpenAI 的报错信息时，会显示此错误。

排查时，先尝试用 [HTTP Request](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/) 节点执行同样的操作，它应该能给出更详细的错误信息。

[^1]: n8n 集群节点由连接到根节点的一个或多个子节点组成。子节点扩展根节点的功能，提供对特定服务或资源的访问，或提供特定类型的专用处理（例如计算器功能）。

[^2]: 每个 n8n 集群节点包含一个定义集群主要功能的根节点。一个或多个子节点连接到根节点，以扩展其功能。
