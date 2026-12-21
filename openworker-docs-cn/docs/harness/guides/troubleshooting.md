# 故障排查

| 症状 | 排查方法 |
|---|---|
| 找不到运行时 | 安装 npm 可选依赖（optional dependencies），或提供与之匹配的可执行文件的绝对路径。对于打包后的桌面应用，请将其放在 ASAR 之外的 resources 目录中。 |
| 版本不匹配 | 使用你的 SDK 所要求的原生运行时。在替换为自定义可执行文件之前，请先参阅[版本与兼容性](releases.md)。 |
| 找不到模型或身份验证失败 | 确认提供商名称、确切的模型 ID、API 格式、端点和凭据来源。切勿将密钥放入提示词。 |
| 运行似乎已停止 | 检查 `session.state()` 与中断情况。它可能正在等待审批、某个提问或必需的安全检查。 |
| 安全检查不可用 | 恢复已配置的 handler/服务，然后显式恢复安全检查（resume safety）。绕过并不是规避它的办法。 |
| 工具调用期间失去连接 | 重新接入（reattach）并核对持久化的结果。不要自动重试一个可能已完成的写入操作。 |
| PostgreSQL schema 不匹配 | 让旧进程排空（drain），并遵循文档中记载的迁移步骤。不要为了降级而手动修改 schema 标记。 |
| 应用在开发环境正常但打包后失效 | 检查可执行文件的资源、架构、签名、权限以及该包实际的工作目录。 |

要提交一份有用的 bug 报告，请附上 SDK/host 版本、操作系统/CPU、执行/存储配置、会话/运行 ID 以及脱敏后的错误/事件代码；不要包含 API 密钥、提供商令牌、提示词、文件内容和私有状态目录。

[版本与兼容性](releases.md) · [护栏指南](guardrails.md)

## 智能体注册被拒绝

变更了不可变定义后，Rust 中会返回 `AgentDefinitionConflict`。TypeScript 保留错误代码 `Remote`，并暴露 `context.reason: "agent_definition_conflict"`、`context.agentId` 与 `context.conflictingFields`。诊断信息只包含诸如 `instructions`、`tools` 或 `approvals` 这样的字段名，绝不包含其值。旧版 host（宿主）可能仍返回通用的“Harness rejected the request”消息。请重新注册完全相同的定义，或为新定义使用一个新名称；仅开一个新会话并不会改变这一点。请为旧会话保留既有状态。不要为了诊断冲突而记录提示词或凭据。

## 工具操作结果未知

流断开并不能证明执行失败。请保存会话引用与提交 ID，重新接入（reattach），并检查持久化状态。对于结果未知的写入操作，请先检查目标系统再重试。取消并不等于回滚。使用 `session.cancel()` 来请求停止（Stop）；关闭 observer 只会停止观察。
