---
title: "在 Orca 中提交与推送"
description: "在 Orca 内暂存、提交、带租约强推，用 AI 操作配方生成提交与 PR 详情，检查 Git Graph 并解决冲突。"
source: "https://www.onorca.dev/docs/review/commit-push"
---

你可以提交、推送并打开评审，全程不必离开 Orca。提交面板位于 Diff 查看器旁边，为最常见的流程而设计——评审、暂存、提交、推送、继续下一项。

## 提交

1. 在 Source Control 面板中暂存变更的文件。
2. 在底部面板撰写提交信息，或使用 **Generate with AI**（AI 生成）让 Orca 根据已暂存的变更起草一条。
3. 焦点处于 Source Control（源代码管理）且主操作为 Commit 时，点击 **Commit**（提交）（macOS 上 `Cmd-Enter`，Windows / Linux 上 `Ctrl-Enter`）。

仓库的 pre-commit 钩子照常运行。钩子失败时，Orca 会在界面内联展示其输出。

提交失败时，在失败详情中使用 **Fix with AI**（AI 修复），在当前 worktree 里以默认智能体启动修复，并附上钩子输出、尝试过的提交信息和暂存文件列表。智能体收到的只是修复提示——不会要求它绕过钩子、提交、推送或打开评审。

## 推送

**Push**（推送）会把 worktree 的分支推送到 `origin`，首次推送时设置上游。分支落后时，Orca 不会悄悄强推。

当你重写了历史（rebase、amend、squash）而远端只留有本地提交的旧副本时，Source Control 面板会把 **Force push with lease**（带租约强推）作为显式的独立操作呈现——绝不作为普通 Push 的兜底。标签会显示被替换的提交数量和上游分支名，让你清楚即将改变什么。强推使用 `--force-with-lease`，因此本地对远端的视图过期时会中止推送，而不是覆盖别人的提交。

## 打开托管评审

分支推送后，使用 Source Control 面板的托管评审操作创建 PR 或合并请求（merge request）。提交前确认基准分支、标题、描述和草稿状态。Bitbucket Cloud 可以从同一个创建对话框新建 PR；它不支持草稿 PR，因此 Draft 开关被隐藏。GitHub 场景下，当所选 base 已有打开的 PR 时，可以 **Stack this PR above #N**（把此 PR 堆叠到 #N 之上）——参见[堆叠 PR](/review/github#堆叠-pr)。

分支已推送过的情况下，**Create PR** 会先运行配置的生成智能体起草标题和描述再提交，而不是发送占位标题和空正文。即使智能体返回了不同的草稿状态，你已选择的 Draft 选项也会被保留。

如果 Orca 需要在创建 PR 流程中执行一次后续提交而该提交失败——钩子拒绝它，或工作树处于无法提交的状态——对话框会给出包含钩子输出和后续步骤按钮的详细失败摘要，而不是把你丢回毫无上下文的面板。在摘要中使用 **Fix with AI** 把失败交给智能体，或者自行解决后重试。

想在创建评审对话框里让 Orca 根据分支 diff 和提交起草标题、描述与草稿状态时，使用 **Generate pull request details with AI**（AI 生成 PR 详情）。生成的文案力求简短的 ELI5 式问题/解决方案小节和关联议题指引（附有 GitHub 议题时该用 `Fixes` 还是 `Refs`）。Orca 会保留你选择的基准分支，拒绝空描述并给出明确报错，让你可以重试而不是发出空白正文。创建评审前请检查各字段。当 OMP 是所选的操作智能体时，Source Control AI 可以经由 OMP 运行这些生成操作。

## 按仓库定制的 AI 操作配方

**Generate with AI**、**Generate pull request details with AI**、**Fix with AI** 和 **Resolve with AI** 都是 Source Control 的 AI 操作——每个操作背后都有一个 **action recipe**（操作配方），指定你触发操作时 Orca 运行的智能体、CLI 参数和提示词模板。可在 [Settings → Git & Source Control](/settings) → **Action recipes** 下编辑，既可作为全局默认，也可仅作用于当前仓库。对提交信息、PR 详情、分支名和聊天名，可在操作卡片中选择智能体、**Model** 和 **Effort** 并保存更改。提交信息模型是其他文本操作的默认值，除非它们各自另行指定。现有的 Arguments 继续有效；当选择器替换了可识别的模型或 effort 标志时，Orca 会在保存时移除该标志。

