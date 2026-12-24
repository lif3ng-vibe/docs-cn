---
title: "理解执行"
description: "执行是工作流的一次运行。"
---


执行是工作流的一次运行。

执行是工作流的一次运行。

## 本节内容

* [手动、部分与生产执行](/build/understand-workflows/understand-executions/types-of-executions/)：手动执行、部分执行和生产执行有何区别。
* [查看全部执行](/build/understand-workflows/understand-executions/view-all-executions/)：查看并过滤所有工作流的全部执行。
* [查看单个工作流的执行](/build/understand-workflows/understand-executions/view-executions-for-a-single-workflow/)：查看并过滤当前画布上打开的工作流的执行。
* [调试并重跑历史执行](/build/understand-workflows/understand-executions/debug-executions/)：把某次历史执行的数据复制到当前工作流中来调试它。
* [自定义执行数据](/build/understand-workflows/understand-executions/customize-executions-data/)：用 Code 节点给工作流执行添加自定义数据。
* [流式返回实时响应](/build/understand-workflows/understand-executions/stream-real-time-responses/)：在 AI Agent 节点生成数据的同时把它发回给用户。
* [脏节点](/build/understand-workflows/understand-executions/understand-dirty-nodes/)：什么是脏节点，以及它们如何影响工作流执行。

## 执行模式 <a id="execution-modes"></a>

有两种执行模式：

* **手动**：点击 **Execute Workflow** 手动运行工作流。测试时把工作流取消发布，改用手动运行。
* **生产**：生产工作流自动运行。发布工作流的一个版本即可投入生产。

## 执行如何计入配额： <a id="how-executions-count-towards-quotas"></a>

[付费套餐](https://n8n.io/pricing/)（无论云上还是自托管）都有执行配额。[智能体](/build/build-and-manage-agents/#智能体执行与计费)与工作流共享这个配额。

对工作流而言，只有生产执行计入配额。这些执行由触发器、定时或轮询自动启动。这一区分与实例环境（例如开发或生产）无关。

### 按触发器类型统计执行 <a id="execution-count-by-trigger-type"></a>

执行的计数方式取决于所用的触发器节点类型：

* **Schedule Trigger 节点**：节点每次触发计一次执行，无论结果如何。
* **轮询节点（如 Google Drive Trigger）**：只有发现新数据时才计一次执行。没有返回结果的轮询不计为执行。
* **Webhook 触发器节点**：每个激活触发器的入站请求计一次执行。这包括请求体为空的请求（如 `{}`）。在工作流开始之前就失败的畸形请求不计为执行。

### 不计入配额的触发与运行 <a id="triggers-and-runs-that-dont-count"></a>

以下情况不计入你的执行配额：

* **手动执行**：在编辑器中构建或测试时运行工作流。
* **子工作流执行**：工作流通过 Execute Sub-workflow 节点调用另一个工作流时，只有父级（顶层）执行计入。
* **错误工作流执行**：被设为[错误工作流](/build/flow-logic/handle-errors-gracefully/)的工作流的运行。
* **无数据的轮询**：轮询触发器只在发现新数据时才计入。
* **畸形或被拒绝的请求**：在工作流开始之前就失败的 webhook 请求。

## 执行列表 <a id="execution-lists"></a>

n8n 提供两个执行列表：

* [工作流级执行](/build/understand-workflows/understand-executions/view-executions-for-a-single-workflow/)：这个执行列表显示单个工作流的执行。
* [全部执行](/build/understand-workflows/understand-executions/view-all-executions/)：这个列表显示你所有工作流的全部执行。

n8n 支持[给执行添加自定义数据](/build/understand-workflows/understand-executions/customize-executions-data/)。

## 执行数据脱敏 <a id="execution-data-redaction"></a>

你可以对执行数据脱敏来保护敏感信息。脱敏会隐藏工作流执行的输入与输出数据，同时保留状态、耗时和节点名称等执行元数据。详情参见[执行数据脱敏](/deploy/host-n8n/configure-n8n/security/redact-execution-data/)。

## 你无权使用的凭据的执行数据

如果某次执行使用了你无权使用的凭据，n8n 会向你隐藏它的数据。你仍然能看到该执行的状态和耗时。这包括来自使用了该凭据的子工作流的数据，即使父工作流本身并没有使用它。通过公共 API 或 n8n MCP 服务器读取的执行同样适用这些规则。

详情请参阅[在项目中使用个人凭据](/administer/manage-credentials/use-personal-credentials-in-projects/#execution-data-from-credentials-you-cant-use)。

## 相关资源

* [理解工作流](/build/understand-workflows/)
* [创建并运行工作流](/build/understand-workflows/create-and-run-workflows/)
* [保存与发布工作流](/build/understand-workflows/save-and-publish-workflows/)
* [创建与编辑凭据](/build/understand-workflows/create-and-edit-credentials/)
* [使用网关额度](/build/understand-workflows/use-gateway-credits/)
* [工作流组件](/build/understand-workflows/workflow-components/)

