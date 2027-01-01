# B3 锚点映射——auto-improvement-loop.md（上游 77e8907 → 29d4950）

行格式：`原英文标题 | 中文标题 | 新锚点`（新锚点 = 中文标题的 Astro/github-slugger slug：CJK 保留、拉丁小写、空格转 -、去全角标点；已用项目内 node_modules/github-slugger 实测，逐条核对）。
本章为净增改（英文 diff +241/−17）：新增 ## 节 2 个（The 60-second version (read this first)、User Corrections）、### 节 2 个（Which pages the reviewer can actually read、Standing rules in the `_global` scope，均挂在 Configuration Sketch 下）、#### 节 1 个（Reviewer context is bounded (and how it can miss existing durable pages)，挂在 Phase 1 下）；删除节 0 个；旧 ##/### 节全部保留并改写或平移。英文 H1 由 "Optional Auto-Improvement Loop Research" 改为 "Auto-improvement"，中文 frontmatter title 相应由「可选自动改进循环调研」改为「自动改进循环调研」（与 index.md 站内目录既有叫法一致）。中文成品 470 行（原 387 行）。
本页自锚链接：无（页内无 `#` 自锚，入站三处 architecture.md / index.md / design-decisions.md 均为页面级 `/auto-improvement-loop/`，不受标题变动影响）。

## The 60-second version (read this first) | 60 秒版本（先读这段） | 60-秒版本先读这段（新增节）
## Executive Summary | 执行摘要 | 执行摘要
## Hermes Findings | Hermes 发现 | hermes-发现
### Post-Turn Review | 回合后评审 | 回合后评审
### Write Approval | 写入批准 | 写入批准
### Curator | Curator | curator
## Live ai-memory Wiki Findings | 实测 ai-memory wiki 发现 | 实测-ai-memory-wiki-发现
## Recommendation | 建议 | 建议
## Proposed Page Targets | 提议的页面目标 | 提议的页面目标
## User Corrections | 用户纠正 | 用户纠正（新增节）
## Negative Filters | 负面过滤器 | 负面过滤器
## Safety Invariants | 安全不变量 | 安全不变量
## Existing User Upgrade Contract | 既有用户升级契约 | 既有用户升级契约
## Configuration Sketch | 配置草图 | 配置草图
### Which pages the reviewer can actually read | 评审者实际能读到哪些页面 | 评审者实际能读到哪些页面（新增节）
### Standing rules in the `_global` scope | _global 作用域里的常设规则 | _global-作用域里的常设规则（新增节）
## Proposal Format | 提案格式 | 提案格式
## Pending Review UX | 待评审 UX | 待评审-ux
### Upgrade note for existing installs | 既有安装的升级说明 | 既有安装的升级说明
## Maintenance Loop Shape | 维护循环形状 | 维护循环形状
## Implementation Phases | 实现阶段 | 实现阶段
### Phase 1: Dry-Run Reviewer | 阶段 1：Dry-Run 评审者 | 阶段-1dry-run-评审者
#### Reviewer context is bounded (and how it can miss existing durable pages) | 评审者上下文有界（以及它如何错过既有持久页面） | 评审者上下文有界以及它如何错过既有持久页面（新增节）
### Phase 2: Pending Wiki Writes | 阶段 2：待处理 wiki 写入 | 阶段-2待处理-wiki-写入
### Phase 3: Background Scheduler | 阶段 3：后台调度器 | 阶段-3后台调度器
### Phase 4: Maintenance Curator | 阶段 4：维护 Curator | 阶段-4维护-curator
## Resolved Design Choices | 已解决的设计选择 | 已解决的设计选择
## Current Conclusion | 当前结论 | 当前结论

## 站内/站外链接处理备查

- `auto-improve-eval-gates.md`（上游同目录相对链接，本次无变化）→ `/auto-improve-eval-gates/`（现网页级链接，沿用）
- `marker-file.md#capture-exclusions` → `/marker-file/#捕获排除capture-exclusions`（沿用现网 B2 既有锚点）
- 本页新增章节未引入指向「新增页清单」的链接；`GET {web_slug}/pending` 中的 `{web_slug}` 为占位符原文保留，不作链接

## 建议新增 GLOSSARY 术语

- abandoned-session sweep → 废弃会话清扫（abandoned-session sweep）
- on-start brief → 启动简报（on-start brief）（现网 architecture.md / marker-file.md 已用「启动简报」）
- envelope reserve → 信封预留（envelope reserve）
- embedding-nearest dedup → 按嵌入最近邻去重（embedding-nearest dedup）
- invocation digest → 调用摘要（invocation digest）
