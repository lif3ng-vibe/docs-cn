# gstack 增量同步进度（issue #16）

- 任务：上游 garrytan/gstack 增量同步（git 站，md 页级口径）
- 基线：`main@eaf1701da2d68b5c03136ff530aa228013eedb7c`（2026-11-06 首轮快照，sites.json meta.upstreamSha）
- 目标：`main@6bcdf07b377de1a4a51e62b1bc225b0d377a8701`（sync-changes.json currentSha，"Keep clean reviews valid after base merges and plain doc updates (#5392)"）
- 检查清单：仓库根 `sync-changes.json`（generatedAt 2026-12-14T11:07:34Z）
- 上游快照获取（CI 续跑用）：
  `git clone --filter=blob:none --no-checkout https://github.com/garrytan/gstack /tmp/gstack-up && git -C /tmp/gstack-up checkout 6bcdf07b377de1a4a51e62b1bc225b0d377a8701`

## 变更清单（页级口径 md，∩ 站点收录面 scripts/source-map.json 35 页）

- 收录面内 **changed 33 页**（旧译文需重译覆盖）
- 收录面内 **unchanged 2 页**（不动）：docs/agent-ready-errors.md、docs/memorable-workflow-memory.md
- 收录面内 **added 0 / removed 0** → 本轮无站内删除、无新增页（旧口径下）
- 清单外变更（仅参考不译）：约 80 个技能目录（ship/review/qa/captain/autoplan/design-*…）SKILL.md/sections、changelog.d（+11/−23）、docs/archive 设计稿迁移、crew/docs 新目录、docs/ 新页 62 个
- 结构性变化：docs/captain.md 与 docs/recommended-harness.md 已缩为 4 行指路 stub，真身迁至 crew/docs/captain.md（86023 字节）与 crew/docs/recommended-harness.md（33889 字节）
- 新 README 链接面引入 12+ 个未收录页（context-bill / cut-skills / pr-receipt / claude-plugin / skill-routing-and-contracts / captain-without-capy / evals 两篇 / hero/README / weekly/ / docs/README「All docs」索引）→ **收录面扩缩决策待用户确认**（issue #16 已回帖，needs-input）

## 批次表

| 批 | 内容 | 状态 |
|---|---|---|
| 批 A 入口与核心（9 页：index/why-gstack/install/uninstall/skills/hosts/ADDING_A_HOST/privacy/support-tiers） | 用户已确认（`/reply A 全做`） | ✅ |
| 批 B 大件三本（troubleshooting 4613 行 / BROWSER 2106 行 / gbrain-sync-errors 603 行） | 已确认 | ✅ troubleshooting 整篇重译（389 个 `<a id>` 锚点行原位保留、外化 381 处）/ BROWSER 补丁式重译（新增「仅公网模式」节）/ gbrain-sync-errors 增量 4 处 |
| 批 C gbrain+howto 指南（14 页） | 已确认 | ✅ releases 收缩重写（删旧发布流程章节，外化 crew/docs/release-cut.md 13 处）/ standalone-binaries 重写（+decision-log/decision-search/breaker）/ gbrain-with-gstack +MCP 削减节 / gbrain-sync +秘密脱敏双遍扫描与 --pull 回执 / howto-diagrams +--verify 节 / diataxis +「要不要建专门文档站」节 / 其余小幅（/ship→/gstack-ship、选择加入技能包口径） |
| 批 D 根目录与参考（ARCHITECTURE/CONTRIBUTING/ETHOS/capy/OPENCLAW + stub 两页指路化） | 已确认 | ✅ 五页重译（CONTRIBUTING 大改 +700 行：新三节替旧两节；capy +第 0 天/四周审计两节、mermaid-zh 更新；ethos +第 10 节与成文清单；architecture/openclaw 增量）+ captain/recommended-harness 指路化 stub（站内互链 /crew-captain/ /crew-recommended-harness/，crew/README.md 外化 GitHub） |
| 批 E 新页收录 14 页（方案 A：crew/docs 两本大件 + context-bill/cut-skills/pr-receipt/weekly×2/claude-plugin/skill-routing-and-contracts/captain-without-capy/evals×2/hero/all-docs + astro.config 侧栏 + 图片 4 张） | 已确认（方案 A） | ✅ 14 页首译 + 侧栏重排（47 条 slug 全命中，captain/recommended-harness stub 有意不入侧栏）+ GLOSSARY 增量段（/gstack-ship 更名、新增术语 12 条）+ 全站内链死链清零（修复 claude-plugin /state-root/ 外化、adding-a-host /index/→/） |
| 收官：带 base 构建演练 + 锚点校验 + progress/log 对齐 + 站点 README 同步口径更新 + STATUS=done | — | ⬜ |

已做铺垫：source-map.json 登记 14 个新 slug（crew-captain / crew-recommended-harness / context-bill / cut-skills / pr-receipt / weekly / weekly-2026-11-30 / claude-plugin / skill-routing-and-contracts / captain-without-capy / evals-ship-panel-plain-reads-prereg / evals-ship-panel-plain-reads-results / hero / all-docs）；README 4 张新图已拷 public/images；新增 scripts/check-bold-cjk.cjs（CJK 粗体闭合检查器，全站 CLEAN）。

## 下一步

1. 批 B：troubleshooting（上游近乎重写 9249 行 diff）/ BROWSER（diff 203）/ gbrain-sync-errors（diff 44）重译
2. 批 C → 批 D → 批 E 依表执行，每批 commit + push + 回帖
3. 全批完成：`npm run build`（DOCS_BASE=/docs-cn/gstack/ 带 base 演练）+ verify-anchors + fix-links + 粗体残留检查
4. 站点 README「收录 35 页」「同步口径（一次性快照）」段过时，收官批一并更新（本轮为首次增量同步，收录面扩至约 48 页）
5. 基线推进（upstreamSha/manifest/updatedAt）由 workflow 收尾步自动完成，本执行器不改 sites.json 基线字段

## 状态

进行中（2026-12-14 批 A 完成，方案 A 全批次获批执行中）
