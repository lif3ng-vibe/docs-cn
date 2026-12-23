# Agentic Awesome Skills 技能库概览

Agentic Awesome Skills（AAS，前身为 Antigravity Awesome Skills）把可复用的指令组织在 `skills/<skill-id>/SKILL.md` 中。可以按任务[检索目录](https://aaskills.tech/core/)，或[按 ID 浏览全部技能](https://aaskills.tech/directory/)。

按分类与声明风险统计的数量，参见[目录研究报告](https://aaskills.tech/research/)及其[可下载的 JSON 数据](https://aaskills.tech/research/catalog.json)。该报告描述的是一个特定时点的目录快照。与其他发布版本对比之前，请先核对其版本。

## 技能库的组织方式

目录把每个技能的文件夹路径与 `SKILL.md` 文件中的元数据组合在一起。部分字段是可选的。

| 字段 | 用途 |
| --- | --- |
| `name` | 技能自行声明的名称。选择时请使用目录中的 `id`。 |
| `description` | 在搜索界面中展示的简短用途与触发条件摘要 |
| `category` | 用于浏览相关条目的宽泛分组 |
| `tags` | 用于搜索的自由格式关键词 |
| `risk` | 取值为 `none`、`safe`、`critical`、`offensive` 或 `unknown` |
| `source` / `source_type` | 技能内容的来源 |
| `date_added` | 记录的加入日期（如提供） |

对比目录记录时，请使用同一个发布版本的文件。

- [`CATALOG.md`](../../CATALOG.md) —— 人类可读、按分类分组的目录。
- `skills_index.json` —— 旧版兼容清单（见 [`discovery-manifest.md`](discovery-manifest.md)）。
- [`data/catalog.json`](../../data/catalog.json) —— 包含 tags 与触发条件的结构化记录。

## 能力分区

即使目录把某个技能归入单一分类，它也可能支持不止一种任务。先按你要的结果做一次搜索，再检查候选技能的指令与要求。

| 你想做什么 | 从哪里开始 |
| --- | --- |
| 规划功能、定位回归或评审补丁 | [为开发项目挑选技能](choosing-agent-skills.md) |
| 检查落地页或设计注册转化实验 | [营销技能](marketing-skills.md) |
| 按角色组合设计、基础设施、数据或质量类技能 | [入门技能包](bundles.md) |
| 跨开发、评审与测试的固定顺序 | [工作流](workflows.md) |
| 了解安全相关技能的边界 | [安全技能](security-skills.md) |

## 风险标签

把声明的风险当作"该检视什么"的指引。标签无法证明技能在你的环境中是安全的。

| 风险 | 含义 |
| --- | --- |
| `none` | 声明无额外风险 |
| `safe` | 通常是本地或低影响操作 |
| `critical` | 特权、破坏性或高影响操作（代码执行、部署、流水线） |
| `offensive` | 攻击性安全或渗透测试。先审阅范围与授权。 |
| `unknown` | 没有明确的分类信息 |

请在你计划使用的确切修订上检查[指令与随附文件](security-and-antivirus.md)。

在调用任何标记为 `critical` 或 `offensive` 的技能之前，请先阅读 [`SECURITY_GUARDRAILS.md`](../../docs/SECURITY_GUARDRAILS.md) 以及 [`security-guardrails`](../../docs/contributors/security-guardrails.md) 贡献者指南。

## 如何找到合适的技能

1. **搜索完整目录** —— 在 AAS Core 运行时使用 `search_skills`/`get_skill`；参见[使用指南](usage.md)。
2. **浏览生成的目录** —— [`CATALOG.md`](../../CATALOG.md) 按分类列出每个技能，附描述、风险、来源与标签。
3. **把技能包用作编辑精选** —— 精选合集（如 Web Wizard）参见[技能包](bundles.md)。
4. **查阅工具专用指南** —— [Claude Code](claude-code-skills.md)、[Codex CLI](codex-cli-skills.md)、[Cursor](cursor-skills.md) 和 [Gemini CLI](gemini-cli-skills.md) 均提供入门推荐。

## 分发渠道

- [直接安装](getting-started.md#从-github-安装单个技能)会复制你选定的、经过审阅的技能。
- [插件与技能包](plugins.md)为受支持的智能体组合技能。一个技能包可能只包含目录的一个子集。
- [本地 AAS Core](aas-core.md) 让智能体检视完整目录并给出供审阅的选择。安装是单独的步骤。
- [面向 Codex 与 ChatGPT 的 AAS Core](https://aaskills.tech/plugins/aas-core/) 提供托管的搜索与比较。部分条目仅提供发现信息。

## 相关页面

- [使用指南](usage.md) —— 组合并使用技能栈。
- [AAS Core](aas-core.md) —— 由智能体持有的目录搜索与选择。
- [发现清单](discovery-manifest.md) —— 机器可读的 `skills_index.json` 契约。
- [技能包](bundles.md) —— 精选技能合集。
- [安全技能](security-skills.md) —— 安全相关技能的指引。
