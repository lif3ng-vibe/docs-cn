# B5 锚点映射——features.md（B5 新增页翻译，无既有中文版）

行格式：`原英文标题 | 中文标题 | 新锚点`（新锚点 = 中文标题的 github-slugger slug：CJK 保留、拉丁小写、空格转 -、去全角标点；已用项目内 node_modules/github-slugger 实测）。
上游 docs/features.md（456 行）：H1 `Features and activation` 落进 frontmatter title「功能与开启方式」，H1 不在正文重复。中文成品 234 行，17 个 ## 节、无 ### 节、12 个代码块（bash/json/mermaid/toml/text），逐段完整翻译（按节对齐：去硬换行后的段落块数逐节相等——EN/ZH 均为 4/5/7/2/3/8/2/2/7/2/3/3/3/4/2/2/5；代码块 12 个，唯一差异是 `[auto_improve]` 块的 `#` 注释按术语表口径翻译）。
本页无页内 `#` 自锚链接；`/features/` 的入站引用见现网 usage.md（「功能指南」）与 mcp-install.md。

## Start here | 从这里开始 | 从这里开始
## Capture and agent integration | 捕获与智能体集成 | 捕获与智能体集成
## Token accounting and investigation | token 用量的记账与排查 | token-用量的记账与排查
## Themes and responsive navigation | 主题与响应式导航 | 主题与响应式导航
## Mermaid diagrams in wiki pages | wiki 页面中的 Mermaid 图 | wiki-页面中的-mermaid-图
## Agent inbox and directed messages | 智能体收件箱与定向消息 | 智能体收件箱与定向消息
## Handoffs and compaction recovery | 交接与压缩恢复 | 交接与压缩恢复
## Managed sessions and workstreams | 托管会话与工作流 | 托管会话与工作流
## Recall, project routing and memory pages | 召回、项目路由与记忆页面 | 召回项目路由与记忆页面
## Embeddings and reranking | 嵌入与重排 | 嵌入与重排
## LLM consolidation and provider fallback | LLM 整编与提供方回退 | llm-整编与提供方回退
## Learning and proposal review | 学习与提案评审 | 学习与提案评审
## Capture exclusions and assistant text | 捕获排除与助手文本 | 捕获排除与助手文本
## Authentication, team access and the management console | 认证、团队访问与管理控制台 | 认证团队访问与管理控制台
## External clients and lifecycle capture | 外部客户端与生命周期捕获 | 外部客户端与生命周期捕获
## Backup, retention and deployment | 备份、留存与部署 | 备份留存与部署
## Documentation and changelog access for agents | 面向智能体的文档与变更日志访问 | 面向智能体的文档与变更日志访问

链接处理（任务给定 slug 清单为准）：
- `install.md` → `/install/`；`install.md#configuring-other-agent-clis` → `/install/#配置其他智能体-cli`（B1 install.map.md 既有锚）；`install.md#capture-policy-capability-and-refresh` → `/install/#捕获策略能力与刷新`（现网 install.md 既有 `### 捕获策略能力与刷新`）；`install.md#human-password-bootstrap-and-recovery` → `/install/#人类密码引导与恢复`（与 B3 users.map.md / B5 management-ui.map.md 同一处理）
- `usage.md` → `/usage/`；`usage.md#investigate-token-usage-in-the-dashboard` → `/usage/#在仪表盘里排查-token-用量`（现网 usage.md 既有 `## 在仪表盘里排查 token 用量`，slug 已实测）
- `ARCHITECTURE.md#configuration-configtoml` → `/architecture/#配置configtoml`（现网 architecture.md 既有 `## 配置（` `config.toml` `）`，github-slugger 实测去全角括号与反引号得 `配置configtoml`）
- `marker-file.md#capture-exclusions` → `/marker-file/#捕获排除capture-exclusions`（auto-improvement-loop.md 等既有同锚引用）
- 清单内、尚未落地的新增页按页级链接：`diagnostics.md` → `/diagnostics/`、`security.md` → `/security/`、`external-lifecycle.md` → `/external-lifecycle/`
- 清单内既有页页级链接：`agent-messaging.md` → `/agent-messaging/`、`llm-providers.md` → `/llm-providers/`、`auto-improvement-loop.md` → `/auto-improvement-loop/`、`programmatic-memory.md` → `/programmatic-memory/`、`management-ui.md` → `/management-ui/`、`sso.md` → `/sso/`、`lifecycle-ops.md` → `/lifecycle-ops/`、`deploy.md` → `/deploy/`、`https-via-proxy.md` → `/https-via-proxy/`
- 清单外目标外链化为上游 GitHub blob 绝对链接：`managed-workstreams.md` → `https://github.com/akitaonrails/ai-memory/blob/main/docs/managed-workstreams.md`（注意：本地 src/content/docs/ 虽已有 managed-workstreams.md，但不在任务给定的两份 slug 清单内，按「清单外一律上游 blob 链接」处理，待其入清单后可回填为 `/managed-workstreams/`）；`../CHANGELOG.md` → `https://github.com/akitaonrails/ai-memory/blob/main/CHANGELOG.md`
- 外部链接原样保留：platform.claude.com 的 Claude tool-call schema、github.com/openai/codex 的 Codex session.rs
