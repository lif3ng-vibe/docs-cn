# OpenWorker 汉化术语表

源：https://github.com/andrewyng/openworker （docs-site + docs），快照 commit `83dc779`（main）。
本文档 = 并行子代理的统一注入材料 + 终检 grep 清单。

## 全局排版规则

- 中文全角标点（，。：；？！、（）""——）；引号统一 ""（不用「」）；破折号——不带空格。
- 中英文/数字之间一个半角空格；代码、路径、命令内保持半角。
- 粗体闭合规则：句读/括注移出粗体（`**……**。后文`、`**词**（gloss）后文`），粗体结尾紧跟全角标点+文字会渲染出字面 `**`。
- 译文一句话摘要保持一句话（H1 下首段首句会被抽为页面 hero 副标题）。
- 表格表头与说明列要译；Method/命令/取值列不译。

## 不译名单（产品名/工具名/技术机制）

OpenWorker、OpenWorker Desktop、OpenWorker harness SDK、harness、Code Atlas、PDF Notes、
NVIDIA OpenShell、OpenShell、MCP、SIEM、SAML、SSO、OAuth、API、SDK、CLI、GitHub、Docker、
Kubernetes、AWS、GCP、Azure、Railway、Cloudflare、Pagefind、Codex、Claude Code、TypeScript、
Rust、Electron、Tauri、Ollama、LM Studio、llama.cpp、vLLM、Azure OpenAI、Bedrock、Vertex AI、
CodeMirror、Node、npm、pip、cargo、Redis、Postgres、SQLite、macOS、Windows、Linux、
Anthropic、OpenAI、Gemini、DeepSeek、Kimi、MiniMax、Mistral、Ollama、Qwen、xAI、Slack、Jira、Linear、Notion、Asana、HubSpot、Gmail

## 术语表（英文 → 中文）

| 英文 | 中文 |
|---|---|
| agent | 智能体 |
| coding agent | 编程智能体 |
| coworker | 协作者（coworker，Desktop 内的智能体角色；首次出现附原词） |
| harness | harness（不译，运行时框架名） |
| tool | 工具 |
| application tool | 应用工具 |
| session | 会话 |
| durable session | 持久化会话 |
| recovery | 恢复 |
| sub-agent / subagent | 子智能体 |
| delegation | 委派 |
| attachment | 附件 |
| streaming | 流式 |
| retry | 重试 |
| sandbox | 沙盒 |
| approval | 审批 |
| Auto-approve | 自动批准 |
| guardrail | 护栏 |
| hook | 钩子（hook，首次出现附原词） |
| model | 模型 |
| provider | 提供商 |
| local model | 本地模型 |
| observability | 可观测性 |
| deployment | 部署 |
| machine | 机器（远程机器） |
| run location | 运行位置 |
| connector | 连接器 |
| skill | 技能 |
| memory | 记忆 |
| automation | 自动化 |
| privacy | 隐私 |
| troubleshooting | 故障排查 |
| guide | 指南 |
| walkthrough | 演练 |
| codebase / code directory | 代码库 / 代码目录 |
| repo map | 仓库地图 |
| edge inspection / edge sample app | Edge 示例应用（按上下文） |
| transcript | 对话记录 |
| transcript file | 记录文件 |
| session file | 会话文件 |
| secret | 密钥（凭据类）；机密（内容类）——按语境 |
| shell | shell（不译） |
| permission mode | 权限模式 |
| tool call | 工具调用 |
| tool result | 工具结果 |
| harness service | harness 服务 |
| child process | 子进程 |
| in-process | 进程内 |
| entry point | 入口 |
| schedule / cron | 定时任务 |
| trigger | 触发器 |
| inbox | 收件箱 |
| artifact | 产物 |
| context | 上下文 |
| prompt | 提示词 |
| system prompt | 系统提示词 |
| token | token（不译） |
| rate limit | 速率限制 |
| logs | 日志 |
| metrics | 指标 |
| trace | 追踪 |
| SIEM | SIEM（不译） |
| compliance | 合规 |
| alignment | 对齐（行为对齐） |
| trust boundary | 信任边界 |
| least privilege | 最小权限 |
| code execution | 代码执行 |

## 终检补充批次

（终检发现分歧后回写此表）
