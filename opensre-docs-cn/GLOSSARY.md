# GLOSSARY — opensre-docs-cn 术语表

> 翻译开工前提炼，随批次回写「终检补充」。所有并行子代理以本表为准；终检时逐条 grep 全站一致性。

## 核心术语

| 英文 | 中文 | 备注 |
|---|---|---|
| agent | 智能体 | 首次出现附英文「智能体（agent）」 |
| runbook | 运维手册 | 首次出现附「运维手册（runbook）」 |
| incident | 事件 | incident.io 为产品名不译 |
| alert | 告警 | |
| alert fatigue | 告警疲劳 | |
| remediation | 修复 | 动词「修复」 |
| triage | 分诊 | 首次附「分诊（triage）」；red build triage → 红构建分诊 |
| root cause | 根因 | root cause analysis → 根因分析 |
| telemetry | 遥测 | |
| observability | 可观测性 | monitoring → 监控，二者严格区分 |
| monitoring | 监控 | 与 observability 严格区分 |
| flaky test | 不稳定测试 | 首次附「不稳定测试（flaky test）」 |
| MTTR | 平均恢复时长（MTTR） | |
| on-call | 值班（on-call） | |
| postmortem | 复盘（postmortem） | |
| escalation | 升级 | 告警升级路径 |
| interactive shell | 交互式 Shell | OpenSRE 核心功能名 |
| headless | 无头（headless） | |
| drill down / drilldown | 下钻 | |
| closed-loop learning | 闭环学习 | |
| principal | 主体（principal） | platform/principal-scoped-storage 语境 |
| scoped | 作用域 | principal-scoped storage → 主体作用域存储 |
| guardrail | 防护机制（guardrail） | |
| workspace | 工作区 | |
| session | 会话 | |
| memory | 记忆 | OpenSRE 平台的 memory 功能（非硬件内存） |
| cron | 定时任务（cron） | 组件名 cron 保留 |
| data lake | 数据湖 | |
| merge queue | 合并队列 | |
| CI/CD | CI/CD | 不译 |
| SRE | SRE | 不译 |
| MCP | MCP | 不译 |
| trace | 追踪 | 分布式追踪 |
| span | span | 惯例不译 |
| webhook | webhook | 惯例不译 |
| dashboard | 仪表盘 | |
| provision | 开通 | 基础设施语境「预置」 |
| deploy / deployment | 部署 | |
| enterprise | 企业版 | |
| sync | 同步 | remote sync → 远程同步 |
| on-prem / on-premises | 本地化部署 | 首现附「本地化部署（on-premises）」；区别于本地安装 install locally |
| environment variable | 环境变量 | |
| integration | 集成 | 名词；「集成（integration）」首现附英文 |

## 不译名单

OpenSRE、OpenSRE CLI、Tracer Cloud、Tracer、Mintlify、GitHub、GitHub Actions、GitLab、Jenkins、Bitbucket、Jira、Slack、Discord、Telegram、WhatsApp、RocketChat、Twilio、PagerDuty、Sentry、ServiceNow、Datadog、Grafana、Honeycomb、New Relic、OpenObserve、PostHog、SigNoz、Splunk、Tempo、VictoriaLogs、Better Stack、GroundCover、Azure Monitor、Amazon Web Services / AWS、S3、SQS、EC2、EKS、ELB、CloudWatch、CloudTrail、Lambda、Vercel、Railway、Kubernetes、Helm、Argo CD、Docker、Snowflake、Supabase、Neon、Redis、MongoDB、MongoDB Atlas、MariaDB、MySQL、PostgreSQL、RDS、Elasticsearch、OpenSearch、ClickHouse、Azure SQL、Airflow、Dagster、Kafka、Prefect、RabbitMQ、Temporal、Pipedream、Trello、Google Docs、Cursor、Claude Code、Gemini CLI、Codex、MCP、API、SDK、CLI、URL、webhook、span、eBPF、OTel、LLM、token、rate limit（限流阈值语境可意译并附原词）、id、slug、commit、PR、merge queue（首现附「合并队列（merge queue）」后可用队列语境）

## 风格规范（全站统一）

- 中文全角标点（，。：；？！、（）""——）；中英文/数字之间一个半角空格；代码内半角
- 引号统一 ""（不用「」）；破折号——不带空格
- 术语首次出现附英文原词：「知识图谱（knowledge graph）」
- 产品 UI 字面引用（按钮/菜单原文，如 **Connect GitHub to continue**）保留英文原样并在其后括注中文：「**Connect GitHub to continue**（连接 GitHub 以继续）」；括注后不得再接全角标点闭合在粗体内
- 粗体闭合：句读/括注移出粗体（`**……。**后文` ✗ → `**……**。后文`；`**词（gloss）**后文` ✗ → `**词**（gloss）后文`）
- 不译：代码块、命令、CLI 子命令、MCP 工具名、环境变量（`XXX_*`）、配置键、API 方法名、路径、报错原文、代码注释
- 要译：frontmatter title/description（保持一句话）、正文意译、表格表头与说明列、:::tip/Note/Warning 块、组件 props 的 title/description 等可见文案、aria-label
- MDX 组件纪律：`<Card title="…">`、`<Tab title="…">`、`<Accordion title="…">` 等可见属性译；`href`、`id`、代码块、import 行一律不动；JSX 结构与组件树不变
- 锚点：标题译后页内 `#锚点` 必须重算，每文件产出映射（见 .anchor-maps-opensre/）

## 终检补充批次（B15 全站 grep 判定）

| 术语 | 判定 |
|---|---|
| 智能体 vs 代理 | 智能体=AI agent（78 文件）；「代理」仅用于反向代理/数据源代理/Agent Token（代理令牌）等 proxy 语义，非分歧 |
| 故障排查 | 全站统一故障排查（85 文件）；1 处「排障」已改写为「排查安装问题」（interactive-shell-commands.mdx） |
| 告警 | 统一告警（45 文件）；「警报」1 处实为「告警报错」连读（安全告警的报错），非分歧 |
| 仪表盘 vs 看板 | dashboard=仪表盘（10 文件）；看板仅用于 Trello board（标准译法），非分歧 |
| 会话 vs 对话 | session=会话、conversation=对话，双词并存各司其义，非分歧 |
| 工作区 | 统一工作区（25 文件），无「工作空间」 |
| Mintlify slugger 实测 | 全角标点保留在 slug 中（如「步骤-3：选择要做什么」），拉丁与 CJK 间空格转 `-`；以 dist 实测 id 为唯一权威，禁止按规则估算 |
