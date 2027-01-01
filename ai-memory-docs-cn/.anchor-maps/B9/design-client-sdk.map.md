# B9 锚点映射——design-client-sdk.md（B9 新增页翻译，无既有中文版）

行格式：`原英文标题 | 中文标题 | 新锚点`（新锚点 = 中文标题的 github-slugger slug：CJK 保留、拉丁小写、空格转 -、去全角标点；已用项目内 node_modules/github-slugger 按页实测）。
上游 docs/design-client-sdk.md（887 行英文，段落硬换行）为新增页：H1 `Design: an optional client SDK (#1165)` 落进 frontmatter title「可选的客户端 SDK（#1165）」，H1 不在正文重复。结构 = 页首状态粗体段 1 段 + 引言段 1 段 + 45 个标题（上游无 `---` 分节横线），全部逐段完整翻译，无跳段、无删行；目录布局 text 代码块、安装 bash 代码块、TS 示例代码块、namespace/工具分类两张表、错误分类法 14 行表与 §6.3 引语块原样保留（代码、键名、取值列不译，表头与说明列翻译）。
本页自锚链接 0 处（§N 均为行文编号引用，非链接）。站内出链 21 处（按既有页 slug 与实测中文锚）：`programmatic-memory.md` ×5 → `/programmatic-memory/`（其中 `#read-changed-pages` → `#读取有变更的页面`、`#lifecycle-from-code` → `#从代码管理生命周期`）；`companion-crates.md` ×4 → `/companion-crates/`（`#when-to-move-a-seam-into-core` → `#何时把接缝挪进核心`）；`install.md` → `/install/`；`mcp-install.md` → `/mcp-install/`；`external-lifecycle.md` → `/external-lifecycle/`；`frontend-api.md#9-cors` → `/frontend-api/#9-cors`、`#2-auth-model` → `/frontend-api/#2-认证模型`、`#4-endpoint-reference` → `/frontend-api/#4-端点参考`、`#44-page-read-full` → `/frontend-api/#44-page读整页`；`users.md` ×4 → `/users/`（`#the-four-resolution-rungs` → `#四级解析阶梯`、`#per-project-access` → `#逐项目访问`）；`auto-scope.md` → `/auto-scope/`；`marker-file.md` → `/marker-file/`；`usage.md` → `/usage/`；`agent-messaging.md` → `/agent-messaging/`；`https-via-proxy.md` ×2 → `/https-via-proxy/`；`security-boundaries.md` ×3 → `/security-boundaries/`。
术语：客户端 SDK、伴随项目（companion）、静态客户端（static client）、智能体外壳（harness）、作用域（scope）、类型化（typed）、错误分类法（error taxonomy）、品牌化类型（branded type）、逃生舱（escape hatch）、游标（cursor）、轮次上限、失败即拒绝（fail-closed）、对账（reconcile）、认领一次（claim-once）、租约（lease）、授权（grant）、准入 webhook、净化器（sanitizer）、取代（supersession）、漂移（drift）、受信任发布（trusted publishing）、出处（provenance）、dry run（不译）、线协议名（wire name）、快照（snapshot）、地板（floor）、对照（control）、探测（probe）；MCP、JSON-RPC、SSE、ETag、semver、TypeDoc、TSDoc、npm、Deno、Bun、Node、PyPI、GitHub Actions、Homebrew、AUR、Nix flake 不译；`AiMemoryClient`/`AdminClient`/`memory_*`/`memory_handoff_*`/`memory_message_*` 工具与方法名、`UntrustedText`/`ConfigError`/`ScopeError`/`PreconditionFailedError` 等类型名、`companions/ai-memory-ts/` 等路径、`--enable-api`/`--enable-web`/`--base-path`/`--http-stateful`/`--transport http`/`--no-watcher`/`npm ci --ignore-scripts` 等命令与旗标、`AI_MEMORY_AUTH_TOKEN`/`AI_MEMORY_ALLOWED_HOSTS` 等环境变量、`workspace`/`project`/`expectedPageId`/`createOnly`/`next_cursor`/`ifNoneMatch` 等键、#1165/#1058/#126 等编号均不译。

