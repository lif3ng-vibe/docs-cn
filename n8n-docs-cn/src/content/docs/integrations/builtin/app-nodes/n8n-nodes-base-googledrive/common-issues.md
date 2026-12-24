---
title: "常见问题"
---


自动化工作流平台 n8n 中 Google Drive 节点的常见疑问与解决方法文档。包含问题详情和建议的解决方案。

以下是 [Google Drive 节点](/integrations/builtin/app-nodes/n8n-nodes-base-googledrive/)的一些常见错误与问题，以及解决或排查它们的步骤。

## Google 尚未验证此应用 <a id="google-hasnt-verified-this-app"></a>

如果使用 OAuth 身份验证方式，你可能会看到 **Google hasn't verified this app** 警告。要避免它：

* 如果你的应用 **User Type** 为 **Internal**，请从你要用于身份验证的同一账号创建 OAuth 凭据。
* 如果你的应用 **User Type** 为 **External**，你可以把自己的邮箱加入该应用的测试者名单：前往 [**Audience**](https://console.cloud.google.com/auth/audience) 页面，把你登录用的邮箱添加到 **Test users** 列表中。

如果你需要使用由其他账号（开发者或其他第三方）生成的凭据，请按照 [Google Cloud 文档 | 授权错误：Google hasn't verified this app](https://developers.google.com/nest/device-access/reference/errors/authorization#google_hasnt_verified_this_app) 中的说明操作。

## Google Cloud 应用变为未授权状态 <a id="google-cloud-app-becoming-unauthorized"></a>

对于 **Publishing status** 设为 **Testing** 且 **User type** 设为 **External** 的 Google Cloud 应用，同意页面与令牌会在七天后过期。更多信息参见 [Google Cloud Platform Console 帮助 | 设置 OAuth 同意屏幕](https://support.google.com/cloud/answer/10311615?hl=en#zippy=%2Ctesting)。要解决此问题，请在 n8n 凭据弹窗中重新连接该应用。

## Google Drive OAuth 错误 <a id="google-drive-oauth-error"></a>

如果使用 OAuth 身份验证方式，你可能会看到一个错误，提示你无法登录，因为该应用不符合 Google 对应用安全性的要求。

此问题最常见的原因是 Google 的 OAuth 配置与 n8n 之间的 URL 不一致。要避免它，请先检查 Google 错误消息中给出的链接，其中包含所发生错误的具体细节。

如果你是自托管 n8n，请检查用于构造外部 URL 的 n8n 配置项。确认 [`N8N_EDITOR_BASE_URL`](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/deployment/) 和 [`WEBHOOK_URL`](/deploy/host-n8n/configure-n8n/basic-configuration/configuration-examples/configure-webhook-urls-with-reverse-proxy/) 环境变量使用的是完全限定域名。

## 从 Google Drive 获取最近的文件 <a id="get-recent-files-from-google-drive"></a>

要从 Google Drive 检索最近的文件，你需要按修改时间对文件排序。为此，你需要搜索现有文件并获取它们的修改时间。接下来可以对文件排序，找到最近的文件，再用另一个 Google Drive 节点按 ID 定位该文件。

整个流程如下：

1. 在画布上添加 **Google Drive** 节点。
2. 选择 **File/Folder** 资源和 **Search** 操作。
3. 启用 **Return All**，以便遍历所有文件。
4. 把 **What to Search** 过滤条件设为 **Files**。
5. 在 **Options** 中，把 **Fields** 设为 **All**。
6. 将 **Sort** 节点连接到 **Google Drive** 节点的输出。
7. 选择 **Simple** 排序类型。
8. 在 **Fields To Sort By** 部分，输入 `modifiedTime` 作为 **Field Name**。
9. 选择 **Descending** 排序顺序。
10. 将 **Limit** 节点连接到 **Sort** 节点的输出。
11. 把 **Max Items** 设为 **1**，保留最近的文件。
12. 将另一个 **Google Drive** 节点连接到 **Limit** 节点的输出。
13. 选择 **File** 作为 **Resource**，再选择你需要的操作。
14. 在 **File** 选择中，选择 **By ID**。
15. 选择 **Expression**，并输入 `{{ $json.id }}` 作为表达式。

**可导入的工作流模板**：[在 n8n 模板库查看](https://raw.githubusercontent.com/n8n-io/n8n-docs/refs/heads/main/docs/_workflows/integrations/builtin/app-nodes/n8n-nodes-base.googledrive/get-most-recent-file.json)，或复制下方 JSON 后在 n8n 画布粘贴导入：

```json
{
  "meta": {
    "instanceId": "cb484ba7b742928a2048bf8829668bed5b5ad9787579adea888f05980292a4a7"
  },
  "nodes": [
    {
      "parameters": {
        "operation": "download",
        "fileId": {
          "\_\_rl": true,
          "value": "={{ $json.id }}",
          "mode": "id"
        },
        "options": {}
      },
      "id": "45b53bcd-7dcf-4266-8b6e-bfc12008f9e2",
      "name": "Google Drive1",
      "type": "n8n-nodes-base.googleDrive",
      "typeVersion": 3,
      "position": [
        1500,
        300
      ]
    },
    {
      "parameters": {},
      "id": "ba223e7c-4fed-41dd-8c80-2e8fd742629f",
      "name": "When clicking ‘Execute workflow’",
      "type": "n8n-nodes-base.manualTrigger",
      "typeVersion": 1,
      "position": [
        620,
        300
      ]
    },
    {
      "parameters": {
        "resource": "fileFolder",
        "searchMethod": "query",
        "returnAll": true,
        "filter": {
          "whatToSearch": "files"
        },
        "options": {
          "fields": [
            "*"
          ]
        }
      },
      "id": "42799909-16f3-4f0a-9ad9-4dd0375814a0",
      "name": "Google Drive",
      "type": "n8n-nodes-base.googleDrive",
      "typeVersion": 3,
      "position": [
        840,
        300
      ]
    },
    {
      "parameters": {
        "sortFieldsUi": {
          "sortField": [
            {
              "fieldName": "modifiedTime",
              "order": "descending"
            }
          ]
        },
        "options": {}
      },
      "id": "bfb8baa6-1b8c-4540-9ad6-b5d7c3f7521b",
      "name": "Sort",
      "type": "n8n-nodes-base.sort",
      "typeVersion": 1,
      "position": [
        1060,
        300
      ]
    },
    {
      "parameters": {},
      "id": "2883d39a-f7d9-4244-bf7d-b06878678ccc",
      "name": "Limit",
      "type": "n8n-nodes-base.limit",
      "typeVersion": 1,
      "position": [
        1280,
        300
      ]
    }
  ],
  "connections": {
    "When clicking ‘Execute workflow’": {
      "main": [
        [
          {
            "node": "Google Drive",
            "type": "main",
            "index": 0
          }
        ]
      ]
    },
    "Google Drive": {
      "main": [
        [
          {
            "node": "Sort",
            "type": "main",
            "index": 0
          }
        ]
      ]
    },
    "Sort": {
      "main": [
        [
          {
            "node": "Limit",
            "type": "main",
            "index": 0
          }
        ]
      ]
    },
    "Limit": {
      "main": [
        [
          {
            "node": "Google Drive1",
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
