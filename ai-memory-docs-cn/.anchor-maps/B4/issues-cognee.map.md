# B4 锚点映射——issues-cognee.md（上游 77e8907 → 29d4950）

行格式：`原英文标题 | 中文标题 | 新锚点`（新锚点 = 中文标题 Astro/github-slugger slug：CJK 保留、拉丁小写、空格转 -、去全角标点；已用项目内 node_modules/github-slugger 实测）。
英文 diff +28/−22：新增页首「Historical snapshot (2026-05-21)」提示块（指向 `research-2026-landscape.md`）；正文多处破折号改分号/冒号（#2749/#2782、EntityAlreadyExistsError、index_data_points、#2720 因果改 "because"、#2867、#2429、#2775、#2751、PR #2853、#2855、#2228、设计选择 4 与 8、维护者修复 Anthropic 条、开放 issue #2717/#2720、"What's hard about these" 改因果句）；设计选择 4 的 "The forked-DB risk has played out."→"has already produced bugs."；教训 2/4/10/11/12 句读与措辞微调（"A memory product cannot survive the exact bug in #2720"、"so pick one of the two"）。**标题树零变化**。frontmatter title/description 不变（英文对应句 "Every provider has had a wire-level bug in 2026." 未变）。

## Top recurring pain points (ranked) | 高频痛点（按排名） | 高频痛点按排名
### A. LLM-adapter brittleness (highest volume, highest churn) | A. LLM 适配器脆弱（量最大、翻新最快） | a-llm-适配器脆弱量最大翻新最快
### B. Multi-store coordination & data integrity bugs | B. 多存储协调与数据完整性 bug | b-多存储协调与数据完整性-bug
### C. Recall quality regressions - the bug a memory server cannot afford | C. 召回质量回归——记忆服务器输不起的 bug | c-召回质量回归记忆服务器输不起的-bug
### D. Dependency-installation hell | D. 依赖安装地狱 | d-依赖安装地狱
### E. MCP server bugs vs FastAPI | E. MCP 服务器相对 FastAPI 的 bug | e-mcp-服务器相对-fastapi-的-bug
### F. Auth / multi-tenancy regressions | F. 认证 / 多租户回归 | f-认证--多租户回归
## Design choices that caused the most issues | 制造了最多问题的设计选择 | 制造了最多问题的设计选择
## What the maintainers' fixes reveal | 维护者的修复暴露了什么 | 维护者的修复暴露了什么
## Open issues maintainers haven't solved | 维护者没解决的开放 issue | 维护者没解决的开放-issue
## Specific dependency culprits (Rust must bet differently) | 具体的依赖元凶（Rust 必须换个赌法） | 具体的依赖元凶rust-必须换个赌法
## Do-not-repeat lessons for the Rust rewrite | 给 Rust 重写的勿重蹈教训 | 给-rust-重写的勿重蹈教训

## 链接处理备查

- 新增提示块里 `research-2026-landscape.md` → [`research-2026-landscape.md`](/research-2026-landscape/)（本次「新增页清单」内）。
- 「具体的依赖元凶」一节的对照表与 issue 号全部保持原样不译列；无其他链接变动。
