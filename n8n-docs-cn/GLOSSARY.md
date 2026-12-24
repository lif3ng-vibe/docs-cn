# GLOSSARY — n8n 文档汉化术语表

并行子代理的统一注入材料 + 终检 grep 清单。首次出现附英文原词「工作流（workflow）」；产品名/工具名一律不译。

## 核心概念

| 英文 | 中文 | 备注 |
|---|---|---|
| workflow | 工作流 | |
| node | 节点 | |
| trigger | 触发器 | |
| connection | 连线 / 连接 | 画布上的连线用「连线」 |
| canvas | 画布 | |
| sticky note | 便签 | |
| credential | 凭据 | |
| expression | 表达式 | `{{ }}` 语法不译 |
| execution | 执行 | |
| execution data | 执行数据 | |
| item | 条目 | n8n 数据项（JSON item） |
| binary data | 二进制数据 | |
| data table | 数据表 | |
| variable | 变量 | |
| environment variable | 环境变量 | `N8N_*` 键名不译 |
| pinned data / pin | 固定数据 / 固定 | |
| static data | 静态数据 | |
| parameter | 参数 | |
| field | 字段 | |
| branch | 分支 | |
| merge | 合并 | |
| filter | 过滤 | |
| pagination | 分页 | |
| activation / active | 激活 / 已激活 | inactive = 未激活 |
| manual execution | 手动执行 | |
| production | 生产 | |
| task runner | 任务运行器 | |
| queue mode | 队列模式 | |
| worker | worker | 不译，首次可注「工作进程」 |
| webhook | Webhook | 不译 |
| polling | 轮询 | |
| schedule | 定时 | |
| self-host / self-hosted | 自托管 / 自托管的 | |
| instance | 实例 | |
| error workflow | 错误工作流 | |
| retry | 重试 | |
| timeout | 超时 | |
| rate limit | 速率限制 | |

## AI / 智能体

| 英文 | 中文 | 备注 |
|---|---|---|
| AI agent / agent | 智能体 | 首次「智能体（AI agent）」 |
| chain | 链 | AI chains |
| tool | 工具 | |
| memory | 记忆 | |
| chat model | 聊天模型 | |
| embedding | 嵌入 | |
| vector store | 向量存储 | |
| LLM | LLM | 不译 |
| human in the loop | 人在回路 | |
| fallback | 回退 | |
| evaluation | 评估 | |
| annotation log | 标注日志 | |
| session | 会话 | |
| prompt | 提示词 | |
| structured output | 结构化输出 | |

## 部署 / 管理运维

| 英文 | 中文 | 备注 |
|---|---|---|
| n8n Cloud | n8n Cloud | 不译 |
| n8n Assistant | n8n Assistant | 产品名不译；泛指 assistant = 助手 |
| plan | 套餐 | Starter / Pro / Enterprise 不译 |
| license | 许可证 | |
| community edition | 社区版 | |
| registered community | 注册社区版 | |
| Enterprise | 企业版 | |
| gateway | 网关 | Gateway credits = 网关额度 |
| credits | 额度 | |
| source control | 源码管理 | Git 集成；push/pull = 推送/拉取 |
| environments | 环境 | |
| project | 项目 | n8n 项目（工作流容器） |
| user management | 用户管理 | |
| role | 角色 | |
| audit | 审计 | |
| log streaming | 日志流 | |
| external secrets | 外部密钥 | |
| secret store | 密钥存储 | |
| SSO / OIDC / SAML / LDAP / MFA | 不译 | 首次可注中文全称 |
| sandbox | 沙箱 | |
| insights | 洞察 | |
| workflow history | 工作流历史 | |
| credential stub | 凭据存根 | |
| breaking changes | 破坏性变更 | |
| migration guide | 迁移指南 | |
| release notes | 发布说明 | |
| cluster nodes | 集群节点 | 首次附英文；root node = 根节点，sub-node = 子节点 |
| core nodes | 核心节点 | |
| integration | 集成 | |
| template | 模板 | |
| workflow ID | 工作流 ID | |

## 文档要素

| 英文 | 中文 | 备注 |
|---|---|---|
| getting started | 入门 | |
| quickstart | 快速开始 | |
| tutorial | 教程 | |
| how-to guide | 操作指南 | |
| reference | 参考 | |
| glossary | 术语表 | |
| troubleshooting | 故障排查 | |
| note（aside） | 注释 | Starlight aside 默认标签 |
| tip（aside） | 提示 | |
| caution（aside） | 注意 | |
| danger（aside） | 危险 | |

## 不译名单（产品/工具/协议/服务名）

n8n、n8n Cloud、n8n Assistant、n8n Editor、LangChain、LlamaIndex、npm、Node.js、Docker、Docker Compose、Kubernetes、Helm、Kubectl、Terraform、Redis、Valkey、PostgreSQL、SQLite、MySQL、MongoDB、Git、GitHub、GitLab、S3、MinIO、AWS、Azure、GCP、DigitalOcean、Hetzner、Heroku、OpenShift、RabbitMQ、Kafka、Elasticsearch、Grafana、Prometheus、OpenTelemetry、Sentry、Slack、Discord、Telegram、WhatsApp、Twilio、Gmail、Google Sheets、Google Drive、Google Calendar、Notion、Airtable、HubSpot、Salesforce、Jira、Zendesk、Stripe、Shopify、Webflow、Zapier、Make、OpenAI、Anthropic、Claude、Gemini、Mistral、Ollama、Qdrant、Pinecone、Supabase、Astra DB、Infisical、Vault、OAuth、OIDC、SAML、JWT、API、HTTP、JSON、XML、CSV、YAML、URL、SSH、TLS、VPN、SMTP、IMAP、Webhook、IDE、UI、CLI、SDK、MFA、SSO、LDAP、RBAC、SCIM

## 排版约定（全站统一）

- 中文全角标点（，。：；？！、（）""——）；代码内半角
- 中英文/数字之间一个半角空格
- 引号用 ""（不用「」）；破折号——不带空格
- 「接入」不用「接线」；「某次变更」不用「一次变更」
- **粗体 CJK 闭合**：句读/括注移出粗体——`**……。**后文` ✗ → `**……**。后文` ✓；`**词（gloss）**后文` ✗ → `**词**（gloss）后文` ✓
- 标题行尾 `<a id="xxx"></a>` 锚点碎片**原样保留**（英文锚点不丢），只译标题文字
- 代码块、命令、CLI 子命令、环境变量、配置键、API 方法名、路径、报错原文一律不译；示例代码块内的工具输出保留原样
