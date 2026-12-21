# Handy 增量同步 — progress（2026-12-04）

- 模式：git 源码站增量同步（issue #6，label sync，DEPLOY_MODE=auto）
- 分支：translate/handy（RESUME=0，全新开工）
- 基线：from `6e48765b`（sites.json upstreamSha / README 快照 2026-10-24）→ to `c6f143c6`（sync-changes.json currentSha，"chore: update Handy to v0.10.2"）

## 变更清单核对（sync-changes.json ↔ 上游 git diff 实测）

上游 `git diff --name-status 6e48765b c6f143c6` 实测与清单一致，仅 1 个文件：

| 文件 | 状态 | 类型 | 页级口径内？ | 处理 |
|---|---|---|---|---|
| `src/config/downloads.ts` | modified（1 行：`VERSION "0.9.8"` → `"0.10.2"`） | .ts 配置 | 否（仅 md/mdx/mdoc 译） | 参考确认，不动 |

- 该文件仅被 `download.astro` / `PlatformDownload*.tsx` 引用（上游下载页）。
- **本项目首轮即未收录下载页**（README：下载引导统一指向官方下载页 https://handy.computer/download），CN 树无 `src/config/`、无 `download.astro`、无 `PlatformDownload*`。
- CN 树内下载链接均为不带版本号的官方下载页 URL，版本号升级不造成任何陈旧引用 → **本轮零页面变更，无需翻译**。

## 批次

| 批次 | 页数 | 状态 |
|---|---|---|
| B0 核对（无页内变更轮） | 0 | ✅ 核对完成，无可译/可删页面 |

## removed 清单

无（上游 removed = []）。

## 验证

- `npm ci && npm run build` ✅ 18 页构建成功（base `/docs-cn/handy` 无误，见 astro.config.mjs 硬编码 `/docs-cn/handy`）
- dist 抽查：内链/资源均带 `/docs-cn/handy/` 前缀；`getting-started` 与落地页 CJK 正文在位 ✅
- dist / node_modules 未入 git（.gitignore 已覆盖）✅

## 下一步（收官）

本轮无可译变更，STATUS=done。基线推进（upstreamSha/manifest/updatedAt）由 workflow 收尾步自动完成，本文件不改 sites.json。
