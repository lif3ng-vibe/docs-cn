# architecture/hooks.mdx 锚点映射

Hook Lifecycle | Hook 生命周期 | hook-生命周期
Architecture Overview | 架构总览 | 架构总览
System Architecture | 系统架构 | 系统架构
VS Code Extension API Integration Points | VS Code 扩展 API 的接入点 | vs-code-扩展-api-的接入点
Async Processing Pipeline | 异步处理管线 | 异步处理管线
The 5 Lifecycle Stages | 5 个生命周期阶段 | 5-个生命周期阶段
Hook Configuration | Hook 配置 | hook-配置
Stage 1: SessionStart | 阶段 1：SessionStart | 阶段-1sessionstart
Sequence Diagram | 时序图 | 时序图
Context Hook (`claude-mem hook claude-code context`) | 上下文 Hook（`claude-mem hook claude-code context`） | 上下文-hookclaude-mem-hook-claude-code-context
Stage 2: UserPromptSubmit | 阶段 2：UserPromptSubmit | 阶段-2userpromptsubmit
Sequence Diagram（重复，阶段 2） | 时序图 | 时序图-1
Stage 3: PostToolUse | 阶段 3：PostToolUse | 阶段-3posttooluse
Sequence Diagram（重复，阶段 3） | 时序图 | 时序图-2
Stage 4: Stop | 阶段 4：Stop | 阶段-4stop
Sequence Diagram（重复，阶段 4） | 时序图 | 时序图-3
Stage 5: SessionEnd | 阶段 5：SessionEnd | 阶段-5sessionend
Sequence Diagram（重复，阶段 5） | 时序图 | 时序图-4
Session State Machine | 会话状态机 | 会话状态机
Database Schema | 数据库模式 | 数据库模式
Privacy & Tag Stripping | 隐私与标签剥离 | 隐私与标签剥离
Dual-Tag System | 双标签系统 | 双标签系统
Processing Pipeline | 处理管线 | 处理管线
SDK Agent Processing | SDK Agent 处理 | sdk-agent-处理
Query Loop (Event-Driven) | 查询循环（事件驱动） | 查询循环事件驱动
Message Types | 消息类型 | 消息类型
Implementation Checklist | 实现清单 | 实现清单
Hook Registration | Hook 注册 | hook-注册
Database Schema（重复） | 数据库模式 | 数据库模式-1
Worker Service | worker 服务 | worker-服务
Hook Implementation | Hook 实现 | hook-实现
Privacy & Tags | 隐私与标签 | 隐私与标签
SDK Integration | SDK 集成 | sdk-集成
Key Design Principles | 关键设计原则 | 关键设计原则
Common Pitfalls | 常见陷阱 | 常见陷阱
Related Documentation | 相关文档 | 相关文档

## 跨页锚点

- /hooks-architecture#how-every-hook-is-launched（Hook 配置节末尾「启动器的行为……参见」）→ 中文 `#每个-hook-的启动方式`（已按 hooks-architecture.mdx.md 改写为 /hooks-architecture#每个-hook-的启动方式，链接文字译作「Hooks 架构」）

（其余跨页链接均不含 `#锚点` 部分，路径原样保留：/architecture/worker-service、/architecture/database、/usage/private-tags、/troubleshooting，以及新增的 /file-read-gate——链接文字按站点先例译作「文件读取门控」）