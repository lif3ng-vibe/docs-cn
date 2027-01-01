# B5 锚点映射——llm-providers.md（B5 新增页翻译，无既有中文版）

行格式：`原英文标题 | 中文标题 | 新锚点`（新锚点 = 中文标题的 github-slugger slug：CJK 保留、拉丁小写、空格转 -、去全角标点）。
上游 docs/llm-providers.md（865 行英文）为新增页：H1 `LLM Providers` 落进 frontmatter title「LLM 提供方」，H1 不在正文重复。中文成品 318 行，1 个 ## 节 + 5 个 ### 节，全部逐段翻译（14 个代码块与上游一一对应，段落计数 96/96 一致，无跳段）。本页正文小节全是 `###` 级（上游即如此），且页内无指向这些小节的 `#` 锚点链接，故各行新锚点仅备查。
页内锚点 1 处：`#openrouter` → 保留上游显式 HTML 锚点 `<a id="openrouter"></a>` 原样（与 install.md / marker-file.md 的既有做法一致），链接写作 `](#openrouter)`。
站内出链（已落地页）：`/llm-provider-comparison/`（3 处）、`/https-via-proxy/`、`/install/#llm-提供方层级`（2 处，锚点沿用 install.md 现网标题「LLM 提供方层级」）、`/install/#经-claude-订阅接入-anthropicoauth`（沿用 install.md 内自引锚点）。
站内出链（本同步未落地页，页面级）：`/backup/`、`/local-embeddings/`（2 处，install.md 已有同款先例）。
清单外 / 未落地页带英文锚点的深链接按「保证可解析」原则用上游 GitHub blob 绝对链接：`llm-provider-fallback.md#credit-and-quota-exhaustion`、`llm-provider-fallback.md#embedding-api-key-fallback`、`config-properties.md#rerank_endpoint`（2 处）、`jev-reranker-adapter.md`；其余 aws / opencode / claude / huggingface 等外部绝对链接保持上游原样。

### Choosing a model | 选择模型 | 选择模型
### Gateways whose token rotates | 令牌轮换的网关 | 令牌轮换的网关
### Falling back when credit or quota runs out | 额度或配额耗尽时的回退 | 额度或配额耗尽时的回退
### Probing the server's own provider | 探测服务器自身的提供方 | 探测服务器自身的提供方
### Security and gotchas | 安全与坑点 | 安全与坑点
## Workload telemetry | 工作负载遥测 | 工作负载遥测
