---
title: "自动化"
description: "计划自动化——用 CLI 按时间表运行提示词。"
source: "https://www.onorca.dev/docs/cli/automations"
---

Orca 自动化让你从 CLI 按计划运行一条提示词，因此周期性的分诊、评审与维护任务无需手动打开 worktree 就能启动。读完本页，你将创建一个处于禁用状态的自动化，检查它，并在准备就绪时运行它。

## 创建一个安全的首个自动化

在调整提示词和目标期间，先带上 `--disabled`：

```
orca automations create \
 --name "Weekday triage" \
 --trigger weekdays \
 --time 09:00 \
 --prompt "Triage new issues and summarize blockers" \
 --provider codex \
 --repo my-repo \
 --disabled \
 --json
```

`--trigger` 接受 `hourly`、`daily`、`weekdays`、`weekly` 等预设，也接受 cron 表达式，或由 `FREQ=HOURLY|DAILY|WEEKLY`、`BYDAY`（仅 weekly）、`BYHOUR`（daily 与 weekly）与 `BYMINUTE` 组成的 RRULE 字符串。其他 RRULE 部分（如 `INTERVAL` 或 `COUNT`）会被拒绝。当计划应遵循特定 IANA 时区而非运行时默认时区时，使用 `--timezone <tz>`。没有预设标签的多日规则（如周二/周四/周六）在桌面 UI 里按其存储的计划显示。

## 选择运行位置

当每次运行都应在某个仓库中创建或选择工作时，用 `--repo <selector>`。当自动化应改为在既有的 Orca worktree 或文件夹工作区内运行时，用 `--workspace <selector>`：

```
orca automations create \
 --name "Nightly status" \
 --trigger "0 18 * * 1-5" \
 --prompt "Summarize today's changes" \
 --provider claude \
 --workspace active \
 --disabled
```

当两个目标标志都省略时，Orca 会尽可能从当前 shell 目录解析所在的 worktree。

当计划运行发生在 Orca 服务器上的既有工作区时，对启动后才读取提示词的智能体（Aider、Goose、Amp 及类似），Orca 会在其就绪后把自动化的提示词输入进去，而不是让它闲置。在命令行接收提示词的智能体（如 Claude 与 Codex）则在启动时收到。

## 计划运行前的预检

用 `--precheck <command>` 只在计划运行前执行一条 shell 命令。退出码 `0` 继续；任何其他退出、错误或超时都跳过本次运行。用 `--precheck-timeout <seconds>` 设时限（默认 `60`）。跳过会出现在 Orca 运行历史与 `orca automations runs --id <automationId> --json` 里，状态为 `skipped_precheck`。

```
orca automations create \
 --name "PR review" \
 --trigger hourly \
 --precheck "gh pr list --json number -q .[0].number" \
 --prompt "Review requested PRs" \
 --provider codex \
 --repo my-repo \
 --disabled \
 --json
```

## 项目主机 / setup 目标

当自动化应运行在特定的项目主机 setup 上，而不只是 `--repo` / `--workspace` 时：

```
orca automations create \
 --name "Remote triage" \
 --trigger daily \
 --time 09:00 \
 --prompt "Triage open issues" \
 --provider claude \
 --project <projectId> \
 --host <hostId> \
 --disabled \
 --json
```

`--project` 接受 `orca project list` 里的项目 id 或显示名。`--host` 接受 `local`、`ssh:<target-id>`、`runtime:<environment-id>` 或 `orca host list` 里的裸名称；项目只在一个主机上配置过时可以完全省略——Orca 会用那一个。项目配置在多个主机上时，错误信息会列出每个主机及选择它的标志。

已有 setup ID 时用 `--project-host-setup <id>`。可选的 `--source-context '<json>'` 把任务/提供商数据固定到某台主机/某个账号（编辑时传 `null` 清除）。

## 错过运行的宽限期

```
orca automations edit <automationId> --missed-run-grace-minutes 30 --json
```

## 复用既有自动化会话

