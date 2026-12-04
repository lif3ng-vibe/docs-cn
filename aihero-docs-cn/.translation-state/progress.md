# aihero 增量同步 progress（issue #7，2026-12-04）

上游 2026-10-30 基线 → 2026-12-04 检查（sync-changes.json）：added 16 / changed 11 / removed 0。

## 形态与增量口径

- html 站（闭源 Next.js 镜像）：`site/` = 翻译产物（tracked）；英文底稿 baseline gitignore 且本地缺失
- **增量方案**：定向更新——只有清单内页面（+邻接 drift 页）被重抓重译重 apply；其余 187 页字节不动
- 新英文 HTML 存 `data/sync-staging/`（gitignore）；每批「staging→site/ 覆盖→apply-pages 回填」原子提交
- `data/strings/`（全量 tracked）做新旧英文字符串 diff = 翻译工作清单
- 不跑全量 apply.mjs（baseline 缺失会误把译文当英文底稿快照）；用 `pipeline/apply-pages.mjs` 定向回填

## 批次表

| 批次 | 内容 | 页数 | 状态 |
|---|---|---|---|
| B0 | 探测+工具 + 226 页取证 + twins + 工作清单 | - | ✅ 2e8876e5 |
| B1 | chrome 共享串 + sandcastle 板块（home/索引/core-concepts/glossary/agent-providers ✅ 已 apply；其余 8 页 round2+ 翻译中） | 13 | 🔄 |
| B2 | home ✅ + changed 11 页 ✅ + 新增 4 内容页（待翻译，backfill 已预填共享片段） | 12 | 🔄 |
| B3 | 收尾：README/GLOSSARY ✅ + verify 全绿 + STATUS=done | - | 🔄 |

## B1 进展备注

- 工具链端到端验证通过； Corruption 扫描（[一-龥][a-z]{2,} + 中英混合态）5 个完整页全零
- 子代理 round1 完成：glossary（+206 键，总 336）与 agent-providers（+200 键，总 335），均含防级联安全分析（identity 键中和 Option/Type/api 等子串炸弹）
- 新工具：backfill-covered.mjs（跨页共享片段从旧表回填新页，裸短词键除外）+ clean-bare-keys.mjs（清理误拷裸词，保留 spec 判定键与 HEAD 既有键）；backfill 已为全部 28 页预填共享片段（B1 +1084 / B2 +629 条）
- apply-pages 已对 B1 全部 14 页跑过一轮（未完成页现为部分译文，spec 齐后再跑幂等重放）
- chrome 键 Map 已知会咬 `Maps to Claude's…` 片段——backfill 已把 cli-commands.json 的对应反制键铺到相关新页

## 下一步

round2（agent-sessions/branch-strategies）→ round3（init/run）→ round4（structured-output/hooks）→ round5（iterations/cli/run-logs）→ 内容页 4 页 → 全量 apply+verify → B1/B2 提交上线。
