# progress — openship-docs-cn 增量同步（issue #38）——paused:needs-input（等批方案确认）

- 基线：069bbcfa（2026-09-30 首轮快照，sites.json meta.upstreamSha）→ 7bfece6d（sync-changes.json，2026-12-28 生成）
- 页级口径：md/mdx；新增 docs 90 页 + 新增 resources base 36 篇 + 修改 docs 121 页 + 修改 resources 3 篇；删除 0 页（上游唯一 removed md 为 repo 级 docs/cloud-product-analytics.md，不在镜像范围）
- 非 md 变更：仅参考不译——含上游营销站整体重构为 [locale] 路由（~90 个旧 (site) tsx 被删，非 md 页面，镜像保持基线形态不跟随）与 repo 级 md（README/CHANGELOG/docs/*.md 等，不在镜像）
- RESUME=0 全新开工；RUN_STARTED=2026-12-28T18:01:02Z；DEPLOY_MODE=auto
- 本 run 只做了勘察与批方案（OVER_THRESHOLD=1 协议）：方案已回帖 issue #38，等用户 /reply 确认后按批执行
- 上游核对方法：`git fetch --filter=blob:none origin <sha>` 部分克隆 + 双 worktree（/tmp/openship-up@7bfece6d 与 /tmp/openship-base@069bbcfa）做内容 diff；续跑 run 重新克隆即可

## 勘察结论（执行 run 直接采用）

- **resources 多语言变体不镜像**：上游为 39 篇文章新增 .ar/.de/.es/.fr/.ja/.pt/.ru/.tr/.zh 共 351 个变体文件，镜像纯中文单语，只译 base 英文文章；上游自带 .zh 机翻变体不采用（术语与 GLOSSARY 不一致）
- **新页自定义组件**：4 篇新 cloud 页用 `DocsScreenshot`/`MemoryBudget`——从上游移植 `src/components/docs/screenshot.tsx`(44 行)/`memory-budget.tsx`(79 行)/`memory-budget.module.css`/`details.tsx`(12 行)，注册进镜像 `src/mdx-components.tsx`（镜像现有精简版需对照上游补注册；DocsScreenshot 引用 /screenshots/en/walkthrough/*.webp，缺的资源一并拷贝）
- **meta.json**：新增 50 + 修改 18，须移植并汉化标题（侧边栏可见）；cli/reference 大树靠 meta.json 挂载
- **新图片 17 张**：/docs/referrals/*.png ×11、/docs/images/*.png ×4、/migrations/*.webp ×2 → 拷入镜像 apps/web/public/（remark-image 构建期要真实文件）
- **frontmatter**：新页有 cliGroup 等自定义字段，镜像 schema 未收录会被静默剥离，无害不处理；上游 source.config 的 imageAlt(必填)/remarkSearchCards/includeProcessedMarkdown 为上游侧渲染/搜索增强，镜像保持自身精简 schema，不移植
- **CLI reference 页形态**：每命令一页，代码块+表格为主、散文短（title 保持英文命令名，description/表格 Purpose/Argument 列翻译）
- **修改页纪律**：旧译文全量复用；用上游 base→cur diff 逐页核对，把上游增量翻译后拼进现有中文文件；仅清点内页面动刀

## 批次表（用户确认前全部 ⬜）

| 批 | 内容 | 页数 | 规模 | 状态 | commit |
|---|---|---|---|---|---|
| B1 | 基建：17 新图 + docs 组件移植注册（含缺的截图资源）+ meta.json 68 个移植汉化 + 构建验证 | - | 解锁后续 | ⬜ | - |
| B2 | 主文档新增：api 6 + getting-started 1 + dashboard 6 + cloud 11 | 24 | ~25.8k 词 | ⬜ | - |
| B3 | guides 新增 | 16 | ~21.6k 词 | ⬜ | - |
| B4 | CLI reference 新增：cli/reference 48 + cli/cloud + cli/operations | 50 | ~26.2k 词 | ⬜ | - |
| B5 | resources 新增 base 文章 | 36 | ~12.2k 词 | ⬜ | - |
| B6 | 修改 delta 非 cli：api/architecture/guides/dashboard/security/troubleshooting/reference 等 docs 92 页 + resources 3 篇 | 95 | +7.9k 行 delta | ⬜ | - |
| B7 | 修改 delta cli：cli 系列 modified | 29 | +1.9k 行 delta | ⬜ | - |
| B8 | 收官：带 base 全量构建演练 + 锚点/残留/粗体扫描 + README（页数/差异说明/快照）+ progress 终态 | - | STATUS=done | ⬜ | - |

## 下一步

等 issue #38 用户 /reply 确认批方案 → RESUME=1 新 run 从 B1 开始；已 commit 批次绝不重做。
