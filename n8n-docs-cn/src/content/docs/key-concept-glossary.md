---
title: "关键概念术语表"
description: "n8n 在工作流、智能体、AI 与托管方面所用术语的定义，并附上解释每个概念的页面链接。"
---


n8n 在工作流、智能体、AI 与托管方面所用术语的定义，并附上解释每个概念的页面链接。

本术语表定义了 n8n 在构建、运行和管理工作流与智能体时使用的术语。每个词条都链接到完整解释该概念的页面。

### 工作流构建块

#### 画布（n8n） <a id="canvas-n8n"></a>

画布（canvas）是 n8n 编辑器 UI 中构建工作流的主要界面。你在画布上添加并连接节点，从而组装出工作流。了解更多：[创建并运行工作流](/build/understand-workflows/create-and-run-workflows/)。

#### 社区节点（n8n） <a id="community-node-n8n"></a>

社区节点（community node）是由社区构建并分享的节点，不属于 n8n 的内置节点。你可以把社区节点安装到自己的实例上，添加 n8n 未提供的集成。了解更多：[使用社区节点](/integrations/community-nodes/using-community-nodes/)。

#### 凭据（n8n） <a id="credential-n8n"></a>

在 n8n 中，凭据（credential）保存用于连接特定应用和服务的认证信息。先用你的认证信息（用户名和密码、API 密钥、OAuth 密钥等）创建凭据，之后就可以用相应的应用节点与服务交互。了解更多：[创建并编辑凭据](/build/understand-workflows/create-and-edit-credentials/)。

#### 编辑器（n8n） <a id="editor-n8n"></a>

n8n 编辑器 UI 用于创建和管理工作流。主区域是画布，你可以在这里通过添加、配置和连接节点来组装工作流。侧边和顶部面板可以进入 UI 的其他区域，例如凭据、模板、变量、执行等。了解更多：[创建并运行工作流](/build/understand-workflows/create-and-run-workflows/)。

#### 表达式（n8n） <a id="expression-n8n"></a>

在 n8n 中，表达式（expression）让你通过执行 JavaScript 代码来动态填充节点参数。你不必提供静态值，而是可以用 n8n 表达式语法，基于先前节点、其他工作流或 n8n 环境中的数据来定义这个值。了解更多：[用于数据转换的表达式](/build/work-with-data/transform-data/expressions-for-data-transformation/)。

#### 节点（n8n） <a id="node-n8n"></a>

在 n8n 中，节点（node）是组成工作流的独立组件。有些节点负责启动工作流；其他节点负责获取、发送和处理数据，定义流程控制逻辑，或与外部服务连接。了解更多：[使用节点](/build/understand-workflows/workflow-components/work-with-nodes/)。

#### 子工作流（n8n）

子工作流（sub-workflow）是被另一个工作流调用的工作流。用子工作流可以把大型工作流拆分成更小的可复用部分。了解更多：[子工作流](/build/flow-logic/break-workflows-into-smaller-parts/)。

#### 模板（n8n） <a id="template-n8n"></a>

n8n 模板（template）是由 n8n 和社区成员设计的预构建工作流，可以导入到你的 n8n 实例中。使用模板时，你可能需要填写凭据并调整配置以满足自己的需求。了解更多：[工作流模板](/build/ways-of-building-workflows/use-templates/)。

#### 触发器节点（n8n） <a id="trigger-node-n8n"></a>

触发器节点（trigger node）是一类特殊节点，负责在满足特定条件时执行工作流。所有生产工作流都至少需要一个触发器来决定工作流何时运行。了解更多：[触发器节点](/integrations/builtin/trigger-nodes/)。

#### 工作流（n8n） <a id="workflow-n8n"></a>

n8n 工作流（workflow）是一组自动化某个流程的节点集合。工作流在触发条件出现时、你手动运行时，或被另一个工作流调用时开始执行。它逐个节点地执行，可以分支、合并和循环，以完成复杂任务。了解更多：[创建并运行工作流](/build/understand-workflows/create-and-run-workflows/)。

### 数据

#### 二进制数据（n8n）

二进制数据（binary data）是文件类数据，例如图片和文档。条目（item）把二进制数据放在它的 `binary` 对象中，与 `json` 数据分开存放。了解更多：[二进制数据](/build/work-with-data/handle-special-data-types/work-with-files-and-images/)。

#### 数据固定（n8n） <a id="data-pinning-n8n"></a>

