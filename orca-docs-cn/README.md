# Orca 中文文档

[orca.dev/docs](https://orca.dev/docs) 的非官方中文翻译。基于 Astro + Starlight 重建站点工程，视觉与原站风格统一。

- 原站：https://orca.dev/docs（已自 www.onorca.dev 迁域）
- 上游产品仓库：https://github.com/stablyai/orca
- 翻译快照日期：2026-08-19（首轮，自线上站 RSC 提取）；2026-12-13 增量同步（自上游开源的 `docs/site/content/docs/*.mdx` 对齐）

> **说明**：首轮翻译时文档站源码不在公开仓库，内容从线上站点的 Next.js RSC payload 提取后重建为 Markdown 再汉化。2026-08-30 上游把文档站源码（Next.js + fumadocs）开源进仓库 `docs/site/`，本轮增量同步直接以其中 mdx 为源逐页对齐：Callout 组件转引用块、ImagePlaceholder 转图片（静态图下载至 `public/docs/`）、视频不嵌入。如需逐字核对，请以原站为准。

## 前置要求

- Node.js ≥ 22.12（Astro 7 / Starlight 0.41 要求）
- npm ≥ 9.6

## 本地运行

```bash
npm install
npm run dev      # http://localhost:4321/
```

## 构建

```bash
npm run build    # 产出 dist/
npm run preview  # 本地预览构建产物
```

## 内容范围

共 72 篇文档，按原站结构分为 11 组：开始、Orca 模型、使用智能体、审查与交付代码、在 Orca 中编辑、内置浏览器、Bot、Orca CLI、实用方案、参考、故障排查。

## 翻译说明

- 术语口径见 `GLOSSARY.md`（含"不译名单"）。
- 代码块、命令、配置键、产品名（Orca、Claude Code、Codex、worktree 等）保留英文。
- 按钮/菜单名保留英文加粗并首次出现括注中文。
- 增量同步基线：每页 frontmatter 的 `source` 字段指向上游对应页（orca.dev 域名），上游 diff 由 hub 仓库 `scripts/check-upstream.mjs` 跟踪。