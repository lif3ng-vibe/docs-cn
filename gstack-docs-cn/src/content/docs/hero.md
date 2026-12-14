---
title: "Hero 循环与产品截图"
---


本文件夹存放 README hero 循环（`docs/images/hero-loop.gif`）与两张真实产品截图（`docs/images/pr-receipt.png` 与 `docs/images/merge-train.png`）的源分镜脚本与复现步骤。

## 每个素材展示了什么

- **`docs/images/hero-loop.gif`**（64 秒，960×576）：对 `docs/hero/storyboard.html` 的确定性 `/design-motion` 采集。每一条命令、每一张浏览器截图、每一个控制台错误、每一条跨模型 `/review` 发现、每一个 diff、每一次测试运行与每一个绑定 head 的回执，都来自在一个用完即弃的演示应用（LedgerBox Billing）上的真实运行：
  1. **`/qa`（0–22 秒）**：gstack 的无头浏览器（`$B`）映射交互引用（`@e1`、`@e2`、`@e3`），应用促销码 `SAVE20`，复现 `$NaN` 与控制台 `TypeError`，加一个失败的回归测试，修掉 schema 不匹配，再以零控制台错误复核 `$38.40`。
  2. **`/review`（22–43 秒）**：第二模型评审者（`anthropic/claude-opus-5-5`）审计 `src/payouts.ts`，标出 `await gateway.transfer()` 跨越处的 P0 先检查后行动双重付款竞态，用一个失败的并发测试复现它（`Expected: 1, Received: 2`），并核验原子化的 `store.reserve()` 补丁（`4 pass, 0 fail`，只在明确拒绝时释放，且在释放 `catch` 之外完成收尾）。
  3. **`/gstack-ship`（43–64 秒）**：运行 `bun test`、`git diff main | gstack-redact --repo-visibility public` 与 `gstack-plain-title check`，然后开一个带着浏览器 QA 前后截图与绑定 head 的 `gstack-ship-receipt` 的 PR。
- **`docs/images/pr-receipt.png`**：来自 [PR #4923](https://github.com/garrytan/gstack/pull/4923) 的真实 `gstack-ship-receipt` 块的高 DPI（2×）裁剪截图，显示 head SHA、测试通过数、合并前检查通过、两轮评审循环与第二模型评审记录。
- **`docs/images/merge-train.png`**：[gstack v1.105.3.0 发布](https://github.com/garrytan/gstack/releases/tag/v1.105.3.0)的高 DPI（2×）裁剪截图，显示 18 个已核验的 PR 一同落地，带大白话发布说明与 compare 链接。

## 重录 hero 循环

前提条件：Bun（v1.4.2+）、`ffmpeg` 与 gstack 的 Chromium（`bin/gstack-browser-ensure`）。

### 1. 交互式预览分镜脚本

在任意浏览器打开 `docs/hero/storyboard.html`：

- `storyboard.html?loop`——连续 64 秒播放
- `storyboard.html?still`——最终静帧（无动画；`prefers-reduced-motion: reduce` 下也用这帧）
- `storyboard.html?t=13`——直接跳到任意秒数的时间戳，检查布局与排版

### 2. 用 `/design-motion` 采集确定性帧

对 `docs/hero/storyboard.html` 运行 `gstack-motion-capture.ts`。采集以 60 fps 步进一个假时钟，并遮罩 `[data-motion-clip]`，让溢出检查能验证应用外壳之外没有任何东西在动：

```bash
OUT="/tmp/hero-motion-cap"
bin/gstack-motion-capture.ts docs/hero/storyboard.html \
  --size 1200x720 \
  --cycle 64 \
  --out "$OUT" \
  --mask '[data-motion-clip]'
```

### 3. 导出之前跑四项动效检查

```bash
bin/gstack-motion-encode check "$OUT" \
  --layout app \
  --dissolve-at 63.0 \
  --empty-from 63.6 \
  --intro-end 2.2
```

四项检查（`seam`、`empty-beat`、`rest`、`overflow`）都必须报 `pass` 并以 `MOTION_RESULT: clean` 结束。编码之前打开 `$OUT/contact-sheet.png` 检查循环里的 12 个帧。

### 4. 导出适合网页的 GIF

```bash
bin/gstack-motion-encode export "$OUT" \
  --name hero \
  --formats loop \
  --gif-fps 10
cp "$OUT/hero-loop.gif" docs/images/hero-loop.gif
```

在 `--gif-fps 10`（960×576 的 640 帧，2.0 MB）下，`hero-loop.gif` 保持清晰，且远低于 GitHub 的 README 渲染预算。若要调整 `--gif-fps`，请用 100 的约数（例如 `5`、`10`、`20`），使帧延迟在 GIF 厘秒单位里保持精确。

## 重拍产品截图

两张 PNG 都用 Playwright Chromium 以 `deviceScaleFactor: 2` 直接从公开的 GitHub 页面实拍，紧贴回执或发布卡片裁剪，不含任何作者页眉、头像、内部 issue 代码或人名：

1. **`docs/images/pr-receipt.png`**：加载一个其 `gstack-ship-receipt` 不含内部 issue 代码或人名的已合并 PR（例如 [PR #4923](https://github.com/garrytan/gstack/pull/4923)），展开 `Agent notes`，关掉 GitHub 的吸顶页眉与复制按钮，设 `pre-wrap` 让长 URL 永不横向裁切，然后对 `gstack-ship-receipt` 的 `<pre>` 块截图。
2. **`docs/images/merge-train.png`**：加载一个公开的多 PR GitHub 发布页，其条目只带不含内部 issue 代码的普通 PR 链接（例如 [v1.105.3.0](https://github.com/garrytan/gstack/releases/tag/v1.105.3.0)），然后对 `.markdown-body` 发布卡片截图。

## 提交前的公共安全检查

开 PR 之前，打开每张导出的 PNG 与 GIF 的关键帧，核对：

- 排版锐利，零裁切行、零面板重叠
- 只有真实采集的输出（没有占位文字）
- 零人名、零机器名、零内部 issue 代码、零机密
- 机密扫描干净（`git diff main | bin/gstack-redact --repo-visibility public`）
