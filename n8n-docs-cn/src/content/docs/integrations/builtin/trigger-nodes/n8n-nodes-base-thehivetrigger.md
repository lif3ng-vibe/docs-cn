---
title: "TheHive Trigger"
---


了解如何在 n8n 中使用 TheHive Trigger 节点。参考技术文档，把 TheHive Trigger 节点集成到你的工作流中。

本页列出 TheHive Trigger 节点可以响应的事件，并提供更多资源的链接。

:::note
**TheHive 与 TheHive 5**

n8n 为 TheHive 提供了两个节点。如果你想使用 TheHive 的 3 或 4 版 API，请使用此节点（TheHive Trigger）。如果你想使用 5 版，请使用 [TheHive 5 Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-thehive5trigger/)。
:::

:::note
**示例与模板**

帮助你上手的用法示例和模板，参见 n8n 的 [TheHive Trigger 集成](https://n8n.io/integrations/thehive-trigger/) 页面。
:::

## 事件 <a id="events"></a>

* Alert
  * Created
  * Deleted
  * Updated
* Case
  * Created
  * Deleted
  * Updated
* Log
  * Created
  * Deleted
  * Updated
* Observable
  * Created
  * Deleted
  * Updated
* Task
  * Created
  * Deleted
  * Updated

## 相关资源 <a id="related-resources"></a>

n8n 为 TheHive 提供了一个应用节点。更多信息参见 [TheHive 节点文档](/integrations/builtin/app-nodes/n8n-nodes-base-thehive/)。

在 n8n 网站上查看[示例工作流和相关内容](https://n8n.io/integrations/thehive-trigger/)。

更多关于该服务的信息，参见 TheHive 的文档：

* TheHive 3 和 4 的 API 文档已不再在线。当前 API 参见 [TheHive 5 API 文档](https://docs.strangebee.com/thehive/api-docs/)。
* [Cortex API 指南](https://docs.strangebee.com/cortex/api/api-guide/)，面向 Cortex——与 TheHive 配合工作的分析引擎。

## 在 TheHive 中配置 Webhook <a id="configure-a-webhook-in-thehive"></a>

要为你的 TheHive 实例配置 Webhook：

1. 从 TheHive Trigger 节点复制测试和生产 Webhook URL。
2. 将以下几行添加到 `application.conf` 文件中，这是 TheHive 的配置文件：

   ```
   notification.webhook.endpoints = [
   	{
   		name: TESTING_WEBHOOK_NAME
   		url: TESTING_WEBHOOK_URL
   		version: 0
   		wsConfig: {}
   		includedTheHiveOrganisations: ["ORGANIZATION_NAME"]
   		excludedTheHiveOrganisations: []
   	},
   	{
   		name: PRODUCTION_WEBHOOK_NAME
   		url: PRODUCTION_WEBHOOK_URL
   		version: 0
   		wsConfig: {}
   		includedTheHiveOrganisations: ["ORGANIZATION_NAME"]
   		excludedTheHiveOrganisations: []
   	}
   ]
   ```
3. 把 `TESTING_WEBHOOK_URL` 和 `PRODUCTION_WEBHOOK_URL` 替换为你在上一步复制的 URL。
4. 把 `TESTING_WEBHOOK_NAME` 和 `PRODUCTION_WEBHOOK_NAME` 替换为你想要的端点名称。
5. 把 `ORGANIZATION_NAME` 替换为你的组织名称。
6. 执行以下 cURL 命令以启用通知：

   ```sh
   curl -XPUT -uTHEHIVE_USERNAME:THEHIVE_PASSWORD -H 'Content-type: application/json' THEHIVE_URL/api/config/organisation/notification -d '
   {
   	"value": [
   		{
   		"delegate": false,
   		"trigger": { "name": "AnyEvent"},
   		"notifier": { "name": "webhook", "endpoint": "TESTING_WEBHOOK_NAME" }
   		},
   		{
   		"delegate": false,
   		"trigger": { "name": "AnyEvent"},
   		"notifier": { "name": "webhook", "endpoint": "PRODUCTION_WEBHOOK_NAME" }
   		}
   	]
   }'
   ```
