---
title: "n8n API"
description: "使用 n8n 的公共 REST API，以编程方式完成任务，而不必通过 GUI 操作。"
---


使用 n8n 的公共 REST API，以编程方式完成任务，而不必通过 GUI 操作。

:::note
**功能可用性**

n8n API 可用于：

* **n8n Cloud**：Starter、Pro、Enterprise
* **自托管**：所有版本

免费试用不包含此功能。
:::

通过 n8n 的公共 API[^1]，你可以以编程方式完成 GUI 中的大多数同类任务。对于受支持的 POST 请求，[幂等键](/connect/n8n-api/idempotency/)（idempotency key）会返回第一次成功执行的响应，而不是再次运行请求。

n8n 提供了一个 [n8n API 节点](/integrations/builtin/core-nodes/n8n-nodes-base-n8n/)，让你能在工作流中访问该 API。

## 本节内容

* [身份验证](/connect/n8n-api/authentication/)：如何对发往 n8n API 的请求进行身份验证。
* [分页](/connect/n8n-api/pagination/)：对较大的结果集进行分页。
* [幂等性](/connect/n8n-api/idempotency/)：用 `Idempotency-Key` 请求头重试 POST 请求。
* [速率限制](/connect/n8n-api/rate-limits/)：保持在请求限额之内，并处理 `429` 响应。
* [执行限制与用量](/connect/n8n-api/execution-limits/)：设置执行限制，并查看实例、团队项目和个人项目的执行用量。
* [使用 API playground](/connect/n8n-api/use-an-api-playground/)：在内置的 playground 中试用 API（仅限自托管 n8n）。
* [端点参考](/connect/n8n-api/api-reference/)：完整的端点参考，由 OpenAPI 规范生成。

## 选择你的交互方式 <a id="choose-your-interaction-method"></a>

### REST API（本节内容） <a id="rest-api-this-section"></a>

直接用 HTTP 请求与 n8n 交互。适用于：

* 自定义集成与应用
* 与语言无关的 HTTP 调用
* 在工作流中直接使用 REST API

### n8n CLI（推荐开发者使用） <a id="n8n-cli-recommended-for-developers"></a>

使用 [n8n CLI](/connect/n8n-cli/) 获得命令行体验。它封装了公共 API，适合：

* 命令行自动化与脚本
* CI/CD 流水线集成
* AI 智能体集成（Claude Code、Cursor 等）
* 偏好 CLI 工具的开发者

## 了解 REST API <a id="learn-about-rest-apis"></a>

本文档假定你已熟悉 REST API。如果不熟悉，以下资源可能有帮助：

* [KnowledgeOwl's guide to working with APIs](https://support.knowledgeowl.com/help/working-with-apis)：一份基础入门，包括如何调用 REST API 的示例。
* [IBM Cloud Learn Hub - What is an Application Programming Interface (API)](https://www.ibm.com/cloud/learn/api)：对 API 的一般性但偏技术的介绍。
* [IBM Cloud Learn Hub - What is a REST API?](https://www.ibm.com/cloud/learn/rest-apis)：关于 REST API 的更详细信息。
* [MDN web docs - An overview of HTTP](https://developer.mozilla.org/en-US/docs/Web/HTTP/Overview)：REST API 基于 HTTP 工作，使用 HTTP 动词（即方法）来指定要执行的操作。

:::note
**使用 API playground**

在 [playground](/connect/n8n-api/use-an-api-playground/) 中试用 API 可以帮助你理解 API 的工作方式。如果你担心改动线上数据，可以考虑搭建一个测试工作流或测试用的 n8n 实例，以便安全探索。
:::

## 相关资源

* [Connect](/connect/readme/)
* [n8n CLI](/connect/n8n-cli/)
* [连接 n8n MCP 服务器](/connect/connect-to-n8n-mcp-server/)
* [连接 n8n 文档 MCP 服务器](/connect/connect-to-n8n-docs-mcp-server/)
* [创建节点](/connect/create-nodes/)

[^1]: API（application programming interface，应用程序编程接口）提供对某个服务的数据和功能的编程式访问。API 让软件更容易与外部系统交互，通常作为通过浏览器或 UI 访问的传统面向用户界面的替代方案。
