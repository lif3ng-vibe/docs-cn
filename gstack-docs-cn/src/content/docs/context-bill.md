---
title: "每技能上下文账单"
---

每个已发布的 Claude 宿主顶层 gstack 技能的逐技能 token 开销（`/claude-code` 这类仅面向非 Claude 宿主的技能在这里没有顶层 `SKILL.md`）：会话启动时加载的被动 frontmatter（passive frontmatter）、入口文件的被调用正文（invoked body：`SKILL.md` 加强制的 `sections/preamble.md` 与预加载（eager）引用）、**整轮**（full run：入口载荷加上执行期间读取的所有其余 `sections/**/*.md` 与传递引用到的技能内 `.md` 文件，已去重）、10 轮与 25 轮会话里入口文件的累计缓存重读 token，以及对照朴素 Claude Opus（plain Opus，不带 gstack 的基线）的公开计次（counted）正面对比结果。

由 `bun --no-env-file --config=/dev/null bin/gstack-context-bill --write docs/context-bill.md` 确定性生成，并在 CI 里由 `bun --no-env-file --config=/dev/null bin/gstack-context-bill --check docs/context-bill.md` 校验。

**Token 模式**：离线估算（按内容类别校准的字节/token 比率；单文件平均误差 7.4%，系统偏差 <0.5%，最差单文件可达 ±40%）。要拿 Anthropic `count_tokens` 的精确计数，运行 `bin/gstack-context-bill --exact --markdown`。字节数是精确的。

