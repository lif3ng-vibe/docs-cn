# v2 增量同步管线（sync-site）设计

日期：2026-12-03
状态：已确认（brainstorming 定稿，待实施计划）
前置：v1 源站更新检查 CI 已上线（见 `2026-12-03-check-upstream-ci-design.md`）；本 spec 实现 v1 预留的增量重译接口

## 背景与目标

v1 检查 CI 能回答「哪个站、哪些页变了」（页级 `changes-report.json`），但不会更新镜像站本身。v2 交付**增量同步**：对已收录站点，只译变更页、复用未变页译文、跟随上游删页、推进基线、重新部署——把「体检」接上「治病」。

三条已确认的边界决策：

1. **执行载体 = issue 管线复用**：新 issue 表单 + label 触发，复用 translate-on-issue 全套骨架（checkpoint 断点续跑 / 429 quota 回帖续跑 / 写权限门禁 / issue 线程进度 / STATUS 契约）
2. **规模阈值 = 200 页**：变更页 ≤200 直接跑完；超过则回帖列清单 + 分批方案，`/reply` 确认后按批执行
3. **删页 = 跟随上游**：上游删除的页从镜像中一并删除（含导航/目录引用清理），回帖报告删了哪些

## 范围

**做：**

1. 新 issue 表单 `sync-site.yml`（下拉选站点）+ `sync` label 触发 + translate-on-issue.yml 增 sync 分支
2. claude 增量执行协议（git 站 md 增量 / HTML 站就地替换 / 删页清理 / 构建演练 / 阈值分批）
3. 完成后基线推进（复用 `--post-delivery`）+ 自动合并上线（默认）或 PR
4. 检测端配套小修：`--accept-baseline`、SPA 壳站枚举兜底、init 同步 `meta.updatedAt`、copied/renamed 分类修正
5. check-upstream.yml summary 末尾为 🔔 站生成一键开单命令

**不做（明确排除）：**

- 批量 all-sync（一次一站；批量留后续迭代）
- 检出即自动同步（不经人工开单的自动执行，v1 brainstorm 已否决）
- 跨站术语自动继承（沿用各站 GLOSSARY）
- HTML 站「无基线全量重译」路径（见 §② 拒绝条件）

## ① 触发与表单

- 新表单 `.github/ISSUE_TEMPLATE/sync-site.yml`，标题 `[sync] <站点名>`，模板 label `sync-request`，触发 label `sync`（人工补打，防外部 issue 烧 token——与 translate 同一门禁模型）
- 表单字段：
  - **站点 slug**（dropdown，必填）：选项块用 `# SYNC_SITE_OPTIONS:BEGIN/END` 标记区间（YAML 只支持 `#` 注释做标记），由 `scripts/gen-check-options.cjs` 扩展后同时重写 check-upstream.yml 与 sync-site.yml 两处区间；运行时仍校验 slug 已收录且非 `lang: "en"`，不合法回帖拒绝（零 token）
  - **只同步这些路径**（input，可选）：如「仅 docs/guides/」，空 = 全部变更
  - **上线方式**（dropdown）：自动合并上线（默认）/ 人工 review 后合并
  - **术语约定补充**（textarea，可选）：并入本次 GLOSSARY
- check-upstream.yml 的 step summary 末尾新增一节：每个 🔔 站一行「开单命令」（`gh issue create` 带 --template 与预填 slug 的可复制命令）
- **并发**：sync 与 translate 共享 `concurrency: group: translate`（v1 实录：并行是 429 主因）——两者全局串行，重触发取消旧 run 的语义不变
- workflow_dispatch 入口：现有 `translate-on-issue.yml` 的 `mode` choice 增加 `sync`（`-f mode=sync -f issue=<N>`），供表单解析失败重试与补跑

## ② 执行流程（translate-on-issue.yml 增 sync 分支）

### 触发路由

- `issues(labeled)`：label == `sync` → sync 分支；label == `translate` → 既有翻译分支
- `issue_comment`：`/continue`、`/reply` 按该 issue 当前的 `sync` label 路由（sync issue 的续跑走 sync 逻辑）
- 开工门禁（写权限校验）、git 身份配置、push 预检、`CLAUDE_CODE_PRINT_BG_WAIT_CEILING_MS=0`、job timeout 350min——全部复用不动

### 前置校验（零 token 阶段）

1. slug 必须已在 sites.json（否则回帖拒绝 + `blocked`）
2. **分支策略**：复用 `translate/<slug>`；若远端存在该分支但已合并进 master（`git merge-base --is-ancestor` 判定），从 master 重建分支——v1 的「存在即续跑」在 sync 场景会错误地检出历史分支
3. **重新计算变更**：跑 `node scripts/check-upstream.mjs --site <slug> --out sync-changes.json`——不依赖 check run 的 artifact 传递，基线（sites.json / manifest）即权威，任何时刻可跑。注意脚本退出码语义：单站 `manifest-missing` / `baseline-missing` 时退出码为 1（v1 契约），**本步容忍退出码 1 并继续读 sync-changes.json 的 verdict 分流**——退出码只用于区分「真异常」（如 gh API 全挂，此时转红回帖）与「可分流的检查结论」
4. 按检出的 verdict 分流：
   - `clean` → 回帖「上游无变更」，直接关单（不进翻译）
   - `baseline-missing`（git 站无 SHA）→ 回帖指引（先跑 check 补基线或交付步自愈），拒绝增量
   - `manifest-missing`（HTML 站无清单）→ 回帖说明「无检查基线无法确定增量范围」，指引先 `check --init` 建基线（其后的变更才可增量），拒绝；**不做无基线全量重译**
   - `updated` → 进入阈值判定与增量执行。**阈值判定在前置校验步完成**（node 算 `added + changed` 页数，git 站按 md/mdx/mdoc 过滤、removed 不计），≤200 正常执行；>200 时置 `OVER_THRESHOLD=1`，claude prompt 据此改为：回帖变更清单 + 分批建议（按目录/批次拆分）→ STATUS=`paused:needs-input`，`/reply` 确认批方案后按批跑

