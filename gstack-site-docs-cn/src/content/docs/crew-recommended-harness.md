---
title: "推荐工作流：gstack + Capy，从零到第一列合并列车"
---


这是团队在 Capy Captain 之下运行 gstack 时所采用的一套运作模型：一个人，一条
指挥编队的 Captain 线程，若干条各占一个分支、停在不打戳 READY 上的编队线程，
一个经列车完成合并的控制器，一轮每日不稳定修复，一周两次的发布，外加一张
说明工厂是否在变好的计分卡。本文素材来自两个编队——它们在各自的仓库上按它
跑了一周（各自每周约 100 次合并）——也来自四位 Captain 在此期间反复报告的
问题。下文每条路径与检查名都可配置；这里没有任何东西依赖 gstack 自己的仓库。

两个层次，刻意分开：

- **宿主通用**（harness-generic，Claude Code、Codex 及任何读 SKILL.md 文件的
  宿主都可用）：`/gstack-ship`、`gstack-ship-queue`、`gstack-restamp`、
  `gstack-pregate`、发布回执、列车协议、不稳定重跑规则、`release-cut`、
  `gstack-factory-scorecard`、`/retro`。
- **Capy 专属**：用户范围的技能目录及其安装检查、Captain 及其 Drive、编队
  线程、自动化、`tools.pr.create`、审批中继。下面每一处都标着 **Capy**；
  结尾一节列出哪些东西只属于 Capy。

```mermaid
flowchart LR
  P[Person] -->|plain-language asks and one-word answers| C[Captain thread]
  C -->|briefs, slot calls| L1[Crew thread: branch A]
  C --> L2[Crew thread: branch B]
  C --> L3[Crew thread: branch C]
  L1 -->|/gstack-ship, READY block with SHIP_RECEIPT| C
  L2 --> C
  L3 --> C
  C -->|train build: one gate for up to 5 PRs| G[(Gate workflow)]
  G -->|GREEN or RED with flake records| C
  C -->|slot: stamp, verify, merge, verify| M[(main)]
  M -->|Mon + Thu, 72 h floor| R[Stable release: tag, notes, stable]
  G -.->|flake-records artifacts| F[Daily flaky pass]
  M -.->|free-suite retries| F
  M -.->|/retro Step 7.5| S[Factory scorecard]
```

```mermaid-zh
flowchart LR
  P[人] -->|大白话提问和一个词的回复| C[Captain 线程]
  C -->|简报、槽位召唤| L1[编队线程：分支 A]
  C --> L2[编队线程：分支 B]
  C --> L3[编队线程：分支 C]
  L1 -->|/gstack-ship、带 SHIP_RECEIPT 的 READY block| C
  L2 --> C
  L3 --> C
  C -->|列车构建：一道门禁最多覆盖 5 个 PR| G[(门禁工作流)]
  G -->|GREEN 或 RED 附不稳定记录| C
  C -->|槽位：打戳、验证、合并、再验证| M[(main)]
  M -->|周一 + 周四，72 小时下限| R[stable 发布：打 tag、发说明、stable]
  G -.->|flake-records 产物| F[每日不稳定修复]
  M -.->|免费套件重试| F
  M -.->|/retro 第 7.5 步| S[工厂计分卡]
```

## 第 0 天：安装

### 1. 用户范围的 gstack 技能（Capy）

在一条全新的 Capy 线程里运行一次性引导器（无需手动复制或亲手粘贴
`AGENTS.md`）：

```bash
git clone --single-branch --depth 1 https://github.com/garrytan/gstack.git /tmp/gstack-bootstrap && bash /tmp/gstack-bootstrap/capy/bootstrap.sh
```

`capy/bootstrap.sh` 会自动探测 `~/.capy/drive/user-*/`（org Drive 传
`--scope org`，存在多个 Drive 时传 `--drive <path>`），把 `capy/skill/gstack/`
下所有受版本控制的文件（`SKILL.md`、`captain.md`、`factory.md`、
`lane-card.md`、带 `+x` 的 `scripts/install.sh`）装进 `<drive>/skills/gstack/`
而不破坏已有的 `preferences.yaml`，并幂等地往 `<drive>/AGENTS.md` 插入一个
带标记的起步块（`<!-- gstack-capy-bootstrap:start -->` /
`<!-- gstack-capy-bootstrap:end -->`）。起步块默认强制安全的“合并前先问”；
只有明确选择自主 merge-on-green 时才传 `--merge-on-green`。随后它会运行
`scripts/install.sh --check`（机器上没有 gstack 就先装上，除非传了
`--check-only` 或 `--skip-check`），并打出 `CAPY_BOOTSTRAP: ok ...`，附上
接下来该问 merge-on-green、该建 Captain 的步骤。

