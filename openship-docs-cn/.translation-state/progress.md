# progress — openship-docs-cn 增量同步（issue #38）——已收官 done

- 基线：069bbcfa（2026-09-30 首轮快照，sites.json meta.upstreamSha）→ 7bfece6d（sync-changes.json，2026-12-28 生成）
- 页级口径：md/mdx；新增 docs 90 页 + 新增 resources base 36 篇 + 修改 docs 121 页 + 修改 resources 3 篇，全部完成；删除 0 页（上游唯一 removed md 为 repo 级 docs/cloud-product-analytics.md，不在镜像范围，无需动作）
- 非 md 变更：仅参考不译——上游营销站整体重构为 [locale] 路由（~90 个旧 (site) tsx 被删，非 md 页面，镜像保持基线形态不跟随）与 repo 级 md（README/CHANGELOG/docs/*.md 等，不在镜像）
- RESUME=1 续跑（上一 run 勘察+批方案，用户 /reply 确认 8 批方案）；RUN_STARTED=2026-12-28T18:13:44Z；DEPLOY_MODE=auto
- 上游核对方法：`git fetch --filter=blob:none origin <sha>` 部分克隆 + 双 worktree（/tmp/openship-up@7bfece6d 与 /tmp/openship-base@069bbcfa）；翻译子代理按目录分片（并发 ≤2，一次回复一文件，直接写盘 + .anchor-maps 映射）

## 范围判定（批方案确认时已声明）

- resources 多语言变体（351 个 .ar/.de/... 文件）不镜像，只译 base 文章；上游 .zh 机翻变体不用
- 营销站 [locale] 重构不跟随（代码移植非翻译）；repo 级 md 不译
- 上游 source.config 增强（imageAlt 必填/remarkSearchCards/includeProcessedMarkdown）不移植，镜像保持精简 schema

## 批次表（全部 ✅，与 git log 一一对应）

| 批 | 内容 | 页数 | 状态 | commit |
|---|---|---|---|---|
| B1 | 基建：meta.json 68 个移植汉化（50 新+18 改，既有中文标题/分隔条保留）、新图 18 张+walkthrough 截图 10 张、DocsScreenshot/MemoryBudget 组件移植 | - | ✅ | ff36331cd |
| B2 | 主文档新增：api 6 + getting-started 1 + dashboard 6 + cloud 11 | 24 | ✅ | 65525ca7f + bfa589047 |
| B3 | guides 新增（含 email-webmail 系列） | 16 | ✅ | 166925a1d |
| B4 | CLI 命令参考全树：cli/reference 48 + cli/cloud + cli/operations | 50 | ✅ | 166925a1d + fa265ab3e |
| B5 | resources 新文章 | 36 | ✅ | fa265ab3e + e268a2403 |
| B6 | 修改 delta 非 cli：api 31 + guides 29 + rest 35（含 resources 3） | 95 | ✅ | e268a2403 + 04dee303d + 4f577007e |
| B7 | 修改 delta cli | 29 | ✅ | 23afefe43 |
| B8 | 收官：带 base 全量构建演练 + 终检 | - | ✅ | 见收官 commit |

## 收官说明（B8）

- 构建演练：`NEXT_OUTPUT=export` + `NEXT_BASE_PATH=/docs-cn/openship` + `NEXT_PUBLIC_SITE_URL` 构建绿，产物 254 docs 页 + 40 resources 页；内链/资源/canonical 全部带 base 前缀
- 构建期修复（delta 页引入的新组件依赖）：`Details`（自包含 details/summary 实现，镜像 packages/ui 无上游新依赖 DisclosureSummary）、`Step/Steps` 全局注册、`Tab` 加 `forceMount`（上游同款，静态导出下非活动面板标题锚点缺失的根因）、docs-screenshot/docs-details CSS 补齐、quickstart 粗体闭合 1 处
- 终检：verify-anchors CLEAN（3093 个唯一 id，页内+跨页全通过）；残留扫描各目录命中均为基线既有惯例误报（错误信息原文标题/命令名标题/frontmatter 产品名/枚举表行）；粗体扫描 BOLD CLEAN；跨页锚点清理 host-channel、custom-domains 两处（指向本轮变更页新小节的中文 slug）
- 增量纪律：未列入清单的页面一字未动（旧译文全量复用，仅清单内页面按上游 diff 增量合并；整页重译仅发生在上游重构超六成的 17 页，未变段落旧译文仍原样保留）；removed 页 0；GLOSSARY 增补本批新术语（「五、增量同步新增术语」节，issue #38，2026-12-28）
- 基线推进（upstreamSha/manifest/updatedAt）由 workflow 收尾步自动完成
