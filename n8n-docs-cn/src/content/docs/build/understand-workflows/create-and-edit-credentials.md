---
title: "创建与编辑凭据"
description: "创建和编辑凭据。"
---


创建和编辑凭据。

凭据（credential）是安全存放的身份验证信息，用于把 n8n 工作流连接到 API 或数据库等外部服务。

:::note
在 n8n Cloud 上，受支持的 AI 模型和服务根本不需要凭据：在节点上选择 **Use Gateway credits**，即可用[网关额度](/build/understand-workflows/use-gateway-credits/)运行，而不必使用你自己的 API key。
:::

## 创建凭据 <a id="create-a-credential"></a>

1. 选择侧边菜单左上角的 <img src="/img/dG9uLnBuZw-universal-resource-button.png" alt="通用创建资源图标" data-size="line"> **Create** 按钮。然后选择凭据。
2. 如果你的 n8n 实例支持项目[^1]，你还需要选择在个人空间还是你有权访问的某个项目中创建凭据。如果你用的是社区版，凭据会创建在个人空间里。
3. 选择你想连接的应用或服务。

另一种方式：

1. 在 **Overview** 页面或某个具体项目中，选择右上角的 <img src="/img/dG9uLnBuZw-universal-resource-button.png" alt="通用创建资源图标" data-size="line"> **Create** 按钮。然后选择 Credential。
2. 如果你是在 **Overview** 页面操作，凭据会创建在你的个人空间里。如果你是在某个项目内操作，凭据会创建在那个项目里。
3. 选择你想连接的应用或服务。

你也可以在工作流编辑器中编辑节点时，从凭据下拉框里创建新凭据。

进入凭据弹窗后，填写你的服务所要求的详情。操作指引参见[凭据库](/integrations/builtin/credentials/)中该服务的页面。

保存凭据时，n8n 会测试它以确认可用。

:::note
**凭据命名**

n8n 默认把新凭据命名为“*节点名称* account”。你可以点击名称重命名，与重命名节点的方式相同。建议用能识别应用或服务、类型和用途的名称来命名凭据。统一的命名规范让凭据更容易追踪和识别。
:::

## 选择凭据类型 <a id="choose-a-credential-type"></a>

创建或编辑 OAuth 凭据时，你要选择一种**凭据类型**（Credential type）：

* **固定凭据（Fixed credential）**：无论谁运行工作流，都使用同一个凭据。这是默认的凭据行为。
* **终端用户凭据（End-user credential）**：运行时使用每个用户自己的凭据，且只有该用户能查看和使用。

终端用户凭据让工作流以触发者的凭据运行，并把每个用户的数据仅保留给其本人。**固定凭据**与**终端用户凭据**之间的选择项只出现在 n8n Cloud Enterprise 和自托管 Enterprise 的 OAuth 凭据上。如何配置请参见[终端用户凭据](/administer/manage-credentials/end-user-credentials/)。

## 允许的 HTTP 请求域名 <a id="allowed-http-request-domains"></a>

许多面向 Web 的 API 和服务的 n8n 凭据上都有 **Allowed HTTP Request Domains** 字段。它控制在 **HTTP Request** 节点中选择该凭据时，允许对哪些域名使用它。当凭据被用于它自己的专用节点时，此字段不起作用。

该字段有三个选项：

* **All**：凭据可对任何 URL 使用。
* **Specific Domains**：限制为特定域名（提供逗号分隔的列表，如 `httpbin.org, api.github.com`）
* **None**：完全禁止在 **HTTP Request** 节点中使用该凭据。

这个字段可以防止凭据被滥用，例如把凭据发送到预期域名之外的 URL。

## 凭据中的表达式 <a id="expressions-in-credentials"></a>

你可以使用表达式[^2]在工作流运行时动态设置凭据：

1. 在工作流中找到包含凭据的数据路径。具体取决于你数据里的参数名。请确保在你到达需要它的节点时，包含凭据的数据在工作流中可用。
2. 创建凭据时，把鼠标悬停在你想使用表达式的字段上。
3. 打开 **Expression** 开关。
4. 输入你的表达式。

### 示例工作流 <a id="example-workflow"></a>

