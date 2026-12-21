# openui 文档站中文镜像（docs-cn）

> 非官方翻译声明：本目录是 [OpenUI 文档站](https://www.openui.com/) 的社区中文镜像，与 OpenUI 官方无关。
> 上游源码：https://github.com/thesysdev/openui（`main@9230764`，快照日期 2026-12-07）。
> 上游文档站本身即该仓库的 `docs/` 子包（Next.js 16 + Fumadocs 16 + Tailwind 4，pnpm monorepo），
> 本镜像按源码构建静态导出，不做 HTML 抓站。后续要同步上游更新，以上述快照 commit 为 diff 基准。

## 翻译范围

- `docs/content/`：docs 119 篇 MDX + blog 12 篇全量汉化（含 frontmatter title/description、侧栏 meta.json）
- 营销页：首页 sections/导航/页脚、OpenUI Cloud（含 gateway/observability）、Dashboards、Benchmarks、
  Appless、Labs、OUI-1、OpenClaw OS、定价、champions、demo-unavailable、debug 全部 TSX 可见文案
- docs UI：侧栏操作、复制反馈、图表/示意组件、lib 图表数据文案
- 保留英文：代码块/命令/API 名、推文原文（第三方引述）、JSON-LD 机器数据、
  演示数据值与模型名、被逻辑比较引用的判断键（CSS data-* / 记录键 / 联合类型）
- 托管 demo（www.openui.com/demo/*）为外部 Vercel 应用，不在源码内：
  静态站以 `NEXT_PUBLIC_DEMOS_DISABLED=1` 出桩页跳转 `demo-unavailable`

## 本地开发

前置：Node 22（上游 packages 声明 `^22.22.3 || ^24 || ^26`）、pnpm 10.33.0（`corepack enable`）。

```bash
pnpm install                      # workspace 根
pnpm run build:packages           # 先构建 packages（docs 依赖其 dist）
cd docs
pnpm dev                          # 上游原行为，服务器模式 dev
```

## 静态导出构建（镜像口径）

导出改造走环境变量开关（不设置即回上游行为，见 `docs/next.config.mjs` 头注）：

```bash
cd docs
NEXT_OUTPUT=export \
NEXT_BASE_PATH=/docs-cn/openui \
NEXT_PUBLIC_SITE_URL=https://lif3ng-vibe.github.io/docs-cn/openui \
NEXT_PUBLIC_DEMOS_DISABLED=1 \
pnpm build
node scripts/export-stubs.mjs     # redirects→meta-refresh 桩页 + /demo/* 桩页
```

产物在 `docs/out/`（GitHub Pages 子路径 `/docs-cn/openui/` 托管，trailingSlash 布局，
233 个页面目录 + 78 桩页 + 119 个 .mdx llms.txt 端点）。

## 目录速览

```
docs/                 # 文档站子包（上游 vendored + 最小导出分叉，fork 点见 next.config.mjs 注释）
  content/            # MDX 内容（已汉化）
  app/(home)/         # 营销页（已汉化）
  lib/                # 站点元数据/导航/图表数据（已汉化可见文案）
  scripts/export-stubs.mjs   # 中文镜像新增：静态导出收尾
packages/             # 上游框架包（原样，未改动）
shared/ scripts/      # 上游 vendoring（packages 构建引用）
tools/                # 中文镜像新增：repair-cross-anchors.mjs / verify-anchors.mjs
.anchor-maps/         # 各批次标题锚点映射（原英文 | 中文 | 新锚点）
.translation-state/   # 翻译进度账本（progress.md / STATUS / GLOSSARY）
```

## 导出改造清单（B0，最小分叉）

- `docs/next.config.mjs`：`NEXT_OUTPUT=export` → output/trailingSlash/images.unoptimized；
  `NEXT_BASE_PATH`；headers/redirects/rewrites 导出模式置空
- `docs/lib/site-url.ts`：BASE_URL 读 `NEXT_PUBLIC_SITE_URL`（canonical/sitemap/OG/llms.txt）
- 删 `docs/proxy.ts`、`docs/app/api/`（静态导出无服务器能力；GitHub 星标数有 fallback）
- `docs/lib/analytics.ts`：PostHog 默认关闭（`NEXT_PUBLIC_POSTHOG_KEY` 显式开启才启用）
- `docs/lib/docs-navigation.ts`：侧栏 separator 名与中文 meta.json 对齐（`聊天界面`）
