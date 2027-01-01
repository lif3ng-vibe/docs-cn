# B5 锚点映射——agent-messaging.md（B5 新增页翻译，无既有中文版）

行格式：`原英文标题 | 中文标题 | 新锚点`（新锚点 = 中文标题的 github-slugger slug：CJK 保留、拉丁小写、空格转 -、去全角标点；已用项目内 node_modules/github-slugger 实测）。
上游 docs/agent-messaging.md（868 行英文）为新增页：H1 `Cross-project agent messaging (inbox/queue)` 落进 frontmatter title「跨项目智能体消息（收件箱/队列）」，H1 不在正文重复。中文成品 421 行，7 个 ## 节 + 13 个 ### 节，全部逐段翻译（对照脚本按节对齐：21 节段落/代码块计数逐一相等，无跳段）。
本页自锚链接 2 处：`#inbox-capacity` → `/agent-messaging/#收件箱容量`（模型节末）、`#waking-a-long-running-bot` → `/agent-messaging/#唤醒长时间运行的机器人`（CLI 节末），均在下表。
站内出链：`/admission-webhooks/`（2 处）、`/users/`、`/companion-crates/`；清单外目标 `design-message-decisions.md`、`design-per-project-authz.md` 按约定改为上游 GitHub blob 绝对链接；issue #1281 与 code.claude.com 频道文档保持上游原绝对链接。入站引用（frontend-api.md 等）均为页面级 `/agent-messaging/`，不受标题变动影响。
代码块保留英文原文（含 CLI 示例内引号消息体、报错原文、决策 body 模板、SessionStart 通知文本），仅译 CLI 命令清单的 `#` 注释与图外说明文字。

## The model | 模型 | 模型
## Using it from an agent (MCP — the primary path) | 从智能体使用（MCP——主路径） | 从智能体使用mcp主路径
### Addressing one session | 指定到单个会话 | 指定到单个会话
### Addressing an environment | 指定到环境 | 指定到环境
### Listing only the mail you can claim | 只列出你能认领的邮件 | 只列出你能认领的邮件
### Checking your own claim after a lost response | 响应丢失后核对自己的认领 | 响应丢失后核对自己的认领
### Expiring mail | 过期邮件 | 过期邮件
### Broadcast mail | 广播邮件 | 广播邮件
### Inbox capacity | 收件箱容量 | 收件箱容量
### Naming the project: pop, cancel, and send refuse a guess | 指名项目：pop、cancel 与 send 拒绝猜测 | 指名项目popcancel-与-send-拒绝猜测
## Using it from the terminal (CLI — secondary) | 从终端使用（CLI——次路径） | 从终端使用cli次路径
## Operator decisions, by subject and body | 操作者决策：靠 subject 与 body | 操作者决策靠-subject-与-body
### Asking | 提问 | 提问
### Answering | 回答 | 回答
### How the asker sees the answer | 提问方如何看到回答 | 提问方如何看到回答
## In the web UI | 在 Web UI 中 | 在-web-ui-中
## Security — a popped message is untrusted input | 安全——弹出的消息是不可信输入 | 安全弹出的消息是不可信输入
## On-start "hot context" and the inbox notice | 启动时的"热上下文"与收件箱通知 | 启动时的热上下文与收件箱通知
### Mid-session notices for Claude Code | Claude Code 的会话中通知 | claude-code-的会话中通知
### Waking a long-running bot | 唤醒长时间运行的机器人 | 唤醒长时间运行的机器人
