# mattpocock-skills 增量同步 progress（issue #47）

- 站点：mattpocock-skills（Matt Pocock Skills，Starlight 自建，源 = mattpocock/skills `docs/` 目录）
- 基线：0ab1b63a410a03d3627979a109c8695de27af954（2026-08-20 快照，v1.2.3）→ 上游 HEAD 558baad362af1352fb24c7998d758ba15ed8d581
- RESUME=0 全新开工（分支已由 workflow 从 master 重建）
- 上线方式：auto

## 变更清单口径（重要）

workflow 注入的仓库根 sync-changes.json 是 **litellm 旧残留**（该文件被 12-29 的 WIP 提交误入库，
preflight 步 `git reset --hard` 把解析步刚算好的新清单冲掉还原成了库里旧版）。已用
`node scripts/check-upstream.mjs --site mattpocock-skills --out sync-changes.json` 重算，
与 sites.json 基线一致（verdict=updated，mode=git）。

全仓 md 变更 168 个，但本站页面集 = 上游 **docs/ 目录**（astro.config.mjs 注释明示「docs/ 目录，25 篇」），
docs/ 范围内实际变更（git diff 基线→HEAD 逐一核对）：

- **新增 4**：`docs/agents/triage-labels.md`、`docs/engineering/implement-spec.md`、`docs/engineering/pr.md`、`docs/engineering/retro.md`
- **修改 25**：docs/ 下全部现有 25 篇（798+/506−，散文级润色 + 补 aihero 内链，无结构重排）
- **删除 0**：全仓 16 个 removed 全部在 docs/ 之外（.changeset/、.agents/ 等非站点页面），无页面删除、无引用清理需求
- docs/ 之外 139 个 md 变更（.changeset/*.md 等 release notes、.agents/ 内部文档）非站点页面，不译
- README.md 安装节有重写（Codex 插件/Copilot/Gemini CLI 矩阵），但落地页 index.md 的声明 source
  （https://www.aihero.dev/skills，见其 frontmatter）实测仍是旧的两路安装叙述 → **index.md 不动**，
  留待 aihero 页更新后的下次同步

## 批次

| 批 | 内容 | 状态 |
|---|---|---|
| B1 | 4 篇新增页全译（implement-spec / pr / retro / agents/triage-labels）+ astro.config sidebar 补条目 + GLOSSARY 补术语 + sync-changes.json 出库（git rm --cached，gitignore 本意 transient，根治 preflight 冲掉清单的坑） | ✅ |
| B2 | productivity/ 7 篇修改页增量合并（grill-me、grilling、handoff、teach、to-questionnaire、wait-what、writing-for-agents） | ✅ |
| B3 | engineering/ 修改页上半（ask-matt、code-review、codebase-design、diagnosing-bugs、domain-modeling、grill-with-docs、implement、improve-codebase-architecture、prototype） | ✅ |
| B4 | engineering/ 修改页下半（research、resolving-merge-conflicts、setup-matt-pocock-skills、tdd、to-spec、to-tickets、triage、wayfinder、wizard） | ✅ |
| B5 | 收官：带 base 构建演练（复刻 CI sed+npm build）+ dist 残留/粗体闭合检查 + GLOSSARY 终检补充 + progress.md 对齐 + STATUS=done | ⬜ |

## 约定（子代理注入用）

- 术语表：`GLOSSARY.md`（skill 名、产品名、代码不译；首现注英文）
- frontmatter：`title: "<skill>：<中文>"` + `source: "https://www.aihero.dev/skills-<name>"`
  （triage-labels 是仓库配置参考页，source 用 GitHub blob URL）
- 内链：aihero.dev/skills-X → `/engineering/X` 或 `/productivity/X`（根绝对，CI sed 补 base）；
  ai-coding-dictionary 词典链接保留绝对外链；GitHub issue 链接原样
- 排版：全角标点；中英文/数字间半角空格；粗体闭合——句读移出粗体（`**……**。后文`）
- 修改页合并纪律：只动上游 diff 触及的段落，未触及译文逐字保留；diff 文件在 `/tmp/sync-diffs/`

## 下一步

B5 收官：带 base 构建演练（复刻 CI sed+npm build）+ dist 检查 + GLOSSARY 终检补充 + progress.md 对齐 + STATUS=done。

## B4 备注（终稿口径）

- **resolving-merge-conflicts 上游已归档**（v1.3.0 从插件移除，无接替者）——页首照译归档横幅，页面保留供参考（上游同款），sidebar 不动
- 上游删除段随删：wizard 的 #741 方向键 bug 段、triage 的 #468 毛边句、research 的 #576 草稿 PR 坑
- to-tickets 的 sub-issues 问题上游由「已知未修复」改为「已修复」，triage Q4 问句标点随上游调整，均已照译
- CONTEXT.md 残留仅 2 处均属有意：index.md:82（落地页，source 未变不动）、domain-modeling 改名史问答（上游原文如此）

## B3 备注（终稿口径）

- 内容级变化照译并点名：code-review「是否评审未提交工作」上游答案反转（不会→会）；ask-matt 主流程加入 implement-spec/retro；多处链路 txt 补 `→ retro`
- domain-modeling 顺带修正一处旧译方向反了的句子（在被触及段内，随重译纠正）
- grill-with-docs 无 CONTEXT.md 残留（上游该页未提旧名）；domain-modeling 的「为什么改名」问答按上游有意保留旧名对照

## B2 备注（终稿口径）

- 7 页逐文件 diff 行数与上游逐一对应（36/33/38/40/40/18/42），全部为 diff 触及段落的重译，未触及段落逐字幸存
- CONTEXT.md→GLOSSARY.md 改名在 productivity 全部落地（CONTEXT.md 残留 0）
- 上游删除内容随删：teach 的 #559（GLOSSARY-FORMAT 不再被链）与 #377 长解释段
- 已知遗留：teach 未触及段落仍保留旧直引号（增量纪律：未触及不动；全站引号统一留专项）
- writing-for-agents 顺带修复旧译一处粗体未闭合笔误（`*曳光弹（tracer bullet）**`）

## B1 备注（终稿口径）

- 新页 title 定稿：`implement-spec：并行落地整份规格`、`pr：PR 正文的三段式写法`、`retro：会话复盘沉淀检查`、`triage-labels：分诊标签对照表`（sidebar label 与页面 title 全等，站内惯例）
- sidebar 新增：用户调用组插 implement-spec（implement 后）、组尾加 retro；模型调用组 code-review 后插 pr；新组「智能体配置 · 参考」挂 agents/triage-labels
- red-green 终检统一为「红绿」（GLOSSARY 已回写；index.md 落地页两处「红-绿-重构」随其上游 source 不动）
- 4 页机械检查全绿：无遗留 skills-* 裸链、粗体成对闭合、frontmatter title+source 齐备
