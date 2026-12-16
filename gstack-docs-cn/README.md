# gstack 中文文档（非官方翻译）

[gstack](https://github.com/garrytan/gstack) 是 Garry Tan 开源的 Claude Code 虚拟工程团队技能集（MIT）。上游**没有 web 版文档站**——文档以 README + `docs/` 目录的 Markdown 形态发布。本站按 README 的链接面（正文链接 + Docs 表）自建 [Starlight](https://starlight.astro.build/) 站点组织这批文档并全量汉化。

- 源仓库：<https://github.com/garrytan/gstack>
- 快照：`main@6bcdf07b377de1a4a51e62b1bc225b0d377a8701`（2026-12-14 增量同步；首轮基线 `eaf1701d…`，2026-11-06）
- 收录：49 页——README 链接面全量（含 `crew/docs/` 两本手册、`docs/weekly/`、evals 报告与「All docs」索引）；`CHANGELOG.md`、`docs/archive|internals|research/` 与约 80 个技能目录的 SKILL.md 未收录，站内链接外化回 GitHub 原文件；`docs/captain.md` 与 `docs/recommended-harness.md` 上游已缩为指路 stub，站内同步指路并互链真身页
- 非官方翻译，仅供学习交流；内容以英文原文为准

## 本地运行

```bash
npm install
npm run dev      # http://localhost:4321（base 为根路径）
```

## 构建

```bash
# 本地（根路径 base）
npm run build

# 模拟 hub Pages 部署（Git Bash：MSYS2_ENV_CONV_EXCL 防 env 改写）
MSYS2_ENV_CONV_EXCL="DOCS_BASE;DOCS_SITE" \
  DOCS_SITE=https://lif3ng-vibe.github.io \
  DOCS_BASE=/docs-cn/gstack/ \
  npm run build
```

正文内链 `/slug/` 与本地图片 `/images/…` 由 `src/plugins/base-links.mjs`（rehype）在构建期统一加 base 前缀，CI 无需 sed。

## 结构

```
scripts/import-content.mjs   # 一次性迁移：gstack-main 快照 → src/content/docs（frontmatter/链接/图片改写）
scripts/fix-links.mjs        # 锚点回修：.anchor-maps 映射 → 站内链接 #片段 改中文锚点
scripts/verify-anchors.mjs   # 构建后校验：dist 内 href="#…" 与实际 id 匹配
scripts/check-bold-cjk.cjs   # 源级检查：CJK 粗体闭合陷阱（**……。**后文）应为 CLEAN
.anchor-maps/                # 各页标题映射（英文 | 中文 | 新锚点）
GLOSSARY.md                  # 术语表与排版纪律
```

## 同步口径

跟随上游持续同步（首次增量 2026-12-14，基线 `eaf1701d` → `6bcdf07b`）。增量口径：以仓库根 `sync-changes.json`（检查脚本对 `source-map.json` 收录面求交）为变更清单，changed/added 页重译覆盖、removed 页随上游删除；未收录文件链接一律外化 GitHub。锚点：翻译时写 `.anchor-maps/<slug>.map.md`，构建前跑 `fix-links.mjs` 回修、构建后 `verify-anchors.mjs` 校验。
