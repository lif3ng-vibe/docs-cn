---
title: "Loop Over Items (Split in Batches)"
---


本文介绍 n8n（一个工作流自动化平台）中的 Loop Over Items 节点，包含使用指引和示例链接。

Loop Over Items 节点用于在需要时遍历数据。

节点会保存原始输入数据，每次迭代通过 **loop** 输出返回预定义数量的数据。

节点执行完成后，会把所有已处理的数据合并起来，通过 **done** 输出返回。

## 何时使用 Loop Over Items 节点 <a id="when-to-use-the-loop-over-items-node"></a>

默认情况下，n8n 节点会一次处理一批输入条目（少数例外见下文）。根据你要实现的目标，工作流中通常并不需要 Loop Over Items 节点。关于 n8n 如何处理多个条目的更多信息，参见 [n8n 中的循环](/build/flow-logic/loop/) 页面。

以下链接列出了 Loop Over Items 节点比较有用的几种场景：

* [循环处理直到所有条目处理完毕](/build/flow-logic/loop/#loop-until-all-items-are-processed)：说明 Loop Over Items 节点与普通条目处理方式的差异，以及你可能想在何时引入该节点。
* [节点例外](/build/flow-logic/loop/#node-exceptions)：列出一些特定场景与节点——这些情况下你可能需要用 Loop Over Items 节点手动构建循环逻辑。
* [避免速率限制](/integrations/builtin/handle-rate-limits/)：演示如何对 API 请求分批，以避免触发其他服务的速率限制。

## 节点参数 <a id="node-parameters"></a>

### Batch Size <a id="batch-size"></a>

输入每次调用返回的条目数量。

## 节点选项 <a id="node-options"></a>

### Reset <a id="reset"></a>

开启后，节点每次循环都会重置，当前输入数据会重新初始化。当你希望 Loop Over Items 节点把输入数据当作全新的一组数据，而不是此前条目的延续时，使用该选项。

例如，把 Loop Over Items 节点与 reset 选项、[If 节点](/integrations/builtin/core-nodes/n8n-nodes-base-if/)搭配使用，就能在事先不知道需要多少页的情况下查询分页服务。循环每次查询一页，完成处理后把页码加一。重置循环能确保循环把每次迭代都识别为新的一组数据。If 节点评估退出条件，决定是否进行下一次迭代。

:::caution
**务必设置有效的终止条件**

对于类似上文示例的工作流，为循环设置有效的终止条件至关重要。如果终止条件始终不匹配，工作流执行就会陷入无限循环。
:::

启用后，可以把参数表示从 **Fixed** 切换为 **Expression** 来调整重置条件。表达式求值的结果决定节点何时重置条目处理。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Loop Over Items (Split in Batches) 节点的集成模板](https://n8n.io/integrations/split-in-batches)或[搜索全部模板](https://n8n.io/workflows/)

### 从两个不同来源读取 RSS 订阅源 <a id="read-rss-feed-from-two-different-sources"></a>

这个工作流演示如何用 Loop Over Items 节点从两个不同来源读取 RSS 订阅源。工作流中需要 Loop Over Items 节点，因为 RSS Feed Read 节点只处理它收到的第一条条目。你也可以在 n8n.io 上找到这个[工作流](https://n8n.io/workflows/687-read-rss-feed-from-two-different-sources/)。

本示例会带你一步步构建工作流，但假定你已经熟悉 n8n。如果要构建第一个工作流（包括学习如何向工作流添加节点），参见[试一试](/build-your-first-workflow/)。

最终的工作流如下：

**可导入的工作流模板**：[在 n8n 模板库查看](https://raw.githubusercontent.com/n8n-io/n8n-docs/refs/heads/main/docs/_workflows/integrations/builtin/core-nodes/n8n-nodes-base.splitinbatches/rss-feed-example.json)，或复制下方 JSON 后在 n8n 画布粘贴导入：

```json
{
  "nodes": [
    {
      "parameters": {},
      "type": "n8n-nodes-base.manualTrigger",
      "typeVersion": 1,
      "position": [
        0,
        0
      ],
      "id": "e6e1cfe6-eff1-48bd-b21c-6ba83d4244d9",
      "name": "When clicking ‘Execute workflow’"
    },
    {
      "parameters": {
        "jsCode": "return [\n\t{\n\t\tjson: {\n\t\t\turl: 'https://medium.com/feed/n8n-io',\n\t\t}\n\t},\n\t{\n\t\tjson: {\n\t\t\turl: 'https://dev.to/feed/n8n',\n\t\t}\n\t}\n];"
      },
      "type": "n8n-nodes-base.code",
      "typeVersion": 2,
      "position": [
        220,
        0
      ],
      "id": "137f1128-45b6-4bc4-a9fb-8660baa652a9",
      "name": "Code"
    },
    {
      "parameters": {
        "options": {}
      },
      "type": "n8n-nodes-base.splitInBatches",
      "typeVersion": 3,
      "position": [
        440,
        0
      ],
      "id": "3449a953-49c2-4a36-ba3d-cbc0573f3f6c",
      "name": "Loop Over Items"
    },
    {
      "parameters": {
        "url": "={{ $json.url }}",
        "options": {}
      },
      "type": "n8n-nodes-base.rssFeedRead",
      "typeVersion": 1.1,
      "position": [
        660,
        100
      ],
      "id": "cc2e59d7-0a9b-4640-8052-d8f7f8d8c9fe",
      "name": "RSS Read"
    }
  ],
  "connections": {
    "When clicking ‘Execute workflow’": {
      "main": [
        [
          {
            "node": "Code",
            "type": "main",
            "index": 0
          }
        ]
      ]
    },
    "Code": {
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
        [],
        [
          {
            "node": "RSS Read",
            "type": "main",
            "index": 0
          }
        ]
      ]
    },
    "RSS Read": {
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
  "pinData": {},
  "meta": {
    "instanceId": "cb484ba7b742928a2048bf8829668bed5b5ad9787579adea888f05980292a4a7"
  }
}
```


复制上方的工作流文件并粘贴到你的实例中，或者按以下步骤手动搭建：

1. 添加手动触发器。
2. 添加 Code 节点。
3. 把这段代码复制到 Code 节点中：

   ```js
   return [
   	{
   		json: {
   			url: 'https://medium.com/feed/n8n-io',
   		}
   	},
   	{
   		json: {
   			url: 'https://dev.to/feed/n8n',
   		}
   	}
   ];
   ```
4. 添加 Loop Over Items 节点。
5. 配置 Loop Over Items：在 **Batch Size** 字段中把批量大小设置为 `1`。
6. 添加 RSS Feed Read 节点。
7. 选择 **Execute Workflow**。这一步会运行工作流，把数据加载到 RSS Feed Read 节点。
8. 配置 RSS Feed Read：把输入中的 `url` 映射到 **URL** 字段。可以从 **INPUT** 面板拖拽完成，或使用表达式 `{{ $json.url }}`。
9. 选择 **Execute Workflow** 运行工作流，查看结果数据。

### 检查节点是否已处理完所有条目 <a id="check-that-the-node-has-processed-all-items"></a>

要检查节点是否还有待处理的条目，使用以下表达式：`{{$("Loop Over Items").context["noItemsLeft"]}}`。该表达式返回布尔值。如果节点还有数据要处理，表达式返回 `false`，否则返回 `true`。

### 获取节点当前的运行索引 <a id="get-the-current-running-index-of-the-node"></a>

要获取节点当前的运行索引，使用以下表达式：`{{$("Loop Over Items").context["currentRunIndex"];}}`。
