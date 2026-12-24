---
title: "管理工作流"
description: "在 n8n OEM 部署中，跨多个用户或组织管理工作流的模式。"
---


在 n8n OEM 部署中，跨多个用户或组织管理工作流的模式。

:::note
**需要 OEM 协议**

以 OEM 方式部署 n8n 需要与 n8n 单独签署商业协议。了解更多信息请[联系 n8n](mailto:license@n8n.io)。
:::

管理横跨多个团队或组织的 n8n OEM 部署时，你很可能需要为多个用户运行相同（或相似）的工作流。有两种可选方案：

| 方案                                                                  | 优点                                                               | 缺点                                           |
| --------------------------------------------------------------------- | ------------------------------------------------------------------ | ---------------------------------------------- |
| 为每个用户创建一个工作流                                              | 工作流的启动方式不受限制（可使用任意触发器）                       | 需要管理多个工作流。                           |
| 只创建一个工作流，在执行时传入该用户的凭据                            | 工作流管理更简单（只需修改一个工作流）。                           | 要运行工作流，你的产品必须调用它               |

:::caution
本文引用的 API 可能随时变更。每次版本升级时，请务必确认这些功能仍然可用。
:::

## 每个用户一个工作流 <a id="workflow-per-user"></a>

大致需要三个步骤：

