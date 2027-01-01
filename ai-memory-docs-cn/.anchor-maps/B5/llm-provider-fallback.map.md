# B5 锚点映射——llm-provider-fallback.md（B5 新增页翻译，无既有中文版）

行格式：`原英文标题 | 中文标题 | 新锚点`（## / ### 一行；新锚点 = 中文标题的 github-slugger slug：CJK 保留、拉丁小写、空格转 -、去全角标点）。
上游 docs/llm-provider-fallback.md（418 行英文）为新增页：H1 `LLM provider fallback chains` 落进 frontmatter title「LLM 提供方回退链」，H1 不在正文重复。正文 13 个小节（12 个 ## + 1 个 ###）逐段完整翻译，6 个代码块与上游一一对应，散文块计数 48/48 一致，无跳段；正文成品 241 行（上游为 72 列硬换行，中文按现网口径单行长段落，行数自然更少）。
页内锚点 3 处已按新锚点重算：`#credit-and-quota-exhaustion` → `#额度与配额耗尽`、`#per-candidate-headers` → `#逐候选头部`、`#embedding-api-key-fallback` → `#嵌入-api-key-回退`。
站内出链：仅 `config-properties.md#llm_fallbacks` 1 处——config-properties 属本同步未落地页且带英文锚点深链接，按「保证可解析」原则用上游 GitHub blob 绝对链接（沿用 llm-providers.map.md 先例）。无其他站内出链。
「Issue: #648」「Issue: #2746」两行保留为「Issue：#648」「Issue：#2746」（对应上游 issue 编号）。

## Task-specific providers | 任务专属提供方 | 任务专属提供方
## Original chain design | 最初的链设计 | 最初的链设计
## Goals | 目标 | 目标
## Non-goals | 非目标 | 非目标
## Configuration shape | 配置形状 | 配置形状
### Per-candidate headers | 逐候选头部 | 逐候选头部
## Implementation boundary | 实现边界 | 实现边界
## Failure policy and circuit state | 失败策略与熔断状态 | 失败策略与熔断状态
## Credit and quota exhaustion | 额度与配额耗尽 | 额度与配额耗尽
## Embedding API key fallback | 嵌入 API key 回退 | 嵌入-api-key-回退
## Health reporting | 健康上报 | 健康上报
## Tests | 测试 | 测试
## Delivery sequence | 交付顺序 | 交付顺序
