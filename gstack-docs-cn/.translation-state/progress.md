# gstack 增量同步进度（issue #16）——终态

- 任务：上游 garrytan/gstack 增量同步（git 站，md 页级口径）
- 基线：`main@eaf1701da2d68b5c03136ff530aa228013eedb7c`（2026-11-06 首轮快照）
- 目标：`main@6bcdf07b377de1a4a51e62b1bc225b0d377a8701`（#5392）——已完成
- 用户确认：`/reply A 全做`（方案 A 收录 14 新页 + 批次 A→E 全做），本 run 按 RESUME=1 执行完毕

## 批次表（全部完成）

| 批 | 内容 | 状态 |
|---|---|---|
| 批 A 入口与核心（9 页） | index/why-gstack/install/uninstall/skills/hosts/adding-a-host/privacy/support-tiers | ✅ d81ce5c6 |
| 批 B 大件三本（3 页） | troubleshooting 整篇重译（389 `<a id>` 保留）/ BROWSER 仅公网模式节 / gbrain-sync-errors 增量 | ✅ 0c0a1502 |
| 批 C gbrain+howto 指南（14 页） | releases 收缩重写 / standalone-binaries 重写 / gbrain 双件 / howto 五件 / 小件增量 | ✅ d7b4bbb4 |
| 批 D 根目录与参考（5 页 + 2 stub） | ARCHITECTURE/CONTRIBUTING/ETHOS/capy/OPENCLAW 重译；captain、recommended-harness 指路化 | ✅ 7b2d2ce6 |
| 批 E 新页收录（14 页，方案 A） | crew-captain/crew-recommended-harness/all-docs/context-bill/cut-skills/pr-receipt/weekly×2/claude-plugin/skill-routing-and-contracts/captain-without-capy/evals×2/hero + 侧栏重排 + GLOSSARY 增量段 | ✅ 6f506c68 |
| 收官 | fix-links 锚点回修 + 带 base 构建（50 页）+ verify-anchors 3625 处 0 断链 + 粗体/残留检查 CLEAN + 站点 README 刷新（49 页/新快照/持续同步口径） | ✅ 本 commit |

未动页（清单口径：上游未变，旧译全量复用）：docs/agent-ready-errors.md、docs/memorable-workflow-memory.md。

removed：**0 页**——上游未删除任何收录面内页面，本轮无站内删除清单（issue 回帖已列明）。

## 质检记录

- `check-bold-cjk.cjs`：49 文件 CLEAN（新增检查器，本轮入库 scripts/）
- `verify-anchors.mjs`：dist 3625 个锚点 0 断链
- dist 字面 `**`：8 处均为误报（`src/auth/**` glob、weekly 模板围栏内教学示例）
- 残留检查：命中均为行内 code 英文报错原文/引语（约定保留），无整段漏译
- 内链死链：0（修复过 claude-plugin /state-root/ 外化、adding-a-host /index/→/ 两处）
- 带 base 构建：DOCS_BASE=/docs-cn/gstack/ 下 50 页成功，内链/图片/canonical 前缀正确

## 收官说明

基线推进（sites.json upstreamSha/manifest/updatedAt）由 workflow 收尾步自动完成。STATUS=done。
