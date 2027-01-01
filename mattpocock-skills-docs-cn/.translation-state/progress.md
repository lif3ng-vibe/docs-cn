# mattpocock-skills 增量同步 progress（issue #47）——已收官

- 站点：mattpocock-skills（Matt Pocock Skills，Starlight 自建，源 = mattpocock/skills `docs/` 目录）
- 基线：0ab1b63a410a03d3627979a109c8695de27af954（2026-08-20 快照，v1.2.3）→ 上游 HEAD 558baad362af1352fb24c7998d758ba15ed8d581
- RESUME=0 全新开工（分支由 workflow 从 master 重建）；上线方式 auto
- 终态：**29/29 页全部完成**（4 新增全译 + 25 修改增量合并，0 删除），带 base 构建演练绿，STATUS=done
- 基线推进（upstreamSha/updatedAt/manifest）由 workflow 收尾步自动完成

## 变更清单口径（存档）

workflow 注入的仓库根 sync-changes.json 是 **litellm 旧残留**（该文件被 12-29 的 WIP 提交误入库，
preflight 步 `git reset --hard` 把解析步刚算好的新清单冲掉还原成了库里旧版）。已用
`node scripts/check-upstream.mjs --site mattpocock-skills --out sync-changes.json` 重算，
与 sites.json 基线一致（verdict=updated，mode=git）。本 run B1 已 `git rm --cached sync-changes.json`
让它回归 .gitignore 出库状态，根治该坑。

站点页面集 = 上游 docs/ 目录（astro.config.mjs 建站注释明示）。docs/ 内实际变更（git diff 逐一核对）：
新增 4、修改 25、**删除 0**（全仓 16 个 removed 全在 docs/ 外的 .changeset/ 等，非站点页面）。
落地页 index.md 的声明 source（aihero.dev/skills）实测未变 → 不动，留待下次同步。
docs/ 外 139 个 md 变更不译。

## 批次（终态，git log 逐批对应）

| 批 | 内容 | 状态 |
|---|---|---|
| B1 | 4 篇新增页全译（implement-spec / pr / retro / agents/triage-labels）+ sidebar 补条目与新组「智能体配置 · 参考」+ GLOSSARY 补术语 + sync-changes.json 出库 | ✅ fe6c829c7 |
| B2 | productivity/ 7 篇修改页增量合并 | ✅ 9baa90bd6 |
| B3 | engineering/ 修改页上半 9 篇 | ✅ 1c63cf6bd |
| B4 | engineering/ 修改页下半 9 篇（含 resolving-merge-conflicts 归档横幅） | ✅ 4263a2e17 |
| B5 | 收官：CI 同款带 base 构建演练（sed + npm ci + DOCS_BASE build，31 页全过）+ dist 检查（新页齐全、链接带前缀、无双前缀、CJK 正常、sidebar 四新条目在位、归档横幅渲染）+ label==title 校正 + README（站点+hub）页数/日期刷新 + GLOSSARY 终检补充 | ✅ 本提交 |

批次表无 ⬜ 残留；「下一步」无遗留项。

## 终检口径（存档）

- 术语表：GLOSSARY.md（red-green 终检统一「红绿」；B1 补 18 条 + B5 补 3 条）
- 内链：aihero.dev(s).skills-X → /engineering/X、/productivity/X（agents 参考页 → /agents/X）；
  词典与 aihero 文章链接保留绝对外链；CI sed 补 base（本站无 authored-links，sed 口径不变）
- 上游全局改名 CONTEXT.md→GLOSSARY.md、CONTEXT-MAP.md→GLOSSARY-MAP.md 全线落地；
  残留仅 2 处有意保留：index.md:82（落地页 source 未变）、domain-modeling 改名史问答（上游原文）
- 内容级变化照译：resolving-merge-conflicts 归档横幅（v1.3.0 移除）、code-review 未提交工作评审答案反转、
  多页链路补 → retro、to-tickets sub-issues 问题改已修复、上游删除段随删（#741/#468/#576/#559）
- 已知遗留（低优先，留专项）：teach 等页未触及段落保留旧直引号；index.md 落地页含旧 CONTEXT.md 叙述
  （其 source 页未更新）；sidebar 顺序为站内编排，非上游结构

## 收官说明

全部批次完成并逐批 push；构建演练绿；本文件与 git log 对齐无 ⬜。基线由 workflow 收尾步推进，
docs-compare 登记（如有）由 workflow 对照登记步处理。
