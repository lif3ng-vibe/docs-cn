# litellm 增量同步进度（issue #30）

- 任务：上游增量同步 a1378414cd700b49ae5efbc92de5d47b6555aaef（2026-10-26 基线）→ 62a186db（2026-12-23 批方案依据）→ 9ede3b0e（2026-12-29 本轮 check-upstream 重算）
- 变更来源：仓库根 sync-changes.json（check-upstream 产出，本轮已刷新到 9ede3b0e）；完整页级清单见本目录 [sync-plan.md](./sync-plan.md)（62a186db 版）+ 各批清单 /tmp/litellm-batches/
- 口径：docs/ + src/pages/ 的 .md/.mdx/.mdoc；blog 与 release_notes 建站即裁剪不建；removed 跟随上游删除
- 规模：OVER_THRESHOLD=1，批方案已回帖 issue #30 等用户 /reply 确认后按批执行

## 批次表

| 批次 | 范围 | 页数 | 状态 |
|---|---|---|---|
| B1 | 删除清障：removed 14 页删除 + sidebars/redirects/navbar 引用清理 + SinceVersion 等组件基建移植 | 14 删 + 基建 | ✅（commit 见 git log） |
| B2 | docs/proxy changed 前半（access_control→headroom 字母序；diff 88 / 整页 30） | 118 | ✅（commit 见 git log） |
| B3 | docs/proxy changed 后半（health→virtual_keys；diff 53 / 整页 66，含 lens 重构树） | 119 | ✅（commit 见 git log） |
| B4 | docs/proxy 新增全树：lens 25 / deploy 18 / access_management 7 / agent_identity 7 / customer_management 6 / 根散页 35 / alerts·configuration·global_control_plane·guardrails 16 / security 1 + 配套静态资源 | 115 | ✅（commit 见 git log） |
| B4.5 | proxy 六日增量追平（62a186db→9ede3b0e）：diff 67 + 新页 supply_chain / local_quick_start / coordination_redis + 侧栏 8 处 + providers 侧栏整树对齐 216 id | 70 | ✅（commit 见 git log） |
| B5 | docs/providers 全量（diff 187 / 整页 39，按 9ede3b0e 最新内容执行；含 index.mdx 全部提供商真页 + plugins.mdx 插件目录 + 侧栏整树 216 id + github_copilot 6 图） | 226 | ✅（commit 见 git log） |
| B6 | docs 根散页 + completion + src/pages 6 页 + 首页小改（diff 75 / 整页 32）；上轮残留 32 页核对采用 + 本 run 9 整译 + 68 diff 落译 + routing.md 补节 | 108 | ✅（commit 见 git log） |
| B7 | observability / tutorials / search / troubleshoot（diff 101 / 整页 23） | 124 | ✅（commit 见 git log） |
| B8 | 中小目录（harness、pass_through、auto_router、enterprise、integrations、self_hosted、learn、guides 等；diff 59 / 整页 55） | 114 | ✅（commit 见 git log） |
| B9 | projects / errors / router / skills_gateway / artifacts（整页 105 / diff 1） | 106 | ✅（commit 见 git log） |
| B10 | 收官：全站带 base 构建 + 终检（CJK 粗体闭合 / 译态残留 / 锚点 / 死链）+ progress 对齐 → STATUS done | 0 | ⬜ |

## 关键执行口径（用户已 /reply 确认，2026-12-23）

1. 组件移植：新页引用的缺失组件随批移植上游代码（非翻译文件）；MDXComponents 挂载 SinceVersion。B1 已移植 15 个组件目录 + endpoints/providerCapabilities/providerPlugins/decision-benchmarks 数据 + since-version remark + cloud_icons 全量；修改过的既有组件（Conversion/CloudArchitecture/ClaudeCodeCompatibilityTable/Moyai 等）随对应页面批次走 diff 同步
2. 不移植：RouterPlayground（Rust/WASM 重交互页，docs 无链接依赖）、search/ 子系统（镜像已自建中文搜索）、AskAI / 遥测类组件（建站裁剪原则）
3. changed 页做法：diff 基线→HEAD 英文（基线内容取上游 a1378414），把等价变更落到现有中文页；diff ≈ 全文重写的页（lens 重构树等 134 页）按整页新译处理；未列入清单的页面一个字不动
4. removed 页：删除文件 + sidebars.js / docusaurus.config.js / lens sidebar 引用清理；删除页的入链指上游官方站重定向目标（users→budgets、sync_models_github/custom_model_cost_map→keep_prices_up_to_date、ui_team_soft→alerts、jwt_auth_arch→access_management/jwt_permissions、gateway_quickstart→镜像 docker_quick_start、learn→镜像 tutorials、assistants→镜像 response_api、user_management_heirarchy→multi_tenant_architecture）
5. 基线推进（upstreamSha/manifest/updatedAt）由 workflow 收尾步自动完成，本任务不改

