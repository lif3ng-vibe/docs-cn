---
title: "Home Assistant"
---


了解如何在 n8n 中使用 Home Assistant 节点。参考技术文档，把 Home Assistant 节点集成到你的工作流中。

用 Home Assistant 节点自动化 Home Assistant 中的工作，并把 Home Assistant 与其他应用集成。n8n 内置支持丰富的 Home Assistant 功能，包括获取、创建和检查摄像头代理（camera proxy）、配置、日志、服务和模板。

本页列出 Home Assistant 节点支持的操作，并提供更多资源的链接。

:::note
**凭据**

身份验证的设置指引参见 [Home Assistant 凭据](/integrations/builtin/credentials/homeassistant/)。
:::

:::note
**此节点可用作 AI 工具**

此节点可用于增强 AI 智能体的能力。以这种方式使用时，许多参数可以自动设置，或根据 AI 提供的信息设置——更多信息参见 [AI 工具参数文档](/build/integrate-ai/ai-examples/use-ai-for-parameters/)。
:::

## 操作 <a id="operations"></a>

* Camera Proxy
  * Get the camera screenshot
* Config
  * Get the configuration
  * Check the configuration
* Event
  * Create an event
  * Get all events
* Log
  * Get a log for a specific entity
  * Get all logs
* Service
  * Call a service within a specific domain
  * Get all services
* State
  * Create a new record, or update the current one if it already exists (upsert)
  * Get a state for a specific entity
  * Get all states
* Template
  * Create a template

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Home Assistant 节点的集成模板](https://n8n.io/integrations/home-assistant)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Home Assistant 的文档](https://developers.home-assistant.io/docs/api/rest/)。
