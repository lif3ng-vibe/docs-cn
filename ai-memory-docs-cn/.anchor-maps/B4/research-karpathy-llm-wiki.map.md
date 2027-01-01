# B4 锚点映射——research-karpathy-llm-wiki.md（上游 77e8907 → 29d4950）

行格式：`原英文标题 | 中文标题 | 新锚点`（新锚点 = 中文标题 Astro/github-slugger slug：CJK 保留、拉丁小写、空格转 -、去全角标点；已用项目内 node_modules/github-slugger 实测）。
英文 diff +23/−18：新增页首「Follow-up」提示块（指向 `research-2026-landscape.md`）；正文句读式改写——"an **"idea file"** - explicitly *not*" 拆成两句、Memex 括注改括号、§2 三个子弹与 §2 诚实告示四弹由破折号改冒号、§5 "Translating Karpathy faithfully -"→"Translated faithfully,"、"consolidation … for clients such as Codex and Antigravity CLI"→"for clients without a true session-end hook such as Antigravity CLI"（**语义修正**：finalize-session 流程只服务没有真会话结束钩子的客户端，不再点名 Codex）、"The MCP server is the gatekeeper; the markdown is the contract. No vendor lock."→合并句、"**Honest tension** worth resolving"→"One tension to resolve"。**标题树零变化**。frontmatter title 不变；description 按新首句微调（去破折号、拆句）。

## 1. What Karpathy Actually Said | 1. Karpathy 实际说了什么 | 1-karpathy-实际说了什么
### The core argument (verbatim from the gist) | 核心论点（gist 原文） | 核心论点gist-原文
## 2. The Core Principles | 2. 核心原则 | 2-核心原则
### What Karpathy did *not* explicitly say (honest caveats) | Karpathy 没有明确说的（诚实告示） | karpathy-没有明确说的诚实告示
## 3. Implementation Hints from the Gist | 3. gist 里的实现提示 | 3-gist-里的实现提示
## 4. Related / Competing Ideas | 4. 相关 / 竞争想法 | 4-相关--竞争想法
## 5. Design Implications for a Rust MCP Server for Coding Agents | 5. 对面向编码智能体的 Rust MCP 服务器的设计启示 | 5-对面向编码智能体的-rust-mcp-服务器的设计启示
## Sources | 来源 | 来源

## 链接处理备查

- 新增「Follow-up」提示块里的 `research-2026-landscape.md` 属本次「新增页清单」→ [`research-2026-landscape.md`](/research-2026-landscape/)。
- 本页 Sources 与正文的外链（gist、x.com、arXiv、qmd 等）全部保持上游绝对 URL，不译不动。
