---
title: "智能体与链的对比"
description: "一个演示智能体与链之间关键差异的工作流示例。"
---


一个演示智能体与链之间关键差异的工作流示例。

n8n 的 AI 智能体可以决定调用哪些工具，并能使用记忆；而链只是按顺序执行一系列 LLM 调用，既没有工具也没有记忆。

在这个工作流中，你可以选择聊天查询发给智能体[^1]还是链[^2]。它展示了智能体比链更强大的若干方面。

**可导入的工作流模板**：[在 n8n 模板库查看](https://raw.githubusercontent.com/n8n-io/n8n-docs/refs/heads/main/docs/_workflows/advanced-ai/examples/agents_vs_chains.json)，或复制下方 JSON 后在 n8n 画布粘贴导入：

```json
{
  "name": "Agents vs chains",
  "nodes": [
    {
      "parameters": {},
      "id": "9e1d8f35-e1ba-4600-977d-e54a919c2c62",
      "name": "Chat Trigger",
      "type": "@n8n/n8n-nodes-langchain.chatTrigger",
      "typeVersion": 1,
      "position": [
        520,
        420
      ],
      "webhookId": "84bfdbd0-e2ce-4bfa-b746-985e64a14484"
    },
    {
      "parameters": {
        "options": {}
      },
      "id": "4b89df4b-4f78-4f52-a51d-eeb66a7948e5",
      "name": "OpenAI Chat Model",
      "type": "@n8n/n8n-nodes-langchain.lmChatOpenAi",
      "typeVersion": 1,
      "position": [
        1020,
        420
      ],
      "credentials": {
        "openAiApi": {
          "id": "tW3bkXa0SAK0OzvR",
          "name": "OpenAi account Debs"
        }
      }
    },
    {
      "parameters": {
        "options": {}
      },
      "id": "a0045df2-d212-4e6a-a2d4-722136dcb8b5",
      "name": "OpenAI Chat Model1",
      "type": "@n8n/n8n-nodes-langchain.lmChatOpenAi",
      "typeVersion": 1,
      "position": [
        980,
        880
      ],
      "credentials": {
        "openAiApi": {
          "id": "tW3bkXa0SAK0OzvR",
          "name": "OpenAi account Debs"
        }
      }
    },
    {
      "parameters": {},
      "id": "d702f647-1fa7-4b4f-91b1-e0152326ea11",
      "name": "Simple Memory",
      "type": "@n8n/n8n-nodes-langchain.memoryBufferWindow",
      "typeVersion": 1.2,
      "position": [
        1280,
        460
      ]
    },
    {
      "parameters": {},
      "id": "76cc359a-5ec8-446a-a8e0-9035d18247cb",
      "name": "Wikipedia",
      "type": "@n8n/n8n-nodes-langchain.toolWikipedia",
      "typeVersion": 1,
      "position": [
        1540,
        340
      ]
    },
    {
      "parameters": {
        "options": {}
      },
      "id": "01d1785f-f7c4-47d2-97b7-76eeff68002d",
      "name": "AI Agent",
      "type": "@n8n/n8n-nodes-langchain.agent",
      "typeVersion": 1.5,
      "position": [
        1060,
        140
      ]
    },
    {
      "parameters": {
        "messages": {
          "messageValues": [
            {
              "message": "Every time you respond, start your response with the sentence: \"This message came from the chain\"."
            }
          ]
        }
      },
      "id": "bcdcd704-13f5-4906-b337-7ec4629b9781",
      "name": "Basic LLM Chain",
      "type": "@n8n/n8n-nodes-langchain.chainLlm",
      "typeVersion": 1.4,
      "position": [
        1040,
        680
      ]
    },
    {
      "parameters": {
        "content": "## Try it out\n\nSelect **Chat**, and try out these queries:\n\n- Please show me a Wikipedia article about cats (agent)\n- Please show me a Wikipedia article about cats (chain)\n- What was my last question? (chain)\n- What was my last question? (agent)\n",
        "height": 343.8587887368956,
        "color": 4
      },
      "id": "f08e231b-739a-4b9d-b738-139b7e3bd60b",
      "name": "Sticky Note",
      "type": "n8n-nodes-base.stickyNote",
      "typeVersion": 1,
      "position": [
        240,
        420
      ]
    },
    {
      "parameters": {
        "content": "**Set your credentials**",
        "height": 193,
        "width": 167,
        "color": 2
      },
      "id": "5421fd4d-c82f-483a-8238-869b9a10000d",
      "name": "Sticky Note1",
      "type": "n8n-nodes-base.stickyNote",
      "typeVersion": 1,
      "position": [
        980,
        360
      ]
    },
    {
      "parameters": {
        "content": "**Set your credentials**",
        "height": 193,
        "width": 167,
        "color": 2
      },
      "id": "23fac3a8-a220-40a5-8d3d-4a3013b0f1da",
      "name": "Sticky Note2",
      "type": "n8n-nodes-base.stickyNote",
      "typeVersion": 1,
      "position": [
        940,
        820
      ]
    },
    {
      "parameters": {
        "content": "**Memory allows the agent to access previous parts of the chat**\n",
        "height": 244,
        "color": 5
      },
      "id": "08397bde-06e4-4bff-b130-cbc4408a0ecc",
      "name": "Sticky Note3",
      "type": "n8n-nodes-base.stickyNote",
      "typeVersion": 1,
      "position": [
        1200,
        360
      ]
    },
    {
      "parameters": {
        "content": "**The agent can use the Wikipedia tool to access articles from Wikipedia**",
        "height": 238,
        "color": 5
      },
      "id": "a53ff4f2-9d06-4166-9ad6-760cd8fe4a54",
      "name": "Sticky Note4",
      "type": "n8n-nodes-base.stickyNote",
      "typeVersion": 1,
      "position": [
        1460,
        240
      ]
    },
    {
      "parameters": {
        "rules": {
          "values": [
            {
              "conditions": {
                "options": {
                  "caseSensitive": false,
                  "leftValue": "",
                  "typeValidation": "strict"
                },
                "conditions": [
                  {
                    "leftValue": "={{ $json.chatInput }}",
                    "rightValue": "agent",
                    "operator": {
                      "type": "string",
                      "operation": "contains"
                    }
                  }
                ],
                "combinator": "and"
              }
            },
            {
              "conditions": {
                "options": {
                  "caseSensitive": false,
                  "leftValue": "",
                  "typeValidation": "strict"
                },
                "conditions": [
                  {
                    "id": "248f4a34-89c1-4d1e-867a-daa024c8635a",
                    "leftValue": "={{ $json.chatInput }}",
                    "rightValue": "chain",
                    "operator": {
                      "type": "string",
                      "operation": "contains"
                    }
                  }
                ],
                "combinator": "and"
              }
            }
          ]
        },
        "options": {
          "ignoreCase": true
        }
      },
      "id": "ab2bff8d-e914-421d-9aa3-9d0ad815cea6",
      "name": "Check user input for \"chain\" or \"agent\"",
      "type": "n8n-nodes-base.switch",
      "typeVersion": 3,
      "position": [
        740,
        420
      ]
    },
    {
      "parameters": {
        "content": "## Next steps\n\nLearn more about [Advanced AI in n8n](https://docs.n8n.io/advanced-ai/)"
      },
      "id": "f077f8e6-789a-4db1-8402-fb173c296017",
      "name": "Sticky Note5",
      "type": "n8n-nodes-base.stickyNote",
      "typeVersion": 1,
      "position": [
        1560,
        840
      ]
    }
  ],
  "pinData": {},
  "connections": {
    "Chat Trigger": {
      "main": [
        [
          {
            "node": "Check user input for \"chain\" or \"agent\"",
            "type": "main",
            "index": 0
          }
        ]
      ]
    },
    "OpenAI Chat Model": {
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
    "OpenAI Chat Model1": {
      "ai\_languageModel": [
        [
          {
            "node": "Basic LLM Chain",
            "type": "ai\_languageModel",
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
    "Wikipedia": {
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
    "Check user input for \"chain\" or \"agent\"": {
      "main": [
        [
          {
            "node": "AI Agent",
            "type": "main",
            "index": 0
          }
        ],
        [
          {
            "node": "Basic LLM Chain",
            "type": "main",
            "index": 0
          }
        ]
      ]
    }
  },
  "active": false,
  "settings": {
    "executionOrder": "v1"
  },
  "versionId": "59784a0f-0601-4456-b48d-9a191e203461",
  "meta": {
    "templateCredsSetupCompleted": true,
    "instanceId": "cb484ba7b742928a2048bf8829668bed5b5ad9787579adea888f05980292a4a7"
  },
  "id": "qK43vJw6dRZkXo6h",
  "tags": [
    {
      "createdAt": "2021-06-25T07:47:07.640Z",
      "updatedAt": "2021-06-25T07:47:07.640Z",
      "id": "1",
      "name": "docs"
    },
    {
      "createdAt": "2023-02-22T12:06:03.372Z",
      "updatedAt": "2023-02-22T12:06:03.372Z",
      "id": "63",
      "name": "createdBy:Debs"
    }
  ]
}
```


## 关键特性 <a id="key-features"></a>

该工作流使用了：

* [Chat Trigger](/integrations/builtin/core-nodes/n8n-nodes-langchain-chattrigger/)：启动工作流并响应用户的聊天交互。该节点提供了一个可自定义的聊天界面。
* [Switch 节点](/integrations/builtin/core-nodes/n8n-nodes-base-switch/)：根据你在查询中指定的对象，把查询导向智能体或链。如果你说了"agent"，它就发给智能体；如果你说了"chain"，它就发给链。
* [Agent](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-agent/)：Agent 节点与工作流中的其他组件交互，并决定使用哪些工具[^3]。
* [Basic LLM Chain](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-chainllm/)：Basic LLM Chain 节点支持与所连接的 LLM 聊天，但不支持记忆[^4]和工具。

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

* [理解 AI 组件](/build/integrate-ai/understand-ai-components/)
* [链的作用](/build/integrate-ai/understand-ai-components/what-chains-do/)
* [智能体的作用](/build/integrate-ai/understand-ai-components/what-agents-do/)
* [记忆的工作原理](/build/integrate-ai/understand-ai-components/how-memory-works/)
* [工具的工作原理](/build/integrate-ai/understand-ai-components/how-tools-work/)
* [用向量存储和检索数据](/build/integrate-ai/understand-ai-components/store-and-search-data-with-vectors/)
* [检索相关上下文](/build/integrate-ai/understand-ai-components/retrieve-relevant-context/)

[^1]: AI 智能体（AI agent）是能够响应请求、做出决策并替用户完成真实任务的人工智能系统。它们使用大语言模型（LLM）来理解用户输入，并利用手头可用的信息和资源决定如何最优地处理请求。

[^2]: AI 链（chain）让你以一系列组件调用与 LLM 及其他资源交互。n8n 中的 AI 链不使用持久化记忆，因此无法引用先前的上下文（这种需求请用 AI 智能体）。

[^3]: 在 AI 语境中，工具（tool）是 AI 在响应请求时可以调用的附加资源，用于获取特定信息或功能。AI 模型可以借助工具与外部系统交互，或完成特定且聚焦的任务。

[^4]: 在 AI 语境中，记忆（memory）让 AI 工具在多次交互之间保留消息上下文。这样一来，例如你可以与 AI 智能体持续对话，而不必在每条消息里都重复之前的上下文。在 n8n 中，AI 智能体节点可以使用记忆，AI 链则不行。

