---
title: "Redis"
---


了解如何在 n8n 中使用 Redis 节点。参考技术文档，把 Redis 节点集成到你的工作流中。

用 Redis 节点自动化 Redis 中的工作，并把 Redis 与其他应用集成。n8n 内置支持丰富的 Redis 功能，包括删除键（key）、获取键值、设置键值，以及向 Redis 频道发布消息。

本页列出 Redis 节点支持的操作，并提供更多资源的链接。

:::note
**凭据**

身份验证的设置指引参见 [Redis 凭据](/integrations/builtin/credentials/redis/)。
:::

:::note
**此节点可用作 AI 工具**

此节点可用于增强 AI 智能体的能力。以这种方式使用时，许多参数可以自动设置，或根据 AI 提供的信息设置——更多信息参见 [AI 工具参数文档](/build/integrate-ai/ai-examples/use-ai-for-parameters/)。
:::

## 操作 <a id="operations"></a>

* Delete a key from Redis.
* Get the value of a key from Redis.
* Returns generic information about the Redis instance.
* Atomically increments a key by 1. Creates the key if it doesn't exist.
* Returns all the keys matching a pattern.
* Set the value of a key in Redis.
* Publish message to Redis channel.

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Redis 节点的集成模板](https://n8n.io/integrations/redis)或[搜索全部模板](https://n8n.io/workflows/)