### 增量执行（claude sync 协议，prompt 按 `mode=sync` 分支生成）

读 `sync-changes.json` 变更清单 + 站点项目内既有构建配方（README/SKILL），只处理清单内页面：

- **git 站**：changed+added 的 md/mdx 逐页翻译 → 上游源码树内更新对应文件 → 按站点既有构建流程 rebuild → 构建演练（带 base）
- **HTML 站**：抓变更页上游 HTML → 就地翻译替换产物文件；**removed 页删除产物文件**并清理导航/目录/索引引用（上游删了镜像就删）
- 硬性边界复用 v1：只 push translate/<slug> 分支、每批 commit 即 push + 回帖一行进度、progress.md 随批更新、dist/node_modules 不进 git
- 不确定点协议复用：上游结构大改 / 构建挂 / 疑似反爬 → 回帖提问 + `needs-input` + `paused:needs-input` + checkpoint 后退出
- STATUS 契约复用：done / paused:needs-input / paused:quota；静默退出转红逻辑原样生效

### 收尾（基线推进与上线）

- STATUS=done 后：跑 `node scripts/check-upstream.mjs --post-delivery --site <slug>` 推进基线（git 站写新 upstreamSha/updatedAt；HTML 站重建 manifest）+ `gen-check-options.cjs`（幂等，无 diff 则跳过）——随分支 commit
- 自动合并上线（默认）：复用 v1 auto-merge 步（合 master → deploy-pages 触发 → 部署验证 → 回帖总结 + 换 label `synced`）；PR 模式：复用 v1 PR 步
- compare（docs-compare 五处同步/锚点表）：**增量同步不重跑 compare 登记**——锚点表按页追加属 v3 考虑；回帖中注明

## ③ 检测端配套小修（终审 v2 清单落项）

1. `check-upstream.mjs --accept-baseline --site <slug>`：不重译直接推进基线（等价 --post-delivery 的基线部分），供「上游改了但不跟进」止血重复 🔔；CLI-only
2. SPA 壳站枚举兜底：`buildManifest` 降级链补最后一级——镜像本地产物 walk（`<站点目录>` 内 html 文件）出路径集，`joinUrl(orig, p)` 反推上游 URL 抓指纹；diagram-design（上游 SPA 壳 sitemap + 镜像无 sitemap）由此获得真实基线
3. 清单初始化（`--init`）时同步写 `meta.updatedAt = generatedAt`——字段口径不再早于真实基线
4. compare API `copied` status 归入 changed；`renamed` 的旧路径进 removed（files[] 原始数据已有）

## ④ 数据契约

- 变更清单（sync-changes.json）：即 v1 changes-report.json 单站形态（`{ slug, mode, verdict, baseline:{from,to}, added[], changed[], removed[], files[], mdCount, truncated }`），claude 与阈值判定共用
- STATUS / label：沿用 v1 全套（done / paused:needs-input / paused:quota；sync 单收尾加 `synced`，失败路径沿用 blocked / quota-blocked / needs-input）
- 基线推进：唯一写入口是 `--post-delivery`（sync 收尾与 --accept-baseline 共用其基线逻辑）

## ⑤ 错误处理

全部复用 v1：持续 429 → `quota-blocked` 回帖 + `/continue` 续跑；静默退出（退出码 0 但 STATUS 非终态）→ 回帖 + 转红；构建挂 / 结构大改 → 不确定点协议回帖 `needs-input`；自动合并冲突 → `/continue` 解冲突（双方并存规则不变）。

## ⑥ 验收标准

1. 真实 🔔 站闭环：开单 → 增量译 → 上线 → 基线推进 → 复查该站转 ✅（首选 handy，变更小）
2. 大变更站（>200 页）触发回帖分批路径，`/reply` 确认后按批完成
3. diagram-design 经枚举兜底建立真实基线（≥1 页），其后增量检查可用
4. `--accept-baseline` 冒烟：推进后复查转 ✅
5. 删页场景：removed 页从镜像消失、导航无死链、回帖列明删除清单
6. 全流程零并行（与 translate 共享串行组）、门禁生效、零 token 拒绝路径（无变更/无基线）不开 claude

## 与 v1 的关系

- v1 的 check CI 不改触发与报告形态；本 spec 只动 ③ 列出的检测端小项
- translate-on-issue.yml 是同一文件的双模式管线（translate / sync 共存），共享骨架、分叉 prompt 与收尾
- 新站收录流程完全不变（translate label 路径）
