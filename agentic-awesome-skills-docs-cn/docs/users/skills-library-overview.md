# 完整技能库：一目了然的总览

Agentic Awesome Skills 以 `skills/<skill-id>/SKILL.md` 的形式提供一份可安装的智能体技能目录。本页是整个技能库的精选高层地图：技能如何组织、主要能力分区及其大致规模、你会遇到的风险标签，以及当你需要完整、最新清单时应当查阅的权威入口。

权威的机器生成目录是 [`CATALOG.md`](../../CATALOG.md)。本概览是人工维护的索引；在发布版本之后它可能落后于目录，因此涉及数量与精确技能清单时，请以 `CATALOG.md` 和 `skills_index.json` 为准。

## 技能库的组织方式

每个技能目录都包含一个 `SKILL.md`，其 frontmatter 决定技能如何被发现：

| 字段 | 用途 |
| --- | --- |
| `name` | 规范技能 ID，例如 `email-issue-fixer` |
| `description` | 在搜索界面中展示的简短用途与触发条件摘要 |
| `category` | 供 UI/搜索使用的粗粒度分组（见下方说明） |
| `tags` | 用于搜索的自由格式关键词 |
| `risk` | 取值为 `none`、`safe`、`critical`、`offensive` 或 `unknown` |
| `source` / `source_type` | 技能内容的来源 |
| `date_added` | 技能加入注册表的日期 |

完整注册信息通过三个一致的入口对外提供：

- [`CATALOG.md`](../../CATALOG.md) —— 人类可读、按分类分组的目录。
- `skills_index.json` —— 旧版兼容清单（见 [`discovery-manifest.md`](discovery-manifest.md)）。
- `data/catalog.json` —— 目录应用与 AAS Core 使用的结构化目录。

> `category` 字段较为松散且历史上支离破碎（数百个技能未分类）。请使用 `tags`、全文搜索以及 AAS Core 的 `search_skills` 工具，不要把 category 字段当作分类体系。

## 能力分区

下表将真实目录数据归入编辑性的能力分区，方便你找到与任务匹配的技能库区域。数量为近似值，会随目录演进而变化。

| 能力分区 | 技能数（约） | 内容概览 |
| --- | ---: | --- |
| 开发与代码质量 | 480 | 通用、前端、后端、移动与全栈开发；特定语言指南；代码评审与质量模式 |
| 其他与未分类 | 330 | 缺少清晰分类标签的小型、小众或遗留技能 |
| 云与基础设施 | 215 | 云平台、DevOps、数据库、运维与机器学习基础设施 |
| AI、智能体与机器学习 | 205 | 智能体工作流、编排、评估、提示词工程与语音智能体 |
| 自动化、效率与工作流 | 190 | 任务自动化、工作流、浏览器自动化、效率与协作 |
| 内容、写作与创意 | 160 | 写作、设计、图形、媒体、视频与演示技能 |
| 商业、产品与研究 | 160 | 战略、规划、产品、项目管理、法律、财务、研究、教育与健康 |
| 安全与渗透测试 | 85 | 安全工程、攻击性测试与防御加固 |
| 营销、增长与 SEO | 70 | 营销活动、数据分析、SEO、增长与应用商店优化 |
| 数据与文档处理 | 65 | 数据科学、数据工程、电子表格、文档与知识管理 |
| 测试与可靠性 | 55 | 测试编写、测试自动化、可靠性与质量工程 |
| 元技能、编写与特殊 | 35 | 元技能、技能编写与通用辅助技能 |
| API 与集成 | 30 | 围绕第三方 API 构建的连接器与自动化 |
| 游戏与区块链 | 25 | 游戏开发、区块链与加密货币 |

## 风险标签

每个技能的 frontmatter 中都带有 `risk:` 标签：

| 风险 | 含义 |
| --- | --- |
| `none` | 无额外风险；普通的生产力指导 |
| `safe` | 总体安全；本地或低影响操作 |
| `critical` | 特权、破坏性或高影响操作（代码执行、部署、流水线） |
| `offensive` | 攻击性安全/渗透测试内容；使用前请先阅读安全护栏 |
| `unknown` | 早于风险标签机制的历史遗留或未分类内容 |

风险总量会随目录变化。请从 `skills_index.json` 读取当前标签；它们只是声明的元数据，并不代表每个流程都经过执行或审计验证。

在调用任何标记为 `critical` 或 `offensive` 的技能之前，请先阅读 [`SECURITY_GUARDRAILS.md`](../../docs/SECURITY_GUARDRAILS.md) 以及 [`security-guardrails`](../../docs/contributors/security-guardrails.md) 贡献者指南。

## 如何找到合适的技能

1. **搜索完整目录** —— 在 AAS Core 运行时使用 `search_skills`/`get_skill`；参见[使用指南](usage.md)。
2. **浏览生成的目录** —— [`CATALOG.md`](../../CATALOG.md) 按分类列出每个技能，附描述、风险、来源与标签。
3. **把技能包用作编辑精选** —— 精选合集（如 Web Wizard）参见[技能包](bundles.md)。
4. **查阅工具专用指南** —— [Claude Code](claude-code-skills.md)、[Codex CLI](codex-cli-skills.md)、[Cursor](cursor-skills.md) 和 [Gemini CLI](gemini-cli-skills.md) 均提供入门推荐。

## 分发渠道

同一批技能通过多个渠道抵达你手中，它们都基于同一份源码树：

- **完整技能库** —— 直接安装完整目录（默认位于 `~/.agents/skills/`）。
- **插件** —— 面向 Claude Code 和 Codex 的根级与技能包插件（参见[插件](plugins.md)）。
- **AAS Core** —— 由智能体持有、可复现的选择，并经目录校验。

## 相关页面

- [使用指南](usage.md) —— 组合并使用技能栈。
- [AAS Core](aas-core.md) —— 由智能体持有的目录搜索与选择。
- [发现清单](discovery-manifest.md) —— 机器可读的 `skills_index.json` 契约。
- [技能包](bundles.md) —— 精选技能合集。
- [安全技能](security-skills.md) —— 安全相关技能的指引。
