# B7 锚点映射——releasing.md（B7 新增页翻译，无既有中文版）

行格式：`原英文标题 | 中文标题 | 新锚点`（新锚点 = 中文标题的 github-slugger slug：CJK 保留、拉丁小写、空格转 -、去全角标点；已用项目内 node_modules/github-slugger 实测）。
上游 docs/releasing.md（162 行英文）为新增页：H1 `Releasing and maintaining ai-memory` 落进 frontmatter title「发布与维护 ai-memory」，H1 不在正文重复。结构 = 引言 2 段 + 5 个 ## 节（版本化与分支 4 条；发布之前 3 条，第 3 条含 5 个嵌套子条；发布之后 3 条；pull request 评审 1 条；竞品研究 1 条），全部逐段翻译，无跳段。
本页自锚链接 0 处。站内出链：`development.md#shell-checks-and-ci-workflows` ×1 → `/development/#shell-检查与-ci-工作流`、`development.md#platform-notes` ×2 → `/development/#平台注意`（均为已落地页，锚点用中文标题 slugger 实测）；`../AGENTS.md` ×1 → 上游 GitHub blob 绝对链接。上游以行内代码出现、非链接的 docs 路径（`docs/benchmarks/README.md` ×2、`docs/comparison.md`、`docs/competitive-parity.md`、`docs/research-2026-landscape.md`、`docs/design-yolo-safety-ai-jail.md`）保持行内代码不转链接，与源结构一致。
术语：智能体外壳（harness）、整编（consolidation）、观察（observation）、框架（harness，evals 语境）、版本号提升（bump）、发布候选（release candidate）、正向合并（forward-merge）；`main`、`release/X.Y`、`[Unreleased]`、`### Fixed`/`### Added`、`breaking-change`、`bin/release`、`release.yml`、tarball/SHA256 资产名、`cargo clean`/`cargo clean-all`、`JAIL_TOGGLES` 等符号与路径一律不译；「从 …… 迁来」沿用 comparison.md 既有文案。

## Versioning and branches | 版本化与分支 | 版本化与分支
## Before a release | 发布之前 | 发布之前
## After a release | 发布之后 | 发布之后
## Pull request evaluation | pull request 评审 | pull-request-评审
## Competitor research | 竞品研究 | 竞品研究
