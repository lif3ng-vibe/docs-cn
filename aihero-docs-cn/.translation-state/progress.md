# aihero 增量同步 progress（issue #7，2026-12-04）——终态

上游 2026-10-30 基线 → 2026-12-04 检查（sync-changes.json）：added 16 / changed 11 / removed 0。
更新集最终 = 清单 27 页 + home（不在上游 sitemap、检查无指纹的漏报页）= **28 页**；removed 无。
全站 210 → **226 页**（+16 新页全部收录翻译，sitemap 已含）。

## 形态与增量口径（终态）

- html 站（闭源 Next.js 镜像）：定向更新——仅 28 页重抓重译重 apply；其余 182 页字节不动
- 新英文 HTML 存 `data/sync-staging/`（gitignore）；`pipeline/sync-fetch.mjs / sync-diff.mjs / apply-pages.mjs / dump-need.mjs / merge-tr.mjs / backfill-covered.mjs / clean-bare-keys.mjs / lib-repair.mjs / spec-*.mjs` 为本次增量工具链（README 已登记）
- 全量 apply.mjs 已加护栏：baseline 缺失且 site 为译文时拒绝（防误快照）

## 批次表（终态，全部 ✅）

| 批次 | 内容 | 页数 | 状态 |
|---|---|---|---|
| B0 | 探测+工具 + 226 页 staging 取证 + twins + 工作清单（28 页 need 2048 处） | - | ✅ 2e8876e5 |
| B1a | chrome 共享串 + core-concepts 锚点页 + changed 11 页新串 + home（chrome 覆盖） | 13 | ✅ e7bfe3ec |
| B1b | sandcastle 全板块：glossary(47 词条)/agent-providers/agent-sessions/branch-strategies/init/run/structured-output/hooks/cli/iterations/run-logs + 索引重构 | 13 | ✅ 88cf6573→3e3a4255→294afe59 |
| B2 | armin-ronacher 对谈 / watch-me-ship 实战 / the-home-repo-pattern / 词典 home-repo 词条 4 内容页 | 4 | ✅ e8ca3236→最终 |
| B3 | 级联治理（11 功能词残段键 + lib-repair 还原表 + chrome 拼贴根修）+ verify 全绿 + 收官 | - | ✅ 最终 |

## 质量闸门（终态）

- verify：pages=226，brokenLinks 0 / flightParse 0 / noCjk 0；residuePages 66（基线 53 + 新页头部导航拼接噪音同类，抽查确认非漏译）
- 已知级联产物 16 类 × 28 页残留 **0**；DOM 中英混合态 **0**；标识符嵌中文（含 flight 层）**0**
- check-translations：52 bad 全为既定口径保留（Hooks→hook、Worktree、书名号英文书名等），交付基线本有 41 个同类文件
- unprune-allowlist +28（含引号键，flight \" 转义失配场景，triage 等页既有先例）
- 每个内容页翻译均有官方 twin / 词典仓库源文本对照；子代理产出均带 apply 同口径模拟自检

## 关键发现存档（详见 issue #7 回帖）

1. home 不在上游 sitemap → 检查清单无指纹、真实可见变化漏报（本轮已纳入并上报）
2. flight 层全站漂移对检查脚本不可见（促销横幅/文章卡片/侧栏），清单外 199 页按契约未动
3. chrome/家具短键对 flight 组件名与注入值的级联为 issue#6 既有全站机制（inert、不可见）；本轮以 lib-repair 确定性还原覆盖已知产物，根治需 tolerantRx 词边界升级
4. 旧页（api/cli-commands/prompts 等）存在 issue#6 遗留级联污染（S和castle/w或ktree/给ken 等），增量契约外，已回帖上报待用户决策

## 下一步

无——本轮收官。STATUS=done，基线推进（upstreamSha/manifest/updatedAt）由 workflow 收尾步自动完成。

### 续跑核对（RESUME=1，2026-12-04 第二次 run）

- 收尾失败的根因 = 上方批次表标题字面含未完成标记字符、误触 workflow 产物校验 grep 拦截（批次表内容本就全部 ✅），已改写标题修复
- 重算变更清单（24 页：added 16 + changed 8）逐页核对：全部已被上轮 28 页批次覆盖（added 16 与上轮一致；changed 8 ⊆ 上轮 changed 11），零重做
- verify 复跑全绿：pages=226 / brokenLinks 0 / flightParse 0 / noCjk 0 / residue 66（与终态记录一致）；removed 0
- master 零漂移（merge-base = origin/master HEAD），自动合并无冲突风险