数据固定（data pinning）让你在工作流开发期间临时冻结某个节点的输出数据。这样你就能用可预测的数据开发工作流，而不必反复请求外部服务。生产工作流会忽略固定数据，并在每次执行时请求新数据。了解更多：[数据模拟与固定](/build/work-with-data/pin-and-mock-data/)。

#### 数据表（n8n）

数据表（data table）在 n8n 内部存储结构化的表格数据，因此你不需要外部数据库。数据表的作用域限定在一个[项目](#project-n8n)内，该项目中的工作流可以通过 [Data Table 节点](/integrations/builtin/core-nodes/n8n-nodes-base-datatable/)读写它们。你也可以在 Data tables 标签页和 [n8n API](/connect/n8n-api/api-reference/) 中管理它们。数据表适合轻量到中等规模的存储。了解更多：[数据表](/build/work-with-data/data-tables/)和 [Data Table 节点](/integrations/builtin/core-nodes/n8n-nodes-base-datatable/)。

#### 变量（n8n）

自定义变量（variable）存储一个可在多个工作流中复用的只读字符串。变量要么是全局的（整个实例可用），要么作用域限定在单个项目。了解更多：[自定义变量](/build/code-in-n8n/define-custom-variables/)。

### n8n 中的智能体与 AI

#### 智能体（n8n）

智能体（agent）是你在 n8n 中构建的自主助手。每个智能体都有一个语言模型、若干指令，以及你配置的各种能力，例如工具、[技能](#技能n8n)、记忆、[知识库](#知识库n8n)和[子智能体](#子智能体n8n)。智能体是项目中独立的条目，不属于任何工作流；人们通过聊天、渠道和定时任务来使用它们。智能体目前处于 Preview 阶段。不要把智能体与在工作流内部运行的 [AI Agent 节点](#ai-agent-节点n8n)混淆。了解更多：[构建和管理智能体](/build/build-and-manage-agents/)。

#### AI 智能体 <a id="ai-agent"></a>

AI 智能体是一种 AI 系统，它使用大语言模型（LLM）来理解请求并决定采取哪些动作（例如调用工具）来完成请求。在 n8n 中，你可以用两种方式构建 AI 智能体：作为[智能体](#智能体n8n)构建，或在工作流中使用 [AI Agent 节点](#ai-agent-节点n8n)。了解更多：[AI 中的智能体是什么？](/build/integrate-ai/understand-ai-components/what-agents-do/)。

#### AI Agent 节点（n8n）

AI Agent 节点把一个 AI 智能体加入工作流。它是一个集群节点（cluster node）：一个根节点，通过子节点扩展，例如聊天模型、工具和记忆。它不同于在 Agent Builder 中构建的[智能体](#智能体n8n)，两者是不同的功能。了解更多：[AI Agent 节点](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-agent/)。

#### AI 链 <a id="ai-chain"></a>

AI 链（chain）按固定顺序调用 LLM 和其他组件。与智能体不同，链不会自行决定要执行哪些步骤。n8n 中的 AI 链不使用持久记忆，因此不能用它引用之前的上下文（这种需求请用 AI 智能体）。了解更多：[AI 中的链是什么？](/build/integrate-ai/understand-ai-components/what-chains-do/)。

#### AI 记忆 <a id="ai-memory"></a>

在 AI 语境中，记忆（memory）让 AI 工具在多次交互之间保留消息上下文。例如，这让你可以与 AI 智能体连续对话，而不必在每条消息里重复提供上下文。在 n8n 中，智能体和 AI Agent 节点可以使用记忆，AI 链则不能。了解更多：[AI 中的记忆是什么？](/build/integrate-ai/understand-ai-components/how-memory-works/)。

#### AI 工具 <a id="ai-tool"></a>

在 AI 语境中，工具（tool）是一种附加资源，AI 在响应请求时可以借助它获取特定信息或能力。AI 模型可以用工具与外部系统交互，或完成特定的聚焦任务。了解更多：[AI 中的工具是什么？](/build/integrate-ai/understand-ai-components/how-tools-work/)。

#### 集群节点（n8n） <a id="cluster-node-n8n"></a>

在 n8n 中，集群节点（cluster node）是一组协同工作、在工作流中提供 AI 功能的节点，例如智能体、链和向量存储。它由一个根节点和一个或多个扩展其功能的子节点组成。例如，AI Agent 根节点用子节点提供聊天模型、记忆和工具。n8n 把大多数 LangChain 概念表示为集群节点。了解更多：[集群节点](/integrations/builtin/cluster-nodes/)。

#### 集合（n8n）

集合（collection）是一组文件，项目中的[智能体](#智能体n8n)可以搜索和读取它们。你只需上传一次文件，再把集合添加给每个需要它们的智能体。集合目前处于 Preview 阶段。了解更多：[集合](/img/GVjdGlvbnM-collections.png)。

#### 知识库（n8n）

知识库（knowledge base）是一组文件，[智能体](#智能体n8n)在回答时可以搜索并读取它们作为上下文。你把文件上传给智能体，例如 CSV、PDF、Markdown 和文本文件。知识库在 n8n Cloud 上可用，在自托管实例上处于 Preview 阶段。了解更多：[构建和管理智能体](/build/build-and-manage-agents/#upload-knowledge)。

#### Model Context Protocol（MCP）

Model Context Protocol（MCP）是一个开放标准，让 AI 客户端能够连接外部工具和数据。n8n 对两端都提供支持：

* **作为 MCP 客户端**：n8n 让智能体和 AI Agent 节点使用来自 MCP 服务器的工具，既可以从一键服务器注册表获取，也可以通过 MCP Client Tool 节点接入。
* **作为 MCP 服务器**：n8n 让 Claude 等 MCP 客户端连接到你的实例。实例级 MCP 服务器让客户端可以构建、编辑、运行和测试工作流，并管理数据表和智能体。MCP Server Trigger 节点则把单个工作流的工具暴露为它自己的 MCP 服务器。

了解更多：[MCP 服务器](/build/integrate-ai/mcp-servers/)和[设置并使用 n8n MCP 服务器](/connect/connect-to-n8n-mcp-server/)。

#### n8n Assistant

n8n Assistant 是 n8n 中基于聊天的助手，帮你用自然语言创建、编辑、测试和排查工作流。它还能构建智能体并协助处理实例相关的任务。了解更多：[使用 n8n Assistant](/build/ways-of-building-workflows/n8n-assistant/)。

#### 根节点（n8n） <a id="root-node-n8n"></a>

每个 n8n 集群节点都包含一个根节点（root node），它定义集群的主要功能，例如运行一个 AI 智能体或一条链。一个或多个子节点挂到根节点上以扩展其功能。了解更多：[集群节点](/integrations/builtin/cluster-nodes/)。

#### 技能（n8n）

技能（skill）是一组指令（可附带参考文件），智能体和 n8n Assistant 在执行特定任务时会遵循它。n8n 集中存储技能，你可以在智能体和团队成员之间共享它们。n8n 技能遵循开放的 Agent Skills 格式。你可以在 n8n 中创建技能，也可以从 GitHub 导入。技能目前处于 Preview 阶段。了解更多：[技能](/build/agentic-context-management/skills/)。

#### 子智能体（n8n）

子智能体（sub-agent）是一个已发布的智能体，其他智能体可以把工作交给它。当一项任务有多个独立部分、而专门的智能体能更好地处理每个部分时，就使用子智能体。了解更多：[构建和管理智能体](/build/build-and-manage-agents/#add-sub-agents)。

#### 子节点（n8n） <a id="sub-node-n8n"></a>

n8n 集群节点由一个或多个连接到根节点的子节点（sub-node）组成。子节点扩展根节点的功能，提供对特定服务或资源的访问（例如聊天模型、记忆和向量存储），或提供特定类型的专用处理（例如计算器）。了解更多：[子节点](/integrations/builtin/cluster-nodes/sub-nodes/)。

#### 工具审批（n8n）

工具审批（tool approval）是对 AI 工具调用的一种人在回路检查。对于敏感工具，智能体会暂停并等待某人批准或拒绝该调用，然后工具才会运行。了解更多：[构建和管理智能体](/build/build-and-manage-agents/#approve-tool-calls)和[AI 工具调用中的人在回路](/build/integrate-ai/ai-examples/human-in-the-loop-for-tools/)。

### 组织、运行与发布

#### 草稿（n8n）

草稿（draft）是工作流或智能体的工作版本。n8n 会自动把你的修改保存到草稿中，草稿在你发布之前不会在生产环境运行。另请参见[发布](#发布n8n)。了解更多：[保存并发布工作流](/build/understand-workflows/save-and-publish-workflows/)。

#### 评估（n8n） <a id="evaluation-n8n"></a>

评估（evaluation）通过让一组测试用例数据集流经工作流，并将结果与预期输出或指标进行核对来测试工作流。当你更改模型、提示词或逻辑时，用评估来确认 AI 工作流依然可靠。了解更多：[评估](/build/integrate-ai/test-and-improve-ai-workflows/understand-why-to-test/)。

#### 执行（n8n）

执行（execution）是工作流的一次单独运行。手动执行从你在编辑器中运行工作流开始；生产执行在已发布工作流的触发器触发时自动开始。了解更多：[执行](/build/understand-workflows/understand-executions/)。

#### 项目（n8n） <a id="project-n8n"></a>

n8n 项目（project）让你把工作流、变量、凭据、数据表和智能体划分到不同的组里，便于管理。项目通过共享和隔离相关资源，让团队协作更容易。你为每个用户在每个项目中分配角色，因此同一个人在不同项目中可以拥有不同的访问权限。了解更多：[RBAC 项目](/administer/manage-users-and-access/organize-work-in-projects/)。

#### 发布（n8n）

编辑时，n8n 会把你的修改保存到工作流中。当你准备好把工作流投入生产时，就发布它的一个版本。已发布的版本会在其触发器触发时运行。了解更多：[保存并发布工作流](/build/understand-workflows/save-and-publish-workflows/)。

### 托管、版本与许可

#### 版本（n8n） <a id="edition-n8n"></a>

自托管 n8n 时，版本（edition）指你运行的软件变体：Community、Registered Community、Business 或 Enterprise。所有版本共享同一个底层产品。免费的社区版无需许可证密钥即可运行。订阅付费的 Business 或企业版套餐后，你会获得一个许可证密钥，用来解锁该套餐的功能。另请参见[套餐](#plan-n8n)和[许可证](#license-n8n)。了解更多：[对比套餐与版本](/deploy/host-n8n/community-edition-features/)。

#### 授权项（n8n） <a id="entitlement-n8n"></a>

在 n8n 中，授权项（entitlement）让 n8n 实例在特定时间段内可以访问受套餐限制的功能。

浮动授权项（floating entitlement）是一组授权项池，你可以在多个 n8n 实例之间分配。重新分配浮动授权项即可把它的访问权转移到另一个 n8n 实例。另请参见[许可证](#license-n8n)和[套餐](#plan-n8n)。了解更多：[许可证密钥](/deploy/host-n8n/configure-n8n/manage-your-license/)。

#### 实例（n8n）

实例（instance）是一次单独的 n8n 安装，既可以是 n8n Cloud 托管的，也可以是自托管的。每个实例都有自己的工作流、用户、凭据和设置。了解更多：[选择 n8n 的使用方式](/choose-how-to-use-n8n/)。

#### 许可证（n8n） <a id="license-n8n"></a>

许可证（license）在 n8n 中有两层含义。其一，它是 n8n 分发源代码所依据的法律条款；其二，它是解锁付费套餐功能的许可证密钥。当你自托管并订阅付费的 Business 或企业版套餐时，把许可证密钥添加到实例中即可激活。另请参见[授权项](#entitlement-n8n)和[套餐](#plan-n8n)。了解更多：[许可证密钥](/deploy/host-n8n/configure-n8n/manage-your-license/)。

#### 套餐（n8n） <a id="plan-n8n"></a>

套餐（plan）是商业订阅档位，例如 Starter、Pro、Business 或 Enterprise。无论你使用 n8n Cloud 还是自托管，套餐决定了你订阅的功能、用量限额和价格。另请参见[版本](#edition-n8n)和[许可证](#license-n8n)。了解更多：[对比套餐与版本](/deploy/host-n8n/community-edition-features/)。

#### 队列模式（n8n）

队列模式（queue mode）是一种自托管扩容方案。主实例接收触发器事件，把执行传递给 worker 实例（工作进程），由它们并行运行。了解更多：[队列模式](/deploy/host-n8n/configure-n8n/scaling/enable-queue-mode/)。

### 相关资源

* [n8n 文档]()
* [选择 n8n 的使用方式](/choose-how-to-use-n8n/)
* [构建你的第一个工作流](/build-your-first-workflow/)
* [构建你的第一个智能体](/build-your-first-agent/)
* [学习路径](/learning-paths/)
