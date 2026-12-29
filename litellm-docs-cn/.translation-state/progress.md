# litellm 增量同步进度（issue #30）

- 任务：上游增量同步 a1378414cd700b49ae5efbc92de5d47b6555aaef（2026-10-26 基线）→ 62a186db（2026-12-23 批方案依据）→ 9ede3b0e（2026-12-29 本轮 check-upstream 重算）
- 变更来源：仓库根 sync-changes.json（check-upstream 产出，9ede3b0e）；页级清单见本目录 [sync-plan.md](./sync-plan.md)（62a186db 版）
- 口径：docs/ + src/pages/ 的 .md/.mdx/.mdoc；blog 与 release_notes 建站即裁剪不建；removed 跟随上游删除
- 规模：OVER_THRESHOLD=1，批方案经 issue #30 /reply 确认（2026-12-23）

## 批次表

| 批次 | 范围 | 页数 | 状态 |
|---|---|---|---|
| B1 | 删除清障：removed 14 页删除 + sidebars/redirects/navbar 引用清理 + SinceVersion 等组件基建移植 | 14 删 + 基建 | ✅ 95fd3a785 |
| B2 | docs/proxy changed 前半（access_control→headroom；diff 88 / 整页 30） | 118 | ✅ 68498064e（断链修复 c44852744） |
| B3 | docs/proxy changed 后半（health→virtual_keys；diff 53 / 整页 66，含 lens 重构树） | 119 | ✅ 32abeec18 |
| B4 | docs/proxy 新增全树（lens/deploy/access_management/agent_identity/customer_management/根散页等 + 配套静态资源） | 115 | ✅ 8a266cc22 |
| B4.5 | proxy 六日增量追平（62a186db→9ede3b0e）：diff 67 + 新页 3 + 侧栏 8 处 + providers 侧栏整树对齐 216 id | 70 | ✅ b79665f9c |
| B5 | docs/providers 全量（diff 187 / 整页 39；含 index.mdx 全部提供商真页 + plugins.mdx + 侧栏整树 + github_copilot 6 图） | 226 | ✅ 2a92ffd6c |
| B6 | docs 根散页 + completion + src/pages 6 页 + 首页小改；上轮残留 32 页核对采用 + routing.md 补节 | 108 | ✅ 38d9c0c2b |
| B7 | observability / tutorials / search / troubleshoot（diff 落译 + 整译 + src/pages/observability 3 页首译 + 缺节补齐） | 129 | ✅ db0613b32 |
| B8 | 中小目录（harness、pass_through、auto_router、enterprise、integrations、self_hosted、learn、guides、secret_managers、vector_stores、anthropic_unified、adding_provider 等） | ~120 | ✅ e08be6383 |
| B9 | projects / errors / router / skills_gateway / artifacts（整译核对采用 + 65 项目图标 + router/learn SVG 移植） | 106 | ✅ f6a64f36e |
| B10 | 收官：构建修复（DocCardList swizzle 移植 / tokenize.md 基线页补译 / blog 断链外化 / 5 张 router SVG）+ 全站标题对账补齐 38 节 + 锚点回修（断锚 181→0）+ CJK 粗体闭合清零（构建级命中 40→0，跨 5 轮）+ 带 base 构建全绿 + 终检 | 0 | ✅ 本提交 |

## 关键执行口径（用户已 /reply 确认，2026-12-23）

1. 组件移植：新页引用的缺失组件随批移植上游代码；MDXComponents 挂载 SinceVersion；B1 移植 15 个组件目录 + 数据文件 + since-version remark + cloud_icons 全量；修改过的既有组件随对应页面批次 diff 同步
2. 不移植：RouterPlayground（Rust/WASM 重交互页）、search/ 子系统（镜像自建中文搜索）、AskAI / 遥测类组件（建站裁剪原则）
3. changed 页做法：diff 基线→HEAD 英文（基线取 a1378414），等价变更落到现有中文页；全文重写的页按整页新译；未列入清单的页面一个字不动
4. removed 页：删除文件 + sidebars/docusaurus.config 引用清理；入链指上游官方站重定向目标
5. 基线推进（upstreamSha/manifest/updatedAt）由 workflow 收尾步自动完成，本任务不改

