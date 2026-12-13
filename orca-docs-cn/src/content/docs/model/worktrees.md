---
title: "Worktree"
description: "Orca 如何把每个功能或 bug 变成一个独立的 git worktree。"
source: "https://www.onorca.dev/docs/model/worktrees"
---

Orca 是 worktree 原生的。它不在单一检出上反复分支和 stash，而是通过 `git worktree` 让每个任务都拥有仓库自己的磁盘副本。这正是并行智能体安全的原因——它们绝不会互相踩踏文件。

## 模型

- 每个仓库有一个**基准引用（base ref）**（通常是 `origin/main`）。
- 每个 worktree 有一个**起始引用（start-from ref）**——即它从哪里分叉。
- 每个 worktree 有自己的分支、自己在磁盘上的文件和自己的智能体终端。
- 删除 worktree 会同时移除目录和分支（需确认）。让 git 移除检出意味着删除不会卡住聊天或文件操作。如果 git 无法完成移除，该工作区会保留在列表中供你重试——失败允许时 Orca 会提供 **Force Delete**（强制删除）。**Force Delete** 是分体控件：其箭头菜单提供 **Always force delete**（始终强制删除），会为今后所有工作区删除记住该选择。如果 git 因为某个本地分支可能仍有未合并提交而保留了它，Orca 会提供一个审查步骤——参见[保留分支](#保留分支)。

## 每个功能的生命周期

用 Projects 头部旁的 **Card style**（卡片样式）在极简卡片与 PR 导向卡片之间切换。

1. **创建**——任务名、起始引用选择器、可选的 GitHub / Linear / Jira / GitLab 关联。
2. **工作**——智能体终端、编辑器标签页、浏览器标签页、终端窗格都限定在这个 worktree 内。
3. **审查**——相对起始引用的 diff 视图、标注 AI Diff、归属（Attribution）。
4. **交付**——提交、推送、开 PR、等检查——全部就地完成。
5. **归档或删除**——一次点击即移除 worktree 和分支。

## 创建在后台运行

提交 Create Worktree 对话框后它会立即关闭——`git fetch` 和 `git worktree add` 的工作在后台继续，你可以照常使用 Orca。新 worktree 会带一条进度行出现在侧边栏中，其标签页会实时显示安装状态，直到检出完成并打开你所选的起始界面。选了智能体时，该智能体会作为第一个标签页启动；**Blank Terminal** 则只播种一个普通 shell。创建进行中你可以切换到其他 worktree、查看进度，或从标签页面板中取消。大仓库里创建依然很快，后台完成的创建不会把你从切换过去的工作区拽走。如果创建失败，面板会显示错误并提供重试。

如果本地基准分支上有其远程缺失的提交，Orca 可能在创建时的通知上提供 **Sync**（同步）。Sync 会把这些提交存到一个新的备份分支上，然后把本地基准分支移到远程顶端。**Undo**（撤销）可在基准顶端未再移动时恢复先前的顶端；备份分支保留。只有 Orca 能数清本地独有提交且基准分支未被任何 worktree 检出时才提供 Sync；浅克隆仓库与 SSH 工作区不支持此操作。

## 起始引用选择器

创建 worktree 时，New Workspace 创建器中的 **Branch from**（分支自）控件设置起始引用。可以是：

- 仓库的基准引用（快速路径）。
- 另一个本地分支——适合把工作堆叠在审查中的 PR 之上。
- 一个具体的提交 SHA。
- 一个已存在的远程分支——Orca 会拉取并检出。

## 共享目录与 gitignored 文件

一个全新的 worktree 是一份干净的检出。位于 gitignored 路径中的依赖、缓存和本地密钥不会存在，直到你重新创建它们。

Orca 用三种互补的方式填补这个缺口：

1. **Worktree Shared Paths**（每仓库，位于 Settings → Repository）——路径从主检出物化到每个新 worktree 中（macOS 上尽可能使用 APFS clone-copy，否则用符号链接）。
2. **`orca.yaml` 中的 `worktree.sharedDirectories`**——检入仓库的 **gitignored 目录**清单，以链接方式共享（APFS 上也是）。适用于 `node_modules` 或 `.cache` 这类可重建的大目录。条目必须作为目录存在于主检出中**并且**被 gitignore；已跟踪或缺失的路径会被跳过。
3. **仓库根目录的 `.worktreeinclude`**——要**复制**（而非符号链接）到每个新 worktree 的 **gitignored 文件或目录**清单，让每个 worktree 拥有自己的副本。典型条目：`.env`、`.vscode/` 下的本地配置。允许空行和 `#` 注释。目前仅支持**字面**路径——glob 和否定会被跳过并给出警告。已跟踪、缺失或未被 gitignore 的路径不会被复制。

`orca.yaml` 的共享目录**叠加**在每用户的 Worktree Shared Paths 清单之上；它们从不替换后者。已经共享/链接过的路径不会再次从 `.worktreeinclude` 复制。

setup 脚本、默认标签页、命令选择、路径规则、限制，以及每项设置由哪个 checkout 提供，见 [orca.yaml 与 .worktreeinclude 参考](/model/orca-yaml)。

```
# orca.yaml（仓库根目录）
worktree:
  sharedDirectories:
    - node_modules
    - .cache
```

```
# .worktreeinclude（仓库根目录）
.env
.env.local
.vscode/settings.json
```

## 创建对话框：Project、Run on、智能体与任务关联

Create Workspace 对话框为 **Project** 和 **Run on** 使用预输入组合框：

- 输入即过滤；Enter 提交选中的行。
- **Project** 始终把 **Add a new project** 固定在底部——即使安装中还没有项目，创建也绝不会走入死胡同。
- **Run on** 列出就绪的主机和配方，以及仍需在那台机器上完成项目设置的主机。在需要设置的主机上，选择 **Set project location** 即可离开创建表单，浏览到既有 checkout/文件夹或把 Git 仓库克隆到该主机上。Orca 会选中新就绪的位置让你继续创建 worktree。已断开的 SSH / 远程主机可以提供 **Connect** 而不必将其选为运行目标。**Add host** 为 SSH 或远程 Orca 服务器目标保持固定。
- 在 **Settings → General → Default host for new worktrees** 设置首选主机后，项目在其上已配置时 Orca 会在这里预选它；**Automatic** 则每个工作区各自记住主机选择。
- **Agent** 选择器（折叠或展开）可以把创建时选择的智能体**设为默认（Set as default）**，包括 Blank Terminal。
- 从名称字段关联 GitHub PR、Linear 议题、GitLab MR 或 **Jira** 议题（粘贴 Jira URL 或在 **Jira** 模式下搜索）。关联的议题会显示在 worktree 卡片上。参见 [Jira 事项抽屉](/review/jira)。之后可以在 **Edit Worktree Details** 里附加更多评审与任务。

参见 [Orca 的运行方式](/ways-to-run)。

## Emoji 工作区名

在工作区名称字段中，你可以输入 Slack 风格的短代码（`:rocket:`）并从短代码建议弹出框中选取。双击重命名 worktree、在 **Edit Worktree Details** 中编辑、或在 [worktree 跳转面板](/model/quick-open)（`Cmd-J`）中输入短代码时，用的都是同一个选择器。显示名保留 emoji；当 Orca 推导 git 分支名时，会把已知的 emoji 改写成可读的短代码（例如 🚀 → `rocket`）。跳转面板搜索可以通过该短代码派生的片段匹配以 emoji 命名的工作区。

## 分支命名

默认情况下，Orca 从你输入的工作区名推导新 worktree 的分支名；如果工作区是从 GitHub PR、Linear/Jira 议题或 GitLab MR 创建的，则从对应项推导。想显式指定分支名，展开 Create Worktree 对话框中的 **Advanced** 抽屉，在 **Branch name** 字段中输入（占位符 `feature/my-branch`）。

即使 **Auto-Rename Branch From Work** 开启，你输入的工作区名也会用于分支；自动重命名只替换 Orca 生成的名字。

你也可以从既有 worktree 的右键菜单创建子 worktree。同一个抽屉还能让你从同仓库的活跃 worktree 中选一个作为新工作区的**父工作区（Parent workspace）**。这只在 Orca 侧边栏中嵌套工作区，不改变 Git 历史或分支。Orca 会排除已归档工作区与会造成循环的选择。

从 **Linear 议题**创建时，Orca 会把 Linear 为该议题提供的分支名（如果 Linear 提供了）用作分支覆盖——即 Linear 自己 UI 中会建议的名字——而不只是把议题标题转成 slug。

只有当你从输入的工作区名或基础分支创建时，才会提供 Branch name 字段。当工作区绑定到被跟踪的工作项时，分支由该事项推导——关联的 GitHub PR 甚至会在提交时重新解析分支——因此 Orca 会隐藏该字段，避免出现被静默忽略的覆盖。

## 侧边栏布局

侧边栏默认按**项目**分组 worktree——顶层行是项目（一个项目 = 一个 git 仓库或一组相关仓库），展开为你正在处理的 worktree。头部有自己独立的过滤输入框（与全局搜索分开），让你不必离开侧边栏就能收窄列表。

用侧边栏控件可以一键折叠或展开所有项目。添加项目时，发现的 worktree 初始隐藏；可以在 **Non-Orca worktrees** 里显示它们。

侧边栏头部的过滤菜单把主机和项目范围归入共享的 **Show** 区域（**Hosts** 和项目的子菜单行），然后是各项隐藏开关：

- **Sleeping**（休眠）工作区——在此过滤器下，每个项目的**入口 / 主**工作区保持可见，这样该检出闲置时项目行不会消失
- **Except default branch**（仅当 **Hide sleeping** 开启时出现）——休眠清理期间保持默认分支工作区可见；当休眠工作区已经显示时，该子选项隐藏
- **Default branch** 工作区（主检出行）
- **Automation-created**（自动化创建的）工作区
- **CLI-created** 工作区——通过 `orca worktree create` 创建（悬停卡片可见 **Orca CLI** 来源详情）
- **Other-client** 工作区——当共享的[远程 Orca 服务器](/remote-servers)上存在从其他配对客户端创建的工作区时，会出现 **Hide other-client workspaces**；开启它可让本设备的列表只显示你在这里创建的工作区。空的 `Cmd-J` 最近记录和数字快捷键遵循同一过滤；输入查询仍能找到被隐藏的行。
- **Detached HEAD** 工作区——检出于某个提交而非分支上

活动过滤数量显示在过滤控件上；**Clear** 只重置开启中的过滤器。一旦输入查询，文本搜索和 [worktree 跳转面板](/model/quick-open)（`Cmd-J`）仍能到达仅被隐藏开关隐藏的工作区。Cmd-J 打开时会继承侧边栏的主机与项目范围；按 **Tab** 调整其临时的主机与单仓库过滤器。

当你添加一个包含多个 Git 仓库的父文件夹时，Orca 可以分别导入所选仓库，或把它们归入一个项目组。

侧边栏顶部的 **Search** 按钮会打开 [worktree 跳转面板](/model/quick-open)（`Cmd-J`）——同一个界面，面向不依赖键盘导航的用户的点击入口。状态栏内联显示智能体活动；有未读的 worktree 以加粗标示而非角标。Orca 会跨重启记住左侧边栏是否展开；从其他客户端揭示远程工作区不会展开你本地的侧边栏分区。

你可以把 worktree 置顶到其项目上方，让长期进行的工作保持在视野内；右键点击 worktree 可看到归档 / 休眠 / 删除操作。按住 `Cmd`（Linux/Windows 上为 `Ctrl`）点击可将 worktree 加入多选，或按住 `Shift` 选择连续范围——右键点击选中的任意 worktree 会把操作应用到选区中的每一个。仓库行本身可以拖动重排。拖动行时嵌套目标是一个宽而稳定的放置区；拖到某行上方或下方即重排，按 `Escape` 取消。

当某个 worktree 有嵌套的子 worktree（例如来自编排或带父级的 `worktree create`）时，右键菜单里的 **Sleep** 会变成带 **This Workspace**（仅此工作区）与 **With Descendants (N)**（连同后代）的子菜单，**Delete with Descendants…** 会在确认对话框列出后代之前先明确删除范围。Sleep with descendants 会关闭所选工作区及同一项目、仓库和主机下每个已验证嵌套子级上的活动面板——只有拥有活动终端或浏览器标签页的工作区才会成为休眠目标。删除父级会把既有的级联删除显式化并放到后台执行，确认不会阻塞 Orca 其余部分。过期血缘链接、循环以及跨主机或仓库边界的子级会被排除。

父 worktree 会用一个 **N children** 芯片显示其嵌套子级；点芯片即可显示或隐藏它们。想用键盘做同样的事，在 [Settings → Shortcuts](/settings) 里给 **Toggle Child Workspaces** 分配快捷键。它作用于指针下的 worktree，无悬停时作用于活跃 worktree，行为与那张卡的芯片完全一致。若卡片自己没有芯片（没有子级，或侧边栏过滤器把子级全隐藏了），它会改用其父卡片的芯片，连父级也没有时则不做任何事。

双击侧边栏中的 worktree 标题可就地重命名。双击卡片其他位置仍会打开完整编辑对话框。**Edit Worktree Details** 有一个 **Linked work**（关联工作）区，可把多个评审与任务挂到一个工作区——粘贴 GitHub、GitLab、Linear 或 Jira 的 URL，或在已连接的提供商里搜索。附加项会归入 **Reviews**（pull/merge request）与 **Issues & tasks** 并显示计数，工作区卡片上堆叠展示；链接必须属于该工作区的仓库。对于主机已断开的 SSH 工作区，卡片标题行可以显示内联重连控件（参见 [SSH worktree](/ssh)）。

右键单个工作区选 **Copy Worktree Name**，可复制 Orca 用于 worktree 选择器的规范名。它依次采用自定义名、分支名、文件夹名兜底，因此对文件夹工作区和清空了自定义名的工作区同样有效。

你自己重命名工作区后，即使 worktree 的分支变了，Orca 也会保留该显示名。清空自定义名即恢复按分支自动命名；Orca 生成的名字继续跟随分支。

## Resource Manager 清理

当你需要在移除前审视整个环境中的工作区时，使用 **Resource Manager → Clean up workspaces**。列表涵盖本地 worktree、主 worktree、文件夹工作区，以及位于已断开 SSH 主机上的工作区。文件夹工作区与项目组在这里用它们保存的显示名（例如 `Documentation → Release notes`）而非内部 ID，Orca 重启恢复会话之后也是如此。你可以搜索、过滤或排序列表，逐一查看每个工作区的状态、近期活动、体积、Git 状态和关联的 review，然后再选择要移除的项。

## 自动工作区清理

**Settings → Workspace Cleanup** 可以预览将被命中的工作区、启用清理规则、立即运行并查看活动记录。规则默认关闭。启用规则前请先审阅删除预览：匹配的工作区可能在几秒内被删除。清理执行的是删除；自动归档不可用。清理活动会报告回收了多少磁盘空间。

还可以在 **Settings → Workspace Cleanup** 里启用对已删除工作区中 Orca、Claude Code、Codex 聊天的删除。该选项默认关闭；启用时会要求确认，并包含先前已删除的工作区；被删的聊天无法恢复。见[智能体会话历史](/agents/session-history)。

在项目设置里，**Workspace cleanup → Cleanup rules** 可以使用该主机的全局规则、为该项目关闭清理，或使用自定义规则。自定义规则从全局规则起步；改动可在几秒内生效，且不显示全局页的删除确认。文件夹项目不参与自动清理。

在终端里，`orca workspace cleanup preview` 显示当前规则会删除/保留什么及原因，`orca workspace cleanup run` 运行这些规则，`orca workspace cleanup report` 显示活动与下次运行。见 [CLI 参考](/cli/reference)。

## 保留分支

批量删除工作区（侧边栏多选或 Resource Manager 清理）仍会移除磁盘上的文件夹。如果 git 因为某个本地分支可能含有未合并提交而拒绝丢弃它，Orca 会保留这些分支并显示一条 toast，例如 **Review N Branches**。打开它可以列出保留的分支，让你强制删除一部分、保留其余。未选择的分支留在仓库中；工作区文件夹不会恢复。

## 多仓库项目组与文件夹工作区

当你导入一个包含多个 Git 仓库的父文件夹时，Orca 可以把这些仓库归入侧边栏中的单个**项目组**。每个项目组提供一种**文件夹工作区**流程——一个类似 worktree 的条目，位于父文件夹层级，其任务源绑定到下面某个仓库。这样，即便工作区本身在侧边栏中与兄弟项归在一起，某个功能的 GitHub/GitLab/Linear/Jira 任务面依然挂在正确的仓库上。

要创建一个，悬停侧边栏中项目组的头部行并点击 **+** 操作（工具提示："Create workspace for *group*"）。编辑对话框（"Create Folder Workspace"）会让你选择工作区任务源的来源项目、命名工作区，并可选地附加关联议题或 PR。提交后，文件夹工作区就出现在项目组之下，与常规的仓库级 worktree 并列。

文件夹项目工作区的 setup 与 archive 脚本运行在共享的项目文件夹里：创建工作区时运行 setup，移除前运行 archive。同一个文件夹由其工作区共享，写脚本时要把这一点算进去。

多仓库文件夹工作区还可以作为其他工作区的父级，包括另一台机器上的工作区。用 **Set Parent** 或把工作区拖到该文件夹下，把跨主机相关工作归到侧边栏的一处。

删除项目组时，Orca 还提供一个复选框，在同一次操作中移除组内容纳的项目（底层仓库注册）——这样清理一个不再使用的仓库集群只需一次确认，而不是多次。

## 使用原生 git

每个 Orca worktree 都是一个真实的 git worktree。你可以在其中打开终端，使用 `git status`、`git rebase`、`git cherry-pick` 和任何其他命令——Orca 会在下一次渲染时感知变更。

你自己用 `git worktree add` 创建的 worktree 在导入之前保持外部状态。如果仓库隐藏了外部 worktree，Orca 会在 **New externally-created worktrees** 收件箱中提示新检测到的项，让你导入或保持隐藏。

> **提示** 如果你从 CLI 执行 `git worktree remove`，Orca 会在下次刷新该仓库时注意到并清理自己的状态。
