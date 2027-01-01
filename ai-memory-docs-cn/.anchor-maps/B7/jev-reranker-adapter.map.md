# B7 锚点映射——jev-reranker-adapter.md（B7 新增页翻译，无既有中文版）

行格式：`原英文标题 | 中文标题 | 新锚点`（新锚点 = 中文标题的 github-slugger slug：CJK 保留、拉丁小写、空格转 -、去全角标点；已用项目内 node_modules/github-slugger 实测）。
上游 docs/jev-reranker-adapter.md（225 行英文）为新增页：H1 `Jev Reranker Adapter` 落进 frontmatter title「JEV 重排器适配器」，H1 不在正文重复。结构 = 1 条 blockquote 引言 + 3 段 + 5 个 ## 节（工作原理：1 段 + 4 项有序列表 + 4 段；部署：1 段 + 环境变量表 + systemd ini 块 + console 块 + 3 段；基准测试：1 段 + 离线表 + 4 段；选择对比变体：3 段 + 在线表 + 2 段；注意事项：3 条），全部逐段翻译，无跳段。
本页自锚链接 1 处：`#choice-contrastive-variant` → `#选择对比变体`（本页新锚，slugger 实测）。站内出链：`llm-providers.md` ×3 → `/llm-providers/`（已落地页）。清单外目标一律上游 GitHub 绝对链接：`examples/jev-reranker-adapter/`（tree）、`examples/jev-reranker-adapter/jev_rerank_shim_choice.py`（blob）；`git show 311fe87f:...` 保持行内代码。
术语：重排器（reranker）、评审器（judge）、交叉编码器（cross-encoder）、整编（consolidation）、失败即拒绝（fail-closed）、量表（rubric）、选择对比变体（choice-contrastive variant）、金标准集合（golden set）、命中（hit，hit@1/hit@5 保留原文）、相关度（relevance）、重放训练（replay-trained）；`AI_MEMORY_RERANKER=*`、`min_relevance`、`[retrieval] min_relevance`、`[retrieval] record_history`、`/v1/systemone`、`jev_rerank_shim.py`、模型名（`jev-latest`、`Qwen3.6-35B-A3B`）与全部指标名/数值不译；systemd unit 与 console 环境变量块原文保留。

## How it works | 工作原理 | 工作原理
## Deploy | 部署 | 部署
## Benchmarks | 基准测试 | 基准测试
## Choice-contrastive variant | 选择对比变体 | 选择对比变体
## Caveats | 注意事项 | 注意事项
