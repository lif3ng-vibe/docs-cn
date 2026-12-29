---
title: "配置自定义工作流模板库"
description: "为你的自托管 n8n 实例搭建自定义工作流模板库。"
---


为你的自托管 n8n 实例搭建自定义工作流模板库。

n8n 提供了一个工作流模板库[^1]。自托管 n8n 时，你可以：

* 继续使用 n8n 的工作流模板库（这是默认行为）
* 禁用工作流模板
* 创建你自己的工作流模板库

## 禁用工作流模板 <a id="disable-workflow-templates"></a>

在环境变量中把 `N8N_TEMPLATES_ENABLED` 设为 false。

## 使用你自己的工作流模板库 <a id="use-your-own-workflow-templates-library"></a>

在环境变量中把 `N8N_TEMPLATES_HOST` 设为你的 API 的基础 URL。

#### 端点 <a id="endpoints"></a>

你的 API 必须提供与 n8n 相同的端点和数据结构。

端点如下：

| Method | Path                          | Purpose                                      |
| ------ | ----------------------------- | -------------------------------------------- |
| GET    | `/templates/workflows/<id>`   | 获取用于预览/浏览的模板元数据 |
| GET    | `/workflows/templates/<id>`   | 获取可导入画布的工作流数据 |
| GET    | `/templates/search`           | 搜索工作流模板                |
| GET    | `/templates/collections/<id>` | 获取特定的模板合集           |
| GET    | `/templates/collections`      | 列出所有模板合集                |
| GET    | `/templates/categories`       | 列出所有模板分类                 |
| GET    | `/health`                     | 健康检查端点                        |

:::caution
**关键：需要两种不同的响应格式**

两个工作流端点要求**不同的响应格式**：

* **`/templates/workflows/{id}`**：返回模板本身，工作流包含在 `workflow` 键中
* **`/workflows/templates/{id}`**：返回模板所包含的工作流

详情参见下文的数据结构。
:::

#### 查询参数 <a id="query-parameters"></a>

`/templates/search` 端点接受以下查询参数：

| Parameter  | Type                                         | Description                                      |
| ---------- | -------------------------------------------- | ------------------------------------------------ |
| `page`     | integer                                      | 要返回的结果页码                    |
| `rows`     | integer                                      | 每页返回的最大结果数 |
| `category` | comma-separated list of strings (categories) | 要搜索的分类                  |
| `search`   | string                                       | 搜索关键词                                 |

`/templates/collections` 端点接受以下查询参数：

| Parameter  | Type                                         | Description                     |
| ---------- | -------------------------------------------- | ------------------------------- |
| `category` | comma-separated list of strings (categories) | 要搜索的分类 |
| `search`   | string                                       | 搜索关键词                |

#### 数据结构 <a id="schemas"></a>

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

响应对象的详细结构：

<details>

<summary>查看 <code>workflow</code> 条目数据结构</summary>

由 `/templates/workflows/{id}` 端点使用（包裹在 `workflow` 键中）。

该结构描述在搜索/浏览 UI 中展示模板时使用的模板元数据。它包含一个嵌套的 `workflow` 属性，其中存放实际可导入的工作流定义。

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

<summary>查看 <code>category</code> 条目数据结构</summary>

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

<summary>查看 <code>collection</code> 条目数据结构</summary>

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

## 把你的工作流提交到 n8n 模板库 <a id="add-your-workflows-to-the-n8n-library"></a>

你可以把自己的工作流提交到 n8n 的模板库。

n8n 正在筹备创作者计划，并开发模板市场。这是一个进行中的项目，细节可能随时变化。

如何提交模板和成为创作者，请参阅 [n8n Creator hub](https://www.notion.so/n8n/n8n-Creator-hub-7bd2cbe0fce0449198ecb23ff4a2f76f)。

## 相关资源

* [配置示例](/deploy/host-n8n/configure-n8n/basic-configuration/configuration-examples/)

[^1]: n8n 模板是由 n8n 和社区成员预先构建的工作流，你可以直接导入自己的 n8n 实例。使用模板时，可能需要填入凭据并调整配置以符合你的需求。
