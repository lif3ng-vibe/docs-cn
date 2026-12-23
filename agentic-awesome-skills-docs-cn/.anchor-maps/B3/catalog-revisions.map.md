# 锚点映射：docs/users/catalog-revisions.md（B3）

| 英文 slug | 中文标题 | 中文 slug |
| --- | --- | --- |
| pin-a-catalog-revision-independently-of-the-runtime | 独立于运行时固定目录修订 | 独立于运行时固定目录修订 |
| import-verified-catalog-data | 导入已验证的目录数据 | 导入已验证的目录数据 |
| check-the-cached-catalog | 检查已缓存的目录 | 检查已缓存的目录 |
| pin-the-local-mcp | 固定本地 MCP | 固定本地-mcp |
| preserve-and-roll-back-a-selection | 保留并回滚选择 | 保留并回滚选择 |
| distribution-boundaries | 分发边界 | 分发边界 |

## S1 增量（issue #26，基线 8d8669e8 → 6cf6489）

供 remap-cross-anchors.cjs 解析的无管道行（B3 表格行不参与解析）：

Pin a catalog revision independently of the runtime | 独立于运行时固定目录修订 | 独立于运行时固定目录修订
Import verified catalog data | 导入已验证的目录数据 | 导入已验证的目录数据
Check the cached catalog | 检查已缓存的目录 | 检查已缓存的目录
Pin the local MCP | 固定本地 MCP | 固定本地-mcp
Preserve and roll back a selection | 保留并回滚选择 | 保留并回滚选择
Distribution boundaries | 分发边界 | 分发边界

v23 新增 H2「Check the cached catalog」（位于导入小节之后、固定本地 MCP 之前）；其余标题不变。

## 同页改写

无（本页无 `(#xxx)` 同页锚点链接）。

## 跨页锚点改写

无。本页唯一跨页链接为 `[AAS Core](aas-core.md)`（B3 已译页），无 `#` 锚点，路径逐字节保留，文字「AAS Core」按术语不译。

## 跨页待回修

无。

## 备注

- MCP 首次出现（原第 3 行）按站点惯例注为「MCP（Model Context Protocol，MCP）」。
- 术语对齐既有译文：「stack manifest」→「技术栈清单」、「plan」→「计划」、「release」→「发布版本」、「revision」→「修订」（见 aas-core.md、faq.md）。
