# orca 增量同步进度（issue #13）

- 站点：orca（`orca-docs-cn/`，Astro Starlight，57 页）
- 分支：translate/orca；上线方式：auto
- 状态：**paused:needs-input**（2026-12-13，口径确认等 /reply）

## 本轮已完成（RESUME=0 探测阶段）

1. 读 sync-changes.json（issue #13 检查脚本产物）→ 判定**口径错配**：
   - mode=git 对产品仓库 stablyai/orca diff（`7fa23438`→`f4fbaa23`，files 60169 / added 43871 / changed 1725 / removed 14573；md 类 added 234 / changed 27 / removed 43）
   - 但文档站源码不在公开仓库（Next.js+fumadocs，README 有记载）；本站 57 页 slug 在仓库文件清单 **0 命中**——清单不可用，仅留参考
2. 直接核对线上站（已迁域 **orca.dev**）：上游导航 73 页 vs 本站 57 页
   - 新增 16 页（全部验证 200）：bots/ 5 页（bots、connectors、import、security、use-cases）、agents/ 4 页（antigravity、antigravity-accounts、hermes、mcp-servers）、model/ 3 页（multi-repo-projects、orca-yaml、secrets-and-environment）、杂项 4 页（managed-configuration、migrate-from-conductor、raw、wsl-hosts）
   - 删除 0 页（本站 57 页全部仍在导航，含 activity）
   - 已译页内容漂移已证实（install 页上游新增 ARM64 安装包/.rpm，译文为旧文）；全量漂移面待抓取 diff 定量
3. 已回帖提问并附 A/B/C 候选（comment 7666597568）：A=线上站增量全做（B1–B5），B=只译 16 新页，C=accept-baseline 止噪；另请示 sites.json `orig` 是否更新为 https://orca.dev/docs

## 批次表（待 /reply 确认后执行；RESUME=1 从这里继续）

| 批 | 内容 | 页数 | 状态 |
|---|---|---|---|
| B1 | 新分区 bots/ 全部 | 5 | ⬜ |
| B2 | agents/ 新页（antigravity、antigravity-accounts、hermes、mcp-servers） | 4 | ⬜ |
| B3 | model/ 新页 + 杂项新页 | 7 | ⬜ |
| B4 | 已译 57 页重建 diff → 有实质变更页增量翻译 | 待定量 | ⬜ |
| B5 | 工程收尾：sidebar 加 bots 分区与新页、source/README 域名改 orca.dev、GLOSSARY 补新术语、带 base 构建演练 | — | ⬜ |

## 下一步（RESUME=1）

1. 读 issue #13 线程回复（=指令，逐条落实；若选 C 则 STATUS=done、不译页）
2. 按确认的批方案执行；抓取口径：`curl https://orca.dev/docs/<slug>` → 从 Next.js RSC payload 提取正文重建 md（首轮翻译同法），术语沿用 `GLOSSARY.md`
3. 每批 commit + `git push origin HEAD` + 回帖一行进度；B4 先建 diff 定量清单再译
4. 全部批次后 progress.md 与 git log 对齐（不留 ⬜）→ STATUS=done；基线推进由 workflow 收尾步负责

## 备注

- 新页抓取时留意上游 frontmatter（title/description）；bots 为全新侧边栏分区，B5 在 `astro.config.mjs` sidebar 加组
- 旧锚点：增量页新增/变更后用基线构建（`DOCS_BASE=/docs-cn/orca/ npm run build`）核对内链与锚点
- sync-changes.json 在仓库根，是 workflow 临时产物，不提交
