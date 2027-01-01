# B4 锚点映射——llm-provider-comparison.md（上游 77e8907 → 29d4950）

行格式：`原英文标题 | 中文标题 | 新锚点`（新锚点 = 中文标题的 Astro/github-slugger slug：CJK 保留、拉丁小写、空格转 -、去全角标点；已用项目内 node_modules/github-slugger 按成稿实测，逐条核对）。
本章为纯段落级改写（英文 diff +67/−68）：标题树零变化——新增 ## 节 0 个、### 节 0 个、删除节 0 个、平移节 0 个；14 个 ## 与 27 个 ###（含 1 个 ####）全部原样沿用，改动集中在段内句读与措辞（em-dash → 逗号/冒号/分号；删 "not a vibes-based claim"；"Apples-to-apples by construction" → "so every provider gets an identical request"；"Belt-and-suspenders" → "The two fixes overlap on purpose"；"The fix wasn't a model swap" → "Instead of swapping models"；定性读法末段合并、删 "Different tasks → different preferences" 等）。
中文成品 541 行（原 542 行）。frontmatter title 维持现网不变；description 随首段微调（删「——不是凭感觉的宣称——」，改作「我们需要实证整编质量没有退化」）。
本页页内无目录（上游新旧英文均无 TOC），无需重写。本页唯一站内锚点链接为 `/install/#llm-提供方层级`（install 页该节标题未动，锚点仍成立）；其余外链均为清单外目标，走上游 GitHub 绝对链接（evals/、evals/fixtures/、crates/**），与改前一致。
存量 dist 粗体破损 13 处（`**……。**后文` 模式）已全部按「句读移出粗体」修复：TL;DR 推荐默认句、Bug B 后的「**成本**」、Kimi 不适合句、最终排序 1-6 条（4/5/6 条同时把英文 ` - ` 改 `: ` 落成中文「：」）、定性读法 Sonnet/qwen3 两条、框架缺口 3 条（自动化质量打分/嵌入 A/B/LLM 当裁判）。行尾 `**第 3 轮修复。**` 无后文、对应英文 `**This gets fixed in Run 3 below.**`，不属于该模式，未动。

## Why this document exists | 这份文档为什么存在 | 这份文档为什么存在
## What was tested | 测了什么 | 测了什么
### The five fixtures | 五个夹具 | 五个夹具
### The exact request | 精确的请求 | 精确的请求
### The six providers | 六个提供方 | 六个提供方
## Run 1 - broken prompts + schema (pre-fix baseline) | 第 1 轮——坏提示词 + schema（修复前基线） | 第-1-轮坏提示词--schema修复前基线
## The root cause | 根因 | 根因
### Bug A - `Tier` had no `JsonSchema` derive | Bug A——`Tier` 没有 `JsonSchema` derive | bug-atier-没有-jsonschema-derive
### Bug B - prompt described values, didn't enforce them | Bug B——提示词描述了取值、没有强制 | bug-b提示词描述了取值没有强制
#### Strict structured output for openai-compat | openai-compat 的严格结构化输出 | openai-compat-的严格结构化输出
## The fix | 修复 | 修复
### 1. Derive `JsonSchema` on `Tier` | 1. 给 `Tier` 加 `JsonSchema` derive | 1-给-tier-加-jsonschema-derive
### 2. Type the field as `Tier`, not `String` | 2. 字段类型改为 `Tier` 而非 `String` | 2-字段类型改为-tier-而非-string
### 3. Tighten the prompt | 3. 收紧提示词 | 3-收紧提示词
## Run 2 - schema + first prompt fix | 第 2 轮——schema + 第一版提示词修复 | 第-2-轮schema--第一版提示词修复
### Sonnet 4.5 (OpenRouter) vs qwen3:32b (Ollama) | Sonnet 4.5（OpenRouter）vs qwen3:32b（Ollama） | sonnet-45openroutervs-qwen332bollama
### Haiku 4.5 (OpenRouter) vs Sonnet 4.5 (OpenRouter) | Haiku 4.5（OpenRouter）vs Sonnet 4.5（OpenRouter） | haiku-45openroutervs-sonnet-45openrouter
### Kimi-K2.6 (OpenRouter) - INELIGIBLE for this task | Kimi-K2.6（OpenRouter）——此任务不合格 | kimi-k26openrouter此任务不合格
## Run 3 - tightened anti-hallucination system prompt | 第 3 轮——收紧的反幻觉系统提示词 | 第-3-轮收紧的反幻觉系统提示词
### Same fixtures, tightened prompt - Haiku vs Sonnet | 同样夹具、收紧提示词——Haiku vs Sonnet | 同样夹具收紧提示词haiku-vs-sonnet
### Same prompt against the local model - Haiku vs qwen3:32b | 同一提示词对本地模型——Haiku vs qwen3:32b | 同一提示词对本地模型haiku-vs-qwen332b
## Run 4 - budget-tier hosted comparison | 第 4 轮——预算档托管对比 | 第-4-轮预算档托管对比
### GPT-5.4-mini (OpenRouter) vs Haiku 4.5 | GPT-5.4-mini（OpenRouter）vs Haiku 4.5 | gpt-54-miniopenroutervs-haiku-45
### DeepSeek V4 Flash (OpenRouter) vs Haiku 4.5 | DeepSeek V4 Flash（OpenRouter）vs Haiku 4.5 | deepseek-v4-flashopenroutervs-haiku-45
## Comprehensive ranking - all six providers | 综合排名——全部六个提供方 | 综合排名全部六个提供方
### Why each column matters | 每列为什么重要 | 每列为什么重要
### Final ordering | 最终排序 | 最终排序
## Qualitative read (Run 2) | 定性读法（第 2 轮） | 定性读法第-2-轮
## Verdict | 裁决 | 裁决
### Production default: Ollama qwen3:32b | 生产默认：Ollama qwen3:32b | 生产默认ollama-qwen332b
### Best hosted fallback: Claude Haiku 4.5 | 最佳托管回退：Claude Haiku 4.5 | 最佳托管回退claude-haiku-45
### Sonnet 4.5 - displaced by Haiku for this task | Sonnet 4.5——此任务被 Haiku 取代 | sonnet-45此任务被-haiku-取代
### Kimi-K2.6 - ineligible | Kimi-K2.6——不合格 | kimi-k26不合格
### Cost / latency snapshot | 成本 / 延迟快照 | 成本--延迟快照
### When to revisit | 何时重评 | 何时重评
## How to reproduce | 如何复现 | 如何复现
### Pre-requisites | 前提 | 前提
### Run the harness | 跑框架 | 跑框架
### Read the output | 读输出 | 读输出
### Adding new fixtures | 加新夹具 | 加新夹具
## What's NOT in this harness (yet) | 本框架还没有的（暂时） | 本框架还没有的暂时
## Future work | 未来工作 | 未来工作

注：
- 新锚点均已用项目内 node_modules/github-slugger 对成稿标题实测（含 `+`、`——`、`（）`、`：`、反引号等去标点行为）；页内无跳转自锚，站内入站链接仅 `/install/#llm-提供方层级`（已核对 install.md L1906 标题未变）。
- 英文标题树与基线完全一致（`diff -u` 逐行核对），故无新增/删除/平移章节记录；改写句清单见文件头注。
- TL;DR 表 Haiku 行说明列现网译文「托管里克制度最佳」疑为「托管里克制最佳」笔误（英文 "most disciplined hosted on restraint" 未变，按「英文未变段落一字不动」底线未改，留待上游或后续批次处置）。