## B1 实绩（2026-12-23）

- 删除 14 页：docs/assistants.md、docs/oidc.md、docs/learn/{index,gateway_quickstart}.md、docs/proxy/{users,custom_model_cost_map,jwt_auth_arch,manifests_to_microservices,rust_gateway,sync_models_github,ui_team_soft_budget_alerts,user_management_heirarchy}.md、docs/proxy/lens/deployment/{docker,docker-compose}.md（清单 17 页中 learn/enterprise_quickstart_learn.mdx、docs/liteagents.md 镜像本就没有，无需动作）
- 引用清理：sidebars.js 12 处条目、lens sidebar docker×2、navbar「Rust AI 网关」项；入链修复 31 文件（两轮正则 + multi_tenant_architecture 手工 + lens/deployment 3 处 ./docker-compose.md）
- 组件基建：SinceVersion / GitHubSourceCard / LensReports / EndpointCatalog / EndpointPaths / ProviderCatalog / ProviderDirectory / IngressArchitecture / HAProxyKubernetesArchitecture / GlobalControlPlaneArchitecture / CacheAwareRoutingDiagram / DecisionBenchmark / IdJagScreenshot / RealtimeTranslationFlow / SubscriptionCards 整目录移植；MDXComponents 挂载 SinceVersion；src/remark/since-version.js + raw-markdown 同步；src/data/{endpoints.js,providerCapabilities.json,providerPlugins.json,decision-benchmarks/}；static/img/cloud_icons 47 文件增量
- 带 base 构建演练：DOCS_BASE=/docs-cn/litellm/ 构建通过（B1 后全绿）

## 本 run（2026-12-29 /continue，收尾）

- 上轮死于 5h 限额，残留 WIP blob（002dae81c）经三重核对后采用：446 页 B6–B9 范围全量标题结构对账（复跑仅 1 处镜像自建改编假阳性）、围栏代码行级对账（285 changed 页仅 1 处注释翻译假阳性）、24 页散文级子代理抽检 0 缺口；补齐 14 处标题级缺节（B8-diff-chunk2 死亡遗留）+ claude_code_gateway 整页重译 + src/pages/observability 3 页首译 + projects stub 首译
- WIP blob 按目录拆分为 B6–B9 逐批 scope 提交（共享基建随 B6 批提交）；随后 B10 收官构建与终检

## 下一步

B1–B5 已完成并推送。上轮 run 被手动取消于 B6 中途，残留以 commit 352b9abb4 落分支；本 run（/continue，2026-12-29）核对结论：

- **采用**：WIP 提交内 32 个 B6 页面（26 changed + 6 新页）——标题结构与上游 HEAD 逐页对账 31/32 全齐，新增 6 页中 5 页 ZH 全量、subscriptions/model_latest_aliases 的 PARTIAL 判定经核实为代码块/组件 props 占比所致（可见文案已译）；sidebars.js 21 行为 B6 新页 14 id 挂载，予以保留
- **补做**：docs/routing.md 缺 1 标题（EN:55 CN:54），随 B6 diff chunk 补齐；B6 余 68 个 changed 页 diff 落译 + 9 个新页整译，本轮重算分片（/tmp/litellm-batches/ 已重建：B6–B9 全部 chunk/diff/en 材料，基于 sync-changes.json 9ede3b0e）
- 剩余批次：B6（77 页在制）→ B7（126）→ B8（106）→ B9（106）→ B10（收官：全站带 base 构建 + 粗体/残留/锚点/死链终检 + 外指内化回修）
- 锚点管线：构建 → `node scripts-cn/extract-anchors.cjs anchors-cn.json` → `node scripts-cn/repair-anchors.cjs` → 复建核验（/tmp/fix-anchors.cjs 已随上轮失效，用仓库内 scripts-cn 工具链）
- 配套资产：img/mcp/toolset_editor_*.png 3 张已随本 run 移植（mcp_toolsets 新节引用）
