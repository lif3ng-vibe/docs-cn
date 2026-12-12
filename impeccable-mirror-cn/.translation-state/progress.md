# impeccable-mirror-cn 增量同步进度（2026-12-11）

上游 https://impeccable.style 全站重建：42 个受跟踪页全部变更 + 新增 brand 页；
模板层大改（页头加 Pro/Pricing、页脚重构为 Product/Company/Legal 三组、
docs 侧栏重组并新增 Pro and Team / Loop 分区、新增 cookie 同意横幅、全部资源 hash 更新）。

## 任务参数

- issue #11（label sync），DEPLOY_MODE=auto，范围过滤=无，OVER_THRESHOLD=0
- 变更清单 = sync-changes.json：added=[brand]，changed=42，removed=[]（无删除）
- 站点目录：`site/`（产物镜像，就地替换，无构建）

## 批次

| 批 | 内容 | 页数 | 状态 | commit |
|---|---|---|---|---|
| B1 | 资源抓取 + 模板汉化表 + 脚手架/改写工具（试点拼接验证通过，未产出页面译文） | 0 页 | ✅ | b2e70514 |
| B2 | docs 索引页 + docs 命令页 1–10（impeccable,init,document,extract,shape,critique,audit,polish,bolder,quieter） | 11 | ✅ | 2a79ff39（前 5 页 checkpoint）+ 7f4e959e（收尾） |
| 3A | 模板刷新 6 页（gallery,research,changelog,neo-mirai,docs/design-system,docs/image-generation）+ 缺失资源 27 个 | 6 | ✅（提前完成，详见下节） | 5c60f8c7 |
| B3 | docs 命令页 11–21（distill,harden,onboard,animate,colorize,typeset,layout,delight,overdrive,clarify,adapt） | 11 | ✅ | f3fbf778 |
| B4 | docs 命令页 22–31（optimize,live,generate,context,new-work,improve-design,config,detector,hooks,doctor） | 10 | ✅ | 9823ffa7 |
| B5 | tutorials 索引 + 3 教程页 | 4 | ✅ | 767a36a6 |
| B6 | 营销页：designing、live-mode、slop、privacy、cases/neo-mirai + 新增 brand 页 + **faq（B1 批次划分遗漏，本轮补入）** | 7 | ✅ | dfedc29e |
| B8 | 清单外新页收录（裁决 1A）：docs 新页 ×9（cli,pro,pro-setup,loop,personas,account,teams,reviews,credits） | 9 | ✅ | c1cadb32 |
| B9 | 清单外新页收录（裁决 1A）：营销新页 ×5（pro,team,loop,pricing,terms）+ 首页（root） | 6 | ✅ | ff454f79 |
| B7 | 集成收尾：6 个模板外页刷模板区（裁决 3A，提前完成见上节）、sitemap.xml 补 brand、sync-check 白名单收口、全站校验（residue/link/smoke）、progress 终态 | — | ✅ | 模板区部分 `5c60f8c7`；收尾部分 `583c714b` |

（上表 commit 号已全部回填，与 git log 逐批对齐）

## 裁决记录（2026-12-11 用户 /reply 按推荐，issue #11）

- **1A**：14 个清单外新页 + 首页本轮一并收录翻译（B8/B9），内链闭环
- **2A**：slop 目录 ~90 个样例磁贴：文字翻译，链接指官方绝对 URL（旧页 CTA 先例，sync-rewrite-page 已内置）
- **3A**：6 个 sitemap 外既有镜像页：只刷新模板区，正文一字不动

## 3A 执行记录（已提前完成）

- `tools/sync-refresh-template.mjs`（新工具）：旧 CN 页外科拼接换 header/aside/footer/consent/body 属性/head 资源，正文零改动（gallery/research/neo-mirai 结构级验证一致）；6 页全部 sync-check PASS
- B1 遗留 bug 修复：`sync-scaffold.mjs` 区域索引改在当前缓冲区上计算（原 aside/footer 错位 185B 并吞掉 rail script 开标签）+ 补 skip-link 译文；`sync-rewrite-page.mjs` 加 BASE 双前缀防护、根链接 `/`、`/gfonts/` 指官方；`sync-check.mjs` 给 neo-mirai（README 既定英文展示页）加标题豁免
- 补抓缺失资源 27 个（新页 JS/CSS/图片 + tutorials/research/changelog CSS）

## 翻译约定补充（后续批次统一遵循）

- 全站 og:title/og:description/twitter:title/twitter:description 上游已统一更换，定稿：og:title=「AI 智能体交付成果的水准线。」og:description=「Impeccable 就是你用 AI 智能体构建时对交付成果的那条水准线。从第一个想法到合并拉取请求，它始终守住这条线，并且每一轮都做得更好。」（og:image 指向 og-image-v8.jpg，URL 不动）
- skip-link「跳到正文」已并入 sync-scaffold 工具（52 个未开工 scaffold 已重生成）
- neo-mirai 页面保持英文（README 已知限制），sync-check 已豁免其标题检查
- **存量 bug 修复**：site/_data/api/patterns.json（首页客户端渲染数据）中文句内未转义 ASCII 引号导致整份 JSON 非法、首页 patterns 区块 10 月起渲染失败——已修复并验证 JSON.parse 通过；与上游新版比对结构完全一致（6+6 组、条目数相同），内容无需重译。B9 首页批次随批提交

## 下一步

（全部批次已完成——收官说明）

1. B1 → 3A → B2 → B3 → B4 → B5 → B6 → B8 → B9 → B7 全部 ✅，批次表全部回填完毕，每批 commit+push+回帖齐全
2. 全站校验终态：sync-check 64/64 页 PASS（白名单已收口为空，零死链）；residue-check 残余均为白名单类
   （consent/footer 模板区、产品名、人名、UI 路径、命令 token，与已验收批次同基线）；本地 serve 冒烟
   12/12 URL 200，root 出中文，sitemap 含 brand
3. removed 页：本轮为 0（上游无删除）
4. 基线推进（sites.json 的 upstreamSha/manifest/updatedAt）由 workflow 收尾步自动完成，本轮未动基线字段

## 清单外事项（已全部裁决关闭，见上节）

- 14 个新页 + 首页 → B8/B9 收录翻译；slop 磁贴 → 指官方绝对 URL（2A）
- 模板外 6 页 → B7 刷模板区（3A）
- 上游 sitemap 滞后不收录 14 新页/brand——镜像 sitemap 跟随上游，仅 B7 补 brand 条目

## 收尾补记（2026-12-12）

- 基线记录：`9d735a32` 把源站检查基线落到仓库（sites.json 该站 translatedAt/updatedAt → 2026-12-12；upstream-manifest.json 刷新为同步后哈希），与 issue #10 gpui 先例（master `47dc2700`）同口径
- 合并前预检：workflow 报的分支↔master 冲突系浅克隆算不出 merge-base 的假冲突（master `0ef592eb` 已修）；unshallow 后 `git merge origin/master` 干净合入（`c4d14e8a`，仅带回 translate-on-issue.yml 两个 CI 修复 211af77e/0ef592eb），sites.json/README 零冲突，gen-index 复跑零 diff
- STATUS=done 保持不变；removed 页 = 0（无删除）；等 workflow 自动合并上线
