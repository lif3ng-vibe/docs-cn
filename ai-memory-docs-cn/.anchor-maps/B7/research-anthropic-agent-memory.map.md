# B7 锚点映射——research-anthropic-agent-memory.md（B7 新增页翻译，无既有中文版）

行格式：`原英文标题 | 中文标题 | 新锚点`（新锚点 = 中文标题的 github-slugger slug：CJK 保留、拉丁小写、空格转 -、去全角标点；已用项目内 node_modules/github-slugger 按页实测，每页独立起算避免跨页去重尾巴）。
上游 docs/research-anthropic-agent-memory.md（362 行英文）为新增页：H1 `Anthropic's "The components of agent memory": research report` 落进 frontmatter title「Anthropic「智能体记忆的组成要素」调研报告」，H1 不在正文重复。中文成品 146 行，结构 = 页首 2 段引语块（含来源与范围说明）+ 6 个 ## 节（§1 含 5 个 ###；§3 一张 15 行审计表；§4 一张 10 行映射表 + 7 条要点），全部逐段完整翻译，无跳段；上游硬换行长段按现网惯例合并为单行。
链接处理：站内出链 [`research-karpathy-llm-wiki.md`](/research-karpathy-llm-wiki/)、[`comparison.md`](/comparison/)（均属已落地 slug 清单）、[`design-verbatim-residue.md`](/design-verbatim-residue/)（design 系、可链接尚未落地，与 architecture.md 既有口径一致）。上游表格与正文里的 `research-2026-landscape.md` §3/§4、`ARCHITECTURE.md`、`AGENTS.md`、`doctor.rs:399-403`、`config-properties.md` `[decay]` 等均为反引号文本引用（非 markdown 链接），照上游保持原样、不转站内链接。本页自锚链接 0 处。anthropic.com / code.claude.com / platform.claude.com / continual-learning-bench.com / github.com 等外链保持上游原绝对链接。
粗体引导句按 CJK 粗体闭合红线改写：`**Memory as prediction (...).** Writing…` → `**记忆即预测**（CL-Bench 1.0 数据库任务）：把一条规则…`（句读/括注移出粗体）；§5 的 Q1–Q8 同法（句号移出粗体：`**Q1. 转录扎根的验证**。是否…`）。
术语：做梦（dreaming）/做梦（dream）、转录（transcript）、智能体外壳（harness）、观察（observation）、整编（consolidation）、交接（handoff）、显著度（salience）、评测门（eval gate）、经验环节（experience pass）、遗忘清扫（forget sweep）、降层（tier-down）、评审器（reviewer）、家庭实验室（homelab）、逐字残留（verbatim residue）、真值来源（ground truth）；模型名（Sonnet 3.7/4.6/5/5.5、Opus 4.7/5/5.5、Fable 5）、CL-Bench、Pokémon Red、Mt. Moon、Cerulean City、Harvey LAB、Managed Agents、auto memory、`MEMORY.md`、`CLAUDE_CODE_DISABLE_AUTO_MEMORY=1`、`autoMemoryDirectory`、`CLAUDE_CODE_PROJECT_DIR_NAME`、`expected_page_id`、`apply_batch_if`、`page_evidence`（上游原文如此，未改成现网 `page_sources`）、`observations_fts`、`memory_lint` 发现名、`[briefing] max_chars`、`[decay]` 等键/值/文件名一律不译。

## 1. What the article says | 1. 文章说了什么 | 1-文章说了什么
### Definition and scope | 定义与范围 | 定义与范围
### The memory hierarchy | 记忆层级 | 记忆层级
### Findings, by component | 按组件分列的发现 | 按组件分列的发现
### Open questions the article leaves | 文章留下的开放问题 | 文章留下的开放问题
### What the article says about Claude Code specifically | 文章对 Claude Code 的专门论述 | 文章对-claude-code-的专门论述
## 2. Claude Code native memory: the official model | 2. Claude Code 原生记忆：官方模型 | 2-claude-code-原生记忆官方模型
## 3. Audit of what this repository records | 3. 本仓库所记录内容的审计 | 3-本仓库所记录内容的审计
## 4. The hierarchy mapped onto ai-memory | 4. 层级映射到 ai-memory | 4-层级映射到-ai-memory
## 5. Open design questions for review | 5. 待评审的开放设计问题 | 5-待评审的开放设计问题
## 6. Sources | 6. 资料来源 | 6-资料来源
