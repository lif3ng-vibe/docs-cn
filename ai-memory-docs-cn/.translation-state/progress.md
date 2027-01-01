# ai-memory 增量同步 progress（issue #49）

- 上游：akitaonrails/ai-memory（git 源码站，Starlight 单语中文站）
- 基线：77e8907 → 目标 29d4950（上游 main HEAD，2026-12-30）
- 本 run（2027-01-01）：规模超限 OVER_THRESHOLD=1，已回帖分批方案，等 /reply 确认后按批执行
- 底线：未列入清单的页面一个字不动，旧译文全量复用

## 变更口径（md 页级，docs/ + 根 README = 站点范围）

| 组 | added | modified | removed | 处置（推荐默认） |
|---|---|---|---|---|
| docs/ core 修改页 | — | 33 + 1（design-decisions）+ README 落地页 | — | 全部增量合并 |
| docs/ 新增 core | 41 | — | — | 收录 |
| docs/design-\* + ui-\* | 25 | — | — | 收录 |
| docs/desktop/ | 13 | — | — | 收录 |
| docs/benchmarks/ | 33 | — | — | 仅收 README.md，其余 32 份逐 release 报告不收 |
| docs/changelog/ | 3 | — | — | 不收（v1 未收 CHANGELOG.md） |
| docs/pt-BR/ | 24 | — | — | 不收（上游自带葡语翻译层，与 en 版重复） |
| 删除页 | — | — | 2 | auto-improve-skillopt-roadmap、v03-roadmap 跟随上游删除 + sidebar 清理 |
| 非 docs md（根级/companions/plugins/crates 等） | — | — | — | 参考不译（v1 口径） |

## 批次表（待 /reply 确认）

| 批 | 内容 | 页数 | 状态 |
|---|---|---|---|
| B0 | removed 2 页 + astro.config sidebar 清理 + 构建演练 | 2 | ✅ |
| B1 | updates·入口三件套：README 落地页 + install + mcp-install | 3 | ✅ |
| B2 | updates·机制大页：ARCHITECTURE + lifecycle-ops + managed-workstreams + marker-file | 4 | ✅ |
| B3 | updates·中改 10：frontend-api usage windows companion-crates users macos deploy auto-improvement-loop auto-scope https-via-proxy | 10 | ✅ |
| B4 | updates·小改 17：admission-webhooks llm-provider-comparison auto-improve-eval-gates issues×4 research×4 design-decisions prior-art managed-harness auto-improve-eval(示例) shell-completions wiki-migrations | 17 | ✅ |
| B5 | 新增·使用与功能 14：agent-messaging backup cookbook features llm-providers llm-provider-fallback programmatic-memory session-management self-service-keys sso management-ui temporal typed-edges okf | 14 | ⬜ |
| B6 | 新增·安全与对比 12：security security-boundaries code-signing-policy comparison competitive-parity support-matrix cross-project-profile use-cases upgrading-to-3.0 MIGRATION-2.0 airgapped-install diagnostics | 12 | ⬜ |
| B7 | 新增·运维/研究/示例 15：config-properties localization local-embeddings experience external-lifecycle development releasing testing-dashboard jev-reranker-adapter example-backup research-2026-landscape research-anthropic-agent-memory research-codebase-memory-mcp research-ecc research-hindsight | 15 | ⬜ |
| B8 | 新增·desktop/ 13 篇 | 13 | ⬜ |
| B9 | 新增·design+ui 25 篇（内部再拆 a/b 两个 commit） | 25 | ⬜ |
| B10 | benchmarks/README + sidebar 终排 + 全站构建 + progress 对齐 + done | 1 | ⬜ |

## 下一步

等用户在 issue #49 /reply 确认批方案（或调整范围决策）→ RESUME=1 从 B0 开始按批执行；每批 commit+push+回帖进度。