这换来了什么：每条线程都先运行 `bash scripts/install.sh --check
[--for <skill>]`，并且恰好报告一行尾注（trailer），
`gstack: ok <revision> for=<skill>` 或 `gstack: fail <ids>`。冷装约 30 秒，
并打出后续每条命令都需要的 `GSTACK_LAUNCH:` 赋值
（[docs/capy-install.md](https://github.com/garrytan/gstack/blob/main/docs/capy-install.md)）。
运行 `/gstack-ship` 的线程以 `--for ship` 安装；仅规划的判定
（`SKIP pins (planning-only)`）不会放行 `/gstack-ship`、`/review` 或 `/qa`。

第一周教会每个编队的两件事：

- **大多数线程从不安装。** 规则是在第一个工作流开始前一刻才安装，所以不打算
  跑工作流的线程连 `/review` 或 `/qa` 也拿不到。如果一个项目里大多数线程都要
  跑工作流，就改成把 gstack 烤进项目的 Capy Setup 快照
  （[capy-install.md#bake-into-a-capy-snapshot](https://github.com/garrytan/gstack/blob/main/docs/capy-install.md#bake-into-a-capy-snapshot)）：
  这样每个会话只需付一次检查的成本。
- **每条线程一个修订版。** 新机器上的子 agent 各自安装，版本可能相差一个
  补丁。把编队所需的最低修订版写进编队规则，并让每份首次报告都引用那行
  尾注，这样落后的车道会自己说明。

### 2. 仓库

这套工作流要从仓库读四个文件。团队可以逐个采用；它们彼此独立。

| 文件 | 为什么要它 | 没有它会怎样 |
|---|---|---|
| `.gstack/pregate.json` | 把变更路径映射到测试车道，让 `/gstack-ship` 跑覆盖该 diff 的测试、远程门禁正确选择（[docs/pregate.md](https://github.com/garrytan/gstack/blob/main/docs/pregate.md)） | `/gstack-ship` 会对每个没有测试车道的被碰文件告警（`PREGATE_NO_POLICY`）并打印一份起步策略；选中的测试照常运行。只设 `timeout_s` 或其他键、而不设 `dependencies`、`empty_lanes`、`selection` 或 `local` 的策略行为相同。在编队开工前由唯一一位负责人写好它。 |
| `.gstack/ship-policy.json` | `queue_mode`、`train` 块（门禁与免费工作流的名字、全门禁检查、列车规模与补位等待）、打戳文件（[docs/ship-policy.md](https://github.com/garrytan/gstack/blob/main/docs/ship-policy.md)） | 每 PR 队列；`train …` 以 `QUEUE_TRAIN_OFF` 拒绝。 |
| `CHANGELOG.md` + `VERSION` | 每次合并一枚戳，外加一周两次带说明的发布（[docs/releases.md](/releases/)） | 跳过版本与 changelog 步骤；列车仍可凭树回执工作。 |
| `AGENTS.md` 验证纪律 | 先诊断再修，修复过程中跑聚焦检查，最后在冻结的树上跑一轮完整套件 | 线程盲目重试，并报告来自旧修订版的通过。 |

列车能分发的一道 `.github/workflows` 门禁是列车唯一的硬性要求：一个工作流，
接受带列车 nonce 的 `workflow_dispatch`，并在列车 head 上发布一个检查
（`full_gate_check`）和一个记录产物。gstack 自己的 `evals.yml` 是范本；只有
普通测试工作流的仓库把 `gate_workflow` 指向它，就能得到不跑付费用例的列车。

### 3. Captain 及其 Drive（Capy）

在 Capy 应用里新建 Captain，或用 `tools.captain.create` 创建。它的 Drive 以
读写方式挂载到每条编队线程；两个编队最终收敛出的布局是：

```
captain-<name>/
  AGENTS.md        the Captain's standing rules: mandate, severity bar, standing approvals, every decision quoted verbatim with its date
  CREW.md          the crew rules every thread reads at start (install check, validation discipline, READY shape, stamp-on-call, flaky rule, approvals)
  DIGEST.md        the state of the crew, "Needs you" first; rewritten, never appended
  NOTES.md         the Captain's running log
  skills/          procedures the crew runs: merge-train/, captain-approvals/, and any repo-specific runbook
  reports/<code>.md   one per thread: Outcome, PR (with head SHAs), Needs, Cost, Lesson, Approvals
  handoffs/        datasets and files the next thread needs (the flaky ledger lives here)
  plans/           plans brought for approval
```

这些文件的第 1 期模板（`AGENTS.md`、`CREW.md`、`DIGEST.md`、一份报告、一个
READY block、一张审批表、一次槽位召唤）随 `/captain` 技能一起放在
`captain/templates/` 下，`crew/docs/captain.md` 讲 Captain 如何运转一天。
把模板放进去，替换占位符（仓库、编队登录名清单、门禁工作流名、最低修订版、
谁可以批什么），编队在第一条线程开工前就有了自己的规则。审批形态本身
（规划请求带前后对比、为什么、起因、被迫做下的大决定，选项是字母编号的
ask 行、以“do it”收尾；每份报告与 PR 正文里都有一张 `## Approvals` 表）
属于宿主通用的部分，记录在
[capy/skill/gstack/captain.md](https://github.com/garrytan/gstack/blob/main/capy/skill/gstack/captain.md)。

## 第一列列车

一条车道（一条编队线程，一个分支）按顺序做下面这些事。每条命令都是宿主
通用的；只有线程本身和 PR 工具是 Capy 的。

1. **从默认分支拉出分支，构建，用聚焦检查测试。** 在 `## [Unreleased]` 下写
   CHANGELOG 条目（改用 `changelog_fragments` 时，则在策略的 fragment 目录里
   放一个 fragment）；VERSION 保持 main 的值。绝不预先挑一个版本号。
2. **推送最终 head。** 下面的一切都绑定到推送的 head；之后再推送会作废
   回执、预门禁记录和评审绑定。
3. **用宿主的 PR 工具开 PR**（Capy 上是 `tools.pr.create`，绝不用
   `gh pr create`，这样 CI 与评审回调才能到达线程），base 为默认分支。
4. **无人值守地运行 `/gstack-ship`**，带上导出的 `GSTACK_LAUNCH` 赋值：它
   运行预门禁（在少于 8 核的机器上，当 base 声明 `remote_gate_runs` 时，
   测试层级直接采信推送树上一轮经验证的 CI 运行而免跑
   （[CI carry](https://github.com/garrytan/gstack/blob/main/docs/pregate.md#ci-carry)）；
   否则需要 `gstack-pregate --stage tests --remote`，在 Ubicloud 虚拟机上
   约 $0.06，小规模选择在本地则免费）、两路评审、门禁完整性清单、文档审计，
   并把发布回执写进 PR 正文（`gstack-ship-receipt write --pr <n>`）。
   `queue_mode: stamp-at-merge` 下，`/gstack-ship` 不抬版本号。
   `/gstack-ship` 从不合并，也从不把 main 合进分支。
5. **READY。** `gstack-ship-queue ready --pr <n> --no-screen`（先聚焦跑完该
   技能自己的付费用例）或 `--screen`（在合并 SHA 上做一次付费筛检）。把打出
   的 block 原样发出：`READY #<n> <head> STAMP_VERSION=unstamped`、该 head
   上的 CI、`PREGATE: pass`、筛检行，以及
   `SHIP_RECEIPT: pr=<n> head=<head>`。带 `SHIP_RECEIPT: none` 的 block 不是
   READY。从这一刻起 head 冻结：再一推送就把该 PR 从任何列车上除名
   （`QUEUE_TRAIN_MOVED`），车道必须重新 READY。
6. **把 READY block 也作为 PR 评论发出。** Captain 在线程里读它；计分卡
   （见下）从携带它的第一条 PR 评论起度量 READY → 合并。只在线程内报告的
   编队没有 READY 到合并的数字。

控制器（Captain，或它指定的一条线程）做这些；Captain 的
`skills/merge-train/` 操作手册放着编队自己的副本，
[ship-policy.md#run-a-merge-train](https://github.com/garrytan/gstack/blob/main/docs/ship-policy.md#run-a-merge-train)
是参考：

1. 先 `gstack-ship-queue train build --prs 41@<sha>,42@<sha> --dry-run`，再
   去掉 `--dry-run`。至多 5 个 READY 钉选，先筛检；不足 5 个时等待，直到
   最老的 READY 满 `fill_hours`，单个 PR 可用 `--urgent`。拒绝发生在任何
   花费之前：head 移动过、缺回执、来自 fork 的 head、真实冲突（那一行会
   点名 PR 与文件；去掉它重建，并把它送回所在车道去合并 main）。
2. `train verdict`：GREEN，可能带 `FLAKY N`（某用例失败一次，随后在同一次
   运行内的那唯一一次重跑中通过；这算绿，不稳定记录交给每日修复轮）、RED
   （失败两次的用例：对它们做二分、摘除归因的 PR，或在全绿二分后重建一次，
   绝不多来）、或 INCOMPLETE（仅为 INFRA 普查而重派一次）。
3. **逐槽位、按顺序：** 召唤车道（“#41 slot <version>, base <sha>,
   order <…>”）。车道按需合并 main（CHANGELOG 按节合并），运行
   `gstack-restamp --next --base main --pr 41 --expect-base <sha>
   --expect-order <…> --allow-repo-commands`，只提交**戳文件**，推送，等待
   必需的 CI，并报告 `READY #41 <stamped sha> STAMP_VERSION=<X>`。控制器
   运行 `gstack-ship-queue verify --pr 41 --train <nonce>`，以精确的 head
   合并（`gh pr merge 41 --squash --match-head-commit <sha>`，保留合并提交
   的仓库则用 `--merge`），然后再验证一次。戳提交里若夹带了戳文件之外的
   任何东西，`verify --train` 就会失败、冻结队列并赔上一道兜底门禁。在
   `changelog_fragments` 下没有槽位召唤、也没有车道打戳：控制器对每个槽位
   运行 `gstack-ship-queue train land --train <nonce> --pr 41`，它推送门禁
   覆盖过的已打戳前缀，等待检查，合并并确认 main
   （[ship-policy.md#train-land](https://github.com/garrytan/gstack/blob/main/docs/ship-policy.md#train-land)）。
4. 每个槽位都合并完后 `train prune`。

**谁合并。** 一个控制器，绝不是车道。跑过这套的两个编队以同样的方式学到
这一课：一个从绿灯清单状态合并、但门禁从未通过过的 PR；一个多了一行、
把队列冻住的戳提交。

## 每日不稳定修复

规则（由所有者一次定死，写进编队规则引用）：在自己那轮判定里失败的用例，
在同一棵树、同一次运行内重跑一次。重跑通过算绿，并记一条不稳定记录；第二次
失败就是真的红；harness、INFRA 与 INCOMPLETE 的红永远不是不稳定。任何东西
都不重试第二次，也不会为了造出一个通过而挪动任何阈值、预算或试验次数。

修复轮读两个来源，正是计分卡数的那两个：

- **付费：** 门禁工作流的 `flake-records-a<attempt>` 产物
  （`flake-records.jsonl`，每个不稳定用例一条记录：用例、类别、PR、head、
  运行、两次尝试、症状、重跑成本）。
- **免费：** 免费工作流的 `flake-ledger-*` 产物（每个先失败、又在串行重试中
  通过的文件一行 `flaky-pass`）。

它把每个事件追加到一本编队可读的台账（编队把它放在 Captain Drive 的
`handoffs/flaky-ledger.md`：日期、用例、层级、PR 与 head、两次运行、一行
症状），把重复项排到最前，并每天开一条修复线程，以台账的 Open 节为其简报。
修复线程把条目移到 Fixed（附 PR）或 Won't fix（附原因），从不删除。
`bun run test:health` 是免费车道上的免费周检（在至少 20 次 main 运行中、
超过 5% 的运行里不稳定的文件会不过）。

**作为 Capy 自动化**（Capy）：一条自动化，在所有者所在时区每天一个定时
触发，提示词大致是“读取最新门禁运行的 `flake-records-a*` 产物与自上轮以来
免费运行的 `flake-ledger-*` 产物，把新事件追加进
`handoffs/flaky-ledger.md`，重复项排前，开一条以 Open 节为简报的修复线程，
并把数量报给 Captain”。传 `thread: "this"` 让历史留在同一处，并在启用前
手动跑一次。

## stable 发布

`.github/workflows/weekly-release.yml`（“Stable release”）每天 14:00 UTC
运行 `crew/scripts/release-cut.ts --daily`：周一与周四例行切版，重要变更
24 小时后切版，`stable` 满一周时强制切版
（[the daily check](https://github.com/garrytan/gstack/blob/main/crew/docs/release-cut.md#the-daily-check)）。
除此之外它从不在 72 小时内移动 `stable` 超过一次，但经验证的安全或回归修复
例外（带 `--ref` 的 `--security` 或 `--regression`）：它取 main 第一父级
历史上最新的绿提交（其必需检查通过、兜底检查通过、每个检查运行都完成且
无一失败、没有生效中的冻结），打上 `v<VERSION>` 标签，发布一份 GitHub
Release，其说明列出上一个 release 以来 CHANGELOG 各版本里的每一项变更，
每项一行、附上做出它的 pull request
（[release notes](https://github.com/garrytan/gstack/blob/main/crew/docs/release-cut.md#release-notes)），
并把 `stable` 快进。新装与团队模式安装跟随 `stable`；
`gstack-config set update_channel main` 则跟随每一次合并。热修复是
`--ref <sha on main>`，受同一个下限约束。细节、该下限的拒绝码以及“窗口内
无绿灯”失败模式见
[crew/docs/release-cut.md](https://github.com/garrytan/gstack/blob/main/crew/docs/release-cut.md)
（更新渠道在 [docs/releases.md](/releases/)）。采用这套的仓库复制该工作流，
设好自己的必需检查与兜底检查名（`REQUIRED_CHECK`、`BACKSTOP_CHECK`），并
沿用 CHANGELOG 标题行约定
（[docs/CHANGELOG_STYLE.md](https://github.com/garrytan/gstack/blob/main/docs/CHANGELOG_STYLE.md)）。

留意发布饥饿：当列车合并得比兜底追稳的速度还快，main 的大多数提交还没轮到
过门禁就被取代，一周结束时可能没有候选。修法在工具侧（接受一条绿灯列车
记录覆盖的提交），而不是靠手工占住槽位。

## 工厂计分卡

`bin/gstack-factory-scorecard` 经 `gh` 从 GitHub 读取一个窗口（默认 7 天），
打印一张 Markdown 表加一份 CSV；`gh` 已认证时 `/retro` 会把它作为第 7.5 步
运行。只读、无付费工作；它下载的是小小的判定与不稳定产物，繁忙的仓库也
只需几分钟（`--max-artifact-runs` 可封顶）。每一行都打印自己的计数规则，
读不到输入的行会说 `unavailable (<reason>)` 而不是 0。

```bash
gstack-factory-scorecard --repo owner/name --since-days 7 \
  [--crew login,login] [--gate-workflow evals.yml] [--free-workflow free-tests.yml] \
  [--train-prefix train/] [--ready-marker 'READY #\d+|SHIP_RECEIPT:'] [--pass-marker '"passes": (\d+)|passes=(\d+)'] \
  [--pass-cap 2] [--plumbing-paths <glob,glob>] [--out-dir .context/factory-scorecard] [--now <iso>]
```

`--repo` 默认取 github.com 上 origin 远端的 owner/name（或 `GH_HOST`），
取不到则必填。每次运行都把本窗口的 `scorecard.md` 与 `scorecard.csv` 写进
`--out-dir`，并把同样的行追加到那里的 `trend.csv`，每周复盘因此不用改名
就能积累自己的趋势。

窗口是 `[now - since-days, now)`：`--now`（默认当前时间）设定其终点，每行
只数窗口内的条目，所以事后补测过去一周不会数到那周之后发生的任何事。

| 行 | 怎么数 | 最好的软件工厂之一会是什么样 |
|---|---|---|
| 已合并 PR | 窗口内的 `merged_at`，base 为默认分支；编队按 `--crew` 登录名计，否则按 author association 的 OWNER/MEMBER/COLLABORATOR | 每天都有几次合并，天天如此；外部贡献在同一周落地 |
| 前置时间，创建 → 合并 | PR 的 `created_at` 到 `merged_at`，取中位数与 p90 | 中位低于 24 小时，p90 低于 3 天（DORA“精英”档的变更前置时间低于一天） |
| 前置时间，READY → 合并 | `merged_at` 当刻或之前第一条匹配 `--ready-marker` 的 PR 评论；没有这种评论的 PR 被排除并另行计数 | 低于 2 小时；每个合并的 PR 都带 READY 评论 |
| 每 PR 评审通过数 | `--pass-marker` 在 PR 正文（`/gstack-ship` 写入后即发布回执的 `"passes": N`）或 PR 评论（`passes=N`、`REVIEW_PASSES: N`）中捕获到的最大计数，取中位数与 p90，外加有多少 PR 触到 `--pass-cap`（2，即[评审策略](https://github.com/garrytan/gstack/blob/main/docs/review-policy.md)的两轮上限，修复复检也算：第 1 轮评审整个 diff，第 2 轮只评审其后的范围，没发现阻断项的一轮即出口） | 中位 1 轮；触顶的很少 |
| 门禁运行 绿 / 红 / 取消 | 门禁工作流已完成（completed）的运行（默认 `workflow_dispatch`；`--gate-event any`）；成本取该运行的 `report-verdict-a*` 产物（`collector-outcomes.json` 的 `.verdict.costUsd`），取不到则取 PR 判定评论里的 `**$N** rule/judge cost` 或 `cost=$N` 行 | 95% 以上的运行是绿，取消接近 0，每次运行的成本都已知 |
| 每个已合并 PR 的已知门禁成本 | 已知成本 / 已合并 PR 数；有未知成本的运行时它只算下限 | 已知，逐周平稳或下降 |
| 红灯列车比例 | 以 `--train-prefix` 开头的不同 head 分支，各计一次——列车的二分与重建跑在它自己的 `train/<nonce>` 分支上；排除取消的运行，只剩取消运行的分支不计在内；只要任何一次未取消的运行没成功，这列车就是红，哪怕后来的重建成功了；红灯兜底与筛检并列在其旁 | 低于 5%（每列红灯列车是一次二分加一次重建，约两道门禁） |
| 不稳定事件 | 最新门禁运行的 `flake-records-a*` 记录（条数、已知重跑花费）与默认分支上免费运行的 `flake-ledger-*` 条目；产物读不到的运行会被计数并点名，绝不记 0 分；复用其 pull request 运行的 main 推送（无分片产物、`reuse` 任务为绿）被排除并点名 | 0 个重复用例；每 10 道门禁不足 1 个不稳定用例；免费重试低于运行的 1% |
| issue 开 / 关 | GitHub 搜索，窗口内创建与关闭 | 关闭 ≥ 新开；没有超过一周的严重项 |
| 切出的 release | 窗口内发布的 release，草稿除外 | 每周至少一个打标发布，按时刻表来 |
| 自建管线（self-plumbing）PR 占比 | 默认关闭（`not configured`）；传 `--plumbing-paths <glob,glob>`（例如 `bin/gstack-pregate*,bin/gstack-review-*,bin/gstack-ship-*,scripts/**,.github/**,crew/**`）后，统计所有非中立变更路径（含重命名的旧路径；存在其他路径时忽略 `changelog.d/**` 与 `docs/**`）都匹配逗号分隔 glob 之一的已合并 PR（`*` 不跨目录，`**` 跨目录）；其他任何路径、或只碰中立路径的 PR 都算产品，开启后会读取每个已合并 PR 的变更文件清单 | 一份随时间下降的小占比：大多数合并改的是产品，不是造产品的工具 |

第三列是一条基准线，不是自夸：那是 DORA 精英档与运营最好的开源项目交出的
数字；放进表里，是为了让读者在数字旁边直接看到差距。

### gstack 自己的数字

用这个工具在 gstack 自己的仓库上量 2026-10-19 到 2026-10-25 的那一周
（UTC，`--now 2026-10-26T00:00:00Z --since-days 7`；列车与“READY 前先
`/gstack-ship`”的第一个完整周；83 个已合并 PR、54 次门禁运行、54 次的
产物全部读到）：

| 行 | gstack，那一周 | 对照基准线 |
|---|---|---|
| 已合并 PR | 83（编队 80，外部 3） | 量是够的；3 个外部 PR 是 bot PR（2 个来自 github-actions，1 个来自 dependabot），外部贡献由编队移植进来，而不是从 fork 直接合并 |
| 前置时间，创建到合并 | 中位 6.5 小时，p90 20.0 小时 | 两项都在基准线内 |
| 前置时间，READY 到合并 | 没有数字：83 个 PR 中 0 个带 READY 评论 | 编队只在线程内报告 READY；上面第 6 步（发到 PR 上）才是让这件事可度量的做法 |
| 每 PR 评审通过数 | 没有数字：83 个 PR 中 0 个带通过计数 | 回执的 `passes` 字段随 /gstack-ship 的收敛规则落地；在那之前编队把计数记在 READY block 里，marker 从 PR 评论读取 |
| 门禁运行 | 52 绿 / 2 红 / 0 取消；54 次运行中 52 次已知成本 $1,361.94 | 绿灯率 96%；只有 2 次红灯运行成本未知（红灯列车与红灯筛检） |
| 每个已合并 PR 的已知门禁成本 | $16.41（下限） | 列车每次平均 $32.48 覆盖至多 5 个 PR（21 列成本已知），筛检每次 $21.18（29 次成本已知） |
| 红灯列车比例 | 5%（22 列列车 1 列红；0 个红灯兜底，1 次红灯筛检） | 工具把 22 列中的 1 列（4.5%）取整为 5%，所以恰好压在 5% 门槛之下；那 1 次红灯筛检与列车分开计 |
| 不稳定事件 | 11 个用例共 17 条付费不稳定记录，各自通过了那唯一一次重跑（重跑花费 $7.20）；83 次运行中 17 次含免费套件重试，共 17 次 | 三项都在基准线之上：每道门禁 0.31 条不稳定记录对 0.1，不稳定超过一次的用例 4 个对 0，免费运行重试比例 20% 对 1%。一个用例（`ship-docsync-current`）三天里干了四次 |
| issue 开 / 关 | 28 / 51 | 在基准线内 |
| 切出的 release | 0 | 那一周之内没有：第一次周发布 v1.91.242.0 于 2026-10-26 12:01 UTC 发布，就在窗口关闭之后（见上面的饥饿警示） |

诚实读这份差距：前置时间与吞吐量在它们该在的位置，门禁是绿的、成本大体
已知，不稳定是那条没达标的线。每日修复轮正是为这条线而存在；计分卡的
任务是下周展示它动了没有。Captain Drive 里盘点车道的每 PR 基线 CSV 存着
这些数字背后更长的历史；从今往后由 `--out-dir` 里的 `trend.csv` 记录各周。

## 哪些是 Capy 专属，哪些不是

| 事项 | 宿主通用（任何宿主） | Capy 专属 |
|---|---|---|
| 安装与健康 | `./setup`、`gstack-doctor`、`gstack-upgrade` | 用户范围的技能目录、`scripts/install.sh --check` 及其尾注、项目 Setup 快照 |
| 运行工作流 | SKILL.md 文件、`GSTACK_SESSION_KIND=unattended`、`GSTACK_RESULT:` 行 | `GSTACK_LAUNCH` 赋值、`GSTACK_CAPY=1` 与 `capy-asks` 块，没有强制钩子（安全技能只是建议性的） |
| 审批 | `gstack-approvals`、`gstack-owner-brief render --captain`、`## Approvals` 表 | Captain 中继（`needs_you`）、Captain drive 的 `approvals/` 镜像 |
| pull request | `/gstack-ship`、发布回执、`gstack-pr-shots` | `tools.pr.create`（回调）、`tools.pr.uploadAsset`（前后对比图） |
| 合并 | `gstack-ship-queue`（ready、train build、verdict、verify；`changelog_fragments` 下的 train land 与 land）、`gstack-restamp`、`gh pr merge --match-head-commit` | 控制器是一条 Captain 线程；槽位召唤是线程消息 |
| 不稳定修复 | 重跑规则、`flake-records-a*` 与 `flake-ledger-*` 产物、`test:health` | 每日自动化与 Captain Drive 里的台账 |
| 发布 | `release-cut`、`weekly-release.yml`、`stable` 渠道 | 没有专属部分 |
| 计分卡 | `gstack-factory-scorecard`、`/retro` 第 7.5 步 | 没有（CSV 可存放在 Captain Drive 里） |
| 记忆 | `reports/<code>.md`、`DIGEST.md`、不稳定台账 | 它们所在的 Drive 范围 |

## 编队之间有分歧的选项

两个编队在各自仓库上按这套跑了一周，在几点上养成了不同习惯。选适合该仓库
的那种发布；两种都支持。

| 事项 | 选项 A | 选项 B |
|---|---|---|
| 合并方式 | squash 加 `--match-head-commit`（每 PR 一个提交；CHANGELOG 按节合并） | merge commit 加 `--match-head-commit`（保留车道的提交；策略里 `history: merge`） |
| 每 PR 的付费证据 | 一道列车门禁覆盖至多 5 个 PR；车道自选 `--screen` 或聚焦跑自己的用例 | 交接时每 PR 一道完整门禁，外加“gate-ahead”（提前门禁）：PR N+1 用（自己的分支 + N 的 head）过门禁，N 的合并就不再需要第二道门禁 |
| 复用门禁 | 树规则：相对被门禁过的树、diff 只碰戳文件的 head 复用该门禁（`gstack-tree-receipt`） | 同一规则，由控制器在每次合并前用 `git diff <gated> <head>` 核对 |
| 严重修复争抢槽位 | 下一列车，单个 PR 用 `--urgent` | 给所有修复都召唤槽位；第一个完整 READY 赢，其余重新打戳排到下一个 patch |
| PR 推送上的廉价 CI | 每次推送跑免费测试；付费工作只出现在列车与筛检里 | 推送上跑廉价层级，`full-ci` 标签在精确 head 上分发完整套件；廉价层级永远不算合并证据 |
| 基础设施不稳定 | harness/INFRA 红永不重跑；仅为 INFRA 普查重派一次 | 点名的 infra 不稳定（例如已知的 runner 卡死）可重跑一次且必须在 READY 里注明；第二次卡死就上报 |
| 小修复 | 各自一个 PR，由列车打包 | 打包进波次 PR，因为串行槽位每个约花 30 分钟 |
| 合并之后 | main 兜底门禁把列车没覆盖到的任何推送再过一遍，变红就冻结队列 | 控制器盯着 main 的 test、e2e 与 release 运行，直到 release 发布；main 变红就冻结队列，直到找到根因 |
| 严重问题分诊 | Captain 盯着 issue 与 PR，为每个无人认领的严重项开一条线程 | 定时的严重扫荡（每 4 到 8 小时一轮），固定严重度底线，对照已认领车道去重，每批一条热修复线程 |
| 贡献者 PR | 当 bug 报告来读，从 main 重写在编队分支上，因此贡献者的提交不进树；面向人的纯文档 PR 除外——逐字读过每个链接、命令与安装步骤后原样合并；`Co-authored-by` 只加在原样保留的行上；fork PR 以一条致谢关闭并链接修复，经 `tools.pr.comment` 以 `capy-ai[bot]` 身份发出，绝不用 `gh` | 重写后的修复经一个波次 PR 落地，带“Contributed by @handle”与 `Supersedes` 行，`Co-authored-by` 只加在原样保留的行上 |
| 隐私 | 每次推送前跑预门禁的密封输出与密钥扫描 | 外加任何公开产物之前做一次每用户拒绝名单的 grep（姓名、主机名、来自私有来源的可识别计数） |

## Capy 已知局限

收集自五位 Captain 在五个仓库上跑了一周这套工作流后，于 2026-10-26 写下的
issue 文件。每一条都是截至该日平台、或平台之上这套工作流的局限，附编队
正在用的绕法。

**安装与版本**

- 每台机器，子 agent 也算，都要自己的安装与尾注；新机器为此花 30 秒到
  几分钟，每次运行带九个分片子 agent 的编队就付九次。绕法：把 gstack 烤进
  项目 Setup 快照。
- 不计划任何工作流的线程永远不安装，于是 `/review` 和 `/qa` 用不上。绕法：
  编队规则点名每条线程要跑的工作流，或用快照。
- 同一条线程的各台机器之间 gstack 版本漂移（一台 `behind=1`，另一台
  current）；每次抬最低版本都是一次全编队广播（一个编队十天里八次）。绕法：
  最低修订版写进编队规则，每份首次报告都引用。
- 以 `--for review-voice` 安装的评审者会被每个工作流拒绝，之后被要求跑某个
  工作流时必须以 `--for <skill>` 重装。

**机器与长活**

- 机器休眠与重启会杀掉脱离终端的服务器、本地驱动与长验证循环；`/tmp` 一觉
  醒来就没了。绕法：受监视的后台操作（它们能让机器不睡）、运行目录放
  `~/.capy/work` 之下、长驱动放远端虚拟机、每次计费运行一个 worktree。
- 在共享树上提交会把别的子 agent 未提交的 hunk 卷进来。绕法：每棵树一个
  提交者。
- Capy 的 git 包装器强制使用绑定的身份，所以设置 `GIT_AUTHOR_NAME` 并对其
  断言的测试在每台 Capy 机器上都失败、在 CI 里通过（gstack 自己的
  `test/gstack-retro-metrics.test.ts` 就是一个）。绕法：把这些失败当环境
  问题读，验收用的免费套件放到远端虚拟机上跑。
- 一行写坏的 shell 命令能把环境变量连键带密钥打进工具日志。绕法：绝不裸跑
  `env`、`printenv`、`set` 或 `export`；检查密钥只问设没设（gstack 的启动
  环境棘轮在自己的文件里强制这一点）。

**pull request 与评审**

- 不带 `index` 或 `head` 的 `tools.pr.create` 发布的是主 checkout 的分支
  而非 worktree 的分支，并以配置的 base 为目标——在基于非默认分支干活的
  项目上，这个 base 每次都必须显式传。
- Capy 的逐推送自动评审加上 `/gstack-ship` 的两轮评审让评审时间翻倍，一条
  P0 上评审循环可以跑五轮以上，因为每次推送都翻出一个新发现。绕法：评审
  声音放在第一次推送之前跑；P0 上只修 P0 路径内的发现，其余推迟到后续。
- 干净的评审不会沿用到树相同的合并 head，后者可能“running”地停上十分钟
  或更久。
- PR 监视与 CI 回调只对 Capy 项目里的仓库触发；等待项目外仓库的线程会睡
  下去，直到定时器把它叫醒。
- 看不到每个子 agent 的成本，所以 `/gstack-ship` 与规划报告说不清宿主
  子 agent 花了多少（“六个宿主子 agent，花费未知”）。
- 以“head 上有发布回执”为键的合并规则在平台侧没有机器可查的形态：控制器
  只能 grep PR 正文。`gstack-ship-queue ready` 与 `train build` 在工作流侧
  做检查。

**审批**

- 编队线程里的一道 autoplan 门禁，即便所有者的常设答复是“采纳每条建议”，
  也要花一次 Captain 往返；用 `gstack-approvals` 把常设答复记录一次，然后
  引用它。Captain 建过 `approvals/` 目录时，各行会镜像到 Captain drive 的
  该目录，其他编队线程读得到；没有的话它们留在私有的 project-user Drive
  里，Captain 把文字带进 PR 正文。

**同一些文件点名的 harness 缺口**（已在 gstack 修复或认领，列出是为了让
读者知道日期）：仓库没有 `.gstack/pregate.json` 时预门禁把每个被碰文件都
判失败；无人值守模式下 `/gstack-ship` 不打 `GSTACK_RESULT: skill=ship` 行；
迟到的推送让回执过期（现在 `ready` 会拒绝）；写回执步骤截断 PR 正文；
`/gstack-ship` 的文档审计卡在一个需要所有者手动接受的风险上；预门禁的密钥
扫描拒绝逐 trial 的无害哑令牌且没有白名单；autoplan 门禁上不显示成本上限。

## 文件位置一览

| 什么 | 路径 |
|---|---|
| 用户范围技能与 Captain 指南 | `capy/skill/gstack/SKILL.md`、`capy/skill/gstack/captain.md`、`capy/skill/gstack/scripts/install.sh` |
| Captain 模板与 Captain 的一天 | `captain/templates/`、`crew/docs/captain.md`（随 `/captain` 技能一起发布） |
| Capy 上的安装、快照、launch 行 | `docs/capy-install.md` |
| ship 策略、队列与列车 | `docs/ship-policy.md`、`lib/ship-queue*.ts`、`crew/lib/ship-queue-*.ts`（列车与波次）、`bin/gstack-ship-queue`、`bin/gstack-restamp` |
| 预门禁与车道 | `docs/pregate.md`、`bin/gstack-pregate` |
| 不稳定重跑与记录 | `docs/TESTING_INTERNALS.md#flaky-reruns`、`scripts/lib/paid-rerun.ts`、`scripts/lib/ci-history.ts` |
| stable 发布 | `crew/docs/release-cut.md`、`docs/releases.md`、`crew/scripts/release-cut.ts`、`.github/workflows/weekly-release.yml` |
| 计分卡 | `bin/gstack-factory-scorecard`、`lib/factory-scorecard.ts`、`retro/SKILL.md.tmpl` 第 7.5 步、`test/factory-scorecard.test.ts` |

