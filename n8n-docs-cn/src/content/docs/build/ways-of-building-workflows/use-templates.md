---
title: "使用模板"
description: "使用工作流模板"
---


使用工作流模板

创建新工作流时，你可以选择从空白工作流开始，还是使用现有模板[^1]。

模板能提供：

* 起步帮助：n8n 可能已经有现成的模板，正好满足你的需求。
* 你能构建什么的示例
* 创建自有工作流的最佳实践

## 访问模板 <a id="access-templates"></a>

选择 <img src="/img/F0ZXMucG5n-templates.png" alt="查看模板图标" data-size="line"> **模板**（Templates）即可打开模板库。

如果你使用的是 n8n 官方模板库，这里会带你浏览 [n8n 网站上的工作流](https://n8n.io/workflows/)。如果你使用的是组织提供的自定义模板库，则可以在应用内搜索和浏览模板。

## 把你的工作流添加到 n8n 模板库 <a id="add-your-workflow-to-the-n8n-library"></a>

要在模板库中分享你自己的工作流，请按照[创建工作流模板](/img/bXBsYXRlcw-create-templates.png)操作。该指南涵盖质量要求、测试、文档，以及通过 Creator Dashboard 提交的流程。

## 自托管 n8n：使用你自己的模板库 <a id="self-hosted-n8n-use-your-own-library"></a>

在环境变量中，把 `N8N_TEMPLATES_HOST` 设置为你的 API 的基础 URL。

#### 端点 <a id="endpoints"></a>

你的 API 必须提供与 n8n 相同的端点和数据结构。

这些端点是：

| Method | Path                          | Purpose                                      |
| ------ | ----------------------------- | -------------------------------------------- |
| GET    | `/templates/workflows/<id>`   | 获取用于预览/浏览的模板元数据 |
| GET    | `/workflows/templates/<id>`   | 获取要导入画布的工作流数据    |
| GET    | `/templates/search`           | 搜索工作流模板                |
| GET    | `/templates/collections/<id>` | 获取特定的模板集合           |
| GET    | `/templates/collections`      | 列出所有模板集合                |
| GET    | `/templates/categories`       | 列出所有模板分类                 |
| GET    | `/health`                     | 健康检查端点                        |

:::caution
**关键：需要两种不同的响应格式**

两个工作流端点要求**不同的响应格式**：

* **`/templates/workflows/{id}`**：返回模板本身，其中工作流包含在 `workflow` 键内
* **`/workflows/templates/{id}`**：返回模板所包含的工作流

详情请参见下方的模式（Schema）。
:::

#### 查询参数 <a id="query-parameters"></a>

`/templates/search` 端点接受以下查询参数：

| Parameter  | Type                                         | Description                                      |
| ---------- | -------------------------------------------- | ------------------------------------------------ |
| `page`     | integer                                      | 要返回的结果页码                    |
| `rows`     | integer                                      | 每页返回的最大结果数 |
| `category` | comma-separated list of strings (categories) | 要检索的分类                  |
| `search`   | string                                       | 搜索查询                                 |

`/templates/collections` 端点接受以下查询参数：

| Parameter  | Type                                         | Description                     |
| ---------- | -------------------------------------------- | ------------------------------- |
| `category` | comma-separated list of strings (categories) | 要检索的分类 |
| `search`   | string                                       | 搜索查询                |

#### 模式 <a id="schemas"></a>

两个工作流端点的关键区别：

```json
// GET /templates/workflows/{id} returns (wrapped):
{
  "workflow": {
    "id": 123,
    "name": "...",
    "totalViews": 1000,
    // ... see full workflow item schema below
    "workflow": {    // actual workflow definition
      "nodes": [...],
      "connections": {}
    }
  }
}

// GET /workflows/templates/{id} returns (flat):
{
  "id": 123,
  "name": "...",
  "workflow": {      // actual workflow definition
    "nodes": [...],
    "connections": {}
  }
}
```

响应对象的详细模式：

<details>

<summary>查看 <code>workflow</code> 条目数据模式</summary>

由 `/templates/workflows/{id}` 端点使用（包裹在 `workflow` 键内）。

这个模式描述的是用于在搜索/浏览 UI 中展示模板的模板元数据。它包含一个嵌套的 `workflow` 属性，其中才是真正可导入的工作流定义。

```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "title": "Generated schema for Root",
  "type": "object",
  "properties": {
    "id": {
      "type": "number"
    },
    "name": {
      "type": "string"
    },
    "totalViews": {
      "type": "number"
    },
    "price": {},
    "purchaseUrl": {},
    "recentViews": {
      "type": "number"
    },
    "createdAt": {
      "type": "string"
    },
    "user": {
      "type": "object",
      "properties": {
        "username": {
          "type": "string"
        },
        "verified": {
          "type": "boolean"
        }
      },
      "required": [
        "username",
        "verified"
      ]
    },
    "nodes": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "id": {
            "type": "number"
          },
          "icon": {
            "type": "string"
          },
          "name": {
            "type": "string"
          },
          "codex": {
            "type": "object",
            "properties": {
              "data": {
                "type": "object",
                "properties": {
                  "details": {
                    "type": "string"
                  },
                  "resources": {
                    "type": "object",
                    "properties": {
                      "generic": {
                        "type": "array",
                        "items": {
                          "type": "object",
                          "properties": {
                            "url": {
                              "type": "string"
                            },
                            "icon": {
                              "type": "string"
                            },
                            "label": {
                              "type": "string"
                            }
                          },
                          "required": [
                            "url",
                            "label"
                          ]
                        }
                      },
                      "primaryDocumentation": {
                        "type": "array",
                        "items": {
                          "type": "object",
                          "properties": {
                            "url": {
                              "type": "string"
                            }
                          },
                          "required": [
                            "url"
                          ]
                        }
                      }
                    },
                    "required": [
                      "primaryDocumentation"
                    ]
                  },
                  "categories": {
                    "type": "array",
                    "items": {
                      "type": "string"
                    }
                  },
                  "nodeVersion": {
                    "type": "string"
                  },
                  "codexVersion": {
                    "type": "string"
                  }
                },
                "required": [
                  "categories"
                ]
              }
            }
          },
          "group": {
            "type": "string"
          },
          "defaults": {
            "type": "object",
            "properties": {
              "name": {
                "type": "string"
              },
              "color": {
                "type": "string"
              }
            },
            "required": [
              "name"
            ]
          },
          "iconData": {
            "type": "object",
            "properties": {
              "icon": {
                "type": "string"
              },
              "type": {
                "type": "string"
              },
              "fileBuffer": {
                "type": "string"
              }
            },
            "required": [
              "type"
            ]
          },
          "displayName": {
            "type": "string"
          },
          "typeVersion": {
            "type": "number"
          },
          "nodeCategories": {
            "type": "array",
            "items": {
              "type": "object",
              "properties": {
                "id": {
                  "type": "number"
                },
                "name": {
                  "type": "string"
                }
              },
              "required": [
                "id",
                "name"
              ]
            }
          }
        },
        "required": [
          "id",
          "icon",
          "name",
          "codex",
          "group",
          "defaults",
          "iconData",
          "displayName",
          "typeVersion"
        ]
      }
    },
    "description": {
      "type": "string"
    },
    "image": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "id": {
            "type": "number"
          },
          "url": {
            "type": "string"
          }
        }
      }
    },
    "categories": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "id": {
            "type": "number"
          },
          "name": {
            "type": "string"
          }
        }
      }
    },
    "workflowInfo": {
      "type": "object",
      "properties": {
        "nodeCount": {
          "type": "number"
        },
        "nodeTypes": {
          "type": "object"
        }
      }
    },
    "workflow": {
      "type": "object",
      "properties": {
        "nodes": {
          "type": "array"
        },
        "connections": {
          "type": "object"
        },
        "settings": {
          "type": "object"
        },
        "pinData": {
          "type": "object"
        }
      },
      "required": [
        "nodes",
        "connections"
      ]
    }
  },
  "required": [
    "id",
    "name",
    "totalViews",
    "createdAt",
    "user",
    "nodes",
    "workflow"
  ]
}
```

</details>

<details>

<summary>查看 <code>category</code> 条目数据模式</summary>

```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "type": "object",
  "properties": {
    "id": {
      "type": "number"
    },
    "name": {
      "type": "string"
    }
  },
  "required": [
    "id",
    "name"
  ]
}
```

</details>

<details>

<summary>查看 <code>collection</code> 条目数据模式</summary>

```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "type": "object",
  "properties": {
    "id": {
      "type": "number"
    },
    "rank": {
      "type": "number"
    },
    "name": {
      "type": "string"
    },
    "totalViews": {},
    "createdAt": {
      "type": "string"
    },
    "workflows": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "id": {
            "type": "number"
          }
        },
        "required": [
          "id"
        ]
      }
    },
    "nodes": {
      "type": "array",
      "items": {}
    }
  },
  "required": [
    "id",
    "rank",
    "name",
    "totalViews",
    "createdAt",
    "workflows",
    "nodes"
  ]
}
```

</details>

你还可以交互式地探索 n8n 的 API 端点：

<https://api.n8n.io/templates/categories> <https://api.n8n.io/templates/collections> <https://api.n8n.io/templates/search> <https://api.n8n.io/health>

如需更多支持，可以[联系我们](mailto:help@n8n.io)。

## 相关资源

* [构建工作流的方式](/build/ways-of-building-workflows/)
* [使用 n8n Assistant](/build/ways-of-building-workflows/n8n-assistant/)
* [使用 n8n MCP 服务器](/build/ways-of-building-workflows/connect-to-n8n-mcp-server/)
* [使用 Ask n8n AI](/build/ways-of-building-workflows/use-the-ai-assistant/)
* [使用 Chat Hub](/build/ways-of-building-workflows/chat-hub/)

[^1]: n8n 模板是由 n8n 和社区成员预先构建好的工作流，你可以将其导入自己的 n8n 实例。使用模板时，你可能需要填入凭据，并根据需要调整配置。