对于以既有 worktree 为目标的自动化，如果后续运行应继续使用之前仍存活的自动化终端、而不是每次都从空白终端开始，请加 `--reuse-session`：

```
orca automations create \
 --name "Inbox digest" \
 --trigger hourly \
 --prompt "Summarize unread mail" \
 --provider codex \
 --workspace active \
 --reuse-session \
 --disabled
```

用 `orca automations edit <automationId> --fresh-session --json` 把自动化改回每次运行用全新终端。

## 附加智能体参数

为单个自动化给智能体命令附加参数，例如换一个模型：

```bash
orca automations create \
  --name "Docs pass" \
  --trigger daily \
  --prompt "Tidy the docs" \
  --provider claude \
  --extra-agent-args="--model opus --add-dir docs" \
  --disabled
```

桌面自动化编辑器里，同一字段是 **Advanced → Extra agent arguments**。每次全新运行时，Orca 从该智能体的主机默认 Arguments 出发，再追加这些附加项。附加项里的模型或 effort 选项会替换默认值里的对应项。值以 `--` 开头，所以要用 `=` 传。

保存的附加项在每台主机上使用同样的引号规则，包括 Windows：含空格的值用单引号或双引号包住，要用单引号保留路径里的反斜杠，如 `--add-dir 'C:\work\my docs'`。Orca 把它们作为字面参数传入；不支持 shell 命令与展开。

附加项只接受模型与 effort 选项，外加 Claude 的 `--add-dir` 与 Copilot 的 `--context`（`default` 或 `long_context`），适用于 Antigravity、Claude、Codex、CodeBuddy、Copilot、Cursor、Grok、OMP 与 Pi。Pi 用 `--model` 与 `--thinking`；已有的默认 `--provider` 会保留并限定模型。权限、配置、提示词与会话选项都会被拒绝。附加项要求每次运行都用全新会话，因此不能与 `--reuse-session` 同用。用 `orca automations edit <automationId> --extra-agent-args=` 清除。

## 检查并启用

启用前先列出并检查自动化：

```
orca automations list --json
orca automations show <automationId> --json
orca automations edit <automationId> --enabled --json
```

在桌面端的自动化列表里，当计划很多时，可用搜索框按**名称**、**项目**或**提示词**文本过滤。位于 SSH 主机上的外部自动化在该主机断开时仍显示为可管理的任务（包括删除）——仅为了删除一条计划，你不需要保持活跃的 SSH 会话。

用 **Filters** 按 **Enabled** 或 **Paused** 状态，或按上次运行结果（**Failed**、**Succeeded**、**Never ran**）缩小列表范围。表格显示每个自动化上次运行的结果与相对时间。点击 **Name** 或 **Last run** 列可排序；名称按字母排序，上次运行默认最新在前。

键盘导航同样适用于自动化详情：按 **Enter** 打开选中的自动化或运行，**ArrowUp** / **ArrowDown** 在运行历史中移动，**ArrowLeft** / **ArrowRight** 在 Overview 与 Runs 之间切换，**Escape** 从详情视图回到列表。在单个运行页面上，用较旧/较新运行的箭头或 **J** / **K** 在运行之间移动。

用 `edit` 修改名称、提示词、提供商、目标、计划或启用状态。`remove` 删除自动化及其运行历史。

## 手动运行

创建自动化后，先手动触发一次，验证提示词与目标，不必干等下一个计划时间。Orca 里的 **Run now** 与 `orca automations run` 都刻意绕过预检，方便你测试自动化或覆盖其计划条件：

```
orca automations run <automationId> --json
orca automations runs --id <automationId> --json
```

如果某次运行在打开工作区或重连目标之前就失败了，在 Orca 中打开该运行并点击 **Rerun**，为同一自动化排入一次新的手动运行。

## 后续步骤

- [CLI 概览](/cli/overview)——查看 worktree、终端与浏览器控制的其余 CLI 能力。
- [技能](/cli/skills)——安装 Orca CLI 技能，让智能体能调用同样的命令。
