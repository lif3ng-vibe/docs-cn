---
title: "Trello 凭据"
---


Trello 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Trello 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Trello](/integrations/builtin/app-nodes/n8n-nodes-base-trello/)
* [Trello Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-trellotrigger/)

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API key

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Trello 的 API 文档](https://developer.atlassian.com/cloud/trello/guides/rest-api/api-introduction/)。

## 使用 API key <a id="using-api-key"></a>

配置此凭据需要一个 [Trello](https://trello.com/) 账户，以及：

* **API Key**
* **API Token**

同时生成 API Key 和 API Token 的方法是创建一个 Trello Power-Up：

1. 打开 Trello 的 [Power-Up Admin Portal](https://trello.com/power-ups/admin)。
2. 选择 **New**。
3. 为你的 Power-Up 输入 **Name**，例如 `n8n integration`。
4. 选择 Power-Up 应有权访问的 **Workspace**。
5. **iframe connector URL** 保持空白。
6. 填写合适的联系方式。
7. 选择 **Create**。
8. 此时应该会打开 Power-Up 的 **API Key** 页面（如果没有，手动打开该页面）。
9. 选择 **Generate a new API Key**。
10. 从 Trello 复制 **API key**，填入你的 n8n 凭据。
11. 在你的 Trello API key 页面，填入你的 n8n 基础 URL 作为 **Allowed origin**。
12. 在 **Capabilities** 中务必勾选必要的选项。
13. 选择 Trello **API Key** 旁边的 **Token** 链接。
14. 在提示出现时选择 **Allow**，授予所请求的全部权限。
15. 复制 Trello 的 **Token**，作为 n8n 的 **API Token** 填入。

API key 和 token 的更多信息参见 Trello 的 [API Introduction](https://developer.atlassian.com/cloud/trello/guides/rest-api/api-introduction/#api-introduction)。创建 Power-Up 的更多信息参见 Trello 的 [Power-Up Admin Portal](https://developer.atlassian.com/cloud/trello/guides/power-ups/managing-apps/)。
