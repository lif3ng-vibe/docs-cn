---
title: CLI
description: CodeGraph 的每一条命令及其支持的标志。
---

```bash
codegraph                         # 运行交互式安装器
codegraph install                 # 运行安装器（显式调用）
codegraph uninstall               # 从你的智能体和 CLI 本身移除 CodeGraph（--keep-cli 保留 CLI）
codegraph init [path]             # 初始化项目并构建其图谱（--local-only）
codegraph uninit [path]           # 从项目中移除 CodeGraph（--force 可跳过确认）
codegraph index [path]            # 从零全量重建索引（--quiet、--verbose、--force）
codegraph sync [path]             # 增量更新（--quiet）
codegraph status [path]           # 显示统计信息（--json、--strict）
codegraph ui [path]               # 打开浏览器查看器（尚未发布——见下文）
codegraph unlock [path]           # 移除阻塞索引的过期锁文件
codegraph query <search>          # 搜索符号（--kind、--limit、--json）
codegraph explore <query>         # 一次性返回相关符号的源码与调用路径（输出与 codegraph_explore MCP 工具相同）
codegraph context <task>          # 为一项任务给出相关符号、关系与代码（--format、--max-nodes、--no-code）
codegraph node <symbol|file>      # 某个符号的源码及调用方，或带行号读取文件（输出与 codegraph_node 相同）
codegraph files                   # 显示文件结构（--format、--filter、--pattern、--tests、--no-tests、--max-depth、--json）
codegraph callers <symbol>        # 查找谁调用了某个函数/方法（--file、--limit、--json）
codegraph callees <symbol>        # 查找某个函数/方法调用了什么（--file、--limit、--json）
codegraph impact <symbol>         # 分析修改某个符号会影响哪些代码（--file、--depth、--json）
codegraph implementations <name>  # 列出实现或扩展某个 trait、接口或类的类型（--file、--depth、--json）
codegraph affected [files...]     # 找出受变更影响的测试文件（见下文）
codegraph cycles [path]           # 列出文件之间的循环导入（--json）；存在环时以退出码 1 结束
codegraph daemon                  # 管理后台守护进程——选择一个来停止（别名：daemons）
codegraph telemetry [on|off]      # 查看或更改匿名使用遥测
codegraph upgrade [version]       # 更新到最新发布版本（--check、--force）
codegraph version                 # 打印已安装的版本（也可用 -v、--version）
codegraph help [command]          # 显示帮助，也可只针对单个命令
```

读取索引的命令以 `[path]` 指定项目；没有 `[path]` 形态的命令则用 `--path`（`-p`）。两者都不给时，使用你所在目录及其上层中最近的已索引项目。

