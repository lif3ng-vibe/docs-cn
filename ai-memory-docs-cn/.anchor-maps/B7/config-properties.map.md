# B7 锚点映射——config-properties.md（B7 新增页翻译，无既有中文版）

行格式：`原英文标题 | 中文标题 | 新锚点`（新锚点 = 中文标题的 github-slugger slug：CJK 保留、拉丁小写、空格转 -、去全角标点）。
上游 docs/config-properties.md（436 行英文）为新增页：H1 `Configuration properties` 落进 frontmatter title「配置属性」，H1 不在正文重复。结构 = 引言 3 段 + 31 个 ## 节，其中 1 个中文标题节（顶层键）+ 30 个 TOML 配置节名标题（按不译口径保留原样，故中英标题同文、锚点即 GitHub 原锚）。31 张「键 | Default | 等价环境变量 | 用途」表全部逐行翻译：键列/Default 列（含英文散文注记，如 `unset (required once the table is set)`）保留英文原文，用途列翻译；Env 列变量名保留，列内英文注记（comma separated、JSON array 等）翻译。中文成品 439 行，无跳段、无删行。
本页自锚链接 4 处：`#rerank_endpoint` ×2（`reranker` 行）与 `#rerank_endpoint`（`rerank-api` 落地段）→ `#rerank_endpoint`（节名原样保留，锚不变）；`#llmtask`（`[profile] llm` 行）→ `#llmtask`。站内出链：`marker-file.md` → `/marker-file/`、`llm-provider-fallback.md#credit-and-quota-exhaustion` → `/llm-provider-fallback/#额度与配额耗尽`、`llm-provider-fallback.md#embedding-api-key-fallback` → `/llm-provider-fallback/#嵌入-api-key-回退`（锚取自该页既有中文标题）、`llm-provider-fallback.md`（页级）→ `/llm-provider-fallback/`、`usage.md#keeping-reviewed-text-from-redaction-for-one-write` → `/usage/#为一次写入保留已评审文本不被脱敏`（取自该页既有 `###` 标题）、`design-file-path-index.md` → `/design-file-path-index/`（本同步清单内、design 系尚未落地页，页级链接）。清单外目标 0 处，外链 0 处。
术语：提供方（provider）、嵌入提供方（embedding provider）、重排器（reranker）、交叉编码器（cross-encoder）、嵌入器（embedder）、推理力度（reasoning effort）、显著度（salience）、台账（ledger）、情节性（episodic）、半衰期（half-life）、整编（consolidation）、投影（projection）、观察（observation）、评审器（reviewer）、画像（profile）、采收（harvest）、脱敏（redaction）、归因（attribution）、置顶（pin）、信封预留（envelope reserve）、墓碑（tombstone）、遗忘清扫（forget sweep）、补跑（backfill）、破窗恢复（break-glass）、托管启动（managed launch）、瘦客户端（thin CLI）、经验环节（experience pass）；全部配置键、环境变量、默认常量（`DEFAULT_*`）、取值枚举、`crate::` 路径、URL、CIDR、事件名不译。表头译作「键 | Default | 等价环境变量 | 用途」（Default 列按批约保留英文列名）。

## Top-level keys | 顶层键 | 顶层键
## `[[llm_fallbacks]]` | `[[llm_fallbacks]]` | llm_fallbacks
## `[llm.<task>]` | `[llm.<task>]` | llmtask
## `[rerank_endpoint]` | `[rerank_endpoint]` | rerank_endpoint
## `[[admission_webhooks]]` | `[[admission_webhooks]]` | admission_webhooks
## `[run]` | `[run]` | run
## `[sessions]` | `[sessions]` | sessions
## `[decay]` | `[decay]` | decay
## `[decay.half_life_days]` | `[decay.half_life_days]` | decayhalf_life_days
## `[maintenance]` | `[maintenance]` | maintenance
## `[dream]` | `[dream]` | dream
## `[retrieval]` | `[retrieval]` | retrieval
## `[search.fts]` | `[search.fts]` | searchfts
## `[query_answer]` | `[query_answer]` | query_answer
## `[slots]` | `[slots]` | slots
## `[consolidation]` | `[consolidation]` | consolidation
## `[auto_improve]` | `[auto_improve]` | auto_improve
## `[auto_improve.eval]` | `[auto_improve.eval]` | auto_improveeval
## `[auto_improve.scheduler]` | `[auto_improve.scheduler]` | auto_improvescheduler
## `[auto_improve.scheduler.experience_entropy_filter]` | `[auto_improve.scheduler.experience_entropy_filter]` | auto_improveschedulerexperience_entropy_filter
## `[handoff]` | `[handoff]` | handoff
## `[messaging]` | `[messaging]` | messaging
## `[recovery]` | `[recovery]` | recovery
## `[profile]` | `[profile]` | profile
## `[sanitize]` | `[sanitize]` | sanitize
## `[ingest]` | `[ingest]` | ingest
## `[hook_spool]` | `[hook_spool]` | hook_spool
## `[capture]` | `[capture]` | capture
## `[routing]` | `[routing]` | routing
## `[auto_scope]` | `[auto_scope]` | auto_scope
## `[auth]` | `[auth]` | auth