## 1. Goals, non-goals and audience | 1. 目标、非目标与受众 | 1-目标非目标与受众
### Who it is for | 给谁用 | 给谁用
### Who it is not for | 不给谁用 | 不给谁用
### Goals | 目标 | 目标
### Non-goals | 非目标 | 非目标
## 2. Packaging and placement | 2. 打包与安置 | 2-打包与安置
### 2.1 Where it lives | 2.1 住在哪里 | 21-住在哪里
### 2.2 Never part of the server distribution | 2.2 绝不进服务器分发 | 22-绝不进服务器分发
### 2.3 Installing it | 2.3 安装它 | 23-安装它
## 3. API design | 3. API 设计 | 3-api-设计
### 3.1 Client surface | 3.1 客户端面 | 31-客户端面
#### `/api/v1` reads and pagination | /api/v1 读取与分页 | apiv1-读取与分页
#### Admin operations: a separate, opt-in `AdminClient` | 管理操作：独立、选择启用的 `AdminClient` | 管理操作独立选择启用的-adminclient
### 3.2 Scope rules | 3.2 作用域规则 | 32-作用域规则
### 3.3 Typed results | 3.3 类型化结果 | 33-类型化结果
### 3.4 Error taxonomy | 3.4 错误分类法 | 34-错误分类法
### 3.5 Transport, timeouts and cancellation | 3.5 传输、超时与取消 | 35-传输超时与取消
### 3.6 Protocol version and server compatibility | 3.6 协议版本与服务器兼容性 | 36-协议版本与服务器兼容性
### 3.7 No runtime dependencies | 3.7 零运行时依赖 | 37-零运行时依赖
## 4. Documentation plan | 4. 文档计划 | 4-文档计划
### 4.1 README quickstart | 4.1 README 快速开始 | 41-readme-快速开始
### 4.2 Concept guide | 4.2 概念指南 | 42-概念指南
### 4.3 API reference | 4.3 API 参考 | 43-api-参考
### 4.4 Examples | 4.4 示例 | 44-示例
### 4.5 Troubleshooting | 4.5 故障排查 | 45-故障排查
### 4.6 Keeping docs in sync | 4.6 让文档保持同步 | 46-让文档保持同步
## 5. Testing strategy | 5. 测试策略 | 5-测试策略
### 5.1 Unit tests | 5.1 单元测试 | 51-单元测试
### 5.2 Integration tests against a real server | 5.2 针对真实服务器的集成测试 | 52-针对真实服务器的集成测试
### 5.3 Schema drift test | 5.3 Schema 漂移测试 | 53-schema-漂移测试
### 5.4 Security tests | 5.4 安全测试 | 54-安全测试
### 5.5 CI job design | 5.5 CI job 设计 | 55-ci-job-设计
## 6. Versioning and release | 6. 版本与发布 | 6-版本与发布
### 6.1 Independent semver | 6.1 独立 semver | 61-独立-semver
### 6.2 Compatibility matrix and changelog | 6.2 兼容性矩阵与 changelog | 62-兼容性矩阵与-changelog
### 6.3 How server changes reach the SDK | 6.3 服务器改动如何到达 SDK | 63-服务器改动如何到达-sdk
## 7. Security considerations | 7. 安全考量 | 7-安全考量
## 8. Phased plan | 8. 分阶段计划 | 8-分阶段计划
### Phase 1: first slice (about 6 to 8 working days) | Phase 1：第一片（约 6 到 8 个工作日） | phase-1第一片约-6-到-8-个工作日
### Phase 2: reads and messaging (about 4 to 5 days) | Phase 2：读取与消息（约 4 到 5 天） | phase-2读取与消息约-4-到-5-天
### Phase 3: `AdminClient` (about 3 to 4 days) | Phase 3：`AdminClient`（约 3 到 4 天） | phase-3adminclient约-3-到-4-天
### Phase 4: publishing (about 1 to 2 days, then ongoing) | Phase 4：发布（约 1 到 2 天，之后长期） | phase-4发布约-1-到-2-天之后长期
### Phase 5: Python client (about 7 to 10 days) | Phase 5：Python 客户端（约 7 到 10 天） | phase-5python-客户端约-7-到-10-天
### Core changes the SDK might motivate | SDK 可能促成的核心改动 | sdk-可能促成的核心改动
## 9. Decisions | 9. 决策 | 9-决策
