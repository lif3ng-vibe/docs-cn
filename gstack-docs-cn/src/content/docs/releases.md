---
title: "发布与更新渠道"
---


gstack 在 `stable` 渠道上发布打标发布（tagged release），与 `main` 上的持续合并并行。新安装
与团队模式安装默认跟随 `stable`；贡献者检出与 Capy 编队机器跟随 `main`。想看每周一份简短的
用户可见变更摘要，见 [docs/weekly/](/weekly/)。

> **维护者要切版或回滚发布**？自动化发布工作流、每日检查、72 小时下限、安全/回归例外、每周
> 基准门禁、演练与回滚手册都在
> [crew/docs/release-cut.md](https://github.com/garrytan/gstack/blob/main/crew/docs/release-cut.md)。

## 渠道

| 渠道 | 跟随什么 | 适合谁 |
|---|---|---|
| `stable` | `refs/heads/stable`：每周两次的发布（至多每 72 小时一次）、重要变更约一天内的切版（24 小时下限）、满一周时的强制切版，外加任何周期外的安全或回归切版 | 新安装、团队模式（`./setup --team`） |
| `main` | 每一次合并进 main | 贡献者检出、在 stable 成为默认之前完成的安装、Capy 编队机器 |

配置键为 `update_channel`（`bin/gstack-config`）：

```bash
gstack-config get update_channel          # auto（默认）| stable | main
gstack-config set update_channel main     # 想要每次合并的团队安装
gstack-config set update_channel stable   # 想要 stable 发布的个人安装
gstack-config unset update_channel        # 回到 auto
```

一套安装会得到哪个渠道：

- **新安装跟随 `stable`**。机器上第一次 `./setup`（状态根目录里没有
  `.last-setup-version` 或 `config.yaml`，也没有旧式的
  `~/.gstack/.last-setup-version` 或 `~/.gstack/config.yaml`）会记录
  `update_channel: stable`，并打印 `Update channel: stable (new install)` 和切换用的命令。
  若第一次 setup 时设置了 `GSTACK_UPDATE_CHANNEL`，则改为记录它的值；Capy 机器
  （`CAPY_MACHINE_CONFIG` 或 `~/.capy/system`）则记录 `main`。克隆从 main 的最新提交开始；
  既然没有任何东西会把检出向后移，新的 stable 安装会一直运行该构建，直到下一次切版越过它，
  然后跟随发布。
- **贡献者检出跟随 `main`**。当检出属于贡献者时——`git config gstack.contributor true`
  （`bin/dev-setup` 写入的东西）或 `GSTACK_CONTRIBUTOR=1`、设置了 `CI`、目录不是它自己的
  git 仓库、detached HEAD、分支不是 origin 的默认分支、没有上游分支、或含有上游没有的
  提交——第一次 setup 什么都不记录，键保持 `auto`。Setup 会打印原因。
- **既有安装保持原样**。`team_mode` 为真时 `auto` 解析为 `stable`，否则解析为 `main`，
  于是在这个默认值之前装好的安装继续跟随 `main`（团队安装保持 `stable`），没有任何东西在
  用户背后被切换。更新器绝不把检出向后移，所以一直停在 main 头部、之后切到 stable 的安装
  会原地不动，直到下一次切版越过它的版本；想切换的人一条命令即可，绝无暗中变更。
- **Capy 编队机器跟随 `main`**。`bin/gstack-capy-session` 会为会话启动所运行的一切
  （自升级、`./setup`、安装器）设置 `GSTACK_UPDATE_CHANNEL=main`，除非该变量已经指定了
  渠道；因此全新的 Capy 机器会记录 `main`，已有的机器无论自身配置说什么都跟随 main。
  会话环境里若设了 `GSTACK_UPDATE_CHANNEL=stable`，则改为跟随发布。

`GSTACK_UPDATE_CHANNEL=stable|main` 可为单条命令覆盖该键。解析逻辑集中在一个辅助脚本
`bin/gstack-update-channel.sh`，使用它的有：

- `bin/gstack-session-update`，团队模式的会话启动钩子：拉取渠道 ref 并快进到它。跟随发布
  时，其日志（`<state root>/analytics/session-update.log`）会带上
  `CHANNEL stable target=<sha>`。
- `bin/gstack-update-check`，每个技能前导里那行"有更新可用"：它读 `<channel>/VERSION`
  并与 `refs/heads/<channel>` 比较，所以 stable 安装不会被每小时告知一次 main 动了。
- `bin/gstack-upgrade` 与 `/gstack-upgrade`：快进到渠道 ref（技能输出里的
  `UPSTREAM_REF=origin/stable`），并说明跟随的是哪个渠道。
- `capy/skill/gstack/scripts/install.sh`，Capy 技能的安装器：从 wrapper revision 5 起，
  全新克隆或越过支持底线（support floor）的升级只在 `GSTACK_UPDATE_CHANNEL=stable` 且
  `stable` 达到支持底线时跟随 `stable`，否则跟随 main（revision 4 还会跟随机器自身的
  渠道）。`--revision` 仍可钉住一个精确提交。

两个边界情况是刻意处理的：

- **第一个发布尚不存在时**，origin 上没有 `stable`。所有调用方此时都跟随 main 并如实说明
  （钩子日志里的 `CHANNEL_FALLBACK stable->main`、`gstack-upgrade` 的
  `channel stable has no release on origin yet`）。
- **已经越过该发布的安装**（此前一直跟随 main，或有热修复切在它下面）原地不动，直到
  stable 越过它。更新器绝不把检出向后移。depth-1 克隆看不出更早的发布是它的祖先，于是由
  VERSION 说话：main 在每次合并时打更高的版本（`merge: direct` 之下则是每次发布 PR），
  而 stable 永远是一个 main 提交。

无论哪种情况，本地分支都保持 `main`。stable 安装就是一个停在最后发布提交上的 `main` 检出，
所以仅快进（fast-forward-only）依然成立，版本打标的一切都没变。

## 升级

- **Claude Code**：在任意会话中运行 `/gstack-upgrade`（或经 `gstack-config set auto_upgrade
  true` 在 `~/.gstack/config.yaml` 里设置 `auto_upgrade: true`）。
- **Codex、Cursor、OpenCode 及其他宿主**：在 `./setup --status` 的 `source` 列找到你的检出
  路径，然后拉取并为你的宿主重跑 setup：

```bash
cd <source> && git pull --ff-only && ./setup --host <host>
```

两条路径都会快进到你配置的渠道 ref（`origin/stable` 或 `origin/main`），并打印跟随的是哪个
渠道。更新器绝不把检出向后移。

## 发布节奏与每周亮点

- **常规切版**：`stable` 在周一和周四更新（至多每 72 小时一次），取 `main` 上最新的绿色、
  已被门禁覆盖的提交。
- **紧急修复**：重要的 bug 修复可在约 24 小时内晋级，经验证的安全或回归修复可以周期外切版。
- **发布说明与每周摘要**：每次发布都会创建一个附注标签 `v<VERSION>` 和一个 GitHub Release，
  为每项变更列出一条平白易懂的说明行并附上其 PR 链接。想快速浏览每周最重要的用户可见变更，
  读 [docs/weekly/](/weekly/)。

## 面向维护者

<a id="weekly-benchmark"></a><a id="release-notes"></a>
切版手册——包括[一次发布是什么](https://github.com/garrytan/gstack/blob/main/crew/docs/release-cut.md#what-a-release-is)、
[发布说明](https://github.com/garrytan/gstack/blob/main/crew/docs/release-cut.md#release-notes)、
[每日检查](https://github.com/garrytan/gstack/blob/main/crew/docs/release-cut.md#the-daily-check)、
[72 小时下限](https://github.com/garrytan/gstack/blob/main/crew/docs/release-cut.md#the-72-hour-floor)、
[安全](https://github.com/garrytan/gstack/blob/main/crew/docs/release-cut.md#security-releases)与[回归](https://github.com/garrytan/gstack/blob/main/crew/docs/release-cut.md#regression-releases)切版、
[每周基准的保持](https://github.com/garrytan/gstack/blob/main/crew/docs/release-cut.md#weekly-benchmark)、
[手动热修复切版](https://github.com/garrytan/gstack/blob/main/crew/docs/release-cut.md#cutting-a-release-by-hand-hotfixes)、
[演练](https://github.com/garrytan/gstack/blob/main/crew/docs/release-cut.md#dry-runs)、
[回滚 stable](https://github.com/garrytan/gstack/blob/main/crew/docs/release-cut.md#rolling-stable-back)与[结果一览](https://github.com/garrytan/gstack/blob/main/crew/docs/release-cut.md#outcomes)
——都在 [crew/docs/release-cut.md](https://github.com/garrytan/gstack/blob/main/crew/docs/release-cut.md)。

