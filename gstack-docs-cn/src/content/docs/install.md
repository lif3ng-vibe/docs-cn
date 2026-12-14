---
title: "安装细节"
---


README 用一句平实的英文安装提示开头。本页放的是完整参考：让 agent 替你安装、
Capy / Claude Code / Codex CLI 的手动 shell 命令、Core-10 默认安装与选择加入
的技能包、你会拿到哪些更新、setup 需要什么和要多久、团队模式、setup 在
Claude Code 里注册的 hooks、agent 宿主注册、平台注意事项、出问题时怎么办，
以及如何移除 gstack。

## 让 agent 替你安装

打开 [Capy](https://capy.ai)、[Claude Code](https://docs.anthropic.com/en/docs/claude-code) 或 Codex CLI，说：

```text
Install gstack from https://github.com/garrytan/gstack
```

你的 agent 会从 `README.md` 读到安装配方，并为你的宿主运行对应的安装器：

- **Capy：** 运行一次性的 Drive + 机器引导器（`capy/bootstrap.sh`），它会自动检测你的 Drive，安装 `capy/skill/gstack/` 而不覆盖 `preferences.yaml`，写入一个安全的"先问再合并"式 `AGENTS.md` 加载器，并验证 `gstack: ok`：
  ```bash
  git clone --single-branch --depth 1 https://github.com/garrytan/gstack.git /tmp/gstack-bootstrap && bash /tmp/gstack-bootstrap/capy/bootstrap.sh
  ```
- **Claude Code：** clone 到 `~/.claude/skills/gstack` 并运行 `./setup`（默认 Core-10 技能加 `/gstack-upgrade`；非交互 shell 里如果 Bun 缺失或低于 1.3.3，请传 `--yes`）。Claude Code 会自己列出已装技能，所以 `CLAUDE.md` 不需要技能清单——只有当你选择加入 `browser` 包（`./setup --pack browser` 或 `./setup --add-include browse`）时才需要加 `/browse` 规则：
  ```bash
  git clone --single-branch --depth 1 https://github.com/garrytan/gstack.git ~/.claude/skills/gstack && cd ~/.claude/skills/gstack && ./setup
  ```
  或者用 `/plugin marketplace add garrytan/gstack` 和 `/plugin install gstack@gstack`（Claude Code 2.1.275+ 上是 `/plugin install gstack --marketplace garrytan/gstack`）安装 [Claude Code 插件](/claude-plugin/)，然后运行 `/gstack:gstack-setup`。
- **OpenAI Codex CLI：** clone 并运行 `./setup --host codex`（如果已经为 Claude Code 装过，则用 `~/.claude/skills/gstack/setup --host codex`），然后用 `$` 提及调用技能（`$review`、`$gstack-ship`、`$office-hours`）：
  ```bash
  git clone --single-branch --depth 1 https://github.com/garrytan/gstack.git ~/gstack && cd ~/gstack && ./setup --host codex
  ```

## 技能包（Core-10 默认与选择加入的包）

裸跑 `./setup` 安装 **Core-10** 包外加始终启用的 `/gstack-upgrade` 更新器（共 11 个技能），让启动上下文小而聚焦：`office-hours`、`autoplan`、`plan-ceo-review`、`plan-eng-review`、`review`、`qa`、`ship`（`/gstack-ship`）、`careful`、`freeze`、`unfreeze` 和 `gstack-upgrade`。

其余 53 个专门技能留在仓库里（[`packs/skill-packs.json`](https://github.com/garrytan/gstack/blob/main/packs/skill-packs.json) 中共有 64 个叶子技能），只有你选择加入时才安装：

| 包 | 技能 | 带来什么 |
|------|--------|--------------|
| `core`（默认） | 10（+ `gstack-upgrade`） | 核心工程循环：`office-hours`、`autoplan`、`plan-ceo-review`、`plan-eng-review`、`review`、`qa`、`ship`、`careful`、`freeze`、`unfreeze` |
| `design` | 7 | `design-consultation`、`design-html`、`design-motion`、`design-review`、`design-shotgun`、`design-taste`、`plan-design-review` |
| `ios` | 5 | `ios-clean`、`ios-design-review`、`ios-fix`、`ios-qa`、`ios-sync` |
| `browser` | 6 | `browse`、`open-gstack-browser`、`pair-agent`、`scrape`、`setup-browser-cookies`、`skillify` |
| `release` | 8 | `build-check`、`canary`、`document-release`、`gstack-upgrade`（始终启用）、`land-and-deploy`、`landing-report`、`modernize`、`setup-deploy` |
| `ops` | 11 | `benchmark`、`benchmark-models`、`captain`、`context-restore`、`context-save`、`eval-plan`、`health`、`learn`、`retro`、`runaway-stopper`、`ubicloud` |
| `dev-tools` | 15 | `claude-code`、`codex`、`deslop-shared-libs`、`devex-review`、`diagram`、`digital-twin`、`document-generate`、`guard`、`make-pdf`、`plan-devex-review`、`plan-tune`、`qa-only`、`spec`、`test-audit`、`write-skill` |
| `gbrain` | 2 | `setup-gbrain`、`sync-gbrain` |
| `full` | 全部 63 条注册表条目 | `core` 加上面每一个选择加入的包（宿主受限技能如仅 Capy 的 `/captain` 在独立宿主上会跳过） |

```bash
~/.claude/skills/gstack/setup                            # 默认 Core-10 + /gstack-upgrade
~/.claude/skills/gstack/setup --add-include digital-twin # 增量添加选择加入的技能，不替换已保存的包/include
~/.claude/skills/gstack/setup --pack design,browser      # 设置完整的选择加入包列表（替换 skill_packs）
~/.claude/skills/gstack/setup --pack full                # 启用注册表里的每一个包（63 条）
~/.claude/skills/gstack/setup --include codex,retro      # 替换已保存的单技能 include（"" 清空）
GSTACK_SKILL_PACKS=design ~/.claude/skills/gstack/setup  # 一次性覆盖，不改已保存配置
```

`--pack` 会替换已保存的 `skill_packs` 列表（把你想同时生效的选择加入包都写进去；或者用 `--add-include` 增量添加技能而不丢掉现有包）。两个 flag 对 `--host codex` 和其他受支持宿主同样有效，`bin/gstack-relink` 也会尊重已保存的 `skill_packs` 和 `skill_includes`。重跑 `~/.claude/skills/gstack/setup --pack core` 会丢弃已保存的选择加入包，但保留已保存的单技能 include；再加 `--include ""`（`~/.claude/skills/gstack/setup --pack core --include ""`）可把 include 也清空，恢复纯 Core-10 安装（用户自有的技能不动）。技能说明见 [docs/skills.md](/skills/#default-install-core-10-and-opt-in-packs)。

## 你会拿到哪些更新

新安装跟随 `stable` 渠道，即打标发布（周一和周四、最多每 72 小时一次；重要修复约一天内跟上；绝不超过一周陈旧；外加经过验证的安全与回归修复），而不是每次合并到 main。`./setup` 第一次在某台机器上运行时会把这一点记录下来并打印。clone 本身从 main 的最新提交开始，更新器绝不把检出回退，所以它会在下一个越过它的发布切点上转入发布版（几天之内）。gstack 贡献者的检出（由 `bin/dev-setup` 标记、位于 origin 默认 `main` 之外的分支、或带有本地提交）和 Capy 编队机器（其安装器记录 `main`）改为跟随 `main`；在 stable 成为默认之前装好的安装也继续跟随 `main`。要切换，运行 `~/.claude/skills/gstack/bin/gstack-config set update_channel main`（每次合并）或 `~/.claude/skills/gstack/bin/gstack-config set update_channel stable`（仅发布版）。详见 [docs/releases.md](/releases/#channels)。

## setup 要花多久

在一台 4 vCPU 的 Linux 云主机上（v1.91.13.0，干净的 HOME，包含二进制构建和 Chromium 下载），clone 之后 `./setup` 花了 31 秒。网络更慢的机器和笔记本会更久。

## 详细要求

**要求**：[Git](https://git-scm.com/)、[Bun](https://bun.sh/) v1.4.2+（经测试的版本；安装器拒绝低于 1.3.3 的 Bun——那会让编译出的工具读到项目的 `.env`——介于两者之间则告警；当你传 `--yes`、设置 `GSTACK_INSTALL_BUN=1` 或确认交互提示时，会自动安装一个锁定版本、校验和验证过的构建），以及 [Node.js](https://nodejs.org/)（仅 Windows），外加你的编码 agent（[Capy](https://capy.ai)、[Claude Code](https://docs.anthropic.com/en/docs/claude-code)、Codex CLI，或 [docs/hosts.md](/hosts/) 里的其他宿主）。**macOS 推荐**：[Aside](https://aside.com) 浏览器（macOS 15+）——浏览器类技能、`/make-pdf` 和 `/diagram` 优先驱动它并使用你真实登录的会话。没有它，`./setup` 会构建 gstack 自带的内置浏览器，同样的技能改用它。

## 团队模式

在你的仓库里粘贴这一段。它会把你切到团队模式，引导仓库让队友自动获得 gstack，并提交这次变更：

```bash
(cd ~/.claude/skills/gstack && ./setup --team) && ~/.claude/skills/gstack/bin/gstack-team-init required && git add .claude/ CLAUDE.md && git commit -m "require gstack for AI-assisted work"
```

你的仓库里没有内嵌（vendored）文件，没有版本漂移，没有手动升级。每个 Claude Code 会话开始时都会做一次快速的自动更新检查（限频为每小时一次，网络故障安全，完全静默）。团队模式默认跟随同一个 `stable` 更新渠道（见[你会拿到哪些更新](#which-updates-you-get)）。

如果你更想提醒队友而不是拦住他们，把 `required` 换成 `optional`。

`required` 用一个跑在 [Node.js](https://nodejs.org/) 上的 hook 拦截技能，所以每位队友在所有操作系统上都需要 PATH 里有 Node.js。Claude Code 2.1.295 及以上版本中，hook 跑不起来时（没有 Node.js，或缺少 `.claude/hooks/check-gstack.cjs`）也会拦截；旧版 Claude Code 在那种情况下会放行技能。

## `./setup` 注册的 hooks

`./setup` 在 `~/.claude/settings.json` 里注册下面这些 hook，每一个都指向规范安装。团队模式下它会注册 `SessionStart` 自动更新 hook（`gstack-session-update`；`./setup --no-team` 跳过）。`/plan-tune` 运行时用的 AskUserQuestion `PreToolUse`（偏好强制）和 `PostToolUse`（确定性答案捕获）hook，注册前会先询问；`./setup` 绝不默默写入。`docs/uninstall.md` 在告诉你手动移除什么时列出了同样的家族。

`./setup` 还会注册一个默认开启的 Stop hook：`gstack-timeline-stop`
（会话被中断时关闭悬空的会话时间线条目；失败即放行——2 秒内部预算，永远
以 0 退出，绝不会阻塞会话）。用 `./setup --no-timeline-stop-hook` 持久
退出——这个选择落在 `timeline_stop_hook` 配置键里，升级后保留，明确的"不要"
会移除现存注册。`GSTACK_TIMELINE_STOP_HOOK=no` 和
`gstack-config set timeline_stop_hook no` 也行（flag > 环境变量 > 配置）。
`./setup --no-team` 在那次运行中跳过它，`gstack-settings-hook remove-source
--source gstack-timeline-stop` 手动移除，`gstack-uninstall` 也会一并移除。

还有一个默认开启的 hook：破坏性命令检查（一个 `PreToolUse` hook，在每条 Bash 和 PowerShell 命令前运行 /careful 的检查）。用 `./setup --no-destructive-guard` 或 `gstack-config set destructive_guard off` 关闭。技能契约（一个 `Stop` hook，在契约技能结束时缺必需产物时拦截一次）和技能路由（一个 `UserPromptSubmit` hook，指出一条提示适合哪个 gstack 技能）默认关闭；用 `./setup --skill-contracts` / `./setup --skill-routing`（Codex 上是 `./setup --host codex --skill-contracts` / `--skill-routing`，另需在 `/hooks` 里信任该 hook）、`gstack-config set <name> on` 再跑一次 `./setup`（或 `./setup --host codex`），或在 setup 与宿主会话里都设置 `GSTACK_SKILL_CONTRACTS=on` / `GSTACK_SKILL_ROUTING=on` 来开启任一项。见 [skill-routing-and-contracts.md](/skill-routing-and-contracts/)。选择加入的技能门禁（`./setup --ceo-review-gate`、`./setup --autoplan-gate`）以同样的方式注册各自的 hook；见 [skill-gates.md](https://github.com/garrytan/gstack/blob/main/docs/skill-gates.md)。

Hook 注册只认规范安装：每条 hook 命令都指向稳定的 `~/.claude/skills/gstack`
安装，绝不指向 setup 当时所在的目录树，所以删掉一个 worktree 或 Conductor
工作区不会留下在你会话里报错的死 hook。每次 `./setup` 运行还会先做自愈：
`gstack-settings-hook prune-stale --repoint` 移除死掉的 gstack hook 条目，
把过期的重新指向稳定安装，并合并重复项，只在确实改动了什么时打印一行（并在
文件旁写一份备份）。

## Agent 宿主

在 OpenClaw、Hermes 或某个 Dot 里运行时，`./setup` 还会把 gstack 的技能
注册到该宿主自己的技能目录里，并打印它写入的每一个路径。当 `--host` 指定了
其他宿主或使用 `--local` 时，它绝不这么做。用 `./setup --no-harness-auto`
或 `GSTACK_HARNESS_AUTO=0` 关闭。各宿主细节、任何其他宿主，以及 QM 为何
尚不可用：[hosts.md](/hosts/#agent-harnesses)。

## 平台注意事项

macOS 和 Linux 获得完整支持。Windows 和 Gemini 模型获得最低限度支持：安装和核心技能能用，此外不做任何承诺。见[支持层级](/support-tiers/)。

**macOS：** 一切都能跑。开着并登录 [Aside](https://aside.com) 浏览器（macOS 15+）时，浏览器类技能、`/make-pdf` 和 `/diagram` 使用它和你的真实会话；否则使用 `./setup` 构建的内置浏览器。gstack 绝不安装 Aside。

**Linux：** 一切都能在内置浏览器上跑；Aside 仅限 macOS，就绪探测会报一次 `NEEDS_ASIDE: Linux`，技能改用 gstack 自己的 Chromium。如果 Chromium 装上了却因宿主阻止非特权 user namespace（Ubuntu 24.04+ 的 AppArmor 默认行为）而无法启动，设置 `GSTACK_CHROMIUM_NO_SANDBOX=1`。

**Windows 用户：** gstack 在 Windows 11 上经 Git Bash 或 WSL 可用。Aside 仅限 macOS，所以在 Windows（和 Linux）上，浏览器类技能、`/make-pdf` 和 `/diagram` 总是使用 gstack 的内置浏览器。除 Bun 外还需要 Node.js——Bun 在 Windows 上有一个影响 Playwright 管道传输的已知 bug（[bun#4253](https://github.com/oven-sh/bun/issues/4253)）。browse 服务器会自动回退到 Node.js。确保 `bun` 和 `node` 都在 PATH 里。

**已知问题：Windows Smart App Control**（[#2595](https://github.com/garrytan/gstack/issues/2595)）。gstack 的编译二进制（`browse`、`find-browse`、`design`、`pdf`、`gstack-global-discover`）在你的机器上构建且未签名，所以开着 Smart App Control 的 Windows 11 拒绝启动它们；Git Bash 显示 `Permission denied`。setup 会检测到这种情况，点名被拦的二进制和需要它们的技能，`gstack-doctor` 则把它们报为 `blocked`。目前的绕行办法是在 WSL 里跑 gstack，或者关掉 Smart App Control。详见[故障排查](/troubleshooting/#windows-smart-app-control)。侧边栏终端在 Windows 上使用 Consolas，其文本不再渲染得字距稀疏。

在 PowerShell 里，`.\setup.ps1`（参数与 `./setup` 相同）会检查 Git for Windows、Bun 和 Node.js 是否在 PATH 上，对缺失的打印对应的 `winget` 命令，否则在 Git Bash 里运行 `./setup`。

在没有开发者模式（Developer Mode）的 Windows 上（MSYS2 / Git Bash），`setup` 会退回文件复制而不是符号链接，因为 `ln -snf` 产生的是不会随 `git pull` 刷新的冻结副本。**每次 `git pull` 之后重跑 `cd ~/.claude/skills/gstack && ./setup`**，让你的技能文件与仓库一致。`setup` 会打印一行提示。Unix 和 WSL 保持符号链接，不需要重跑。

## 出问题时

**不确定哪里出问题了？** 跑诊断器：`~/.claude/skills/gstack/bin/gstack-doctor`（其他宿主上，在你的 gstack 检出里运行 `./setup --status`，结尾会给出诊断器的绝对路径）。不启动技能、不花任何钱，它为每项检查打印一行（安装、状态根目录、Bun、hooks、Codex 及其缓存的模型探测、产物同步、browse 捆绑包、其余编译二进制、Claude Code、你最大的会话日志和最近的 /autoplan 守卫码），每行是 `ok`、`warn`、`not configured` 或 `fail`，并附上修复命令。只有 `fail` 才以非零退出。`--live` 还会跑付费的 Codex 模型检查（一次短调用）。把它的输出贴进 bug 报告。

**消息里出现 `not run`、`unavailable`，或点名了某个修复？** 到 [docs/troubleshooting.md](/troubleshooting/) 里查：gstack 打印的每条门禁消息、它的含义、保住了什么，以及修复命令。

**Claude 说它看不到技能？** 确认技能已安装（`ls ~/.claude/skills`）并重启 Claude Code；它会列出每个已装技能及其描述，所以 CLAUDE.md 不需要枚举它们（贴进去的清单会随每次发布过期）。如果缺某个具体技能，检查它是否在某个选择加入的包里（`./setup` 默认安装 Core-10 加 `/gstack-upgrade`；用 `~/.claude/skills/gstack/setup --pack <name>` 加包，或用 `~/.claude/skills/gstack/setup --add-include <skill>` 加单个技能）。你项目的 `CLAUDE.md` 不需要 `## gstack` 一节，除非你安装了选择加入的 `browser` 包（`~/.claude/skills/gstack/setup --pack browser` 或 `~/.claude/skills/gstack/setup --add-include browse`），那种情况下只需要浏览规则：

```
## gstack
Use /browse from gstack for all web browsing. Never use mcp__claude-in-chrome__* tools.
```

如果旧版安装提示在你的 CLAUDE.md 里留了一行 "Available skills:"，删掉它。

技能不显示、过期安装、Codex 技能描述、前缀模式、禁用技能、Chromium 安装问题：[快速答案](/troubleshooting/#quick-answers)。

## 纯 Markdown 笔记与负责人卡片

`./setup` 还会在你的状态根目录下创建非破坏性的起始文件（`~/.gstack/owner.md`——一个 10 行的负责人卡片（Owner Card）模板——以及 `~/.gstack/notes/README.md`），前提是它们还不存在。已存在的文件和目录绝不会被覆盖，裸跑 `./setup` 绝不写进你的项目仓库，也不改 `CLAUDE.md` / `AGENTS.md`。想在某个项目目录里搭好 `notes/` 文件夹并打印 `CLAUDE.md` / `AGENTS.md` 指令片段，运行 `./setup --init-notes /path/to/project`。见 [docs/plain-notes.md](https://github.com/garrytan/gstack/blob/main/docs/plain-notes.md)。

## 卸载

见 [uninstall.md](/uninstall/)。

