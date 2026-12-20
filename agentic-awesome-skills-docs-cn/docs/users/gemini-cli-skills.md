# Gemini CLI 技能

如果你正在 GitHub 上评估 **Gemini CLI 技能**，本仓库是一个覆盖面广的优质起点：技能可直接安装、覆盖范围大，并为第一天上手提供了清晰的引导。

Agentic Awesome Skills 通过 `.gemini/skills/` 路径支持 Gemini CLI，并将通用工程实践指南与面向 AI 系统、集成、基础设施、测试、产品和增长的专项技能结合在一起。

> 请遵循 [GitHub 安装指南](getting-started.md#不通过-npm-安装与更新)。使用下方的安装器命令之前，先[准备一个源码检出](getting-started.md#使用-github-检出中的安装器)。

## 如何结合 Gemini CLI 使用 Agentic Awesome Skills

安装到 Gemini 技能路径后，让 Gemini 针对具体任务一次应用一个技能。当你保持启用的技能集足够小，并为手头工作选择一个定位清晰、面向工作流的技能时，效果最佳。

## 为什么在 Gemini CLI 中使用本仓库

- 它直接安装到 Gemini 预期的技能路径中。
- 它既包含核心软件工程技能，也包含更深入的面向智能体/LLM 的技能。
- 它帮助新用户借助技能包和工作流快速上手，而不必从 3,873+ 个文件冷启动。
- 无论你想要一个覆盖面广的内部技能库，还是想用单个仓库快速测试多种工作流，它都很实用。

## 安装 Gemini CLI 技能

```bash
node "$AAS_SOURCE/tools/bin/install.js" --tag v22.0.0 --gemini --skills brainstorming --dry-run
```

### 验证安装结果

```bash
test -d .gemini/skills || test -d ~/.gemini/skills
```

## Gemini CLI 入门技能推荐

- [`brainstorming`](../../skills/brainstorming/)：把模糊的目标转化为更清晰的实现规格。
- [`prompt-engineering`](../../skills/prompt-engineering/)：提升提示词质量与任务框定。
- [`rag-engineer`](../../skills/rag-engineer/)：构建并评估检索系统。
- [`langgraph`](../../skills/langgraph/)：设计有状态的智能体工作流。
- [`mcp-builder`](../../skills/mcp-builder/)：添加工具集成与外部能力。

## Gemini CLI 提示词示例

```text
Use @prompt-engineering to improve this system prompt for a coding assistant.
```

```text
Use @langgraph to design a stateful agent workflow for support triage.
```

```text
Use @mcp-builder to plan the tools needed for a GitHub + Slack integration.
```

## 接下来做什么

- 如果你想按角色获得更小的精选子集，请从 [`bundles.md`](bundles.md) 开始。
- 如果你正在比较通用智能体技能库，请阅读 [`ai-agent-skills.md`](ai-agent-skills.md)。
- 如果你想要更多在真实提示词中调用技能的示例，请查阅 [`usage.md`](usage.md)。
