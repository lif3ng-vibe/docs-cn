# B4 锚点映射——issues-agentmemory.md（上游 77e8907 → 29d4950）

行格式：`原英文标题 | 中文标题 | 新锚点`（新锚点 = 中文标题 Astro/github-slugger slug：CJK 保留、拉丁小写、空格转 -、去全角标点；已用项目内 node_modules/github-slugger 实测）。
英文 diff +26/−16：新增页首「Snapshot as of 2026-05-21; superseded in part」提示块（指向 `research-2026-landscape.md` §2 与 `competitive-parity.md`）；正文全篇把条目引出的破折号改成冒号/分号（#301、#303、#519、#456、#522、#138、#195、#221、维护者修复两条、仍开放架构债五条、Bonus 一条）；引用原话后的破折号改句号。**标题树零变化**。frontmatter title/description 不变（英文对应句未变）。

## Top recurring pain points (ranked) | 高频痛点（按排名） | 高频痛点按排名
### 1. Install / ops - the single largest bucket | 1. 安装 / 运维——最大的一桶 | 1-安装--运维最大的一桶
### 2. Data integrity / silent loss | 2. 数据完整性 / 静默丢失 | 2-数据完整性--静默丢失
### 3. LLM compression / token-cost | 3. LLM 压缩 / token 成本 | 3-llm-压缩--token-成本
### 4. Retrieval quality / API contract | 4. 检索质量 / API 契约 | 4-检索质量--api-契约
### 5. Agent integration / MCP surface | 5. 智能体集成 / MCP 面 | 5-智能体集成--mcp-面
## Design choices that caused the most issues | 制造了最多问题的设计选择 | 制造了最多问题的设计选择
## Maintainer fixes reveal regrets | 维护者的修复暴露了悔意 | 维护者的修复暴露了悔意
## Still-open architectural debts | 仍开放的架构债 | 仍开放的架构债
## Seven "do not repeat" lessons for the Rust rewrite | 给 Rust 重写的七条「勿重蹈」教训 | 给-rust-重写的七条勿重蹈教训
### Driver issues | 驱动 issue 清单 | 驱动-issue-清单

## 链接处理备查

- 新增提示块里 `research-2026-landscape.md` → [`research-2026-landscape.md`](/research-2026-landscape/)；`competitive-parity.md` 属本次「新增页清单」→ [`competitive-parity.md`](/competitive-parity/)（链接文字保留上游文件名）。
- 提示块里的 `ARCHITECTURE.md`、`design-decisions.md` 指上游 agentmemory 仓库文件（非站内页面），保留代码体不译；「§2」为上游文件节号，原文保留。
