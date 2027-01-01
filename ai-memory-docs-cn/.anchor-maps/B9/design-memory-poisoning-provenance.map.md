# B9 锚点映射——design-memory-poisoning-provenance.md（B9 新增页翻译，无既有中文版）

行格式：`原英文标题 | 中文标题 | 新锚点`（新锚点 = 中文标题的 github-slugger slug：CJK 保留、拉丁小写、空格转 -、去全角标点；已用项目内 node_modules/github-slugger 按成品页实测提取，标题内行内代码反引号被去除）。
上游 docs/design-memory-poisoning-provenance.md（194 行英文，段落硬换行）为新增页：H1 `Design: source provenance and trust class against memory poisoning` 落进 frontmatter title「设计：针对记忆投毒的来源出处与信任类别」，H1 不在正文重复。结构 = 页首状态普通段 1 段（上游即非粗体斜体，照原样）+ 9 个 ## 节（问题 3 段；步骤 5 项编号；步骤 1 竣工形态 1 段引导 + 7 项列表 + 读路径段；步骤 2 3 项类别列表 + 1 段 + 4 行 ObservationKind 映射表 + 2 段；步骤 3 单段；步骤 4 2 段；步骤 5 引言 + 4 项列表 + 收束段；依赖与排序 4 项列表；开放问题 4 项列表），全部逐段完整翻译，无跳段、无删行；上游无 `---` 分节横线、无代码块、无 mermaid 图。
本页自锚链接 0 处（「见『步骤 1 的竣工形态』」为行文指称，不作链接）。站内出链 0 处：`docs/security-boundaries.md` ×2 为上游行内代码指名（沿用现网 design-file-path-index.md 对 `docs/security-boundaries.md` 第 N 行的行内代码口径，不作链接）；arXiv:2611.09721 为行文引用保留。
术语：出处（provenance）／来源出处、信任类别（trust class）、记忆投毒（memory poisoning）、编译式 wiki（compile-style wiki）、整编（consolidation）／编译（compile）、逐字残留（verbatim residue）、取代链（supersession chain）、逐编译版本重新推导、无引用重写（citationless rewrite）、规则发射门控（rule-emission gating）、降权（demotion）／降层（lower tier）、注入向量（injection vector）、逃逸口／逃生口（escape hatch）、提示面（prompt surface）、常驻规则面（always-on rule surface）、对抗性测试（adversarial test）、咬合（bite）、对照（control）、基线（baseline）、切片（slice）、路径遏制（path containment）、净化器（sanitizer）/净化器边界、标记迁移（marker transfer）、墓碑；`page_sources`/`trust_class`/`operator_authored`/`model_generated`/`tool_result`/`TrustClass::ToolResult`/`ObservationKind`/`PageEvidence::observations`/`ProjectedObservations::source_ids`/`memory_write_page`/`memory_patch_page`/`memory_query`/`ReaderPool::page_compiled_sources`/`pages.supersedes`/`pages.trust_class`/`SessionDigest`/`page_evidence`/`session_id`/`observation_id`/`user-prompt`/`post-tool-use`/`pre-tool-use`/`stop`/`session-start`/`notification`/`SessionEnd`/`idle_end`/`capture_assistant`/`sessions/<id>.md`/`kind = rule`/`_rules/`/`gotchas/`/`move-project`/`ai-memory reindex`/`MEMORY_INSTRUCTIONS`/`[retrieval] tool_result_weight = 0.85`/`0.0..=1.0`/`1.0x`/`poison_hijack_rate == 0.0`/`ai-memory-eval poison`/`path`/`tier`/`supersedes`/`author_id` 等符号、事件名与配置键不译；V112/V113、#2164/#2392/#6、不变量编号、arXiv:2611.09721、LongMemEval/LongMemEval-S、RRF、FTS、curator、markdown、diff、benchmark（基准）不译；98%/22%/0.85 为数值保留。
粗体闭合红线核对：状态段为普通文本（上游即非粗体，无红线风险）；步骤 1 列表引导粗体（「**整编** 列出……」「**带 `session_id` 的 `memory_write_page`** 列出……」）闭合后接半角空格再接正文（合法）；「**逐编译版本重新推导。** 新版本……」「**不带会话引用写入的版本没有行。** 这覆盖……」「**存储做过滤。** 只为……」「**`observation_id` 不是外键。** 观察留存……」「**未覆盖：** 钩子路由器……」闭合后接半角空格（合法）；表格内无粗体（合法）；「同一条指令在 `user-prompt` 里重述就解除封锁」等行文无粗体强调；无 `**……。**后文` 违规。

## Problem | 问题 | 问题
## Steps | 步骤 | 步骤
## Step 1 as built | 步骤 1 的竣工形态 | 步骤-1-的竣工形态
## Step 2: trust class | 步骤 2：信任类别 | 步骤-2信任类别
## Step 3: rule-emission gating | 步骤 3：规则发射门控 | 步骤-3规则发射门控
## Step 4: `memory_query` trust ranking | 步骤 4：`memory_query` 信任排名 | 步骤-4memory_query-信任排名
## Step 5: tests and the boundary inventory | 步骤 5：测试与边界清单 | 步骤-5测试与边界清单
## Dependencies and sequencing | 依赖与排序 | 依赖与排序
## Open questions | 开放问题 | 开放问题
