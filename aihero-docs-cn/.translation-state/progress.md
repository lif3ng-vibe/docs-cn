# aihero 增量同步 progress（issue #7，2026-12-04）

上游 2026-10-30 基线 → 2026-12-04 检查（sync-changes.json）：added 16 / changed 11 / removed 0。

## 形态与增量口径

- html 站（闭源 Next.js 镜像）：`site/` = 翻译产物（tracked）；英文底稿 baseline gitignore 且本地缺失
- **增量方案**：定向更新——只有清单内页面（+home 补漏）被重抓重译重 apply；其余页字节不动
- 新英文 HTML 存 `data/sync-staging/`（gitignore）；每批「staging→site/ 覆盖→apply-pages 回填」原子提交
- `data/strings/`（全量 tracked）做新旧英文字符串 diff = 翻译工作清单
- 不跑全量 apply.mjs（已加护栏：baseline 缺失且 site 为译文时拒绝）；用 `pipeline/apply-pages.mjs` 定向回填

## 批次表

| 批次 | 内容 | 页数 | 状态 |
|---|---|---|---|
| B0 | 探测+工具 + 226 页取证 + twins + 工作清单 | - | ✅ 2e8876e5 |
| B1 | chrome + sandcastle：home/索引/core-concepts/glossary/agent-providers/agent-sessions/branch-strategies/init/run ✅ 全译回填；structured-output/hooks/cli/iterations/run-logs round4-5 中 | 13 | 🔄 19eb3aea |
| B2 | home ✅ + changed 11 页 ✅ + 新增 4 内容页（round6 待派） | 12 | 🔄 |
| B3 | 收尾：README/GLOSSARY ✅ + verify 全绿 + STATUS=done | - | 🔄 |

## B1 进展备注（round3 后）

- 完成页 13/14 中 11 页全译；每轮代理产出均带 apply 同口径模拟自检
- 级联污染治理：摘 11 个功能词残段键（真基线改为 issue#6 交付点 d0f928d1——自身检查点曾污染 HEAD 保护逻辑）；家具 Sandbox providers 值去括注；apply 增加 DeepSearch 后置修复；Hooks 家具键从含 SandboxHooks 的页摘除
- 本轮 14 页双向 CJK 邻接/重复括注/混合态扫描全零
- check-translations 52 bad 全为既定口径保留（Hooks→hook 等），基线本有 41 个同类文件
- **待上报**：旧页（api/cli-commands/prompts 等未列入本轮清单）存在 issue#6 遗留级联污染（S和castle/w或ktree/给ken/类型Script 等），增量契约外，最终回帖给证据与建议

## 下一步

round4（structured-output/hooks）→ round5（iterations/cli/run-logs）→ round6（armin/watch-me-ship/home-repo-pattern/词典 home-repo）→ 全量 apply+verify → 收尾。