模板可包含变量，例如 `{basePrompt}`、`{branch}`、`{stagedFiles}`、`{stagedPatch}`，以及用于提交信息的 **`{linkedIssue}`**；PR 详情还支持 `{baseBranch}`、`{currentTitle}`、`{currentBody}`、`{commitSummary}`、`{changedFiles}` 和 `{patch}`。

`{linkedIssue}` 会展开为工作区关联的 **GitHub 议题编号**，未关联时为空（包括纯 Linear/GitLab 工作区）。措辞宜写成带条件的指令——直接写 `Fixes #{linkedIssue}` 的话，未关联时会变成 `Fixes #`。

当仓库为某操作配了自己的配方时，保存对全局默认的修改不会影响它——设置面板会显示 **Repository overrides**（仓库覆盖）说明，列出哪些仓库存在分叉以及覆盖了什么（智能体、CLI 参数或命令模板），并附 **Review** 链接跳转到该仓库的设置，便于更新或移除覆盖。

## Amend

Amend 是显式操作——**Commit → Amend**。除非你确认，否则 Orca 不会 amend 已推送的提交。

## Source Control 面板

侧边栏的 **Source Control** 面板提供同样的操作而无需离开当前视图：暂存和丢弃文件、撰写提交信息，以及一键执行 **Commit**、**Push**、**Pull** 或 **Sync**。路径按 UTF-8 渲染，即使包含非 ASCII 字符。**Stage all** 会暂存所有变更，即使变更文件列表被截断也不遗漏，因为托管方会解析完整的路径集合。

顶部的分支上下文行显示当前分支（或 detached HEAD），叠在对比基准之上（`branch → base`），旁边是 **Create PR** 或已有的 PR 链接，因此 Create PR 和远端操作永远不会让你看不清自己所在的分支。分支存在可用的合并基准时，一枚紧凑的微标会显示相对该分叉点新增和删除的总行数（一次区间 diff，而非暂存/未暂存区域的加总）。悬停微标可在托管方公布细分时查看 **Code breakdown**（代码构成）：**Source**、**Tests** 和 **Generated**（仅在非零时显示）——仅基于路径启发式，不做内容分析。过长的分支名会截断，不会盖住微标。

**Committed** 显示自与所选 base 的共同祖先以来的变更。仅在 base 分支上做出的变更不计入。如果一个未跟踪文件与该祖先中被删除或重命名的文件重叠，行数微标会清空先前显示的数字，直到能再次得到精确总数；暂存该文件即可恢复精确总数。

在 Source Control 中点击分支名即可就地切换或创建分支。文件夹工作区同样有 Source Control，每个关联的仓库各有一张卡片。

在变更文件标题栏或其 **More** 菜单中打开 **Graph**，可浏览本地和远端分支、标签、提交以及变更文件。对某个提交，你可以 checkout、cherry-pick 或 revert 它。

用变更文件标题栏的按钮可在 **View as tree**（树形视图）和 **View as list**（列表视图）之间切换。右键点击变更文件可 **Copy Path** / **Copy Relative Path**（复制路径 / 复制相对路径，相对 worktree 根目录）。

面板底部的主按钮随状态切换，让下一个有用的操作永远一步可达：有未暂存变更时是 **Stage Files**（暂存文件），然后是 **Commit**，再根据分支相对上游的位置显示 **Push** / **Pull** / **Sync**。

当 merge、rebase、cherry-pick 或 revert 因冲突而暂停时，分支行会显示该操作及其下一个可用动作。在 AI 操作可用时，可使用 **Resolve with AI**（**Resolve**）把冲突交给智能体，或选择 **Review conflicts**（评审冲突）自行检查。就绪后使用 **Continue**（继续）；如果某一步失败了，分支行可能提供 **Retry**（重试）。要中止不再想要的进行中的操作，打开它的 **⋯** 菜单并选择两次 **Abort**（**Abort merge** / **Abort rebase**）以确认。

## 后续步骤

- [托管评审、议题与 Actions](/review/github)——接入掌管评审的服务商。
- [标注 AI Diff](/review/annotate-ai-diff)——提交前留下行内备注。
