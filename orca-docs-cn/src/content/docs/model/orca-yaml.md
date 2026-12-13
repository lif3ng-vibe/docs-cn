---
title: "orca.yaml 与 .worktreeinclude"
description: "本地 worktree 设置、终端默认、共享目录与复制文件。"
source: "https://orca.dev/docs/model/orca-yaml"
---

把 `orca.yaml` 和 `.worktreeinclude` 放在仓库根目录。`orca.yaml` 提供项目默认值；`.worktreeinclude` 列出要带入新 worktree 的被忽略文件。提交这些配置文件，其他用户就能用同一套规则。密钥留在它们所在的被忽略文件里。

本参考覆盖**本地 Git worktree**。[文件夹工作区](/model/worktrees#多仓库项目组与文件夹工作区)不创建 Git checkout，也不执行这些复制/共享步骤。其他执行目标见 [Orca 的运行方式](/ways-to-run)。

## 示例

对一个用 pnpm 的项目，下面这段会在 setup 时装依赖，并打开一个智能体标签页和一个 Git status 标签页：

```yaml
scripts:
  setup: |
    pnpm install
  archive: |
    echo Workspace archived
setupAgentStartupPolicy: wait-for-setup
defaultTabs:
  - title: Agent
  - title: Git status
    command: git status --short
worktree:
  sharedDirectories:
    - .cache
```

`.cache` 目录必须已存在且在主 checkout 里被 gitignore。第一个标签页故意不带命令：当桌面创建器启动智能体时，智能体的启动优先于第一个标签页配置的命令。

## 接受的键与默认值

所有键都可省略。script、title、command 与 path 的值必须是字符串；Orca 会做修剪并丢弃空值或超长值。无效字段被跳过，有效的兄弟字段照常生效。未知键不配置任何额外行为。

| 键 | 接受的值 | 省略时 |
| --- | --- | --- |
| `scripts.setup` | 非空脚本字符串，含 YAML 块标量（`\|`）。启用 setup 时在新 worktree 里运行。 | 无项目 setup 脚本。 |
| `scripts.archive` | 非空脚本字符串。启用钩子时，在归档/移除前于 worktree 里运行。 | 无项目 archive 脚本。 |
| `setupAgentStartupPolicy` | 恰为 `start-immediately` 或 `wait-for-setup`。 | `start-immediately`；本地 **wait** 设置仍优先。 |
| `issueCommand` | 创建器中关联 GitHub/GitLab 事项的非空命令模板。 | 无项目模板；创建器仍可使用内置智能体 prompt。 |
| `defaultTabs` | 映射列表，可选 `title`、`command`、`color`，每项至少一个有效字段。`color` 接受 `#RGB` 或 `#RRGGBB`。 | 正常的初始终端行为。 |
| `worktree.sharedDirectories` | 仓库相对路径的目录列表。只共享已存在且被 gitignore 的目录。 | 只应用用户 Settings 里的共享路径。 |
| `environmentRecipes` | 每工作区环境配方列表。配方字段与生命周期命令见[云 VM](/ways-to-run#4-云-vm每工作区环境)与 `orca-per-workspace-env` 技能。 | 无项目配方。 |

`scripts` 与 `worktree` 必须是映射；`defaultTabs`、`environmentRecipes` 与 `sharedDirectories` 必须是列表。`setupRunPolicy` 与 `commandSourcePolicy` 是 **Settings 值**，不是 `orca.yaml` 接受的键。

### 解析失败与限制

**无效 YAML 或任何位置的重复映射键都会拒绝整个文件。** Orca 不保留最后一个重复值。非映射根、过度的 alias 展开、超长文件同样不产生配置。接受重复键的 YAML 检查器不能证明 Orca 会接受该文件。

| 限制 | 超过时的结果 |
| --- | --- |
| 整个文件：256 KiB（262,144 UTF-8 字节）**且** 262,144 个 UTF-16 code unit | 整个文件被拒绝。 |
| 每个字符串字段：64 KiB（65,536 UTF-8 字节）**且** 65,536 个 UTF-16 code unit，修剪前计量 | 该字段被丢弃。 |
| `defaultTabs`：256 个输入条目 | 整个标签页列表被丢弃。 |
| `environmentRecipes`：256 个输入条目 | 整个配方列表被丢弃，并给出配方诊断。 |
| `worktree.sharedDirectories`：取前 100 个输入条目 | 更后面的条目被忽略，即使前面的条目无效或重复。 |
| YAML alias 展开：解析器 `maxAliasCount` 100 | 超出解析器展开预算时整个文件被拒绝；这不是对 alias 记号的简单计数。 |

## 由哪个 checkout 提供配置？

**主 checkout（primary checkout）** 是登记在 Orca 里的仓库文件夹。它可能与新 worktree 不在同一分支。

| 配置 | 读取自 |
| --- | --- |
| setup 脚本、setup 启动策略、`defaultTabs` | **新 worktree 的** `orca.yaml`。 |
| 共享目录规则及其源目录 | **主 checkout 的** `orca.yaml` 与文件系统。 |
| 复制规则及其源文件 | **主 checkout 的** `.worktreeinclude` 与文件系统。 |
| archive 脚本 | **主 checkout 的** `orca.yaml`，以 worktree 为工作目录执行。 |
| issue 命令 | 先主 checkout 的 `.orca/issue-command`，再其 `orca.yaml`。 |

改动某个功能分支的 `.worktreeinclude` 或共享目录列表，不会更新主 checkout。创建下一个 worktree 前，请确认主 checkout 已有想要的规则和被忽略的源路径。setup 与标签页默认值则跟随新 worktree 检出的版本；这些默认值在创建时应用，不会同步既有标签页或文件。

## Setup、archive 与命令选择

在 **Settings → Repository** 里，setup 可以自动运行、每次询问或默认跳过。新仓库默认运行 setup。[CLI](/cli/reference#worktree) 接受 `--setup run|skip|inherit`；`inherit` 跟随该 Settings 策略。有效的文件不会绕过 Orca 的命令审批。

**Command source & orca.yaml** 控制 setup 与 archive 脚本：

| Settings 选择 | 使用的脚本 |
| --- | --- |
| **orca.yaml only**（`shared-only`） | 只用 YAML 钩子；本地钩子被忽略。 |
| **Local only**（`local-only`） | 只用本地钩子；YAML 钩子被忽略。 |
| **Run both**（`run-both`） | 先 YAML，再本地，拼接为一个脚本。 |

未保存来源选择时，非空本地钩子会为该钩子选中 **Local only**；否则 Orca 用 **orca.yaml only**。共享目录与这个命令来源选择无关。

Setup 运行在一个 **Setup** 终端里。macOS/Linux 上，Orca 写一个带 `set -e` 的 Bash runner；开头 `#!` 行支持的 shell 选项会被重放。原生 Windows 上，runner 用 `.cmd` 语法。`if`、`for`、`( )` 块、`rem`、`::`、标签与 `^` 续行按原样运行，Orca 在每条命令前放 `call`，让 npm 与 pnpm 的 `.cmd` shim 能返回脚本。Setup 在任何一行失败后停止，包括块内的行；单行 `for` 在最后一轮之后检查。`exit /b N` 设置 setup 退出码。开头的 POSIX shell `#!` 行只在 Git Bash 已配置且可用时切换到 Bash；否则 `.cmd` runner 在运行任何命令前就拒绝脚本。把终端选为 PowerShell 并不会把 setup 脚本变成 PowerShell 代码。

Setup runner 收到：

| 变量 | 值 |
| --- | --- |
| `ORCA_ROOT_PATH` | 主 checkout 路径。 |
| `ORCA_WORKTREE_PATH` | 新 worktree 路径。 |
| `ORCA_WORKSPACE_NAME` | worktree 目录的 basename，而非改名后的显示标题。 |
| `CONDUCTOR_ROOT_PATH`、`GHOSTX_ROOT_PATH` | `ORCA_ROOT_PATH` 的兼容别名。 |

路径与 shell 语法因平台而异。Bash 里用 `$ORCA_WORKTREE_PATH`，`.cmd` 脚本里用 `%ORCA_WORKTREE_PATH%`。`wait-for-setup` 等待 setup 成功后再启动智能体；YAML 或本地 wait 设置任一即可启用。它控制启动顺序，不控制 setup 是否运行。

Archive 钩子在本地移除之前运行；CLI 需要 `--run-hooks` 才启用。archive 钩子失败会阻止移除，除非调用方明确接受该失败。

### 终端默认与 issue 命令

`defaultTabs` 为新 worktree 创建一次终端标签页。命令被跳过时，标题与颜色仍然生效。标签页命令遵循 setup 的运行决定，并被 **Local only**（沿用 setup 的命令来源策略）抑制。

在**桌面创建器**里，智能体/启动命令占用第一个模板标签页，所以**第一个标签页的模板命令不会运行**。把第一个标签页留给智能体，其他命令放后面的标签页。本地 CLI 以 `--agent` 创建时，会在已配置标签页旁边另建一个启动终端，所有允许的模板命令都能运行。标签页命令不等待 setup 完成，需要装好依赖的命令应在 setup 结束后再跑。示例里的 Git status 命令不依赖安装。

`issueCommand` 有自己的覆盖规则：非空的 `.orca/issue-command` 内容优先于 YAML。清空该本地文件即恢复共享模板。这与 setup/archive 的命令来源选择是两回事。模板支持关联事项 URL 的 `{{artifact_url}}` 与旧版事项编号的 `{{issue}}`；是否使用模板由创建器决定。共享 YAML 命令走 Orca 的审批流程，可复用已保存的信任；本地覆盖按用户手写对待，不触发那个共享命令提示。

```yaml
issueCommand: |
  echo "Linked item: {{artifact_url}}"
```

## 共享与复制被忽略路径

三种机制都以主 checkout 为基准取相对路径，并保留已存在的目标。Settings 路径先应用，其次 YAML 共享目录，最后是 include 复制。经共享已存在的路径不会再复制。

| 机制 | 来源条目 | 新本地 worktree 中的结果 |
| --- | --- | --- |
| **Settings → Repository → Worktree Shared Paths** | 个人仓库设置；已存在的文件或目录。 | macOS 上可用时用 APFS clone-copy；否则建链接。克隆有独立内容，链接则共享编辑。 |
| `worktree.sharedDirectories` | 主 `orca.yaml` 列出的已存在、**被 gitignore 的目录**。叠加在 Settings 路径之上。 | 一律是指向主目录的链接，APFS 上也是。Windows 先尝试目录 junction 再试符号链接。编辑会影响共享源。 |
| `.worktreeinclude` | 主 checkout 里已存在、**被 gitignore 的文件或目录**。 | 私有副本，可用时用 APFS clone-copy，否则普通复制。绝不退化为共享链接。 |

YAML 共享路径会把反斜杠规范为 `/`，去掉开头的 `./` 与结尾的 `/`，并去重。绝对路径、带盘符的路径、空路径段、`.`/`..` 路径段与任何 `.git` 路径段都被拒绝。文件、缺失的目录或未被忽略的目录会被跳过。

### .worktreeinclude 格式与复制预算

```text
# .worktreeinclude
.env
.env.local
.vscode/settings.json
```

**每行一个字面路径**，锚定到仓库根。空行与 `#` 开头的行被忽略；行内注释不会剥离。反斜杠、开头 `./`、结尾 `/` 会被规范并去重。含 `*` 或 `?` 的 glob 模式与 `!` 开头的否定式被跳过。使用不带遍历与 `.git` 的相对路径；只有已存在且被 gitignore 的条目会被复制。include 文件必须是 regular file 且不超过 256 KiB；Orca 最多考虑 1,000 个有效的字面路径候选。

普通 include 复制以**每新 worktree 共 2 GiB 文件字节与 50,000 个文件系统条目**为限，复制前计量。APFS 克隆不占字节预算，但仍占条目预算；退化为普通复制时必须满足字节预算。超过剩余预算的条目被跳过，创建时会给出警告。前面被拒的条目也可能耗尽有界的计量遍历，导致后面的条目未计量。这些是准入限制，不是对复制期间文件增长的配额。

复制顶层源符号链接时使用其目标的内容。嵌套符号链接保持为链接，经它编辑仍可能影响其指向物。大型依赖树通常应放进 setup 或有意共享，而不是 `.worktreeinclude`。

## 配置看起来没生效时

1. 对照上表检查读取的是哪个 checkout、键的确切拼写、值类型、重复键与限制。解析失败可能让 setup、标签页与共享目录一起失效。
1. 检查 setup 的运行策略、命令来源选择、审批与首个标签页的启动行为。`--setup run` 改变运行决定；它不能覆盖 **Local only**。
1. 检查源路径在主 checkout 里存在，且对 `sharedDirectories` 是目录。用 `git check-ignore -- path/to/entry` 在主 checkout 里确认被忽略状态；被跟踪或未被忽略的路径不符合 YAML 共享或 include 复制的条件。
1. 检查目标是否已存在，以及复制预算警告。缺失的共享目录被跳过且无警告；并非每个被跳过的字段/路径都有可见错误。没有警告不等于被接受。

创建流程见 [Worktrees](/model/worktrees#共享目录与-gitignored-文件)，仓库偏好见 [Settings](/settings#repository)。
