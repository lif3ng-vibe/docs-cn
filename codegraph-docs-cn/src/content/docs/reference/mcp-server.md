---
title: MCP 服务器
description: CodeGraph 通过 MCP 向 AI 智能体暴露的工具。
---

CodeGraph 以[模型上下文协议](https://modelcontextprotocol.io/)（MCP）服务器的形式运行。安装器配置过的智能体会自动启动它——你无需手动运行：

```bash
codegraph serve --mcp
```

服务器会以显示名 CodeGraph 与它的 logo 自报家门，因此会展示这些信息的智能体或编辑器（如 Codex 应用）能按名字与 logo 列出它。

只要存在 `.codegraph/` 索引，智能体就能获得下文的工具。在自身**没有**索引的工作区里它也会被列出：调用可以用 `projectPath` 参数点名任何已索引的项目——比如 monorepo 里的某个服务；对尚未索引的项目，CodeGraph 会告诉智能体照常用它内置的工具继续工作。是否建立索引仍由你决定。

## 默认只有一个工具：`codegraph_explore`

默认情况下，服务器只暴露**一个工具**：`codegraph_explore`。它与 `Read` 等价：给它一个自然语言问题，或一串符号名与文件名，它就会按文件分组返回相关符号的**带行号原文源码**——与 `Read` 工具给你的形式一致——外加这些符号之间的调用路径（包括回调、React 重渲染、JSX 子组件等 grep 追踪不到的动态派发跳转），以及一份说明哪些代码依赖它们的影响半径摘要。单次调用通常就能回答整个问题。

只点到一个符号的提问——比如「谁调用了 `toValidURL`？」或「`MAX_RETRIES` 是什么？」——会得到只关于该符号的回答：它的源码，然后是每一处用到它的代码行，每行都附上它所在的函数与该行原文，用到它的测试则单独列出。回答的长度与该符号的使用量相当，而不会被那些只是与名字共享字词的文件撑大——小问题保持小巧，也不用再事后补搜。

当提问点出索引从未见过的东西——一个按代码方式书写的名字，如 `ChangelogParser` 或 `build_report`——回答会把这些名字列在代码之前的顶部，并指向 `codegraph status`，以及 CodeGraph 默认跳过的文件夹[如何被纳入](/getting-started/configuration/#排除或纳入更多)。以中文、日文或韩文书写的代码同样能被找到，调用路径也会跟着走。

只暴露一个强力工具是有意为之。对智能体行为的实测表明，一个瞄准问题的工具比一排更窄的工具更能把智能体径直引向答案——误选更少——而且无论在回答问题时还是编辑代码时，智能体都会用到它。

## 其余工具

另外还有七个工具，全部保持完整功能，但**默认不予列出**——它们返回的一切都已经内联出现在 `codegraph_explore` 的响应里（它的影响半径部分、关系图、符号本体及其被调用项列表）：

| 工具 | 用途 |
|---|---|
| `codegraph_node` | 某个符号的源码及其调用方/被调用项链路，或带行号读取整个文件（与 `Read` 等价）。对有歧义的名称，返回每一个重载的本体。 |
| `codegraph_search` | 在整个代码库中按名称查找符号（仅返回位置） |
| `codegraph_callers` | 查找谁调用了某个函数：每个调用方都列出它发起调用的每一行；调用自身的函数也会列出并如实标记 |
| `codegraph_callees` | 查找某个函数调用了什么 |
| `codegraph_impact` | 分析修改某个符号会影响哪些代码 |
| `codegraph_files` | 获取已索引的文件结构（比扫描文件系统更快）。`format: "package"` 按点名的最近 `package.json` 或 `composer.json` 给文件分组，monorepo 因此拆分成各个 workspace |
| `codegraph_status` | 检查索引健康状况与统计信息，包括构建索引的 CodeGraph 版本与当前运行的版本 |

接受符号名的这些工具也接受限定名（如 `Format.Price`）或带包名的写法（如 `gin.Context.Next`），且只回答按该写法拼写的那个符号——`Format.Price` 不会把 `LegacyFormat.Price` 带进来。

通过 `CODEGRAPH_MCP_TOOLS` 环境变量可重新启用其中任何一个——它是一个逗号分隔的短名称允许列表，会整体替换默认值：

```bash
CODEGRAPH_MCP_TOOLS=explore,node,search,callers
```

每个工具在 CLI 中也都有对应命令（`codegraph node` / `query` / `callers` / `callees` / `impact` / `files` / `status`），供脚本和不通过 MCP 接入的智能体外壳使用。

## 当索引早于 CodeGraph

升级 CodeGraph 之后，旧引擎构建的索引会错过新引擎才能发现的内容。对这类项目，你的智能体得到的第一个回答（每个会话一次）会以一条警告开头，报出构建索引的版本与当前运行的版本，并说明可以用 `codegraph index` 重建。`codegraph_status` 每次都会展示这两个版本，以及是否建议重新索引。见[索引一个项目](/guides/indexing/#升级之后)。

## 服务器选项

在你智能体的 MCP 配置里，把这些加到 `serve --mcp` 之后的参数中：

- `--no-telemetry` 让该服务器不发送使用遥测——与为它设置 `CODEGRAPH_TELEMETRY=0` 效果相同，共享的 MCP 配置因此无需环境变量即可选择退出。
- `--no-watch` 关闭文件监听器，索引不再随你的编辑同步。它面向 WSL2 的 `/mnt` 盘这类慢速文件系统。

## 敏感文件夹

服务器绝不会把敏感文件夹——如 `~/.ssh`、`/etc` 或 `C:\Windows`——当作项目使用。无论路径以何种方式到达：经由链接或 junction、大小写不同、以 `\\?\` 路径、或作为其中某个缺失的文件夹出现，点名胜出这类文件夹的工具调用都会被拒绝。服务器也不会把它当作会话的默认项目——无论它来自智能体的工作区、服务器启动时所在的文件夹，还是 `--path`。

## 智能体应当如何使用

CodeGraph 本身*就是*现成的搜索索引。无论是“X 是怎么工作的？”这类问题、架构、某个流程（“X 如何到达 Y”），还是“X 在哪里”——包括编辑代码的时候——智能体都应该用 `codegraph_explore` 得出答案后就此打住，通常**零次文件读取**，而不是用 `grep` + `Read` 重新推导一遍。直接用 CodeGraph 回答只需一到数次调用；grep/读取式的探索则要几十次。

MCP 服务器会在 MCP `initialize` 响应中自动把这份指引下发给主智能体。由于子智能体和不通过 MCP 接入的智能体外壳永远看不到该响应，安装器还会在每个智能体的指令文件里写入一小段由标记围起来的区块，指向对应的 CLI 命令 `codegraph explore`。
