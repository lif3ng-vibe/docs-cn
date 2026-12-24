---
title: "选择节点类型"
---


你可以为 n8n 构建两种节点类型：触发器节点和操作节点。

两种类型都提供与外部服务的集成。

## 触发器节点 <a id="trigger-nodes"></a>

[触发器节点](#user-content-fn-1)[^1]启动工作流并提供初始数据。一个工作流可以包含多个触发器节点，但每次执行时只有一个会运行，具体取决于触发事件。

n8n 有三种触发器节点：

| Type    | 说明                                                                                                                                        | Example Nodes                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Webhook | 用于支持 Webhook 的服务的节点。这些节点监听事件并实时触发工作流。                                 | [Zendesk Trigger](https://github.com/n8n-io/n8n/tree/master/packages/nodes-base/nodes/Zendesk), [Telegram Trigger](https://github.com/n8n-io/n8n/tree/master/packages/nodes-base/nodes/Telegram), [Brevo Trigger](https://github.com/n8n-io/n8n/tree/master/packages/nodes-base/nodes/Brevo)                                                                                                                                                                                                      |
| Polling | 用于不支持 Webhook 的服务的节点。这些节点定期检查新数据，检测到更新时触发工作流。 | [Airtable Trigger](https://github.com/n8n-io/n8n/tree/master/packages/nodes-base/nodes/Airtable), [Gmail Trigger](https://github.com/n8n-io/n8n/tree/master/packages/nodes-base/nodes/Google/Gmail), [Google Sheet Trigger](https://github.com/n8n-io/n8n/tree/master/packages/nodes-base/nodes/Google/Sheet), [RssFeed Read Trigger](https://github.com/n8n-io/n8n/tree/master/packages/nodes-base/nodes/RssFeedRead)                                                                            |
| Others  | 处理与 HTTP 请求或轮询无关的实时响应的节点。这包括消息队列节点和基于时间的触发器。   | [AMQP Trigger](https://github.com/n8n-io/n8n/tree/master/packages/nodes-base/nodes/Amqp), [RabbitMQ Trigger](https://github.com/n8n-io/n8n/tree/master/packages/nodes-base/nodes/RabbitMQ), [MQTT Trigger](https://github.com/n8n-io/n8n/tree/master/packages/nodes-base/nodes/MQTT), [Schedule Trigger](https://github.com/n8n-io/n8n/tree/master/packages/nodes-base/nodes/Schedule), [Email Trigger (IMAP)](https://github.com/n8n-io/n8n/tree/master/packages/nodes-base/nodes/EmailReadImap) |

## 操作节点 <a id="action-nodes"></a>

操作节点在工作流中执行操作，包括处理数据，以及在其它系统中触发事件。

## 相关资源

* [规划你的节点](/connect/create-nodes/plan-your-node/)
* [选择节点构建风格](/connect/create-nodes/plan-your-node/choose-a-node-building-style/)
* [节点 UI 设计](/connect/create-nodes/plan-your-node/node-ui-design/)
* [选择节点文件结构](/connect/create-nodes/plan-your-node/choose-node-file-structure/)

[^1]: 触发器节点是一种特殊节点，负责在满足某些条件时执行工作流。所有生产环境的工作流都至少需要一个触发器来决定工作流应在何时运行。
