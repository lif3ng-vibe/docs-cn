# orca 增量同步进度（issue #13）

- 站点：orca（`orca-docs-cn/`，Astro Starlight，57 页）
- 分支：translate/orca；上线方式：auto
- 状态：**done**（2026-12-13 全部批次完成；B1–B5 ✅）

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
| B1 | 新分区 bots/ 全部（index、connectors、import、security、use-cases，含 4 张 webp 图入 public/docs/bots/） | 5 | ✅ 8794ea74 |
| B2 | agents/ 新页（antigravity、antigravity-accounts、hermes、mcp-servers） | 4 | ✅ 99d9a032 |
| B3 | model/ 新页 3 页 + 杂项新页 3 页（managed-configuration、migrate-from-conductor、wsl-hosts；raw=生成端点不译，7→6） | 6 | ✅ b1e74ee0 |
| B4a | 已译页小漂移手术式更新（review-ai-diff、parallel-agents、jump-worktrees、hooks-memory、linear） | 5 | ✅ 09b71c35 |
| B4-2 | install/terminal/telemetry/computer-use 重漂移（telemetry 整页重写、terminal +9 节） | 4 | ✅ 2f907182 |
| B4-3 | worktrees/orchestration/skills + review/5 页 + editing/4 页 | 12 | ✅ 10545723 |
| B4-4 | agents/ 8 页（子代理）+ browser/2 + automations/troubleshooting/ways-to-run/github-errors + activity/notifications/index/android-apk/first-session + model/4 页 | 23 | ✅ a1b12405 |
| B4-5 | remote-servers/mobile/ssh 章节级重写（含托管的 Orca 服务器节、2 张 404 图修复） | 3 | ✅ 8e0eb8d1 |
| B4-6 | cli/reference/settings/native-chat 章节级重写 + 恢复 5 处降级锚点 | 3 | ✅ 655fe7f2 |
| B5 | sidebar Bot 分区与新页、域名迁 orca.dev（57 页）、README 刷新、GLOSSARY 增量术语、遗留 404 图修复、带 base 构建演练（73 页绿）+ 391 条内链锚点全检通过 | — | ✅ 118fb214 / bd301915 / 0b744ad0 |

## 终态（2026-12-13，全部批次完成）

- 57 页已译页中 53 页完成增量对齐（4 页零漂移不动；remote-worktrees 仅标记记法变化跳过）；15 个新页全译；删除页 0（上游文档站无删页）
- 带 base 构建演练：`DOCS_BASE=/docs-cn/orca/ npm run build` + CI sed 模拟 → 73 页构建成功，dist 内链/图片/跨页中文锚点验证就位；产物锚点校验脚本通过（391 条内链、0 断图）
- 质量兜底：6 处 CJK 粗体闭合坑修复；android-apk 3 个伪相对外链修正；首轮遗留 404 图 5 张修复（ways-to-run 3 + remote-servers 2）
- 遗留给 workflow/用户：sites.json 的 orca `orig` 仍为 www.onorca.dev（字段归 workflow 维护，未擅动——上一轮已在 issue 提出随迁域更新为 https://orca.dev/docs，/reply A 未明确答复，维持原值待定）；仓库根 sync-changes.json 为 workflow 临时产物，未提交
- 检查脚本基线：workflow 收尾步推进 upstreamSha/manifest/updatedAt（本 run 未改 sites.json）

## 下一步（已收官——历史执行记录）

1. ✅ 已读 issue #13 线程：用户 `/reply A`——按线上站增量同步执行 B1–B5
2. 抓取口径**升级**：上游已把文档站源码开源进仓库 `docs/site/content/docs/*.mdx`（fumadocs，与线上站同源，已用 install 页漂移验证一致）→ 直接用上游 mdx 为翻译源，不再抓 RSC；站点 slug=文件相对路径，1:1 映射
3. 组件适配口径：`Callout` → `> **标题** 正文`（沿用现有 23 页先例）；`ImagePlaceholder` → `![caption 译文](/docs/<path>)`，静态图下载入 `public/docs/`（CI sed 会补 base）；视频不嵌入（沿用首轮先例）；内链去 `/docs` 前缀（CN 惯例）；跨页锚点用 github-slugger 实算中文标题
4. 每批 commit + `git push origin HEAD` + 回帖一行进度；B4 先建 diff 定量清单再译（方法：docs/site 首次入库 6aba202d5e=2026-08-30 的 mdx vs 当前 mdx 精确英英 diff，辅以结构指纹兜底 08-19→08-30 窗口）
5. 全部批次后 progress.md 与 git log 逐批对齐（批次表全部落为完成态）→ STATUS=done；基线推进由 workflow 收尾步负责

## B1 已完成（2026-12-13）

- 新增 `src/content/docs/bots/`：index（Bot 快速上手）、connectors（Bot 连接器）、import（导入 Bot）、security（Bot 安全）、use-cases（Bot 使用场景），共 5 页
- 图片：public/docs/bots/{needs-you,triggers,use-cases-hero,open-in-orca}.webp（orca.dev 原图，共 276KB）
- 跨页锚点已实算：index→security#权限；connectors→security#orca-强制什么bot-被如何告知、#密钥；security→connectors#bot-以谁的身份行动；use-cases→index#让它按计划运行、security#orca-强制什么bot-被如何告知、connectors#webhooks
- 未入：sidebar bots 分区（按批方案归 B5）；`raw` 页确认为上游自动生成的全站 raw markdown 端点（非真实页面），无需翻译，B3 少 1 页

## 备注

- 新页抓取时留意上游 frontmatter（title/description）；bots 为全新侧边栏分区，B5 在 `astro.config.mjs` sidebar 加组
- 旧锚点：增量页新增/变更后用基线构建（`DOCS_BASE=/docs-cn/orca/ npm run build`）核对内链与锚点
- sync-changes.json 在仓库根，是 workflow 临时产物，不提交
