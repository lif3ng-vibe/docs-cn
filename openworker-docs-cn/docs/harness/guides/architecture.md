# OpenWorker 如何融入你的应用

应用负责产品体验，harness 负责运行智能体。

应用负责选择模型、注册工具、识别用户，并决定用户可以访问哪些会话。OpenWorker 负责协调模型调用、工具、审批、对话状态与委派的工作。

![应用、SDK、harness、模型与执行边界。](../assets/architecture.svg)

## 智能体、会话、轮次与模型调用

| 概念 | 含义 |
| --- | --- |
| 智能体 | 可复用的定义：包含指令、模型、工具与策略。 |
| 会话 | 一段持久化会话，连同其执行状态与附件。 |
| 轮次 / 运行 | 由提交的消息触发的工作；其中可以包含多次模型调用和多个工具。 |
| 模型调用 | 对提供商的一次请求。失败的尝试与重试都属于该调用的执行过程。 |
| 工具 | 智能体被允许调用的应用回调、内置能力或 MCP 集成。 |

后续追问可以复用同一个会话。保存会话的引用，以便在重启之后恢复它。如果要修改智能体的不可变定义，应创建一个新的智能体身份。会话不是用户账户：归属与访问控制由你的应用来强制执行。

## 在应用内运行

| 应用类型 | harness 的运行位置 |
| --- | --- |
| Rust 应用 | 以进程内方式嵌入运行；若所选执行特性需要，则附带一个辅助进程（helper）。 |
| TypeScript 桌面应用 | 托管的 Rust 子进程；UI 通过 IPC 与受信任的主进程通信。 |
| Node web 应用 | 与你的服务器一同运行的托管 Rust 子进程；浏览器调用你应用的 API。 |

SDK 会启动并关闭它托管的进程。SQLite 保存本地执行状态。持久化的应用数据目录或挂载的容器卷能让会话在进程替换后依然存活。执行工作仍然需要一个进程；关闭你的应用并不会留下一个独立运行的云端智能体。

此配置请参阅 [Desktop](desktop.md) 或 [Web](server.md) 指南。

## 连接到共享服务

```text
Browser or desktop UI
        │ your application's authenticated API
Application server
        │ OpenWorker service API
API nodes ───────── PostgreSQL execution state
        │
Agent workers ───── model providers
        │
Execution environment / OpenShell sandbox
        └─ ToolRunner → files, processes and network
```

API 节点负责接收工作；worker（工作节点）负责执行智能体循环。持久化状态支持在另一个 worker 上恢复。恢复机制会核对不确定的工具结果，而不是直接假定被中断的写入已经失败。执行环境有自己独立的生命周期；仅靠 worker 恢复并不能重建丢失的工作区。

**RuntimeProfile** 描述执行提供商、资源与权限。**environment**（环境）是一个已预置的实例。获得授权的会话可以共享同一个实例，也可以使用各自独立的环境。共享的智能体必须协调好路径、Git worktree 与服务器端口。参见[部署选项](deployment.md)。

## 边缘应用实践

[InspectionBuddy](edge-inspection.md) 在工作站上放置一个轻量的检测 UI，并把它连接到站点本地的 OpenWorker 服务。示例应用把照片和判定结果保存在应用自己的存储中，而服务则保存持久的智能体会话和可选的追踪记录。它也可以在没有集群的情况下本地运行，使用一个托管的 harness 进程。

## 了解工具在哪里执行

经由 OpenShell 路由的内置工具在其沙盒内执行。你的 Node 或 Rust 回调则在你的应用进程中执行。添加一个工具名或一个工作区目录，并不会为任意代码创建隔离边界。[OpenShell](openshell.md) 提供执行隔离；[审批](alignment.md)与[护栏](guardrails.md)则在这些工作之上增加应用层的决策。

## 需要时再开启记录

运行和恢复智能体需要执行状态。可观测性记录是可选的，并使用自己独立的数据库配置。执行与记录可以使用同一个 PostgreSQL 服务器，也可以使用不同的服务器。导出到 Langfuse 或 OpenTelemetry collector 则是另一个独立的选项。

元数据就足以展示延迟与用量。当你的产品确实需要时，再有意地开启内容采集。参见[可观测性](observability.md)。
