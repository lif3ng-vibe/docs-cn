---
title: "节点类型"
---


了解 n8n 的核心节点、集群节点、凭据和社区节点。

本节包含节点[^1]库：n8n 中每个内置节点及其凭据的参考文档。

### 节点操作：触发器与动作 <a id="node-operations-triggers-and-actions"></a>

把节点添加到工作流时，n8n 会显示可用操作列表。操作是节点所做的事情，例如获取或发送数据。

操作有两种类型：

* 触发器（Trigger）在服务发生特定事件或满足特定条件时启动工作流。选择触发器后，n8n 会把一个触发器节点添加到你的工作流，并预选你选择的触发器操作。在 n8n 中搜索节点时，触发器操作带有闪电图标 <img src="/img/Z2VyLnBuZw-trigger.png" alt="Trigger icon" data-size="line">。
* 动作（Action）是表示工作流中具体任务的操作，你可以用它来处理数据、对外部系统执行操作，以及在工作流中触发其他系统的事件。选择动作后，n8n 会把一个节点添加到你的工作流，并预选你选择的动作操作。

## 核心节点 <a id="core-nodes"></a>

核心节点可以是动作，也可以是触发器[^2]。大多数节点连接到特定的外部服务，而核心节点提供逻辑、定时或通用 API 调用等功能。

## 集群节点 <a id="cluster-nodes"></a>

[集群节点](/key-concept-glossary/#cluster-node-n8n)是在 n8n 工作流中协同工作以提供某项功能的一组节点。你不是使用单个节点，而是使用一个[根节点](/key-concept-glossary/#root-node-n8n)和一个或多个[子节点](/key-concept-glossary/#sub-node-n8n)来扩展该节点的功能。

![一个工作流图：一个根节点连接到两个子节点](/img/2Rlcy5wbmc-root-sub-nodes.png)

## 凭据 <a id="credentials"></a>

外部服务需要一种识别和验证用户身份的方式。这些数据可以是 API key、邮箱/密码组合，也可以是很长的多行私钥。你可以把它们作为凭据[^3]保存在 n8n 中。

n8n 中的节点随后可以请求该凭据信息。作为另一层安全保障，只有具有特定访问权限的节点类型才能访问凭据。

为保证数据安全，凭据会加密后存入数据库。n8n 使用一个随机的个人加密密钥，它在 n8n 首次运行时自动生成，之后保存在 `~/.n8n/config` 下。

要了解更多关于创建、管理和共享凭据的内容，参见[管理凭据](/build/understand-workflows/create-and-edit-credentials/)。

## 社区节点 <a id="community-nodes"></a>

n8n 支持社区节点。安装和使用这些节点的指引参见[社区节点](/integrations/community-nodes/installation-and-management/)。

要把你自己构建的社区节点发布到 [npm](https://www.npmjs.com/)，更多信息参见[创建节点](/connect/create-nodes/overview/)。

其他集成主题参见[内置节点](/integrations/builtin/)。

[^1]: 在 n8n 中，节点是你组合起来创建工作流的独立组件。节点定义工作流何时运行，让你能获取、发送和处理数据，可以定义流程控制逻辑，还能连接外部服务。

[^2]: 触发器节点是一种特殊节点，负责响应特定条件来执行工作流。所有生产工作流都至少需要一个触发器来决定工作流何时运行。

[^3]: 在 n8n 中，凭据存储用于连接特定应用和服务的身份验证信息。创建包含你身份验证信息（用户名和密码、API key、OAuth secrets 等）的凭据后，你就可以用对应的应用节点与服务交互。
