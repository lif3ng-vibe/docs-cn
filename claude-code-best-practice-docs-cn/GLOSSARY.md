# GLOSSARY — claude-code-best-practice 术语表

> 上游：https://github.com/shanraisshan/claude-code-best-practice（快照 cee187ab，v2.1.348，2026-12-16）
> 本表同时是并行子代理的注入材料与终检的 grep 清单。终检发现的分歧在「终检补充」表回写。

## 核心术语（全站统一）

| 英文 | 中文 | 备注 |
|---|---|---|
| Claude Code | Claude Code | 产品名不译 |
| subagent / sub-agents | 子代理 | 标题可用「Sub-agents（子代理）」首次附原词 |
| agent | 智能体 | 泛指 AI agent；Claude Code 语境下不歧义时可保留「agent」视行文 |
| agent teams | 智能体团队 | |
| command / slash command | 命令 / 斜杠命令 | `.claude/commands/` 路径不译 |
| skill / SKILL.md | 技能 / SKILL.md | SKILL.md 文件名不译 |
| hooks | 钩子（hooks） | |
| MCP (Model Context Protocol) | MCP | 不译 |
| CLAUDE.md | CLAUDE.md | 不译 |
| plan mode | 计划模式 | |
| auto mode | 自动模式 | |
| permission mode | 权限模式 | |
| context window | 上下文窗口 | |
| context rot | 上下文腐化 | 首次出现附英文 |
| checkpointing | 检查点 | |
| status line | 状态栏 | |
| memory | 记忆 | |
| workflow | 工作流 | |
| best practice | 最佳实践 | |
| implementation | 实现示例 | 指本仓库 implementation/ 目录的实例文章 |
| orchestration workflow | 编排工作流 | |
| development workflow | 开发工作流 | |
| cross-model workflow | 跨模型工作流 | |
| reports | 研究报告 | 指本仓库 reports/ 目录 |
| tips and tricks | 技巧与窍门 | |
| prompt | 提示词 | 动词「提示」视行文 |
| prompting | 提示词技巧 | 分区标题语境 |
| spec | 规格 / 规格文档 | 首次附英文 spec |
| PRD | PRD（产品需求文档） | |
| agentic engineering | 智能体工程 | |
| vibe coding | vibe coding | 不译（社区通用叫法），首现可加「氛围式编程」注 |
| test time compute | 测试时计算（test time compute） | |
| progressive disclosure | 渐进式披露 | |
| babysit（🚫👶 = do not babysit） | 🚫👶 = 不用盯着 | emoji 保留 |
| Router | Router（路由器） | 跨模型工作流分类；指 API 端点替换类工具 |
| Plugin | 插件 | |
| star（★ 数量） | ★ | 表格符号不译 |
| Sponsor | 赞助 | |
| Star History | Star History | 图表品牌名不译 |
| Last Updated | 最后更新 | badge alt |
| Implemented | 已实现 | badge alt/标签 |
| Official | 官方 | |
| beta | beta | 不译 |

## 不译名单

- 产品/工具名：Claude Code、Claude、Codex、Gemini、GPT、Kimi、DeepSeek、Qwen、Groq、Ollama、OpenRouter、tmux、iTerm、Ghostty、VS Code、Cursor、Playwright、Figma、LangChain、CrewAI、AutoGen、Polar、Disrupt、Articos、WhatsApp、Reddit、YouTube、Slack、Chrome、Devcontainer
- 命令与键：`/compact`、`/clear`、`/rewind`、`/resume`、`/rename`、`/loop`、`/schedule`、`/config`、`/doctor`、`/permissions`、`/sandbox`、`/voice`、`/model`、`/context`、`/usage`、`/focus`、`/goal`、`/tasks`、`/code-review`、`/simplify`、`/powerup`、`/advisor`、`/fast`、`/workflows`、`/weather-orchestrator`、`/remote-control`、`/branch`、`/share`、`/batch`、`/techdebt`、`/go`、`/ship`、`Shift+Tab`
- 环境变量与配置键：`CLAUDE_CODE_NO_FLICKER`、`fastMode`、`attribution.commit`、`advisorModel`、`.claude/agents/`、`.claude/commands/`、`.claude/skills/`、`.claude/rules/`、`.claude/settings.json`、`.mcp.json`、`AskUserQuestion`、`PreToolUse`、`PostToolUse`
- 人名与社区标签图：Boris Cherny、Thariq、Cat Wu、Lydia、Dex Horthy、Matt Pocock、Shayan（shanraisshan）、Karpathy 等——人名不译；`!/tags/*.svg` 徽章图一律原样保留
- 技术缩写：PR、MCP、SDK、API、CLI、UI、DB、QA、TDD、CI、PRD、RAG、CUA、OSS

## 排版规范（全站）

- 中文全角标点（，。：；？！、（）""——）；中英文/数字之间一个半角空格
- 引号用 ""（不用「」）；破折号——不带空格
- 粗体闭合 `**` 前不得紧跟全角标点后接文字：句读/括注移出粗体（`**标题**：正文`、`**词**（gloss）后文`）

## 终检补充批次

（终检时发现的术语分歧在此回写定稿）

| 日期 | 术语 | 处理 |
|---|---|---|
| - | - | - |
