---
title: "调用 API"
description: "使用 n8n workflow 工具，通过 HTTP Request 节点把 API 中的数据加载进你的 AI 工作流。"
---


使用 n8n workflow 工具，通过 HTTP Request 节点把 API 中的数据加载进你的 AI 工作流。

用 n8n 可以把任意 API[^1] 的数据带给你的人工智能。该工作流使用 [Chat Trigger](/integrations/builtin/core-nodes/n8n-nodes-langchain-chattrigger/) 提供聊天界面，并使用 [Call n8n Workflow Tool](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-toolworkflow/) 调用另一个工作流来完成 API 调用。第二个工作流会利用 AI 功能，根据用户的查询对 API 请求进行细化。

**可导入的工作流模板**：[在 n8n 模板库查看](https://raw.githubusercontent.com/n8n-io/n8n-docs/refs/heads/main/docs/_workflows/advanced-ai/examples/let_your_ai_call_an_api.json)，或复制下方 JSON 后在 n8n 画布粘贴导入：

```json
{
  "name": "Let your AI call an API",
  "nodes": [
    {
      "parameters": {},
      "id": "35ce49a9-eda1-4da5-a6cb-39a39680111b",
      "name": "Execute Workflow Trigger",
      "type": "n8n-nodes-base.executeWorkflowTrigger",
      "position": [
        520,
        1140
      ],
      "typeVersion": 1
    },
    {
      "parameters": {
        "content": "### Sub-workflow: Custom tool\nThe agent above can call this workflow. It calls an example API called \"Bored API\" and returns a string with an activity idea.",
        "height": 775.3931210698682,
        "width": 1180.0825159534493,
        "color": 7
      },
      "id": "ec6e261b-922f-401c-9392-12ff73488a5f",
      "name": "Sticky Note1",
      "type": "n8n-nodes-base.stickyNote",
      "position": [
        460,
        960
      ],
      "typeVersion": 1
    },
    {
      "parameters": {
        "content": "### Main workflow: AI agent using custom tool",
        "height": 486.5625,
        "width": 927.5,
        "color": 7
      },
      "id": "25780e87-0ae0-4bee-9582-75f98bf66635",
      "name": "Sticky Note2",
      "type": "n8n-nodes-base.stickyNote",
      "position": [
        460,
        460
      ],
      "typeVersion": 1
    },
    {
      "parameters": {},
      "id": "f262f04b-964c-47c0-b7dc-a86b82b0184b",
      "name": "Chat Trigger",
      "type": "@n8n/n8n-nodes-langchain.chatTrigger",
      "position": [
        600,
        560
      ],
      "webhookId": "e3f23177-c7c1-417b-a513-1c1090dda0a2",
      "typeVersion": 1
    },
    {
      "parameters": {},
      "id": "29678c05-9a48-41ec-9c5c-af36ee0d7fc6",
      "name": "Simple Memory",
      "type": "@n8n/n8n-nodes-langchain.memoryBufferWindow",
      "position": [
        860,
        780
      ],
      "typeVersion": 1.1
    },
    {
      "parameters": {
        "content": "**This tool calls the sub-workflow below**",
        "height": 179.21380662202682,
        "width": 197.45572294791873,
        "color": 5
      },
      "id": "e078f88b-489c-42ea-9544-6bdaeae213a0",
      "name": "Sticky Note",
      "type": "n8n-nodes-base.stickyNote",
      "position": [
        1020,
        720
      ],
      "typeVersion": 1
    },
    {
      "parameters": {
        "content": "**Set your credentials**",
        "height": 171,
        "width": 150,
        "color": 2
      },
      "id": "1d1d1a4e-0d1d-4094-81c7-e01f2674df0d",
      "name": "Sticky Note5",
      "type": "n8n-nodes-base.stickyNote",
      "typeVersion": 1,
      "position": [
        620,
        720
      ]
    },
    {
      "parameters": {
        "content": "**Set your credentials**",
        "height": 170.10898979087855,
        "width": 152.85917676941358,
        "color": 2
      },
      "id": "8c83d554-bf1f-4b3c-abb9-a6bb76846698",
      "name": "Sticky Note7",
      "type": "n8n-nodes-base.stickyNote",
      "typeVersion": 1,
      "position": [
        880,
        1540.2624287261167
      ]
    },
    {
      "parameters": {
        "name": "activity\_tool",
        "description": "=Suggest an activity for a person to do. Use this tool if someone is bored, or asking for ideas of things to do.",
        "workflowId": "={{ $workflow\.id }}",
        "fields": {
          "values": [
            {
              "name": "chatInput",
              "stringValue": "={{ $('Chat Trigger').item.json.chatInput }}"
            }
          ]
        }
      },
      "id": "82a3c606-0d7a-4b45-aae7-df35525615f7",
      "name": "Activity tool",
      "type": "@n8n/n8n-nodes-langchain.toolWorkflow",
      "position": [
        1080,
        780
      ],
      "typeVersion": 1
    },
    {
      "parameters": {
        "text": "={{ $json.chatInput }}",
        "options": {
          "maxIterations": 10
        }
      },
      "id": "716dea0d-a987-4cf7-ae4a-bf0f7c7d7da9",
      "name": "AI Agent",
      "type": "@n8n/n8n-nodes-langchain.agent",
      "position": [
        820,
        560
      ],
      "typeVersion": 1.1
    },
    {
      "parameters": {},
      "id": "f469fba8-07ae-4c79-a79c-2c49946d94e2",
      "name": "Auto-fixing Output Parser",
      "type": "@n8n/n8n-nodes-langchain.outputParserAutofixing",
      "typeVersion": 1,
      "position": [
        920,
        1380
      ]
    },
    {
      "parameters": {
        "content": "**Set your credentials**",
        "height": 189.79768930311286,
        "width": 150,
        "color": 2
      },
      "id": "e6d252d3-d78e-4827-b911-0528c3b80794",
      "name": "Sticky Note4",
      "type": "n8n-nodes-base.stickyNote",
      "typeVersion": 1,
      "position": [
        648.9502850955331,
        1340
      ]
    },
    {
      "parameters": {
        "model": "gpt-4",
        "options": {}
      },
      "id": "f65054a9-771c-47f8-94cc-4ed766f89d19",
      "name": "GPT4 Model 1",
      "type": "@n8n/n8n-nodes-langchain.lmChatOpenAi",
      "position": [
        660,
        780
      ],
      "typeVersion": 1
    },
    {
      "parameters": {
        "model": "gpt-4",
        "options": {}
      },
      "id": "94c2a6d8-cab9-48c2-8801-4306f0957f50",
      "name": "GPT4 Model 2",
      "type": "@n8n/n8n-nodes-langchain.lmChatOpenAi",
      "typeVersion": 1,
      "position": [
        700,
        1420
      ]
    },
    {
      "parameters": {
        "model": "gpt-4",
        "options": {}
      },
      "id": "5f423800-2eaf-43f5-bd59-dc1212cb55ad",
      "name": "GPT4 Model 3",
      "type": "@n8n/n8n-nodes-langchain.lmChatOpenAi",
      "typeVersion": 1,
      "position": [
        920,
        1600
      ]
    },
    {
      "parameters": {
        "content": "## Try it out\n\nSelect **Chat** at the bottom and enter:\n\n\_Hi! Please suggest something to do. I feel like learning something new.\_",
        "height": 214.8397420554627,
        "width": 185.9375,
        "color": 4
      },
      "id": "8ba60ef6-c375-41d9-bf79-1f19f1495adb",
      "name": "Sticky Note3",
      "type": "n8n-nodes-base.stickyNote",
      "position": [
        300,
        540
      ],
      "typeVersion": 1
    },
    {
      "parameters": {
        "content": "## Next steps\n\nLearn more about [Advanced AI in n8n](https://docs.n8n.io/advanced-ai/)",
        "height": 144.50520156238127
      },
      "id": "4bbd5942-4f2a-4a9a-a26c-61f95ad57549",
      "name": "Sticky Note6",
      "type": "n8n-nodes-base.stickyNote",
      "typeVersion": 1,
      "position": [
        1500,
        1540
      ]
    },
    {
      "parameters": {
        "jsonSchema": "{\n  \"type\": \"object\",\n  \"properties\": {\n    \"type\": {\n      \"type\": \"object\",\n      \"properties\": {\n        \"data\": {\n          \"enum\": [\"education\", \"recreational\",\"social\",\"diy\",\"charity\",\"cooking\",\"relaxation\",\"music\",\"busywork\"]\n        }\n      }\n    },\n    \"participants\": {\n      \"type\": \"number\"\n    }\n  }\n}"
      },
      "id": "a50c7858-b0fd-44d6-898d-452ffc5cbd72",
      "name": "Structure as JSON",
      "type": "@n8n/n8n-nodes-langchain.outputParserStructured",
      "typeVersion": 1,
      "position": [
        1120,
        1520
      ]
    },
    {
      "parameters": {
        "url": "http://www\.boredapi.com/api/activity/",
        "sendQuery": true,
        "queryParameters": {
          "parameters": [
            {
              "name": "type",
              "value": "={{ $json.output.type.data }}"
            },
            {
              "name": "participants",
              "value": "={{ $json.output.participants }}"
            }
          ]
        },
        "options": {}
      },
      "id": "340c2536-6e79-4af6-9cd0-5cbf6eae1983",
      "name": "Call the API",
      "type": "n8n-nodes-base.httpRequest",
      "typeVersion": 4.1,
      "position": [
        1120,
        1140
      ]
    },
    {
      "parameters": {
        "prompt": "={{ $('Execute Workflow Trigger').item.json.chatInput }}"
      },
      "id": "d7d5455c-2e46-4896-853c-6b527e9403e4",
      "name": "Work out activity type and number of people",
      "type": "@n8n/n8n-nodes-langchain.chainLlm",
      "typeVersion": 1.3,
      "position": [
        740,
        1140
      ]
    },
    {
      "parameters": {
        "assignments": {
          "assignments": [
            {
              "id": "e37e64f6-64e7-4fbd-9ea1-e9d3ef99b39c",
              "name": "response",
              "value": "={{ $json.activity }}",
              "type": "string"
            }
          ]
        },
        "options": {}
      },
      "id": "83f9ac05-4583-4cc4-bcc8-29ae450c95cb",
      "name": "Set 'response' value",
      "type": "n8n-nodes-base.set",
      "typeVersion": 3.3,
      "position": [
        1340,
        1140
      ]
    }
  ],
  "pinData": {},
  "connections": {
    "Chat Trigger": {
      "main": [
        [
          {
            "node": "AI Agent",
            "type": "main",
            "index": 0
          }
        ]
      ]
    },
    "Simple Memory": {
      "ai\_memory": [
        [
          {
            "node": "AI Agent",
            "type": "ai\_memory",
            "index": 0
          }
        ]
      ]
    },
    "Execute Workflow Trigger": {
      "main": [
        [
          {
            "node": "Work out activity type and number of people",
            "type": "main",
            "index": 0
          }
        ]
      ]
    },
    "Activity tool": {
      "ai\_tool": [
        [
          {
            "node": "AI Agent",
            "type": "ai\_tool",
            "index": 0
          }
        ]
      ]
    },
    "Auto-fixing Output Parser": {
      "ai\_outputParser": [
        [
          {
            "node": "Work out activity type and number of people",
            "type": "ai\_outputParser",
            "index": 0
          }
        ]
      ]
    },
    "GPT4 Model 1": {
      "ai\_languageModel": [
        [
          {
            "node": "AI Agent",
            "type": "ai\_languageModel",
            "index": 0
          }
        ]
      ]
    },
    "GPT4 Model 2": {
      "ai\_languageModel": [
        [
          {
            "node": "Work out activity type and number of people",
            "type": "ai\_languageModel",
            "index": 0
          }
        ]
      ]
    },
    "GPT4 Model 3": {
      "ai\_languageModel": [
        [
          {
            "node": "Auto-fixing Output Parser",
            "type": "ai\_languageModel",
            "index": 0
          }
        ]
      ]
    },
    "Structure as JSON": {
      "ai\_outputParser": [
        [
          {
            "node": "Auto-fixing Output Parser",
            "type": "ai\_outputParser",
            "index": 0
          }
        ]
      ]
    },
    "Call the API": {
      "main": [
        [
          {
            "node": "Set 'response' value",
            "type": "main",
            "index": 0
          }
        ]
      ]
    },
    "Work out activity type and number of people": {
      "main": [
        [
          {
            "node": "Call the API",
            "type": "main",
            "index": 0
          }
        ]
      ]
    }
  }
}
```


## 关键特性 <a id="key-features"></a>

该工作流使用了：

* [Chat Trigger](/integrations/builtin/core-nodes/n8n-nodes-langchain-chattrigger/)：启动工作流并响应用户的聊天交互。该节点提供了一个可自定义的聊天界面。
* [Agent](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-agent/)：AI 工作流的核心部件。智能体与工作流中的其他组件交互，并决定使用哪些工具。
* [Call n8n Workflow Tool](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-toolworkflow/)：把 n8n 工作流接入为自定义工具。在 AI 中，工具是 AI 用来与外界交互的接口（在这里就是你的工作流提供的数据）。AI 模型借助该工具访问其内置数据集之外的信息。
* 一个 [Basic LLM Chain](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-chainllm/)，配有 [Auto-fixing Output Parser](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-outputparserautofixing/) 和 [Structured Output Parser](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-outputparserstructured/)，用于读取用户的查询，并根据用户输入为 API 调用设置参数。

## 使用该示例 <a id="using-the-example"></a>

把模板加载到你的 n8n 实例中：

1. 下载工作流 JSON 文件。
2. 在你的 n8n 实例中打开一个新工作流。
3. 粘贴 JSON，或点击**工作流菜单**（Workflow menu） <img src="/img/50YWwucG5n-three-dots-horizontal.png" alt="工作流菜单图标" data-size="line"> > **导入 JSON**（Import JSON）。

示例工作流用便签（sticky note）为你提供指引：

* 黄色：备注与信息。
* 绿色：运行工作流的操作说明。
* 橙色：你需要改动某些内容才能让工作流跑起来。
* 蓝色：提示该示例的一个关键特性。

## 相关资源

* [AI 示例](/build/integrate-ai/ai-examples/)
* [用 Google Sheets 作为数据源](/build/integrate-ai/ai-examples/use-google-sheets-as-a-data-source/)
* [使用网站内容](/build/integrate-ai/ai-examples/use-website-content/)
* [工具中的人在回路](/build/integrate-ai/ai-examples/human-in-the-loop-for-tools/)
* [为 AI 工作流设置人工回退](/build/integrate-ai/ai-examples/set-a-human-fallback-for-ai-workflows/)
* [用 AI 填充参数](/build/integrate-ai/ai-examples/use-ai-for-parameters/)

[^1]: API（application programming interface，应用程序编程接口）以编程方式提供对某项服务的数据与功能的访问。API 让软件与外部系统的交互更简单，常作为通过浏览器或 UI 访问的传统用户界面的替代方案。

