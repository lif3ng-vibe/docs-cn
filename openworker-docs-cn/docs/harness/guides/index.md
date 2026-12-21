# 构建你的产品，智能体交给 OpenWorker

构建能让智能体处理复杂任务的应用。

你可以创建一个自主编码的智能体、一个能调查并解决问题的支持智能体，或是一个在你的各套系统之间协调工作流的团队。OpenWorker Harness SDK 会处理模型调用、工具执行、委派与持久化会话，让你专注于自己的产品体验。

## 选择路线

- **[构建桌面应用](desktop.md)**。从 Code Atlas 入手：选定一个代码目录，流式查看讲解。随后添加工具与委派，实现更强大的工作流。
- **[构建 Web 应用](server.md)**。从 PDF Notes 入手：上传一份文档，然后继续追问。把前端与 API 一同部署到 Railway 或你自己的容器平台。

这些教程刻意从小处着手。随着你的应用不断壮大，同一套 SDK 也能支持长时间运行的任务、多个智能体以及远程服务部署。

## 添加产品所需的能力

| 你的产品需要 | 从这里开始 |
| --- | --- |
| 能操作你系统的智能体 | [应用工具与 MCP](tools.md) |
| 在多个智能体之间分工 | [子智能体与团队](subagents.md) |
| 重启后依然保留的对话 | [会话与恢复](sessions.md) |
| 图片、PDF 与文本文件 | [附件](attachments.md) |
| 控制操作与敏感内容 | [审批](alignment.md) · [护栏与钩子（hook）](guardrails.md) |
| 掌握延迟、token 用量与失败情况 | [可观测性](observability.md) |

可以选择云端模型或本地模型。Rust harness 既可以在 Rust 应用中进程内运行，也可以通过 TypeScript SDK 作为受管理的子进程运行。浏览器只与你的应用服务器通信，凭据始终保存在服务器上。

## 理解架构

![你的应用通过 Rust 或 TypeScript 连接到 harness、模型与工具。](../assets/architecture.svg)

使用 NVIDIA OpenShell 来隔离已配置的工具执行。harness 在该沙盒之外协调智能体；应用回调则保留你应用自身的权限。进程与存储边界详见[架构](architecture.md)。

从应用内部起步；当你需要独立的 worker 容量与共享存储时，再迁移到共享服务。[部署选项](deployment.md) 区分了应用托管与实验性的集群搭建。

已发布的包、Rust 环境配置与运行时兼容性，详见[版本与安装](releases.md)。