MCP 服务器（`codegraph serve --mcp`）由你的智能体自动启动——你无需手动运行。在智能体的 MCP 配置里给它的参数加上 `--no-telemetry`，即可关闭该服务器的使用遥测。参见 [MCP 服务器](/reference/mcp-server/#服务器选项)。

## init、index 与 sync

`codegraph init` 会创建本地 `.codegraph/` 目录，**并**在同一步完成全量图谱的构建。（旧的 `-i`/`--index` 标志现在是无操作，保留它只是为了不让现有脚本失效。）此后文件监听器会自动保持图谱最新——`index`（从零全量重建）与 `sync`（增量更新）只在监听器被禁用，或你在智能体会话之外编写脚本操作索引时才用得到。升级之后，请运行 `codegraph index` 以吃进新引擎的改进（见[升级之后](/guides/indexing/#升级之后)）。

`init` 或 `index` 上的 `--force` 只用于位于你的主目录或文件系统根的项目——其他位置 CodeGraph 一律拒绝；普通的 `codegraph index` 本来就是从零重建。

`.codegraph/` 里带一个 `.gitignore`，它把索引挡在 git 之外，而它自身则是打算提交进仓库的——这条规则因此能与团队共享。如果你只是自己用 CodeGraph，`codegraph init --local-only` 会让这个文件把自身也忽略掉，`git status` 里就什么都不显示。它也能用于已初始化的项目，且不会重新索引。你编辑过或已提交的 `.gitignore` 保持原样不动。

## status

`codegraph status` 展示索引里有什么，包括每种语言各有多少文件。当某个语言只有一部分文件解析出符号时，它的那一行会说明有多少：

```text
Files by Language:
  typescript      1,204
  python          500  (420 with symbols)
```

空文件与桩代码解释了大部分缺口。某个语言的文件一个符号都没解析出来时，会收到一条警告并点名这些文件——因为这也是解析器坏了时的样子。按文件层面跟踪的格式（如 YAML）从不显示计数。

`codegraph status --strict` 在索引未完成、未跟上最新，或有语言本应解析出符号却没有时，以退出码 1 结束——打包与 CI 因此可以拿它当门禁。脏工作树算未跟上最新；单个文件解析失败不会让它失败。用 `--json` 时，同样的计数在 `filesByLanguage`、`parsedFilesByLanguage` 与 `unparsedLanguages` 里。

status 还会点名符号缺失的已索引文件（最多三个）并附上对策：存储时没带上符号的文件由 `codegraph sync` 重新索引；无法解析的文件，`codegraph files --json` 会展示错误。`--json` 把两者计入 `index.filesNeedingReindex` 与 `index.filesWithParseErrors`。

当 `codegraph index` 正在另一个进程里重建项目时，status 会说明这一点，且其数字只是重建过程的快照（`--json` 里是 `rebuildInProgress`）。运行 status 或其他任何只读索引的命令，都不会打扰重建。

当索引出自旧版 CodeGraph 引擎时，status 会报出构建它的版本，并提示你运行 `codegraph index`。用 `--json` 时，`index.builtWithVersion` 是构建索引的版本，`version` 是你正在运行的版本。

## 查询命令

`query`、`callers`、`callees`、`impact` 和 `implementations` 都接受 `--json`，以输出机器可读的结果。

```bash
codegraph query UserService --kind class --limit 10
codegraph callers handleRequest --json
codegraph impact AuthMiddleware --depth 3
```

`explore` 和 `node` 是 MCP 工具 `codegraph_explore` 与 `codegraph_node` 的 CLI 形态——输出相同——让子智能体和不通过 MCP 接入的智能体外壳也能在 shell 里访问图谱。

### 为符号命名

`callers`、`callees`、`impact`、`implementations` 和 `node` 接受你的代码书写名字的方式：裸名、限定名（如 `Format.Price` 或 `Format::Price`），或带包名的名字（如 `gin.Context.Next`）。限定名只回答按该写法拼写的那一个符号——`Format.Price` 不会把 `LegacyFormat.Price` 带进来。当名字仍匹配多个定义时，每个定义各得一份答案；`--file` 可用文件路径或路径末尾把它们收窄到某一个文件里的那个。

### callers 与 impact

`callers` 在调用方发起调用的每一行列出它；调用自身的函数也会列出，并标记 `(calls itself)`。用 `--json` 时，每个调用方都带 `lines` 与 `recursive` 标志。

```text
$ codegraph callers Format.Price

Callers of "Format.Price" (1):

method Format::Price (typescript) — src/format.ts:2
function    report
  src/format.ts:15, 16
```

在被引用极多的符号上，`impact` 会在安全上限处停下，并说明答案被截断（`--json` 里是 `"truncated": true`）。用 `--file` 或更小的 `--depth` 收窄它。

答案中的文件若在最后一次索引之后于磁盘上被改动，`callers`、`callees` 与 `impact` 会给出警告——行号可能有偏差——并提示运行 `codegraph sync`。用 `--json` 时警告走 stderr，输出保持可解析，答案则在 `changedOnDisk` 下列出这些文件。

### files

`codegraph files --format package` 按拥有文件的包列出文件：每个文件上方最近的、点名的 `package.json` 或 `composer.json`。monorepo 无需任何配置就能拆分成各个 workspace 成员，无人认领的文件自成一节。其他格式是 `tree`（默认）、`flat` 与 `grouped`（按语言）。

`--tests` 只列测试文件，`--no-tests` 把它们排除。用 `--json` 时，每个文件带 `path`、`isTest`、`language`、`nodeCount`、`size` 与 `errors`——索引为它记录的问题，比如解析错误。文件确属测试时，`codegraph node --file` 会在头部标注 `test file`。

## implementations

列出实现或扩展某个 trait、接口或类的类型，每个都带文件与行号，属于测试代码的旁边标注 `[test]`。`--depth` 沿子类的子类向下追，最多 6 层；默认值 1 只列直接实现者。

```text
$ codegraph implementations Shape --depth 2

Implementations of interface Shape (typescript) — src/shapes.ts:1 — 2 direct, 3 within 2 levels:

  class     Circle  implements  src/shapes.ts:5
  class     Square  implements  src/shapes.ts:10
    class     RoundedSquare  extends Square  src/shapes.ts:15
```

特别庞大的层级会被截断，并注明还有更多。`--json` 给出同一份列表，每项带 `relation`、`depth` 与 `test`。

## context

`codegraph context <task>` 为一段用文字描述的任务构建上下文：相关符号、它们之间的关系与它们的代码，输出 markdown，或用 `--format json` 输出 JSON。`--max-nodes <n>` 限制收录的符号数量，`--no-code` 不带代码。它是库中 `buildContext` 的 CLI 形态，面向脚本与集成；想亲自探索代码，请从 `codegraph explore` 开始。

## affected

沿导入依赖传递追踪，找出一组已变更的源文件会波及哪些测试文件。它会在进程边界处停下（一次 HTTP 调用、一个队列或一个事件）——另一侧的测试会 mock 掉这道边界：Spring 控制器的变更，不会选中调用它的 Angular 应用的 spec。`--cross-tier` 会让它把这些链接也走一遍。`--filter` 用一个与完整路径匹配的 glob 取代内置测试判定，所以 `tests/**/*.py` 也会收录直接位于 `tests/` 下的文件。各选项与 CI 示例见 [CI 中的受影响测试](/guides/affected-tests/)。

## cycles

列出循环导入：彼此直接或经由他人相互导入的一组文件。每个组连同其全部文件只报告一次，最小的组在前；`--json` 打印完整列表。

```bash
codegraph cycles                 # the project you're standing in
codegraph cycles --json          # { "count": 2, "cycles": [["src/a.ts", "src/b.ts"], ...] }
codegraph cycles || exit 1       # as a pre-commit or CI check
```

存在环时以退出码 1 结束，没有环则为 0。只有 import 语句才算数，仅类型的导入也在内。只是彼此调用的两个文件——比如同一个 Go 包的文件们——不构成循环导入。

## ui

:::note[尚未发布]
查看器还没有随任何 CodeGraph 发布版推出：`codegraph ui` 将在即将到来的版本中亮相。本页提前描述它。
:::

`codegraph ui` 为你已经索引过的项目打开[浏览器查看器](/guides/viewer/)：左侧是调用方，中间是符号源码，右侧是它调用的符号，对齐到发起调用的那一行的高度。

```bash
codegraph ui                     # the project you're standing in
codegraph ui ~/code/my-app       # a project indexed elsewhere
codegraph ui --port 8080         # pin a port (fails if it's taken)
codegraph ui --no-open           # just print the URL (headless boxes, SSH)
codegraph ui --read-only         # refuse every write, including saved trails
```

不给 `--port` 时取 4747，被占则顺延到下一个空闲端口。`CODEGRAPH_BROWSER=<command>` 指定用哪个浏览器打开；`CODEGRAPH_BROWSER=none` 则从不打开。`codegraph web` 是别名。

查看器只监听 `127.0.0.1`：它打开的是已存在的索引，从不创建索引，从不改动你的图谱或你的任何一行代码，也不向任何地方发送任何东西。它唯一会写的，是你要求它保存的足迹，位于 `.codegraph/ui/trails/` 之下；`--read-only` 连这个也拒绝。