**可导入的工作流模板**：[在 n8n 模板库查看](https://raw.githubusercontent.com/n8n-io/n8n-docs/refs/heads/main/docs/_workflows/credentials/dynamic_credentials_using_expressions.json)，或复制下方 JSON 后在 n8n 画布粘贴导入：

```json
{
  "name": "Dynamic credentials using expressions",
  "nodes": [
    {
      "parameters": {
        "path": "da4071f2-7550-4dae-aa48-8bced4291643",
        "formTitle": "Test dynamic credentials",
        "formDescription": "This form is for testing an n8n workflow that demonstrates setting credentials with expressions.",
        "formFields": {
          "values": [
            {
              "fieldLabel": "Enter your NASA API key",
              "requiredField": true
            }
          ]
        },
        "responseMode": "responseNode"
      },
      "id": "cc6f2b1e-0ed0-4d22-8a44-d7223ba283b4",
      "name": "n8n Form Trigger",
      "type": "n8n-nodes-base.formTrigger",
      "typeVersion": 2,
      "position": [
        560,
        520
      ],
      "webhookId": "da4071f2-7550-4dae-aa48-8bced4291643"
    },
    {
      "parameters": {
        "additionalFields": {}
      },
      "id": "ef336bae-3d4f-419c-ab5c-b9f0de89f170",
      "name": "NASA",
      "type": "n8n-nodes-base.nasa",
      "typeVersion": 1,
      "position": [
        900,
        520
      ],
      "credentials": {
        "nasaApi": {
          "id": "QDDBOZOD6k3ijL5t",
          "name": "NASA account"
        }
      }
    },
    {
      "parameters": {
        "respondWith": "redirect",
        "redirectURL": "={{ $json.url }}",
        "options": {}
      },
      "id": "143bcdb6-aca0-4dd8-9204-9777271cd230",
      "name": "Respond to Webhook",
      "type": "n8n-nodes-base.respondToWebhook",
      "typeVersion": 1,
      "position": [
        1220,
        520
      ]
    },
    {
      "parameters": {
        "content": "This workflow shows how to set credentials dynamically using expressions.\n\n\nFirst, set up your NASA credential: \n\n1. Create a new NASA credential.\n1. Hover over **API Key**.\n1. Toggle **Expression** on.\n1. In the **API Key** field, enter `{{ $json[\"Enter your NASA API key\"] }}`.\n\n\nThen, test the workflow:\n\n1. Get an [API key from NASA](https://api.nasa.gov/)\n2. Select **Execute workflow**\n3. Enter your key using the form.\n4. The workflow runs and sends you to the NASA picture of the day.\n\n\nFor more information on expressions, refer to [n8n documentation | Expressions](https://docs.n8n.io/code/expressions/).",
        "height": 564,
        "width": 322,
        "color": 4
      },
      "id": "0a0dee23-fa16-4f09-b5e0-856f47fb53d0",
      "name": "Sticky Note",
      "type": "n8n-nodes-base.stickyNote",
      "typeVersion": 1,
      "position": [
        120,
        140
      ]
    },
    {
      "parameters": {
        "content": "User submits an API key using the form",
        "height": 319
      },
      "id": "dd766e32-334d-4e46-9daa-7800b134a3a5",
      "name": "Sticky Note1",
      "type": "n8n-nodes-base.stickyNote",
      "typeVersion": 1,
      "position": [
        500,
        380
      ]
    },
    {
      "parameters": {
        "content": "The workflow passes the key to the NASA node. You can reference the value using the expression `$json[\"Enter your NASA API key\"]`. This is also available to the node credential. ",
        "height": 319,
        "color": 5
      },
      "id": "3d8f02e6-e029-41dc-89ad-0f5cffe09348",
      "name": "Sticky Note2",
      "type": "n8n-nodes-base.stickyNote",
      "typeVersion": 1,
      "position": [
        820,
        380
      ]
    },
    {
      "parameters": {
        "content": "The Respond to Webhook node controls the form response (in this example, redirecting the user to an image)",
        "height": 319
      },
      "id": "096eb6ab-c276-4687-9dc0-50e16a8f709a",
      "name": "Sticky Note3",
      "type": "n8n-nodes-base.stickyNote",
      "typeVersion": 1,
      "position": [
        1140,
        380
      ]
    }
  ],
  "pinData": {},
  "connections": {
    "n8n Form Trigger": {
      "main": [
        [
          {
            "node": "NASA",
            "type": "main",
            "index": 0
          }
        ]
      ]
    },
    "NASA": {
      "main": [
        [
          {
            "node": "Respond to Webhook",
            "type": "main",
            "index": 0
          }
        ]
      ]
    }
  }
}
```


#### 使用示例 <a id="using-the-example"></a>

把模板加载进你的 n8n 实例：

1. 下载工作流 JSON 文件。
2. 在你的 n8n 实例中新建一个工作流。
3. 粘贴 JSON 内容，或选择 **Workflow menu** <img src="/img/50YWwucG5n-three-dots-horizontal.png" alt="工作流菜单图标" data-size="line"> > **Import JSON**。

示例工作流用便签来引导你：

* 黄色：说明与信息。
* 绿色：运行工作流的操作指引。
* 橙色：你需要改动某些内容工作流才能正常运行。
* 蓝色：提醒你注意示例的关键特性。

## 相关资源

* [理解工作流](/build/understand-workflows/)
* [创建并运行工作流](/build/understand-workflows/create-and-run-workflows/)
* [保存与发布工作流](/build/understand-workflows/save-and-publish-workflows/)
* [使用网关额度](/build/understand-workflows/use-gateway-credits/)
* [工作流组件](/build/understand-workflows/workflow-components/)
* [理解执行](/build/understand-workflows/understand-executions/)

[^1]: n8n 项目让你可以把工作流、变量和凭据拆分到不同的组里，方便管理。项目通过共享和隔离相关资源，让团队协作更轻松。

[^2]: 在 n8n 中，表达式让你可以通过执行 JavaScript 代码来动态填充节点参数。你不必提供静态值，而是可以用 n8n 表达式语法，基于来自先前节点、其他工作流或 n8n 环境的数据来定义值。

