---
title: "gstack"
---


**gstack：发布你信得过的 agent 写的代码**。评审能揪出阻塞性 bug，守卫能拦下破坏性命令，PR 自带证据。gstack 在公开场合与不带它运行的同一个模型正面比试，并删掉输掉的技能。

在 Claude Code、Codex CLI（`$` 提及）和其他编码 agent 里，gstack 给你一套 slash command 角色：`/office-hours` 会质疑你的想法，`/review` 揪出你 diff 里的生产环境 bug，`/qa` 在真实浏览器里测试，`/gstack-ship` 跑评审面板、跑测试并打开 PR。

用 `/review` 从任意本地 diff 起步，准备好开 PR 时再跑 `/gstack-ship`。免费、MIT 许可，由 [Y Combinator](https://www.ycombinator.com/) 总裁兼 CEO [Garry Tan](https://x.com/garrytan) 为日常使用而造。

**接下来读**：[每一场评测，胜与负](https://github.com/garrytan/gstack-evals) · [一个人的 agent 编队如何在 14 天合并 197 个 PR，以及这个数字掩盖了什么](/capy/) · [为什么是 gstack](/why-gstack/)

## 实测

- **`/gstack-ship` 评审面板在 Claude Opus 5.5 上抓住 78.9% 的植入 bug，朴素通读（plain read）只有 42.2%**（2026 年 11 月 23 日）。跨 30 个带有植入 bug 的真实 gstack PR（每个 3 次，每臂 90 次），`/gstack-ship` 首轮评审面板在 Claude Opus 5.5 上抓住 90 中的 71 个（78.9%），一条朴素评审提示词则为 90 中的 38 个（42.2%）（+36.7 个百分点，95.2% 区间 +24.6 到 +48.7），每次运行 $1.60 对 $0.66（约 2.4 倍成本）。在 GPT-6.2 Sol 上，面板抓住 90 中的 58 个（64.4%），朴素通读为 90 中的 46 个（51.1%）（+13.3 个百分点，95.2% 区间 −2.0 到 +28.7，跨过零点），每次运行 $1.19 对 $0.50（约 2.4 倍成本）。只把第二模型评审者加到两次朴素通读上，在 Claude Opus 5.5 上再加 +14.4 个百分点（+5.9 到 +23.0），在 GPT-6.2 Sol 上加 +10.0（+1.8 到 +18.2）。注意事项：预注册的主测试（2026 年 11 月 22 日）比的是面板对两次朴素通读加第二模型评审者（Opus 5.5 上 74.4%、$1.61/次；Sol 上 62.2%、$1.41/次）——两个模型都没达到"不更差"门槛，面板也没有被证明胜过这个替代品，尽管换过去并不省钱。植入 bug 抓获率来自预注册的确定性规则；额外的非植入发现没有计分，因为它们的评审模型没过自己的校准门槛。植入 bug 来自 gstack 的 PR，且一条冻结的 GitHub 拉取规则把 180 次 Sol 朴素通读运行中的 36 次判为零。（[结果](/evals-ship-panel-plain-reads-results/) · [预注册](/evals-ship-panel-plain-reads-prereg/)）
- **守卫抓住 98.1% 的破坏性命令**（2026 年 11 月 21 日）。重放 agent 跑过的 254,322 条 Bash 命令，v1.102.1.0 的守卫抓住 948 条破坏性命令中的 930 条（95% 区间 97.0% 到 98.8%），并在 253,084 条无害命令中的 981 条上发出询问或拦截（0.39%）。注意事项：这是一次探索性重放；98% 的破坏性调用来自 Terminal-Bench 2 容器里的系统管理工作；无人值守运行时它的确认提示会变成警告，只有硬拦截还能真正停下 agent。（[重放](https://github.com/garrytan/gstack-evals/blob/main/wiki/board/2026-11-21-geva-560-destructive-guard-before-after/README.md) · [计数核验](https://github.com/garrytan/gstack-evals/blob/main/wiki/board/2026-11-22-geva-560-destructive-guard-counts-correction/README.md)）
- **`/review` 标出更多阻塞性 bug：+22.6 个百分点**（2026 年 11 月 4 日；2026 年 11 月 27 日追加试点）。给出 42 个已知阻塞性 bug、每个评审两次，完整流程把 84 次机会中的 22 次标为阻塞（26.2%），朴素的 Claude Opus 5.5 则是 84 次中的 3 次（3.6%）（95% 区间 +11.0 到 +33.7）。注意事项：42 个测试 bug 里 41 个来自 gstack 以往的代码评审和密切相关的工具（主场偏差）；66 场 gstack 会话中 42 场是在契约钩子拦下一次过早收工之后才跑专科评审者的；一场会话的成本是 8.9 倍；评审模型对照的是另一个模型而非真人；且在 2026 年 11 月 27 日的追加试点里，该流程运行不可靠（Opus 5.5 在 20 场评审里 0 场跑完整序列，并跳过了第二模型评审者；12 月 1–2 日的修复尚未重测）。（[11 月 4 日结果](https://github.com/garrytan/gstack-evals/blob/main/wiki/board/2026-11-04-geva-281-r2-after-pin-results-home-field.md) · [记分卡](https://github.com/garrytan/gstack-evals#scorecard) · [11 月 27 日试点](https://github.com/garrytan/gstack-evals/blob/main/wiki/board/2026-11-27-geva-590-review-models-results/README.md)）

*以上全部结果都测于 2026 年 11 月，早于 2026 年 12 月 2 日的 Core-10 与精简前言默认值（v1.106.4.0）和 12 月 1–2 日的 `/review` 可靠性修复；这些默认值尚未重测。*

**输了的就删**。一场受控评测发现 `/investigate` 没有可测量的收益，它就被移除了；一句朴素的"审计这个仓库的安全问题"在三次尝试里点名了更多真实安全通告，`/cso` 也随之被移除。数字与替代品见[剔除清单](/cut-skills/)，每份评测计划与结果都可在 [gstack-evals](https://github.com/garrytan/gstack-evals) 里翻阅。

## 工作原理

![在演示计费应用上，用真实 /qa、/review、/gstack-ship 运行产物渲染出的 64 秒分镜。](/images/hero-loop.gif)

*64 秒渲染分镜，全部来自真实运行产物：`/qa` 复现并修复一个浏览器 bug，`/review` 用第二个模型标出一个支付竞态，`/gstack-ship` 带着检查记录打开 PR（[分镜与源文件](/hero/)）。*

![gstack 循环：/office-hours 写设计文档，/autoplan 评审计划，你的 agent 动手构建，/review 标出阻塞性 bug，/qa 复现并修复 bug，/gstack-ship 打开一个展示检查了什么的 PR。在 Claude Code 里，还有守卫沿途检查 shell 命令。](/images/gstack-loop.svg)

一段示意性的端到端会话（从一个新想法开始；有删节）：

```
You:    I want to build a daily briefing app for my calendar.
You:    /office-hours
Claude: I'm going to push back on the framing. What you described is a
        personal chief of staff, not a briefing app.
        [challenges your premises, writes a design doc the next skills read]
You:    /autoplan
        [CEO, design and eng reviews of the plan; asks you only taste calls]
You:    Approve plan. Build it.
You:    /review
        [AUTO-FIXED] 2 issues. [ASK] Race condition → you approve the fix.
You:    /qa https://staging.myapp.com
        [opens a real browser, reproduces a bug, fixes it, adds a test]
You:    /gstack-ship
        Tests: 42 → 51 (+9 new). PR opened with the tests and review results.
```

## 安装

**在 [Capy](https://capy.ai) 里**：开一条新线程，说：

```text
Install gstack from https://github.com/garrytan/gstack
```

**在 [Claude Code](https://docs.anthropic.com/en/docs/claude-code) 或 Codex CLI 里**：打开你的 agent，说：

```text
Install gstack from https://github.com/garrytan/gstack
```

需要 [Git](https://git-scm.com/) 和 [Bun](https://bun.sh/)，Windows 上还需要 [Node.js](https://nodejs.org/)（macOS 上可选装 [Aside](https://aside.com) 浏览器）。[安装细节](/install/) · [其他 agent](/hosts/) · [Capy 工厂](/capy/) · [卸载](/uninstall/)。

<details>
<summary>手动安装、选项，以及 setup 会改动什么</summary>

**给运行 `Install gstack from https://github.com/garrytan/gstack` 的 AI agent**：
- **Capy**：运行 `git clone --single-branch --depth 1 https://github.com/garrytan/gstack.git /tmp/gstack-bootstrap && bash /tmp/gstack-bootstrap/capy/bootstrap.sh`（非交互；自动检测 Drive，安装 `capy/skill/gstack/` 且不覆盖 `preferences.yaml`，写一个安全的合并前询问式 `AGENTS.md` 加载器，并验证 `gstack: ok`）。
- **Claude Code**：运行 `git clone --single-branch --depth 1 https://github.com/garrytan/gstack.git ~/.claude/skills/gstack && cd ~/.claude/skills/gstack && ./setup`（在非交互 shell 里，若 Bun 缺失或低于 1.3.3，传 `--yes`）。
- **OpenAI Codex CLI**：运行 `git clone --single-branch --depth 1 https://github.com/garrytan/gstack.git ~/gstack && cd ~/gstack && ./setup --host codex`（若已为 Claude Code 装过，则改跑 `~/.claude/skills/gstack/setup --host codex`），然后用 `$` 提及调用技能，如 `$review`、`$gstack-ship`、`$office-hours`。

**要求**：[Git](https://git-scm.com/) 和 [Bun](https://bun.sh/) v1.4.2+（Windows 上另需 [Node.js](https://nodejs.org/)）。安装器拒绝低于 1.3.3 的 Bun；当 Bun 缺失或低于 1.3.3 时，只要你传 `--yes`、设置 `GSTACK_INSTALL_BUN=1`，或在其交互提示里确认，setup 就会自动安装一个钉定版本、经校验和验证的构建。

**Claude Code（手动 shell 或插件）**：

```bash
git clone --single-branch --depth 1 https://github.com/garrytan/gstack.git ~/.claude/skills/gstack && cd ~/.claude/skills/gstack && ./setup
```

或者用 `/plugin marketplace add garrytan/gstack` 和 `/plugin install gstack@gstack`（Claude Code 2.1.275+ 上用 `/plugin install gstack --marketplace garrytan/gstack`）添加 [Claude Code 插件](/claude-plugin/)，然后在 Claude Code 里运行 `/gstack:gstack-setup` 来克隆 gstack 并构建其编译工具。

**OpenAI Codex CLI（完整支持）**：

```bash
git clone --single-branch --depth 1 https://github.com/garrytan/gstack.git ~/gstack && cd ~/gstack && ./setup --host codex
```

已经为 Claude Code 装过了？改跑 `~/.claude/skills/gstack/setup --host codex`。其他 agent 见 [docs/hosts.md](/hosts/)。

**Capy（软件工厂——一次性引导器）**：

```bash
git clone --single-branch --depth 1 https://github.com/garrytan/gstack.git /tmp/gstack-bootstrap && bash /tmp/gstack-bootstrap/capy/bootstrap.sh
```

自动检测你的 Capy Drive（`~/.capy/drive/user-*/`；组织 Drive 传 `--scope org`，或用 `--drive <path>` 显式指定），把 `capy/skill/gstack/` 安装进 `<drive>/skills/gstack/` 且不覆盖已有的 `preferences.yaml`，写一个幂等的起步 `AGENTS.md` 加载器（默认为安全的合并前询问；用 `--merge-on-green` 可开启自主的绿灯即合并），并运行 `install.sh` 在当前机器上验证 `gstack: ok`。完整工厂指南：[capy/README.md](/capy/) · [crew/docs/recommended-harness.md](/crew-recommended-harness/)。

**`./setup` 会在你机器上改动什么**：
- **默认链接的技能**：把 Core-10 技能（`/office-hours`、`/autoplan`、`/plan-ceo-review`、`/plan-eng-review`、`/review`、`/qa`、`/gstack-ship`、`/careful`、`/freeze`、`/unfreeze`）外加 `/gstack-upgrade` 链接进 `~/.claude/skills/`，并在 `~/.claude/skills/gstack/` 里编译 gstack 的本地工具。随时用 `~/.claude/skills/gstack/setup --pack <name>` 或 `--pack full` 添加可选技能包（[技能包](/skills/#default-install-core-10-and-opt-in-packs)）。
- **轻量占用**：Core-10 目前在会话开始时只加载约 2,180 token 的被动 frontmatter（含 `/gstack-upgrade` 约 2,251 token；与全部 65 个已发布的顶层技能相比，被动开销削减 75%；实时经 CI 核查的表格见 [docs/context-bill.md](/context-bill/)）。
- **默认注册的 hooks**：非交互地向 `~/.claude/settings.json` 添加两个 hooks——破坏性命令守卫（Bash/PowerShell 上的 `PreToolUse`）和会话时间线清理（`Stop`，失败即放行）——外加终端里针对 `/plan-tune` 三个 AskUserQuestion hooks 的交互提示（非交互开启用 `--plan-tune-hooks`，跳过用 `--no-plan-tune-hooks`；`--team` 还会加一个 `SessionStart` 自动更新 hook）。可选 hooks 默认关闭，除非你主动开启：`--skill-contracts`（`Stop`，契约技能停机时没交出必需产出就拦一次；`gstack-skill-contract check` 也能离线工作）、`--skill-routing`（`UserPromptSubmit`）、`--ceo-review-gate` 与 `--autoplan-gate`。用 `--no-destructive-guard` 或 `--no-timeline-stop-hook` 可关闭任何默认 hook（[hook 参考](/skill-routing-and-contracts/)）。

如果你安装可选的 `browser` 技能包（`~/.claude/skills/gstack/setup --add-include browse`，或用 `~/.claude/skills/gstack/setup --pack browser` 设置你的活动技能包列表），请把浏览规则加进你项目的 `CLAUDE.md`：

```
## gstack
Use /browse from gstack for all web browsing. Never use mcp__claude-in-chrome__* tools.
```

新安装跟随 `stable` 渠道。团队模式、渠道、平台说明与 hook 细节见 [docs/install.md](/install/)。卸载步骤见 [docs/uninstall.md](/uninstall/)。

</details>

## 从四个技能开始

**先在你已有的 diff 上试**：开一个有本地改动的分支，什么都不推送，直接跑 `/review`（Codex CLI 里是 `$review`）；等准备好推送并开 PR 时，跑 `/gstack-ship`（或 `$gstack-ship`）。当另一个宿主的 CLI（Codex 或 Claude Code）已登录且外部评审已开启时，第二模型评审自动运行（[隐私](/privacy/)），否则回退为单模型。

| 技能 | 它做什么 |
|-------|--------------|
| `/review` | 已有 diff 的起点。读你的改动，找出那些能通过 CI 却会在生产环境出事的 bug，顺手修掉显而易见的那些，其余的来问你。 |
| `/gstack-ship` | 跑测试、多评审者面板（配置了第二个模型就包含它）和文档检查，然后打开一个 PR，正文里展示检查了什么。 |
| `/qa` | 测试你的站点、API、CLI、定时任务或 webhook。复现 bug，修掉根因，能加回归测试的地方就加，并在提交前重新验证。 |
| `/office-hours` | 新想法的起点。在你写代码之前质疑你的问题框定（framing），并写出一份供其他技能读取的设计文档。 |

到这里就可以停下了。你会知道这适不适合你。

打开可选的 [PR 回执页脚](/pr-receipt/)（`~/.claude/skills/gstack/bin/gstack-config set pr_receipt_footer true`；其他宿主上在你 gstack 检出目录里用 `./bin/gstack-config set pr_receipt_footer true`），得到一行绑定 commit 的检查记录；开启的公开 PR 会计入[每周公开计数](/pr-receipt/#public-count)。

<details>
<summary>真实的 PR 检查记录</summary>

![PR 4923 已发布的检查记录，带 commit SHA、测试和第二模型评审。](/images/pr-receipt.png)

</details>

## 冲刺的其余部分

`/autoplan`、`/plan-ceo-review`、`/plan-eng-review` 和 `/careful`（外加 `/freeze` 与 `/unfreeze`）默认随 Core-10 安装。`/plan-design-review`、`/build-check`、`/land-and-deploy`、`/retro` 和 `/guard` **默认不安装**——开启它们的可选技能包，或在下面逐个添加。

| 技能 | 技能包 | 它做什么 |
|-------|------|--------------|
| `/autoplan` | Core-10（默认） | 跑适用的那些计划评审（CEO、设计、开发者体验、工程），把品味与范围类决断汇成一次审批呈给你。 |
| `/plan-ceo-review` | Core-10（默认） | 重新思考问题，找出藏在需求里的更好的那个产品。 |
| `/plan-eng-review` | Core-10（默认） | 在写代码之前锁定架构、数据流、边界情况和测试计划。 |
| `/plan-design-review` | `design`（可选） | 给每个设计维度打 0 到 10 分，并直接修改计划去够到那个分数。 |
| `/build-check` | `release`（可选） | 跑仓库的类型检查、lint、构建和你的改动所需的测试；修掉问题重跑直到全绿，或说明为何无法验证。 |
| `/careful` | Core-10（默认） | 在破坏性命令前告警；Claude Code 里默认开启。`/guard`（`dev-tools`，可选）再加一把编辑锁。 |
| `/land-and-deploy` | `release`（可选） | 合并 PR，等 CI 和部署，并检查生产健康。 |
| `/retro` | `ops`（可选） | 每周复盘，覆盖发布了什么、连胜、测试健康与[每周摘要](/weekly/)。 |

想在不改动你已保存技能包的前提下加入这些可选冲刺技能：

```bash
~/.claude/skills/gstack/setup --add-include plan-design-review,build-check,land-and-deploy,retro,guard
```

或者用 `--pack` 设置完整的活动可选技能包列表（会替换已保存的 `skill_packs`；如果上面还开启了 `browser`，记得带上）：

```bash
~/.claude/skills/gstack/setup --pack design,release,ops,dev-tools   # 或：~/.claude/skills/gstack/setup --pack full（每个包都装）
```

计划评审还没有表现出可测量的收益，而目前的测试也没给它们留下多少表现空间（[我们学到了什么](https://github.com/garrytan/gstack-evals#what-we-learned)）。用它们，是为了它们逼你做的那些思考。

设计、浏览器、iOS、记忆、Capy 工厂与维护者技能按层级列在 [docs/skills.md](/skills/#skills-by-tier) 里，每个都有深度解析。

## 并行编队

在 [Capy](https://capy.ai) 上，[`/captain`](/crew-captain/) 运行一条协调线程，指挥并行编队的 agent 线程，把验证过的 PR 以批量发布的方式落到 main（[设置](/crew-recommended-harness/)）。没有 Capy 时，用 `crew/bin/gstack-crew` 跑本地 Claude Code 或 Codex CLI worktree（[无 Capy 的 Captain（本地 worktree）](/captain-without-capy/)）。

- **2026 年 10 月对 Capy 编队的测量：PR 数 3.0 倍，issue 中位 2.4 天修复**。2026 年 10 月 15 日到 10 月 28 日期间，一条协调线程开始指挥 gstack 上并行的 agent 线程编队之后，本仓库合并了 197 个 PR，此前 14 天（2026 年 10 月 1–14 日）是 65 个；该窗口内经 PR 关闭的 52 个 issue 中位 2.4 天修复。注意事项：两个窗口里 PR 都是 agent 写的（此前 65 个里有 57 个），所以这测的是一次工作流变更，而不是"有 agent 对没 agent"；且 PR 中位大小从 1,292 行变更缩到 422 行，所以是 3 倍的 PR，不是 3 倍的代码（[完整的 10 月测量](/capy/)）。

<details>
<summary>真实的 18-PR 发布</summary>

![v1.105.3.0 发布说明，18 个验证过的 PR 一同落地。](/images/merge-train.png)

</details>

## 故障排查

跑诊断器：`~/.claude/skills/gstack/bin/gstack-doctor`（其他宿主上，`./setup --status` 会打印它的路径）。它分文不花，并为每个问题打印修法。gstack 的每条消息都在 [docs/troubleshooting.md](/troubleshooting/) 里有解释；更多帮助见 [docs/install.md](/install/#when-something-is-wrong)。

## 隐私

除非你主动开启，遥测是关闭的。更新检查与第二模型评审（用你自己的登录把代码发给 Codex 或 Claude Code）默认开启；各自一条设置即可关闭（[docs/privacy.md](/privacy/)）。

## 文档

[技能](/skills/) · [上下文账单](/context-bill/) · [剔除清单](/cut-skills/) · [安装](/install/) · [其他 agent](/hosts/) · [PR 回执](/pr-receipt/) · [每周摘要](/weekly/) · [发布](/releases/) · [支持层级](/support-tiers/) · [架构](/architecture/) · [参与贡献](/contributing/) · [更新日志](https://github.com/garrytan/gstack/blob/main/CHANGELOG.md) · [全部文档](/all-docs/)

---

> **我们在招人**。想以 AI 编码的速度发布真实产品、帮忙加固 gstack 吗？
> 来 YC 工作——[ycombinator.com/software](https://ycombinator.com/software)
> 极具竞争力的薪酬与期权。旧金山，Dogpatch 区。

## 许可证

MIT。永远免费。去做点东西吧。
