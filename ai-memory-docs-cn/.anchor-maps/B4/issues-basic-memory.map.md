# B4 锚点映射——issues-basic-memory.md（上游 77e8907 → 29d4950）

行格式：`原英文标题 | 中文标题 | 新锚点`（新锚点 = 中文标题 Astro/github-slugger slug：CJK 保留、拉丁小写、空格转 -、去全角标点；已用项目内 node_modules/github-slugger 实测）。
英文 diff +46/−40：新增页首「Historical snapshot (2026-05-21)」提示块（指向 `research-2026-landscape.md`）；§1–§6 全部条目的破折号引出改为冒号；§2 "Every one of them is the same shape"→"All have the same shape" 并删去「**Architecture catching up to ambition**：」引语；§7 新增过渡句 "The friction shows up indirectly:"、#297 的归因表述改为 **the LLM's fault, not basic-memory's**、#669/#730/#687 的强调句改为 "This is the strongest signal…"；「仍未解决」六条破折号改冒号、#124 的 "nasty"→"messy"、#669/#687 的 "the holy grail"→"a long-wanted feature"；教训 1 "makes the tool a liar"→"makes the tool report success too early"、教训 4 破折号改冒号、教训 6 改写（"was a Postgres deadlock… Keep schema changes in migrations"）、教训 7 "is a trap"→"is misleading"、"are encoded as"→"show up as"。**标题树零变化**。frontmatter description 随 §2 首句把「每一个都是同一形状」改为「全部是同一形状」，title 不变。

## Top recurring pain points (ranked) | 高频痛点（按排名） | 高频痛点按排名
### 1. Sync correctness & file-watcher reliability - the single biggest theme | 1. 同步正确性与文件监视器可靠性——最大的单一主题 | 1-同步正确性与文件监视器可靠性最大的单一主题
### 2. Multi-project / multi-workspace routing - the v0.20 trauma cluster | 2. 多项目 / 多 workspace 路由——v0.20 创伤簇 | 2-多项目--多-workspace-路由v020-创伤簇
### 3. SQLite-vec / embedding provider install hell | 3. SQLite-vec / 嵌入提供方安装地狱 | 3-sqlite-vec--嵌入提供方安装地狱
### 4. Parser fragility (markdown-as-source-of-truth) | 4. 解析器脆弱性（markdown 作事实源） | 4-解析器脆弱性markdown-作事实源
### 5. Search quality / pagination | 5. 检索质量 / 分页 | 5-检索质量--分页
### 6. Backup / undo / git | 6. 备份 / 撤销 / git | 6-备份--撤销--git
### 7. Manual capture friction - present but indirect | 7. 手工捕获摩擦——存在但间接 | 7-手工捕获摩擦存在但间接
## Design choices that caused the most issues | 制造了最多问题的设计选择 | 制造了最多问题的设计选择
## What the maintainers' fixes reveal | 维护者的修复暴露了什么 | 维护者的修复暴露了什么
## Still-unsolved open issues - and why they're hard | 仍未解决的开放 issue——以及为什么难 | 仍未解决的开放-issue以及为什么难
## Concrete "do not repeat" lessons for the Rust rewrite | 给 Rust 重写的具体「勿重蹈」教训 | 给-rust-重写的具体勿重蹈教训

## 链接处理备查

- 新增提示块里 `research-2026-landscape.md` → [`research-2026-landscape.md`](/research-2026-landscape/)（本次「新增页清单」内）。
- 其余无链接变动；issue 号、文件名、命令（`bm reset`、`write_note` 等）不译。