**技能包分类来源**：`packs/skill-packs.json` · **实测差值台账**：[docs/context-bill-measured.json](https://github.com/garrytan/gstack/blob/main/docs/context-bill-measured.json)。

## 汇总总计

| 技能包 | 技能数 | 被动 frontmatter | 被调用正文合计 | 被调用正文中位数 | 最重被调用正文 | 整轮合计 | 最重整轮 |
|---|---:|---:|---:|---:|---:|---:|---:|
| **核心（`core`）** | 10 | 8.6 KB (~2,207 tok) | 89.2 KB (~21,873 tok) | ~2,733 tok | ~2,760 tok (`/office-hours`) | 1.2 MB (~315,725 tok) | ~94,793 tok (`/gstack-ship` (`ship`)) |
| **选装（`opt-in`）** | 55 | 26.2 KB (~6,736 tok) | 1.1 MB (~282,682 tok) | ~4,421 tok | ~18,873 tok (`/design-review`) | 1.7 MB (~448,492 tok) | ~30,541 tok (`/plan-devex-review`) |
| **已发布顶层目录合计** | 65 | 34.8 KB (~8,943 tok) | 1.2 MB (~304,555 tok) | ~3,600 tok | ~18,873 tok (`/design-review`) | 2.9 MB (~764,217 tok) | ~94,793 tok (`/gstack-ship` (`ship`)) |

默认 `./setup` 安装核心包（10 个技能）加上始终启用的 `/gstack-upgrade`（共 11 个顶层技能；省略 54 个选装技能），相对全部 65 个已发布顶层技能，把会话启动时的被动 frontmatter 削减 ~6,662 tok（74%）（仅包成员一项：10 个核心对 65 个总量即 ~6,736 tok，75%）。

根路由 `SKILL.md`（`/gstack`，安装为 `_gstack-command`）：被动 409 B（~103 tok），正文 15.6 KB（~3,790 tok）（与 65 个顶层技能分开统计）。

## 最重的 10 个被调用正文

| 排名 | 技能 | 技能包 | `SKILL.md` | 强制 preamble 与引用 | 被调用正文 | 整轮 | 10 轮重读 | 25 轮重读 |
|---:|---|---|---:|---:|---:|---:|---:|---:|
| 1 | `/design-review` | opt-in | 76.1 KB (~18,515 tok) | 1.4 KB (~358 tok) | 77.5 KB (~18,873 tok) | 118.1 KB (~29,526 tok) | ~188,730 tok | ~471,825 tok |
| 2 | `/devex-review` | opt-in | 53.0 KB (~12,891 tok) | 1.4 KB (~358 tok) | 54.4 KB (~13,249 tok) | 54.4 KB (~13,249 tok) | ~132,490 tok | ~331,225 tok |
| 3 | `/retro` | opt-in | 48.4 KB (~11,774 tok) | 1.4 KB (~358 tok) | 49.8 KB (~12,132 tok) | 57.1 KB (~14,044 tok) | ~121,320 tok | ~303,300 tok |
| 4 | `/plan-design-review` | opt-in | 48.0 KB (~11,666 tok) | 1.4 KB (~358 tok) | 49.3 KB (~12,024 tok) | 98.8 KB (~25,008 tok) | ~120,240 tok | ~300,600 tok |
| 5 | `/plan-devex-review` | opt-in | 39.3 KB (~9,557 tok) | 1.4 KB (~358 tok) | 40.7 KB (~9,915 tok) | 119.2 KB (~30,541 tok) | ~99,150 tok | ~247,875 tok |
| 6 | `/sync-gbrain` | opt-in | 35.4 KB (~8,600 tok) | 1.4 KB (~358 tok) | 36.7 KB (~8,957 tok) | 36.7 KB (~8,957 tok) | ~89,570 tok | ~223,925 tok |
| 7 | `/design-consultation` | opt-in | 35.0 KB (~8,515 tok) | 1.4 KB (~358 tok) | 36.4 KB (~8,873 tok) | 78.8 KB (~20,001 tok) | ~88,730 tok | ~221,825 tok |
| 8 | `/setup-gbrain` | opt-in | 34.9 KB (~8,482 tok) | 1.4 KB (~358 tok) | 36.2 KB (~8,840 tok) | 84.4 KB (~21,479 tok) | ~88,400 tok | ~221,000 tok |
| 9 | `/design-shotgun` | opt-in | 32.7 KB (~7,963 tok) | 1.4 KB (~358 tok) | 34.1 KB (~8,321 tok) | 48.7 KB (~12,147 tok) | ~83,210 tok | ~208,025 tok |
| 10 | `/plan-tune` | opt-in | 31.4 KB (~7,635 tok) | 1.4 KB (~358 tok) | 32.8 KB (~7,993 tok) | 32.8 KB (~7,993 tok) | ~79,930 tok | ~199,825 tok |

## 最重的 10 个整轮

按整轮 token 降序排名：入口文件被调用正文加上所有其余 `sections/**/*.md` 与传递引用到的技能内 `.md` 文件（已去重；见 [方法说明](#methodology)）。

| 排名 | 技能 | 技能包 | 被调用正文 | 额外 sections 与引用 | 整轮 |
|---:|---|---|---:|---:|---:|
| 1 | `/gstack-ship`（`ship`） | core | 11.1 KB (~2,728 tok) | 350.6 KB（~92,065 tok）（20 个文件） | 361.7 KB (~94,793 tok) |
| 2 | `/review` | core | 11.1 KB (~2,738 tok) | 223.4 KB（~58,515 tok）（21 个文件） | 234.5 KB (~61,253 tok) |
| 3 | `/plan-ceo-review` | core | 11.1 KB (~2,716 tok) | 125.5 KB（~32,952 tok）（2 个文件） | 136.6 KB (~35,668 tok) |
| 4 | `/office-hours` | core | 11.2 KB (~2,760 tok) | 117.3 KB（~30,801 tok）（11 个文件） | 128.5 KB (~33,561 tok) |
| 5 | `/plan-eng-review` | core | 11.1 KB (~2,738 tok) | 115.6 KB（~30,348 tok）（2 个文件） | 126.7 KB (~33,086 tok) |
| 6 | `/autoplan` | core | 11.2 KB (~2,755 tok) | 108.9 KB（~28,598 tok）（11 个文件） | 120.1 KB (~31,353 tok) |
| 7 | `/plan-devex-review` | opt-in | 40.7 KB (~9,915 tok) | 78.6 KB（~20,626 tok）（3 个文件） | 119.2 KB (~30,541 tok) |
| 8 | `/design-review` | opt-in | 77.5 KB (~18,873 tok) | 40.6 KB（~10,653 tok）（5 个文件） | 118.1 KB (~29,526 tok) |
| 9 | `/plan-design-review` | opt-in | 49.3 KB (~12,024 tok) | 49.5 KB（~12,984 tok）（2 个文件） | 98.8 KB (~25,008 tok) |
| 10 | `/qa` | core | 11.2 KB (~2,753 tok) | 78.9 KB（~20,573 tok）（13 个文件） | 90.1 KB (~23,326 tok) |

## 全部已发布顶层技能

按被调用正文 token 降序排序（并列时先按被调用字节降序，再按技能文件夹名）。`Invoked body` 度量入口载荷（`SKILL.md` + 强制 `sections/preamble.md` + 预加载 `references/*.md`）。`Full run` 在此之上再加上技能文件夹内所有其余 `sections/**/*.md`，以及从任一已包含文件的围栏代码块之外传递引用到的所有其他技能内 `.md` 文件（排除 `test/` 夹具与外宿主文件，按真实路径去重）。累计重读两列只对入口文件的被调用正文套用 `invoked_tokens × 10` 与 `invoked_tokens × 25`。

| 技能 | 技能包 | 被动 frontmatter | 被调用正文 | 整轮 | 10 轮重读 | 25 轮重读 | 对照朴素 Opus 的实测差值 |
|---|---|---:|---:|---:|---:|---:|---|
| `/design-review` | opt-in | 494 B（~124 tok） | 77.5 KB（~18,873 tok）；+1.4 KB preamble | 118.1 KB（~29,526 tok）；+5 个 sections | ~188,730 tok | ~471,825 tok | 待计次运行 |
| `/devex-review` | opt-in | 405 B（~102 tok） | 54.4 KB（~13,249 tok）；+1.4 KB preamble | 54.4 KB（~13,249 tok） | ~132,490 tok | ~331,225 tok | 待计次运行 |
| `/retro` | opt-in | 1.0 KB（~259 tok） | 49.8 KB（~12,132 tok）；+1.4 KB preamble | 57.1 KB（~14,044 tok）；+1 个 section | ~121,320 tok | ~303,300 tok | 待计次运行 |
| `/plan-design-review` | opt-in | 439 B（~110 tok） | 49.3 KB（~12,024 tok）；+1.4 KB preamble | 98.8 KB（~25,008 tok）；+2 个 sections | ~120,240 tok | ~300,600 tok | 待计次运行 |
| `/plan-devex-review` | opt-in | 432 B（~108 tok） | 40.7 KB（~9,915 tok）；+1.4 KB preamble | 119.2 KB（~30,541 tok）；+2 个 sections、+1 个引用 | ~99,150 tok | ~247,875 tok | 待计次运行 |
| `/sync-gbrain` | opt-in | 459 B（~115 tok） | 36.7 KB（~8,957 tok）；+1.4 KB preamble | 36.7 KB（~8,957 tok） | ~89,570 tok | ~223,925 tok | 待计次运行 |
| `/design-consultation` | opt-in | 1.1 KB（~284 tok） | 36.4 KB（~8,873 tok）；+1.4 KB preamble | 78.8 KB（~20,001 tok）；+1 个 section | ~88,730 tok | ~221,825 tok | 待计次运行 |
| `/setup-gbrain` | opt-in | 484 B（~121 tok） | 36.2 KB（~8,840 tok）；+1.4 KB preamble | 84.4 KB（~21,479 tok）；+5 个 sections、+1 个引用 | ~88,400 tok | ~221,000 tok | 待计次运行 |
| `/design-shotgun` | opt-in | 1.1 KB（~277 tok） | 34.1 KB（~8,321 tok）；+1.4 KB preamble | 48.7 KB（~12,147 tok）；+2 个 sections | ~83,210 tok | ~208,025 tok | 待计次运行 |
| `/plan-tune` | opt-in | 529 B（~133 tok） | 32.8 KB（~7,993 tok）；+1.4 KB preamble | 32.8 KB（~7,993 tok） | ~79,930 tok | ~199,825 tok | 待计次运行 |
| `/codex` | opt-in | 392 B（~98 tok） | 32.0 KB（~7,801 tok）；+1.4 KB preamble | 69.1 KB（~17,562 tok）；+3 个 sections | ~78,010 tok | ~195,025 tok | 待计次运行 |
| `/spec` | opt-in | 487 B（~122 tok） | 31.4 KB（~7,658 tok）；+1.4 KB preamble | 64.8 KB（~16,445 tok）；+1 个 section | ~76,580 tok | ~191,450 tok | 待计次运行 |
| `/design-html` | opt-in | 449 B（~113 tok） | 30.1 KB（~7,343 tok）；+1.4 KB preamble | 54.0 KB（~13,620 tok）；+4 个 sections | ~73,430 tok | ~183,575 tok | 待计次运行 |
| `/browse` | opt-in | 411 B（~103 tok） | 29.5 KB（~7,170 tok） | 48.3 KB（~12,111 tok）；+1 个 section | ~71,700 tok | ~179,250 tok | 待计次运行 |
| `/eval-plan` | opt-in | 487 B（~122 tok） | 29.1 KB（~7,109 tok）；+1.4 KB preamble | 29.1 KB（~7,109 tok） | ~71,090 tok | ~177,725 tok | 待计次运行 |
| `/captain` | opt-in | 513 B（~129 tok） | 28.0 KB（~6,840 tok）；+1.4 KB preamble | 71.5 KB（~18,255 tok）；+14 个引用 | ~68,400 tok | ~171,000 tok | 待计次运行 |
| `/land-and-deploy` | opt-in | 403 B（~101 tok） | 27.8 KB（~6,799 tok）；+1.4 KB preamble | 90.0 KB（~23,116 tok）；+4 个 sections | ~67,990 tok | ~169,975 tok | 待计次运行 |
| `/canary` | opt-in | 368 B（~92 tok） | 27.4 KB（~6,681 tok）；+1.4 KB preamble | 27.4 KB（~6,681 tok） | ~66,810 tok | ~167,025 tok | 待计次运行 |
| `/benchmark` | opt-in | 402 B（~101 tok） | 25.9 KB（~6,309 tok） | 29.6 KB（~7,270 tok）；+1 个 section | ~63,090 tok | ~157,725 tok | 待计次运行 |
| `/gstack-upgrade` | opt-in | 294 B（~74 tok） | 23.5 KB（~5,724 tok） | 23.5 KB（~5,724 tok） | ~57,240 tok | ~143,100 tok | 待计次运行 |
| `/scrape` | opt-in | 429 B（~108 tok） | 22.7 KB（~5,525 tok） | 22.7 KB（~5,525 tok） | ~55,250 tok | ~138,125 tok | 待计次运行 |
| `/document-generate` | opt-in | 554 B（~139 tok） | 20.5 KB（~5,014 tok）；+1.4 KB preamble | 20.5 KB（~5,014 tok） | ~50,140 tok | ~125,350 tok | 待计次运行 |
| `/skillify` | opt-in | 435 B（~109 tok） | 19.9 KB（~4,866 tok）；+1.4 KB preamble | 19.9 KB（~4,866 tok） | ~48,660 tok | ~121,650 tok | 待计次运行 |
| `/setup-deploy` | opt-in | 404 B（~101 tok） | 19.7 KB（~4,816 tok）；+1.4 KB preamble | 19.7 KB（~4,816 tok） | ~48,160 tok | ~120,400 tok | 待计次运行 |
| `/health` | opt-in | 448 B（~112 tok） | 18.9 KB（~4,631 tok）；+1.4 KB preamble | 18.9 KB（~4,631 tok） | ~46,310 tok | ~115,775 tok | 待计次运行 |
| `/qa-only` | opt-in | 420 B（~105 tok） | 18.5 KB（~4,537 tok）；+1.4 KB preamble | 31.7 KB（~7,999 tok）；+2 个 sections | ~45,370 tok | ~113,425 tok | 待计次运行 |
| `/ios-qa` | opt-in | 453 B（~114 tok） | 18.2 KB（~4,464 tok）；+1.4 KB preamble | 23.5 KB（~5,842 tok）；+1 个引用 | ~44,640 tok | ~111,600 tok | 待计次运行 |
| `/pair-agent` | opt-in | 359 B（~90 tok） | 18.1 KB（~4,421 tok）；+1.4 KB preamble | 18.1 KB（~4,421 tok） | ~44,210 tok | ~110,525 tok | 待计次运行 |
| `/test-audit` | opt-in | 458 B（~115 tok） | 16.8 KB（~4,111 tok）；+1.4 KB preamble | 16.8 KB（~4,111 tok） | ~41,110 tok | ~102,775 tok | 待计次运行 |
| `/design-motion` | opt-in | 479 B（~120 tok） | 15.5 KB（~3,808 tok）；+1.4 KB preamble | 38.5 KB（~9,830 tok）；+4 个 sections | ~38,080 tok | ~95,200 tok | 待计次运行 |
| `/make-pdf` | opt-in | 391 B（~98 tok） | 15.2 KB（~3,688 tok） | 15.2 KB（~3,688 tok） | ~36,880 tok | ~92,200 tok | 待计次运行 |
| `/ubicloud` | opt-in | 403 B（~101 tok） | 14.9 KB（~3,641 tok）；+1.4 KB preamble | 14.9 KB（~3,641 tok） | ~36,410 tok | ~91,025 tok | 待计次运行 |
| `/document-release` | opt-in | 402 B（~101 tok） | 14.7 KB（~3,600 tok）；+1.4 KB preamble | 61.3 KB（~15,848 tok）；+2 个 sections | ~36,000 tok | ~90,000 tok | 待计次运行 |
| `/open-gstack-browser` | opt-in | 410 B（~103 tok） | 13.1 KB（~3,179 tok） | 13.1 KB（~3,179 tok） | ~31,790 tok | ~79,475 tok | 待计次运行 |
| `/deslop-shared-libs` | opt-in | 320 B（~80 tok） | 13.0 KB（~3,161 tok） | 13.0 KB（~3,161 tok） | ~31,610 tok | ~79,025 tok | 待计次运行 |
| `/modernize` | opt-in | 481 B（~121 tok） | 12.5 KB（~3,074 tok）；+1.4 KB preamble | 12.5 KB（~3,074 tok） | ~30,740 tok | ~76,850 tok | 待计次运行 |
| `/office-hours` | core | 1.2 KB（~320 tok） | 11.2 KB（~2,760 tok）；+1.4 KB preamble | 128.5 KB（~33,561 tok）；+11 个 sections | ~27,600 tok | ~69,000 tok | 待计次运行 |
| `/autoplan` | core | 1.6 KB（~401 tok） | 11.2 KB（~2,755 tok）；+1.4 KB preamble | 120.1 KB（~31,353 tok）；+10 个 sections、+1 个引用 | ~27,550 tok | ~68,875 tok | 待计次运行（[gstack-evals#364](https://github.com/garrytan/gstack-evals/pull/364); [注 1](#measured-eval-notes)) |
| `/qa` | core | 456 B（~114 tok） | 11.2 KB（~2,753 tok）；+1.4 KB preamble | 90.1 KB（~23,326 tok）；+9 个 sections、+4 个引用 | ~27,530 tok | ~68,825 tok | 待计次运行 |
| `/landing-report` | opt-in | 396 B（~99 tok） | 11.2 KB（~2,744 tok）；+1.4 KB preamble | 11.2 KB（~2,744 tok） | ~27,440 tok | ~68,600 tok | 待计次运行 |
| `/plan-eng-review` | core | 494 B（~124 tok） | 11.1 KB（~2,738 tok）；+1.4 KB preamble | 126.7 KB（~33,086 tok）；+2 个 sections | ~27,380 tok | ~68,450 tok | 待计次运行（[gstack-evals#364](https://github.com/garrytan/gstack-evals/pull/364); [注 2](#measured-eval-notes)) |
| `/review` | core | 1.1 KB (~270 tok) | 11.1 KB（~2,738 tok）；+1.4 KB preamble | 234.5 KB（~61,253 tok）；+5 个 sections、+16 个引用 | ~27,380 tok | ~68,450 tok | +33.33pp [+16.67, +50.00] Recall@minP>=0.5（33.33% [10/30] vs 0.00% [0/30]，两遍朴素 Opus none-2x，sign-flip p=0.00199，McNemar p=0.00195），F1 +31.33pp [+16.67, +46.89]（31.33% vs 0.00%，p=0.00097；$2.95 vs $1.17/PR 计量 API 成本，$1.26/PR 台账入账）；对保持原样的 #5002（n=29）：34.48% vs 13.79%（+20.69pp [-3.45, +41.38]，NI p=0.00236），F1 32.41% vs 13.79%（+18.62pp [-1.84, +38.62]，NI p=0.00140），API 成本/PR -19.5%（$2.92 vs $3.63，p=0.00178），$/评分器匹配阻断项 -70.7%（$7.70 vs $26.30），specialists -36.0%（110 vs 172）（[gstack-evals#535 @ fe84a7ba84aa](https://github.com/garrytan/gstack-evals/blob/fe84a7ba84aa23536609fe30ac16c8a4c0ba2889/wiki/board/2026-12-05-review-5088-heldout-confirmation-results/README.md)；[注 3](#measured-eval-notes)） |
| `/gstack-ship` （`ship`） | core | 457 B（~115 tok） | 11.1 KB（~2,728 tok）；+1.4 KB preamble | 361.7 KB（~94,793 tok）；+19 个 sections、+1 个引用 | ~27,280 tok | ~68,200 tok | 待计次运行 |
| `/plan-ceo-review` | core | 1.3 KB（~341 tok） | 11.1 KB（~2,716 tok）；+1.4 KB preamble | 136.6 KB（~35,668 tok）；+2 个 sections | ~27,160 tok | ~67,900 tok | +0.0pp [-7.3, +7.2] (34.3% vs 34.3%); GPT-6.1 Sol +0.0pp [-6.0, +6.0] （[gstack-evals#273](https://github.com/garrytan/gstack-evals/pull/273)；[注 4](#measured-eval-notes)） |
| `/runaway-stopper` | opt-in | 423 B（~106 tok） | 11.0 KB（~2,667 tok） | 13.5 KB（~3,334 tok）；+2 个引用 | ~26,670 tok | ~66,675 tok | 待计次运行 |
| `/diagram` | opt-in | 484 B（~121 tok） | 10.8 KB（~2,628 tok） | 10.8 KB（~2,628 tok） | ~26,280 tok | ~65,700 tok | 待计次运行 |
| `/benchmark-models` | opt-in | 427 B（~107 tok） | 10.6 KB（~2,576 tok） | 10.6 KB（~2,576 tok） | ~25,760 tok | ~64,400 tok | 待计次运行 |
| `/design-taste` | opt-in | 452 B（~113 tok） | 9.5 KB（~2,310 tok） | 9.5 KB（~2,310 tok） | ~23,100 tok | ~57,750 tok | 待计次运行 |
| `/port` | opt-in | 465 B（~117 tok） | 9.0 KB（~2,178 tok） | 17.0 KB（~4,168 tok）；+1 个引用 | ~21,780 tok | ~54,450 tok | 待计次运行 |
| `/digital-twin` | opt-in | 522 B（~131 tok） | 8.9 KB（~2,159 tok） | 18.7 KB（~4,584 tok）；+2 个引用 | ~21,590 tok | ~53,975 tok | 待计次运行 |
| `/setup-browser-cookies` | opt-in | 429 B（~108 tok） | 8.5 KB（~2,079 tok） | 8.5 KB（~2,079 tok） | ~20,790 tok | ~51,975 tok | 待计次运行 |
| `/context-restore` | opt-in | 388 B（~97 tok） | 8.3 KB（~2,026 tok） | 15.0 KB（~3,766 tok）；+1 个 section | ~20,260 tok | ~50,650 tok | 待计次运行 |
| `/ios-design-review` | opt-in | 425 B（~107 tok） | 7.8 KB（~1,918 tok）；+1.4 KB preamble | 7.8 KB（~1,918 tok） | ~19,180 tok | ~47,950 tok | 待计次运行 |
| `/ios-sync` | opt-in | 482 B（~121 tok） | 7.3 KB（~1,791 tok）；+1.4 KB preamble | 7.3 KB（~1,791 tok） | ~17,910 tok | ~44,775 tok | 待计次运行 |
| `/ci-audit` | opt-in | 445 B（~112 tok） | 7.4 KB（~1,790 tok） | 7.4 KB（~1,790 tok） | ~17,900 tok | ~44,750 tok | 待计次运行 |
| `/ios-clean` | opt-in | 457 B（~115 tok） | 7.1 KB（~1,763 tok）；+1.4 KB preamble | 7.1 KB（~1,763 tok） | ~17,630 tok | ~44,075 tok | 待计次运行 |
| `/build-check` | opt-in | 472 B（~118 tok） | 7.1 KB（~1,725 tok） | 7.1 KB（~1,725 tok） | ~17,250 tok | ~43,125 tok | 待计次运行 |
| `/learn` | opt-in | 393 B（~98 tok） | 7.0 KB（~1,718 tok）；+1.4 KB preamble | 17.8 KB（~4,574 tok）；+1 个 section | ~17,180 tok | ~42,950 tok | 待计次运行 |
| `/write-skill` | opt-in | 487 B（~122 tok） | 6.9 KB（~1,700 tok）；+1.4 KB preamble | 10.1 KB（~2,495 tok）；+1 个引用 | ~17,000 tok | ~42,500 tok | 待计次运行 |
| `/ios-fix` | opt-in | 384 B（~96 tok） | 6.6 KB（~1,637 tok）；+1.4 KB preamble | 6.6 KB（~1,637 tok） | ~16,370 tok | ~40,925 tok | 待计次运行 |
| `/careful` | core | 781 B（~196 tok） | 5.1 KB（~1,244 tok） | 5.1 KB（~1,244 tok） | ~12,440 tok | ~31,100 tok | 待计次运行 |
| `/context-save` | opt-in | 327 B（~82 tok） | 4.9 KB（~1,196 tok） | 4.9 KB（~1,196 tok） | ~11,960 tok | ~29,900 tok | 待计次运行 |
| `/freeze` | core | 991 B（~248 tok） | 4.3 KB（~1,057 tok） | 4.3 KB（~1,057 tok） | ~10,570 tok | ~26,425 tok | 待计次运行 |
| `/guard` | opt-in | 1.4 KB（~361 tok） | 3.8 KB（~930 tok） | 3.8 KB（~930 tok） | ~9,300 tok | ~23,250 tok | 待计次运行 |
| `/unfreeze` | core | 312 B（~78 tok） | 1.6 KB（~384 tok） | 1.6 KB（~384 tok） | ~3,840 tok | ~9,600 tok | 待计次运行 |

## 实测评测注记

1. **`/autoplan`**（[gstack-evals#364](https://github.com/garrytan/gstack-evals/pull/364)）：待计次运行——朴素 Opus 在 gstack-evals#364（FIX-METHOD）上已到 100% 天花板。
2. **`/plan-eng-review`**（[gstack-evals#364](https://github.com/garrytan/gstack-evals/pull/364)）：待计次运行——朴素 Opus 在 gstack-evals#364（FIX-METHOD）上已到 100% 天花板。
3. **`/review`**（[gstack-evals#535 @ fe84a7ba84aa](https://github.com/garrytan/gstack-evals/blob/fe84a7ba84aa23536609fe30ac16c8a4c0ba2889/wiki/board/2026-12-05-review-5088-heldout-confirmation-results/README.md)，基线 `claude-opus-5-5`，在 30 个新的 garrytan/gstack PR 上做密封留出确认（review-units-r2-heldout，30 个阻断项，15 个 <=300L / 15 个 >300L，确定性 review-units-grader-v2 +/-25L；测试 gstack@679b8829215f [#5069+#5088]，预注册判定：第 1 行保留并发布 CONTEXT-BILL））：+33.33pp [+16.67, +50.00] Recall@minP>=0.5（33.33% [10/30] vs 0.00% [0/30]，两遍朴素 Opus none-2x，sign-flip p=0.00199，McNemar p=0.00195），F1 +31.33pp [+16.67, +46.89]（31.33% vs 0.00%，p=0.00097；$2.95 vs $1.17/PR 计量 API 成本，$1.26/PR 台账入账）；对保持原样的 #5002（n=29）：34.48% vs 13.79%（+20.69pp [-3.45, +41.38]，NI p=0.00236），F1 32.41% vs 13.79%（+18.62pp [-1.84, +38.62]，NI p=0.00140），API 成本/PR -19.5%（$2.92 vs $3.63，p=0.00178），$/评分器匹配阻断项 -70.7%（$7.70 vs $26.30），specialists -36.0%（110 vs 172）。注意事项：(1) 自动误报阻断项升至 0.63/PR（30 个发出的阻断项中 19 个未匹配；Kuhn micro 精确率 36.7%，FBR 63.3%），对照 0.20/PR（#5002，6/10，精确率 40.0%；计分口径 0.21/PR，配对 n=29 +0.41/PR p=0.0467）与 0.03/PR（none-2x，发出的 1 个中 1 个未匹配，0 个真命中），且 30/30（100.0%）都指向磁盘上真实存在的文件/行（0 个无效锚点的臆测性误报；3 个在已匹配阻断项 +/-25L 之内的重复项，6 个在 GT 文件内但超出 +/-25L，10 个在其他文件里的有效锚点发现；严重度、文件路径与 +/-25L 均按确定性规则评分，而非语义层面的人工核验）。(2) garrytan/gstack PR 上的结构性自托管捆绑重叠（24/30 触及路径，19/30 阻断项文件，11/30 阻断项文件零重叠，1/19 仅候选侧在修复后存在差异）；对全部 120 个计次会话里的所有 4,815 次工具调用做了 100% 的父线程+子 agent 记录审计，发现 0 次未授权读取、0 次仓库指令加载；候选方案在 11/30 零重叠子集上得分更高（ITT Recall@minP>=0.5 为 36.36% vs 31.58%），而剔除那 1/19 有差异的 PR 不会改动决策表的任何一行。
4. **`/plan-ceo-review`**（[gstack-evals#273](https://github.com/garrytan/gstack-evals/pull/273)，基线 `claude-opus-5-5`，CEO 规划评审计次正面对比）：+0.0pp [-7.3, +7.2]（34.3% vs 34.3%）。次要模型臂：GPT-6.1 Sol +0.0pp [-6.0, +6.0]。注意事项：只对照了模型标签（未对照人工标签）。

### 包级与历史背景（不归属到单个在役技能）

- **技能包正面对比（仅包级）**（[gstack-evals#352](https://github.com/garrytan/gstack-evals/pull/352)）：58/100 对 61/99 个修复，bug/安全技能调用 0/150——只是包级结果；不归属到任何单个在役技能。
- **已移除的 /cso**（[gstack-evals#462](https://github.com/garrytan/gstack-evals/pull/462)）：对照一条朴素的安全审计提示词，Claude Opus 5.5 -7.8pp [-19.6, +2.0]；该技能已在 gstack#4833 中移除（见 [cut-skills.md](/cut-skills/)）。
- **已移除的 test-first B2**（[gstack-evals#426](https://github.com/garrytan/gstack-evals/pull/426)）：通过率差值 -1.5pp [-3.8, +0.9]；已在 gstack#4707 中移除。更早退役/改名的技能（/investigate 已移除；/verify 改名为 /build-check）不计入上方的在役技能行。

## 方法说明

- **被动 frontmatter**：会话启动时装入宿主技能扫描器的每个技能的 YAML `--- ... ---` frontmatter 块的精确 UTF-8 字节长度。不含各宿主自己的每技能 XML/JSON 包装层，后者随客户端而异。
- **被调用正文**：`SKILL.md` 的精确 UTF-8 字节，加上强制的 `sections/preamble.md`（当 `SKILL.md` 调用 `gstack-skill-load preamble` 或指示读取 `sections/preamble.md` 时），再加上标记为 `for every invocation` 的预加载 `references/*.md`。只度量入口文件载荷；延迟加载的工作流文件出现在 `Full run` 列。
- **整轮**：按 `unique(SKILL.md ∪ forced_preamble ∪ eager_refs ∪ sections/**/*.md ∪ transitive_in_skill_refs)` 计算的确定性技能内上限。从入口载荷出发，加上技能目录内所有其余 `sections/**/*.md` 文件，再传递性地纳入每一个其他技能内 `.md` 文件——只要它的技能相对路径出现在任一已包含文件的围栏代码块之外（例如 `review/checklist.md`、`review/specialists/*.md`、`ship/DRIVER.md`、`qa/templates/*.md` 与 `digital-twin/references/*.md`）。按规范化真实路径去重，因此 `sections/preamble.md` 与预加载引用绝不会被重复计入；同时排除 `test/`/`tests/` 夹具文件夹与根目录的外宿主文件（`AGENTS.md` 等）。条件分支在某次会话里可能只加载其中一个子集；跨技能读取（例如 `/gstack-ship` 加载 `review/checklist.md` 与 `review/specialists/*.md`，或 `/autoplan` 调起阶段技能）以及选装共享的 `references/preamble-full.md` 都记在其属主技能或共享文档名下，不在各行之间重复计数。
- **Token 估算与误差带**：离线估算把精确字节数除以按内容类别校准的除数（`frontmatter` /3.99、`skillmd` /4.21、`reference` /4.15、`artifact` /3.67、`legacy` /3.47、fallback /3.9；二进制单位 `1 KB = 1,024 B`）。在 219 个文件的校准语料库上，离线估算的单文件平均误差为 7.4%，系统偏差 <0.5%，最坏单文件误差可达 ±40%（路径/表格密集的文件）。token 各子分量在舍入前求和，因此离线估算下显示的子列与其合计可能相差 ±1 tok。传入 `--exact` 会用 Anthropic `count_tokens` 的实时计数替换估算值，并去掉 `~` 前缀。
- **多轮累计重读成本**：`10-turn re-read = invoked_tokens × 10`、`25-turn re-read = invoked_tokens × 25`（按每行舍入后的入口文件被调用 token 数计算）。技能一旦载入对话上下文，其后每一轮都会把这份入口正文当作缓存输入 token 重发，直到压缩或会话结束——于是一个 ~15,000 token 的被调用技能在 10 个后续轮次里变成约 ~150,000 缓存输入 token，25 个轮次约 ~375,000。这些推算只覆盖入口文件的被调用正文，不含工作流 sections 加载之后的整段对话成本；真实会话开销还包括执行期间读取的任何 `sections/*.md` 与 `references/*.md`（工作流一旦开始即为条件性或必读），并随缓存命中率与压缩时机而变化。
- **技能包分类**：存在 `packs/skill-packs.json` 时读取之；否则回退到核心 10 技能清单（`/office-hours`、`/autoplan`、`/plan-ceo-review`、`/plan-eng-review`、`/review`、`/qa`、`/gstack-ship`（`ship`）、`/careful`、`/freeze`、`/unfreeze`）。其余所有已发布顶层技能都标为 `opt-in`。指向另一个已发布技能的目录符号链接别名会去重到其规范文件夹。
- **对照朴素 Opus 的实测差值**：数据只来自 [docs/context-bill-measured.json](https://github.com/garrytan/gstack/blob/main/docs/context-bill-measured.json)，它只记录带公开链接与完整套件注意事项、对照朴素 Claude Opus 的公开计次正面对比运行（探索性快速观察与未计次运行一律排除）。所有未实测的在役技能默认记为 `pending counted run`。安全护栏（`/careful`、`/freeze`、`/unfreeze`、`/guard`）依 [inventory.md](https://github.com/garrytan/gstack/blob/main/docs/inventory.md) 保留为安全守护，没有计次的 Opus 正面对比差值。

### 重新生成与检查

```bash
bun --no-env-file --config=/dev/null bin/gstack-context-bill --markdown                     # 把表格打印到 stdout
bun --no-env-file --config=/dev/null bin/gstack-context-bill --write docs/context-bill.md   # 重新生成 docs/context-bill.md
bun --no-env-file --config=/dev/null bin/gstack-context-bill --check docs/context-bill.md   # 若 docs/context-bill.md 已漂移则退出码为 1
bun --no-env-file --config=/dev/null bin/gstack-context-bill --exact --markdown             # 选择加入的 Anthropic count_tokens 实时计数
```
