# GLOSSARY — agentic-awesome-skills 汉化术语表

> 本表是全部翻译批次（含并行子代理）的统一注入材料，也是终检的 grep 清单。
> 上游快照：sickn33/agentic-awesome-skills @ 8d8669e（2026-12-20 抓取）。

## 一、术语表（英文 → 中文）

| 英文 | 中文 | 备注 |
|---|---|---|
| skill | 技能 | 站点核心名词 |
| SKILL.md | SKILL.md | 不译（文件名） |
| agentic skills | 智能体技能 | |
| coding agent | 编码智能体 | |
| AI agent / agent | 智能体 | |
| agent-friendly | 对智能体友好 | |
| AAS Core / Core | AAS Core | 产品名不译；单独出现译「Core」保留原文 |
| plugin | 插件 | |
| bundle | 技能包 | editorial bundles 语境 |
| catalog | 目录 | the catalog = 技能目录 |
| directory | 目录 | /directory 路由页「技能目录 A–Z」页面名保留 Directory 不译时注音…优先译「完整目录」 |
| discovery | 发现 | discovery manifest = 发现清单 |
| manifest | 清单 | |
| workflow | 工作流 | |
| plan | 计划 | AAS Core 的 plan 产物 |
| record / recorded | 记录 / 已记录 | Core 记录智能体的选择 |
| selection | 选择 | |
| stack validation | 技术栈校验 | |
| install / installation | 安装 | |
| setup | 安装配置 | setup guide = 安装配置指南 |
| reusable | 可复用 | |
| trust / supply chain | 信任 / 供应链 | trust center 页 |
| sponsors | 赞助者 | |
| contribute / contribution | 参与 / 贡献 | |
| maintainer | 维护者 | |
| changelog | 更新日志 | |
| release | 发布版本 | |
| marketplace | 市场 | |
| guides / guide | 指南 | |
| walkthrough | 实战演练 | docs 页名 |
| getting started | 快速上手 | |
| quick start | 快速开始 | |
| prerequisites | 前置要求 | |
| troubleshooting | 故障排查 | |
| reference | 参考 | |
| category | 分类 | 技能分类 |
| topic | 专题 | /topics/ 路由 SEO 落地页 |
| curated | 精选 | |
| curated bundles | 精选技能包 | |
| deterministic | 确定性 | |
| exfiltration | 数据外传 | 安全语境 |
| prompt injection | 提示词注入 | |
| frontmatter | frontmatter | 不译（MD 术语） |
| host / host agent | 宿主 / 宿主智能体 | |
| runbook | 操作手册 | |
| playbook | playbook | 保留（SKILL.md 即 playbook 的语境；首次出现注「(playbook)」） |
| workbench | Workbench | 站点功能区名，不译 |
| stage show / stageshow | Stage Show | 组件名不译 |
| starred / star | 星标 | |
| risk level | 风险等级 | |
| evidence | 证据 | selection evidence 语境 |

## 二、不译名单（产品 / 工具 / 命令）

Codex、Claude Code、Claude、Cursor、Gemini CLI、Kiro、Antigravity、Antigravity CLI、
MCP（Model Context Protocol，首次出现注「（Model Context Protocol，MCP）」）、
AAS Core、aas-core、Workbench、GitHub、npm、npx、Node、Vercel、Supabase、
SKILL.md、AGENTS.md、CLAUDE.md、.cursorrules、mcp.json、frontmatter、
macOS、Windows、Linux、WSL、VS Code、JetBrains、Playwright、BrowserStack、
skillspector、agentic-awesome-skills（仓库名）、aaskills.tech、skills.sh、skills CLI、
VoltAgent / VoltAgent Claude Code Skills（仓库名与产品名）、pr-writer、systematic-debugging 等技能 ID（行内代码语境）

## 三、排版与措辞约定（全站统一）

- 中文全角标点（，。：；？！、（）「」不使用——引号一律用""）；
- 中英文 / 数字之间一个半角空格；代码内保持半角；
- 破折号用——，前后不加空格；
- 粗体闭合 `**` 前不得紧跟全角标点后接文字（句读移出粗体：`**……**。后文`）；
- 语气：面向开发者的简洁陈述句，不啰嗦、无翻译腔；"某次变更"不用"一次变更"；
- "接入"不用"接线"；"智能体"不用"代理人"；
- 命令 / 代码块 / CLI 子命令 / 环境变量 / 配置键 / 报错原文一律不译；
- CLI 命令清单里的 `#` 注释要译；代码块内的工具输出保留原样。

## 四、终检补充批次（终检时回写）

| 术语 | 候选译法 | 定稿 |
|---|---|---|
| （首轮终检） | | 全站统一完成，见上表 |

## 五、S1 增量批次补充（issue #26，v23.1.0，2026-12-23）

| 英文 | 定稿 | 备注 |
|---|---|---|
| system prompt | 系统提示词 | skills-vs-mcp-tools v23 重写后的核心三分概念之一 |
| lockfile | 锁文件 | skills.sh 语境（skills-lock.json 不译） |
| pack | 技能包（pack） | skills.sh 的 pack；与 editorial bundle（技能包）语境区分，必要时括注原文 |
| pack（AAS 语境） | 技能包 | specialized-plugin-roadmap 等既有用法沿用 |
| leaderboard | 排行榜 | skills.sh |
| offer（营销） | 这项主张 / 我们提供的东西 | marketing-skills 语境，按句取舍 |
| brief（营销） | 需求要点 | marketing-skills |
| Antigravity Awesome Skills → Agentic Awesome Skills | 项目更名，名称保留原文 | faq 新条目说明更名史 |
| curated directory | 精选技能目录 | VoltAgent 仓库定性 |
| discovery-only / available for discovery | 仅可用于发现 | 托管插件语境，沿用首轮译法 |
