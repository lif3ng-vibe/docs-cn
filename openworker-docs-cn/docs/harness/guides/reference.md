# SDK 参考

使用公开的 SDK 接口来构建你的应用。

各指南一次只讲一个任务。包级参考文档则更详细地描述各方法的形态、配置与错误。请以你实际安装的版本为准对照阅读；GitHub `main` 可能包含比已发布包更新的变更。

| 接口 | 指南与参考 |
| --- | --- |
| harness 启动与停止 | [Desktop 教程](desktop.md) · [TypeScript 参考](../../../harness/typescript-sdk/README.md) · [Rust 参考](../../../harness/harness-sdk/README.md) |
| 提供商与凭据 | [模型与密钥](providers.md) |
| 智能体定义与工具回调 | [工具与 MCP](tools.md) |
| 会话创建、后续跟进与恢复 | [会话](sessions.md) |
| 结构化消息与文件 | [附件](attachments.md) |
| 委派与协同工作 | [子智能体与团队](subagents.md) |
| 流式、取消与中断 | [流式与重试](streaming.md) |
| 审批与复核 | [智能体对齐](alignment.md) |
| 记录与导出 | [可观测性](observability.md) |
| 远程服务与管理 | [Service CLI](../../../harness/service-cli/README.md) · [部署](deployment.md) |

## 查找确切的类型

npm 包内含 TypeScript 类型声明。在编辑器中对 `Harness`、`Agent`、`Session` 或某个配置类型使用 Go to Definition（转到定义），即可阅读已安装版本的声明。用以下命令基于你锁定版本的代码检出生成 Rust API 文档：

```sh
cargo doc --manifest-path harness/Cargo.toml -p openworker-sdk --no-deps --open
```

关于版本固定与原生运行时要求，参见 [版本与安装](releases.md)。
