---
title: "Common issues"
---


自动化工作流平台 n8n 中 OpenAI 节点的常见问题与疑问文档。包含问题的详细信息与建议的解决方案。

以下是 [OpenAI 节点](/integrations/builtin/app-nodes/n8n-nodes-langchain-openai/)的一些常见错误与问题，以及解决或排查步骤。

### The service is receiving too many requests from you <a id="the-service-is-receiving-too-many-requests-from-you"></a>

当你超出 [OpenAI 的速率限制](https://platform.openai.com/docs/guides/rate-limits)时，会显示这个错误。

有两种办法可以绕过这个问题：

1. 用 [Loop Over Items](/integrations/builtin/core-nodes/n8n-nodes-base-splitinbatches/) 节点把数据拆分成更小的块，并在末尾加一个 [Wait](/integrations/builtin/core-nodes/n8n-nodes-base-wait/) 节点，设置一段有帮助的等待时间。复制下面的代码并粘贴到工作流中作为模板使用。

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
2. 不用 OpenAI 节点，改用 [HTTP Request](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/) 节点配合内置的批量限制选项来调用 [OpenAI API](https://platform.openai.com/docs/quickstart)。

### Insufficient quota <a id="insufficient-quota"></a>

:::note
**配额问题**

OpenAI 围绕配额有不少已知问题，包括刚充值后仍然失败。要避免这些问题，请确保账户中有余额，并在 [API keys screen](https://platform.openai.com/settings/organization/api-keys) 上签发一个新的 API key。
:::

当你的 OpenAI 账户没有足够的余额或容量来满足请求时，会显示这个错误。这可能意味着你的 OpenAI 试用期已结束、账户需要更多余额，或者你已超出某个用量限制。

要排查这个错误，在你的 [OpenAI 设置](https://platform.openai.com/settings/organization/billing/overview)页面上：

* 在左上角第一个选择器中为你的 API key 选择正确的组织。
* 在左上角第二个选择器中为你的 API key 选择正确的项目。
* 检查组织级别的[账单概览](https://platform.openai.com/settings/organization/billing/overview)页面，确保组织有足够余额。再次确认你在这个页面上选择的是正确的组织。
* 检查组织级别的[用量限制](https://platform.openai.com/settings/organization/limits)页面。再次确认你在这个页面上选择的是正确的组织，并滚动到 **Usage limits** 部分，确认你没有超出组织的用量限制。
* 检查你的 OpenAI 项目的用量限制。再次确认你在左上角第二个选择器中选择了正确的项目。选择 **Project** > **Limits** 来查看或更改项目限制。
* 检查 [OpenAI API](https://status.openai.com/) 是否运行正常。

:::note
**余额等待期**

充值后，OpenAI 账户反映新余额之前可能会有延迟。
:::

在 n8n 中：

* 检查 [OpenAI 凭据](/integrations/builtin/credentials/openai/)是否对你已充值的账户使用了有效的 [OpenAI API key](https://platform.openai.com/api-keys)
* 确保你把 [OpenAI 节点](/integrations/builtin/app-nodes/n8n-nodes-langchain-openai/)连接到正确的 [OpenAI 凭据](/integrations/builtin/credentials/openai/)

如果你经常用尽账户余额，可以考虑在 [OpenAI 账单设置](https://platform.openai.com/settings/organization/billing/overview)中开启自动充值，当余额达到 $0 时自动为账户补充额度。

### Bad request - please check your parameters <a id="bad-request-please-check-your-parameters"></a>

当请求出错但 n8n 无法解析 OpenAI 返回的错误信息时，会显示这个错误。

排查时，可以先用 [HTTP Request](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/) 节点运行同样的操作，它通常会给出更详细的错误信息。

### Referenced node is unexecuted <a id="referenced-node-is-unexecuted"></a>

当工作流中的前序节点尚未执行、没有提供本节点需要的输入时，会显示这个错误。

这个错误的完整文本会以下面的格式告诉你具体是哪个节点没有执行：

```
An expression references the node '<node-name>', but it hasn’t been executed yet. Either change the expression, or re-wire your workflow to make sure that node executes first.
```

排查时，先测试工作流到被点名的那个节点为止。

对于调用 JavaScript 或其他自定义代码的节点，可以在使用值之前先通过下面的调用判断节点是否已执行：

```js
$("<node-name>").isExecuted
```