## 本 run（2026-12-29 /continue，收官）实绩

- **续跑核对（RESUME=1）**：上轮 run（52497789147）死于 5 小时限额，在制工作以兜底 WIP 提交（352b9abb4 + 002dae81c）落分支。本 run 三重核对后整体采用：446 页标题结构对账（LCS）、285 个 changed 页围栏代码行逐字对账、48 个散文重页双代理逐节抽检（0 缺口）
- **补齐 16 处标题级缺节/错位**（B8-diff-chunk2 死亡遗留）+ claude_code_gateway 整页重译 + src/pages/observability 3 页首译 + projects stub 首译
- **B10 全站标题对账**（上游 9ede3b0e 全部 docs 页 vs 镜像）：发现 24 页不齐，其中 21 页为 B2–B5 各批漏网缺节，双代理补译 38 节（providers 22 + 非 providers 16；另 15 项核实镜像已有、claude_desktop h1 为镜像改编非缺失）；3 页 CN 多出节为镜像自建改编（virtual_keys/tutorials index/cowork hub），保留
- **锚点确定性回修**：构建级 throw 校验驱动（断锚 181→18→4→0，跨 5 轮构建收敛）。管线：上游 9ede3b0e 标题序位映射 → CN 构建锚点 id 集合校验 → 链接右到左单写重放；累计改写 280+ 处链接实例。4 处特殊链（旧结构残留）按上游 HEAD 对齐（gateway-setup / control-model-access-with-teams / 排序 / 让用户的授权叠加到团队授权上）；voice→meta 链接含 U+FFFD 损坏字符已清理
- **构建修复**：移植上游 DocCardList swizzle（过滤 type:html 侧栏条目，构建阻断）；补译基线页 docs/tokenize.md（初建站漏收，endpoints.js 数据引用必需）；hex 博客断链外化 2 处；docs/router/img 5 张缺失 SVG 移植
- **CJK 粗体闭合**：check-bold 构建级渲染真值迭代驱动（命中 40→0，跨 5 轮构建）。修复含 B2–B9 各批提交态中的历史损伤行约 60 处（`**X。**Y` 闭侧陷阱、`****` 双写、跨句粘连、空标签），全部按上游英文原句语义重排（句读/括注移出粗体）；终检归零。中段自研批量变换的两类缺陷（过期偏移切片、跨边界误配对）已如实定位并全部回滚重推导
- **过程修正（如实记录）**：锚点回修首版实现存在同文件多处改写的过期偏移缺陷，损及 35 文件，经 numstat 平衡审计发现后全部回退 HEAD 并以右到左单写算法重放修复；后续一批「跨边界重排」规则（R1/R5/open_pat）会误伤合法的 `**A**。**B**` 边界，已全部弃用，改用仅闭侧、带非纯标点内层校验的确定性变换 + 白名单语义行保护，并以逐行「HEAD 基底重推导」收敛
- **终检（build17+18，构建 17 全绿）**：带 base 构建（DOCS_BASE=/docs-cn-2/litellm/）EXIT=0；onBrokenLinks/onBrokenAnchors/onBrokenMarkdownLinks 全 throw 级零命中；check-bold 0；围栏 ALL-EVEN；搜索索引 1229 页；build 产物 base 前缀/llms.txt 正确
- 删除清单（本周期 17 页 removed，B1 已全部处理，本 run 无新增删除）：docs/assistants.md、docs/oidc.md、docs/learn/{index,gateway_quickstart}.md、docs/proxy/{users,custom_model_cost_map,jwt_auth_arch,manifests_to_microservices,rust_gateway,sync_models_github,ui_team_soft_budget_alerts,user_management_heirarchy}.md、docs/proxy/lens/deployment/{docker,docker-compose}.md（learn/enterprise_quickstart_learn.mdx、learn/python_sdk_quickstart.mdx、docs/liteagents.md 镜像本就没有，无需动作）

## 下一步

全部批次完成，STATUS=done。基线推进（sites.json upstreamSha/manifest/updatedAt）由 workflow 收尾步自动执行；auto 模式下 workflow 自动合并上线。