* 获取每个用户的凭据，以及该工作流可能需要的其他参数。
* 为该用户创建 [n8n 凭据](#user-content-fn-1)[^1]。
* 创建工作流。

### 1. 获取用户凭据 <a id="id-1-obtain-user-credentials"></a>

这一步你需要收集该用户需要进行身份认证的所有节点/服务的凭据，以及该工作流所需的任何额外参数。需要哪些凭据和参数取决于你的工作流以及你要做的事情。

### 2. 创建用户凭据 <a id="id-2-create-user-credentials"></a>

拿到所有相关凭据信息后，就可以在 n8n 中创建相应的服务凭据。可以通过 Editor UI 或 API 调用来完成。

#### 使用 Editor UI <a id="using-the-editor-ui"></a>

1. 在菜单中选择 **Credentials** > **New**。
2. 在下拉框中选择要创建的**凭据类型（credential type）**，例如 *Airtable*。![新建凭据下拉框](/img/YWxzLnBuZw-create_new_credentials.png)
3. 在 **Create New Credentials** 对话框中，输入该用户的相应凭据信息，并选择可以访问这些凭据的节点。![新建凭据对话框](/img/WxzMi5wbmc-create_new_credentials2.png)
4. 点击 **Create** 完成并保存。

#### 使用 API <a id="using-the-api"></a>

也可以调用 Editor UI 所用的前端 API 来达到同样效果。API 端点格式为：`https://<n8n-domain>/rest/credentials`。

例如，要创建上文 Editor UI 示例中的凭据，请求为：

```
POST https://<n8n-domain>/rest/credentials
```

请求体如下：

```json
{
   "name":"MyAirtable",
   "type":"airtableApi",
   "nodesAccess":[
      {
         "nodeType":"n8n-nodes-base.airtable"
      }
   ],
   "data":{
      "apiKey":"q12we34r5t67yu"
   }
}
```

响应中会包含新凭据的 ID，你在为该用户创建工作流时会用到它：

```json
{
   "data":{
      "name":"MyAirtable",
      "type":"airtableApi",
      "data":{
         "apiKey":"q12we34r5t67yu"
      },
      "nodesAccess":[
         {
            "nodeType":"n8n-nodes-base.airtable",
            "date":"2021-09-10T07:41:27.770Z"
         }
      ],
      "id":"29",
      "createdAt":"2021-09-10T07:41:27.777Z",
      "updatedAt":"2021-09-10T07:41:27.777Z"
   }
}
```

### 3. 创建工作流 <a id="id-3-create-the-workflow"></a>

最佳实践是先做一个"基础"工作流，然后为每个新用户复制一份，并用他们的凭据（及其他细节）进行定制。

你可以通过 Editor UI 或 API 调用来复制并定制模板工作流。

#### 使用 Editor UI <a id="using-the-editor-ui"></a>

1. 在菜单中选择 **Workflows** > **Open**，打开要复制的模板工作流。
2. 选择 **Workflows** > **Duplicate**，为新工作流输入名称并点击 **Save**。![复制工作流](/img/Zsb3cucG5n-duplicate_workflow.png)
3. 更新所有相关节点，让它们使用该用户的凭据（即上文创建的凭据）。
4. **Save** 该工作流，并点击右上角的 **Publish** 发布它。

#### 使用 API <a id="using-the-api"></a>

1. 使用以下端点获取模板工作流的 JSON：`https://<n8n-domain>/rest/workflows/<workflow_id>`

```
GET https://<n8n-domain>/rest/workflows/1012
```

响应中会包含所选工作流的 JSON 数据：

```json
{
  "data": {
    "id": "1012",
    "name": "Nathan's Workflow",
    "active": false,
    "nodes": [
      {
        "parameters": {},
        "name": "Start",
        "type": "n8n-nodes-base.start",
        "typeVersion": 1,
        "position": [
          130,
          640
        ]
      },
      {
        "parameters": {
          "authentication": "headerAuth",
          "url": "https://internal.users.n8n.cloud/webhook/custom-erp",
          "options": {
            "splitIntoItems": true
          },
          "headerParametersUi": {
            "parameter": [
              {
                "name": "unique_id",
                "value": "recLhLYQbzNSFtHNq"
              }
            ]
          }
        },
        "name": "HTTP Request",
        "type": "n8n-nodes-base.httpRequest",
        "typeVersion": 1,
        "position": [
          430,
          300
        ],
        "credentials": {
          "httpHeaderAuth": "beginner_course"
        }
      },
      {
        "parameters": {
          "operation": "append",
          "application": "appKBGQfbm6NfW6bv",
          "table": "processingOrders",
          "options": {}
        },
        "name": "Airtable",
        "type": "n8n-nodes-base.airtable",
        "typeVersion": 1,
        "position": [
          990,
          210
        ],
        "credentials": {
          "airtableApi": "Airtable"
        }
      },
      {
        "parameters": {
          "conditions": {
            "string": [
              {
                "value1": "={{$json[\"orderStatus\"]}}",
                "value2": "processing"
              }
            ]
          }
        },
        "name": "IF",
        "type": "n8n-nodes-base.if",
        "typeVersion": 1,
        "position": [
          630,
          300
        ]
      },
      {
        "parameters": {
          "keepOnlySet": true,
          "values": {
            "number": [
              {
                "name": "=orderId",
                "value": "={{$json[\"orderID\"]}}"
              }
            ],
            "string": [
              {
                "name": "employeeName",
                "value": "={{$json[\"employeeName\"]}}"
              }
            ]
          },
          "options": {}
        },
        "name": "Set",
        "type": "n8n-nodes-base.set",
        "typeVersion": 1,
        "position": [
          800,
          210
        ]
      },
      {
        "parameters": {
          "functionCode": "let totalBooked = items.length;\nlet bookedSum = 0;\n\nfor(let i=0; i < items.length; i++) {\n  bookedSum = bookedSum + items[i].json.orderPrice;\n}\nreturn [{json:{totalBooked, bookedSum}}]\n"
        },
        "name": "Function",
        "type": "n8n-nodes-base.function",
        "typeVersion": 1,
        "position": [
          800,
          400
        ]
      },
      {
        "parameters": {
          "webhookUri": "https://discord.com/api/webhooks/865213348202151968/oD5_WPDQwtr22Vjd_82QP3-_4b_lGhAeM7RynQ8Js5DzyXrQEnj0zeAQIA6fki1JLtXE",
          "text": "=This week we have {{$json[\"totalBooked\"]}} booked orders with a total value of {{$json[\"bookedSum\"]}}. My Unique ID: {{ $(\"HTTP Request\").params.headerParameters.parameters[0].value }}"
        },
        "name": "Discord",
        "type": "n8n-nodes-base.discord",
        "typeVersion": 1,
        "position": [
          1000,
          400
        ]
      },
      {
        "parameters": {
          "triggerTimes": {
            "item": [
              {
                "mode": "everyWeek",
                "hour": 9
              }
            ]
          }
        },
        "name": "Cron",
        "type": "n8n-nodes-base.cron",
        "typeVersion": 1,
        "position": [
          220,
          300
        ]
      }
    ],
    "connections": {
      "HTTP Request": {
        "main": [
          [
            {
              "node": "IF",
              "type": "main",
              "index": 0
            }
          ]
        ]
      },
      "Start": {
        "main": [
          []
        ]
      },
      "IF": {
        "main": [
          [
            {
              "node": "Set",
              "type": "main",
              "index": 0
            }
          ],
          [
            {
              "node": "Function",
              "type": "main",
              "index": 0
            }
          ]
        ]
      },
      "Set": {
        "main": [
          [
            {
              "node": "Airtable",
              "type": "main",
              "index": 0
            }
          ]
        ]
      },
      "Function": {
        "main": [
          [
            {
              "node": "Discord",
              "type": "main",
              "index": 0
            }
          ]
        ]
      },
      "Cron": {
        "main": [
          [
            {
              "node": "HTTP Request",
              "type": "main",
              "index": 0
            }
          ]
        ]
      }
    },
    "createdAt": "2021-07-16T11:15:46.066Z",
    "updatedAt": "2021-07-16T12:05:44.045Z",
    "settings": {},
    "staticData": null,
    "tags": []
  }
}
```

1. 保存返回的 JSON 数据，并为新用户更新其中相关的凭据和字段。
2. 使用更新后的 JSON 作为请求体，在端点 `https://<n8n-domain>/rest/workflows` 创建新工作流：

```
POST https://<n8n-domain>/rest/workflows/
```

响应中会包含新工作流的 ID，下一步会用到。

1. 最后，发布新工作流：

```
PATCH https://<n8n-domain>/rest/workflows/1012
```

并在 JSON 载荷中额外传入 `active` 值：

```json
// ...
"active":true,
"settings": {},
"staticData": null,
"tags": []
```

## 单一工作流 <a id="single-workflow"></a>

实现这种方法需要四个步骤：

* 获取每个用户的凭据，以及该工作流可能需要的其他参数。参见上文[获取用户凭据](#1-obtain-user-credentials)。
* 为该用户创建 n8n 凭据。参见上文[创建用户凭据](#2-create-user-credentials)。
* 创建工作流。
* 按需调用工作流。

### 创建工作流 <a id="create-the-workflow"></a>

这个工作流的细节和范围会因具体用例而有很大差异，但有几点设计要点需要记住：

* 该工作流必须由 [Webhook](/integrations/builtin/core-nodes/n8n-nodes-base-webhook/) 节点触发。
* 传入的 webhook 调用必须包含该用户的凭据以及所需的其他工作流参数。
* 每个需要用到用户凭据的节点都应使用[表达式](/build/work-with-data/expressions-versus-data-nodes/)，让节点的凭据字段读取 webhook 调用中提供的凭据。
* 保存并发布工作流，确保 Webhook 节点选用的是生产环境 URL。更多信息参见 [webhook 节点](/integrations/builtin/core-nodes/n8n-nodes-base-webhook/)。

### 调用工作流 <a id="call-the-workflow"></a>

对每个新用户（或按需对任何已有用户），调用定义为工作流触发器的 webhook，并提供必要的凭据（及其他工作流参数）。

## 相关资源

* [以 OEM 集成方式部署](/deploy/host-n8n/deploy-as-an-oem-integration/)
* [前提条件](/deploy/host-n8n/deploy-as-an-oem-integration/prerequisites/)
* [设置令牌交换](/deploy/host-n8n/deploy-as-an-oem-integration/set-up-token-exchange/)

[^1]: 在 n8n 中，凭据存储用于连接特定应用和服务的认证信息。用你的认证信息（用户名和密码、API 密钥、OAuth 密钥等）创建凭据后，就可以使用相应的应用节点与服务交互。
