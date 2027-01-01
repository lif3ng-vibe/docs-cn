# B4 锚点映射——issues-mempalace.md（上游 77e8907 → 29d4950）

行格式：`原英文标题 | 中文标题 | 新锚点`（新锚点 = 中文标题 Astro/github-slugger slug：CJK 保留、拉丁小空格转 -、去全角标点；已用项目内 node_modules/github-slugger 实测）。
英文 diff +98/−93：新增页首「Historical snapshot (2026-05-24)」提示块（指向 `research-2026-landscape.md`）；页首来源提示块括注改写；开头一段结尾两句改写（"Its retrieval is strong; almost all of its pain is **operational/storage**."）；§1–§8 全部条目由破折号引出改为冒号（40 处）；#1497 结尾改为非粗体的 "which is the architecture ai-memory has by construction"；#1593 归因入括号、结尾改写为 "contradicts the project's 'verbatim, never lossy' pitch"；#1355/#1561 句读改写；「ai-memory 怎么对比」开头去 "The headline:" 并改写为 "Someone else's 241 open issues support the architecture choices we made."；对比表首列 ` - ` 全改 `: `、#5/#1329/#1574 三行文字微调；「可以学/偷」一节改写措辞（"This is the most important idea"、"None is adopted yet"、item 2/5/6）；「要避开的坑」#1597/#1561/#1596/#1329 各条句读与措辞改写；供应链段结尾改写；**Bottom line 全段改写**（删「令人钦佩」「淹死」「作为宽慰」的排比，改为 "Its 241 open issues also show that our invariants … address real failures and are not over-engineering."）。**标题树零变化**。frontmatter title/description 不变。

## What MemPalace is (one paragraph) | MemPalace 是什么（一段话） | mempalace-是什么一段话
## Top recurring pain points (ranked) | 高频痛点（按排名） | 高频痛点按排名
### 1. Concurrent-write corruption of ChromaDB / HNSW / FTS5 - THE dominant theme | 1. ChromaDB / HNSW / FTS5 的并发写入损坏——绝对主导的主题 | 1-chromadb--hnsw--fts5-的并发写入损坏绝对主导的主题
### 2. Silent persistence failure - "filed N drawers" but nothing persisted | 2. 静默持久化失败——「归档了 N 个抽屉」却什么都没落盘 | 2-静默持久化失败归档了-n-个抽屉却什么都没落盘
### 3. Repair/migrate tooling that cannot recover - or actively destroys data | 3. 修不好——或主动毁数据——的修复/迁移工具 | 3-修不好或主动毁数据的修复迁移工具
### 4. Data loss by design - miners and swaps destroy verbatim history | 4. 设计上的数据丢失——miner 与换库毁掉逐字历史 | 4-设计上的数据丢失miner-与换库毁掉逐字历史
### 5. Embedding-model drift & pluggability gaps | 5. 嵌入模型漂移与可插拔缺口 | 5-嵌入模型漂移与可插拔缺口
### 6. Native-binding / platform instability (the heavy-dependency tax) | 6. 原生绑定 / 平台不稳定（重依赖税） | 6-原生绑定--平台不稳定重依赖税
### 7. MCP correctness & scale | 7. MCP 正确性与规模 | 7-mcp-正确性与规模
### 8. Capture noise (markdown/transcript parsing) | 8. 捕获噪音（markdown/转录解析） | 8-捕获噪音markdown转录解析
## Design choices that caused the most issues | 制造了最多问题的设计选择 | 制造了最多问题的设计选择
## How ai-memory compares (invariant-by-invariant) | ai-memory 怎么对比（逐不变量） | ai-memory-怎么对比逐不变量
## What ai-memory could learn / steal from MemPalace | ai-memory 可以从 MemPalace 学/偷什么 | ai-memory-可以从-mempalace-学偷什么
## Gotchas to AVOID that bit MemPalace (cautions for our v0.2 vector work) | MemPalace 踩过、要避开的坑（给我们 v0.2 向量工作的告诫） | mempalace-踩过要避开的坑给我们-v02-向量工作的告诫
## Non-technical gotcha: supply-chain / impostor domains | 非技术坑：供应链/冒名域名 | 非技术坑供应链冒名域名
## Bottom line | 结论 | 结论

## 链接处理备查

- 新增提示块里 `research-2026-landscape.md` → [`research-2026-landscape.md`](/research-2026-landscape/)（本次「新增页清单」内）。
- 提示块与正文里的 `docs/HISTORY.md`、`tests/test_readme_claims.py`、`knowledge_graph.py` 等指上游 MemPalace 仓库文件，保留代码体不译；issue 号、`mempalace.tech` 等域名不译。
- 对比表中 `_graveyard/<migration>/…`、`mpsc`、`rusqlite`、`rmcp` 等技术名一律保留。
