# orca 增量同步进度（issue #13）

- 站点：orca（`orca-docs-cn/`，Astro Starlight，57 页）
- 分支：translate/orca；上线方式：auto
- 状态：**running**（2026-12-13，B1–B3 ✅、B4 进行中；方法：6aba202d5e vs HEAD 英英 diff + CN 手术式对齐）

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
| B1 | 新分区 bots/ 全部（index、connectors、import、security、use-cases，含 4 张 webp 图入 public/docs/bots/） | 5 | ✅ 见下 |
| B2 | agents/ 新页（antigravity、antigravity-accounts、hermes、mcp-servers） | 4 | ✅ 8794ea74 后一提交 |
| B3 | model/ 新页 3 页 + 杂项新页 3 页（managed-configuration、migrate-from-conductor、wsl-hosts；raw=生成端点不译，7→6） | 6 | ✅ |
| B4 | 已译 57 页漂移定量：53 页有漂移（4 页零漂移不动；remote-worktrees 仅 emphasis 标记跳过）→ 分 B4a 小漂移 5 页 / B4b 中漂移 ~28 页 / B4c 重漂移 ~17 页 | 48 | B4a ✅；B4c：install/terminal/telemetry/computer-use/worktrees/orchestration/skills ✅；B4b：review/+editing/ 9 页 ✅；agents/ 8 页子代理进行中；余 ~14 页 |
| B5 | 工程收尾：sidebar 加 bots 分区与新页、source/README 域名改 orca.dev、GLOSSARY 补新术语、带 base 构建演练 | — | ⬜ |

## 下一步（RESUME=1，/reply A 已确认）

1. ✅ 已读 issue #13 线程：用户 `/reply A`——按线上站增量同步执行 B1–B5
2. 抓取口径**升级**：上游已把文档站源码开源进仓库 `docs/site/content/docs/*.mdx`（fumadocs，与线上站同源，已用 install 页漂移验证一致）→ 直接用上游 mdx 为翻译源，不再抓 RSC；站点 slug=文件相对路径，1:1 映射
3. 组件适配口径：`Callout` → `> **标题** 正文`（沿用现有 23 页先例）；`ImagePlaceholder` → `![caption 译文](/docs/<path>)`，静态图下载入 `public/docs/`（CI sed 会补 base）；视频不嵌入（沿用首轮先例）；内链去 `/docs` 前缀（CN 惯例）；跨页锚点用 github-slugger 实算中文标题
4. 每批 commit + `git push origin HEAD` + 回帖一行进度；B4 先建 diff 定量清单再译（方法：docs/site 首次入库 6aba202d5e=2026-08-30 的 mdx vs 当前 mdx 精确英英 diff，辅以结构指纹兜底 08-19→08-30 窗口）
5. 全部批次后 progress.md 与 git log 对齐（不留 ⬜）→ STATUS=done；基线推进由 workflow 收尾步负责

## B1 已完成（2026-12-13）

- 新增 `src/content/docs/bots/`：index（Bot 快速上手）、connectors（Bot 连接器）、import（导入 Bot）、security（Bot 安全）、use-cases（Bot 使用场景），共 5 页
- 图片：public/docs/bots/{needs-you,triggers,use-cases-hero,open-in-orca}.webp（orca.dev 原图，共 276KB）
- 跨页锚点已实算：index→security#权限；connectors→security#orca-强制什么bot-被如何告知、#密钥；security→connectors#bot-以谁的身份行动；use-cases→index#让它按计划运行、security#orca-强制什么bot-被如何告知、connectors#webhooks
- 未入：sidebar bots 分区（按批方案归 B5）；`raw` 页确认为上游自动生成的全站 raw markdown 端点（非真实页面），无需翻译，B3 少 1 页

## 备注

- 新页抓取时留意上游 frontmatter（title/description）；bots 为全新侧边栏分区，B5 在 `astro.config.mjs` sidebar 加组
- 旧锚点：增量页新增/变更后用基线构建（`DOCS_BASE=/docs-cn/orca/ npm run build`）核对内链与锚点
- sync-changes.json 在仓库根，是 workflow 临时产物，不提交
