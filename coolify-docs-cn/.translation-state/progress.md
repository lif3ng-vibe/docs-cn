# coolify 增量同步 progress

- **模式**：git（源码站 md 增量）· OVER_THRESHOLD=1 · DEPLOY_MODE=auto · issue #21
- **基线**：coollabsio/coolify-docs@`7494fb3b484a00f17d3f99e27d239e3328265e94`（上一快照 2026-10-24 / 翻译完成 2026-10-27）
- **变更规模**：md/mdx 页面 **364**（added 55 / changed 309）+ 非 md 文件 107（代码/配置/图片，仅参考不译）+ removed 2
- **术语**：无新增约定，沿用仓库根 GLOSSARY.md

## 页级口径

- `content/docs/**/*.mdx` = 译页；`meta.json` = 导航结构（保留中文标题、跟随上游结构，归入对应目录批）
- CLI `command-reference/commands/**` = 生成器产物：更新 `scripts/fixtures/coolify-cli-llms-full.txt` 语料（翻译 Description 行）→ `bun run generate:cli-reference` 再生，不逐页手翻
- 非 md 代码/配置原样同步保构建，**守护本地差异 7 项**（README「与上游的差异」表：site.shared.ts/vite.config base、生成器 catalog env、postbuild CJK 字体、carbon-ads 禁用、__root i18n/404、images base 前缀）
- removed：`content/docs/cli/command-reference/commands/config.mdx`（页，被 config/ 组 15 页替代）、`atlas.json`（非页文件）→ B0 删除

## 批次表

| 批 | 内容 | 页数 | 状态 |
|---|---|---|---|
| B0 | 底座：非 md 同步（守本地差异）+ CLI fixture 语料中文化 + 再生 + 删 config.mdx/atlas.json + 带 base 构建演练 | CLI 36 | ⬜ |
| B1 | 新页批（非 CLI added 29）：services 12 / core 11 / applications 2 / mcp 1 / kb 1 / troubleshoot 2 | 29 | ⬜ |
| B2 | services 变更批（changed 97，单页轻量） | 97 | ⬜ |
| B3 | core 变更批（changed 73 + 相关 meta.json） | 73 | ⬜ |
| B4 | applications 变更 35 + api 7 + 根级入门 5（+ meta.json） | 47 | ⬜ |
| B5 | databases 19 + troubleshoot 12 + integrations 6 | 37 | ⬜ |
| B6 | mcp 21 + knowledge-base 2 + contribute 3 | 26 | ⬜ |
| B7 | 终检：residue / CJK 粗体闭合扫描 + 全量带 base 构建 + progress 对齐 + STATUS=done | 0 | ⬜ |

## 已完成

- [x] 变更清点 + 分批方案回帖（等 /reply 确认，2026-12-17）

## 下一步

等用户 `/reply` 确认批方案 → RESUME=1 按批执行；每批 commit + push + issue 回帖进度。
