# codegraph 增量同步进度（issue #12）— 已完成

- 上游：colbymchenry/codegraph，基线 c6aaa20358cd6adcd04b87bdef8e5803ad146f3a → 当前 9eb93750a29fdb5828935cb4988b71dc7406df75
- 范围：上游 `site/src/content/docs/**` 页级口径（初译 18 页 → 现役 19 页）；清单内另含 `site/astro.config.mjs`（侧栏新条目）与 `site/src/pages/index.astro`（落地页一行文案）
- 仓库级 md（docs/design/*、README、AGENTS.md 等 67 个）非站点发布内容，初译未覆盖，本次不译（与初译口径一致）
- 上游 removed：仅 `vitest.config.ts`（非站点文件，无页面删除，无引用清理需求）

## 批次表

| 批次 | 内容 | 页数 | 状态 |
|---|---|---|---|
| B1 | getting-started 6 页 + core-concepts 2 页 + troubleshooting | 9 | ✅ 2b1cb7df |
| B2 | guides 3 页修订 + guides/viewer 新页全译 + astro.config 侧栏条目 + index.astro 落地页文案 | 5 | ✅ cf72b7cd |
| B3 | reference 4 页（cli.md 重写级） | 4 | ✅ 651af526 |
| 终检修复 | viewer/installation 三处 CJK 粗体闭合（`**「…」**`/句号入粗体） | 2 文件 | ✅ 收尾 commit |
| 收尾 | 带 base 构建演练 + dist 校验 | - | ✅ |

## 已译文件清单（本轮 19 个内容文件 + 2 个配置/落地页）

- getting-started：introduction / quickstart / installation / configuration / your-first-graph / next-steps
- core-concepts：knowledge-graph / resolution
- guides：indexing / framework-routes / affected-tests / **viewer（新增）**
- reference：cli / integrations / languages / mcp-server
- 根级：troubleshooting
- 其他：astro.config.mjs（侧栏 +viewer）、src/pages/index.astro（MCP 文案行）

## 构建与验证（DOCS_BASE=/docs-cn/codegraph/ 演练，21 页全绿）

- 新页 dist/guides/viewer/index.html 生成，侧栏条目在 docs 页渲染
- 锚点全命中：#升级之后 / #路由之外 / #敏感文件夹 / #服务器选项 / #php-include-的-web-根目录 / #自定义测试模式 / #跨越进程边界 / #status
- 内链前缀：dist 无一例未带 /docs-cn/codegraph/ 前缀的站内 href
- CJK 粗体：正文（剥 script/style/code/pre）字面 `**` 为 0（唯一命中为 exclude 示例里的 glob `**/vendor/**`，代码内容，与 EN 一致）
- residue-check：唯一命中为 quickstart 既有完整中文行（误报，非本轮改动行）

## 收官说明

全部批次完成，STATUS=done。基线推进（sites.json 的 upstreamSha / manifest / updatedAt）由 workflow 收尾步自动完成，本文件不涉及。
