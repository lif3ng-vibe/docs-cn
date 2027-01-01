# B5 锚点映射——programmatic-memory.md（B5 新增页翻译，无既有中文版）

行格式：`原英文标题 | 中文标题 | 新锚点`（## / ### 一行；新锚点 = 中文标题的 github-slugger slug：CJK 保留、拉丁小写、空格转 -、去全角标点）。
上游 docs/programmatic-memory.md（300 行英文）为新增页：H1 `Use ai-memory from your tool` 落进 frontmatter title「从你的工具使用 ai-memory」，H1 不在正文重复。正文 8 个小节（7 个 ## + 1 个 ###）逐段完整翻译，13 个代码块（含 6 段 JSON-RPC heredoc）与上游一一对应，无跳段。
本页正文没有指向自身小节的 `#` 锚点链接，故各行新锚点仅备查。
站内出链（既有页）：`/users/`（2 处）、`/auto-scope/`、`/usage/`、`/frontend-api/`、`/deploy/#回收磁盘空间`（沿用 deploy.md 现网标题「回收磁盘空间」）、`/lifecycle-ops/`。
站内出链（本同步未落地页）：`/external-lifecycle/`（页面级，install 侧已有同款先例）。
清单外目标用上游 GitHub blob 绝对链接：`companions/ai-memory-ts/README.md`、`companions/ai-memory-importer/README.md#generic-external-conversations`；`docs/companion-crates.md` 在上游为行内代码路径（非链接），保留原样。

## Use the TypeScript SDK | 使用 TypeScript SDK | 使用-typescript-sdk
## Connect and choose a scope | 连接并选择作用域 | 连接并选择作用域
## Save, query and hand off through MCP | 经 MCP 保存、查询与交接 | 经-mcp-保存查询与交接
## Change a page only if nobody else has | 仅在无人改动过时修改页面 | 仅在无人改动过时修改页面
## Read changed pages | 读取有变更的页面 | 读取有变更的页面
### Read source-file links | 读取源文件链接 | 读取源文件链接
## Lifecycle from code | 从代码管理生命周期 | 从代码管理生命周期
## Hookless desktop harnesses (`external-conversation`) | 无钩子的桌面外壳（`external-conversation`） | 无钩子的桌面外壳external-conversation
