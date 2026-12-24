---
title: "Jenkins"
---


了解如何在 n8n 中使用 Jenkins 节点。参考技术文档，把 Jenkins 节点集成到你的工作流中。

用 Jenkins 节点自动化 Jenkins 中的工作，并把 Jenkins 与其他应用集成。n8n 内置支持丰富的 Jenkins 功能，包括列出构建、管理实例，以及创建和复制作业（job）。

本页列出 Jenkins 节点支持的操作，并提供更多资源的链接。

:::note
**凭据**

身份验证的设置指引参见 [Jenkins 凭据](/integrations/builtin/credentials/jenkins/)。
:::

:::note
**此节点可用作 AI 工具**

此节点可用于增强 AI 智能体的能力。以这种方式使用时，许多参数可以自动设置，或根据 AI 提供的信息设置——更多信息参见 [AI 工具参数文档](/build/integrate-ai/ai-examples/use-ai-for-parameters/)。
:::

## 操作 <a id="operations"></a>

* Build
  * List Builds
* Instance
  * Cancel quiet down state
  * Put Jenkins in quiet mode, no builds can be started, Jenkins is ready for shutdown
  * Restart Jenkins immediately on environments where it's possible
  * Restart Jenkins once no jobs are running on environments where it's possible
  * Shutdown once no jobs are running
  * Shutdown Jenkins immediately
* Job
  * Copy a specific job
  * Create a new job
  * Trigger a specific job
  * Trigger a specific job

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Jenkins 节点的集成模板](https://n8n.io/integrations/jenkins)或[搜索全部模板](https://n8n.io/workflows/)
