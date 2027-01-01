---
title: "ai-memory 是什么？"
description: "给 AI 编码智能体的长期记忆——跨 CLI 共享、git 版本化的 markdown wiki。"
source: "https://github.com/akitaonrails/ai-memory"
---

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="/logo-dark.png">
    <img alt="ai-memory" src="/logo-light.png" width="480">
  </picture>
</p>

> 给 AI 编码智能体的长期记忆。任务中途退出 Claude Code，
> 在同一目录启动 OpenAI Codex，无需重新解释架构、失败的尝试或悬而未决的问题，直接继续。

**网站：[aimemory.sh](https://aimemory.sh)**

[![Website](https://img.shields.io/badge/website-aimemory.sh-blue)](https://aimemory.sh)
[![Release](https://img.shields.io/github/v/release/akitaonrails/ai-memory)](https://github.com/akitaonrails/ai-memory/releases/latest)
[![Rust](https://img.shields.io/badge/rust-1.95+-blue)](https://github.com/akitaonrails/ai-memory/blob/main/rust-toolchain.toml)
[![License](https://img.shields.io/badge/license-MIT-blue)](https://github.com/akitaonrails/ai-memory/blob/main/LICENSE)

## 为什么是 ai-memory

你的编码智能体多半已经有记忆功能了。Claude Code 会自己记笔记，Cursor 也记得住一些东西，每个平台都在加更多。它们有同样的限制：笔记只存在一台机器上、只属于一个智能体，一旦你换工具或把工作交给队友，就从视野里消失。

ai-memory 移除这些限制。

- **它跨智能体跟着你。** 二十多个智能体外壳（harness）——Claude Code、Codex、Cursor、Gemini CLI、OpenCode、Grok、Devin、Kimi、Kiro 等——写进同一份共享记忆。任务中途退出 Claude Code，在同一目录打开 Codex，下一个智能体会拿到一份交接（handoff），写明你上次做到哪、什么失败了、什么还悬着。交接是一个带类型的协议：每份交接都有属主，且只被认领一次（claim-once）。
- **它能携带整个会话，而不只是摘要。** 用 `ai-memory run` 启动智能体：退出 Claude Code，跑 `ai-memory run codex`，Codex 拿到共享的工作流（workstream），外加 Claude 可见原生历史的一份私有、临时的本地投影（projection），补足有界启动包省略掉的精确细节。远程服务器只收到外壳与会话标识，从不收到本地转录路径或正文。直接启动外壳的行为与从前完全一致。
- **它跨项目跟着你。** 一份关于你惯常工作方式的小画像（profile）——包管理器、测试布局、架构习惯——在会话开始时送达每个新仓库，你不必再反复自我介绍。它作为默认值排在每个仓库的规则文件之下。单用户默认开启；共享服务器上则为选择启用且按人私有。见[跨项目画像](/cross-project-profile/)。
- **它跨机器跟着你。** 记忆住在你运行的一台服务器里——同一台笔记本、一台家庭实验室（homelab）机器或任何别处——于是你在台式机上放下的项目，就是你在笔记本上续起的项目，带着同样的知识与同样悬而未决的问题。
- **它为团队工作。** 把所有人指到同一台服务器，一个人会话学到的东西，所有人的智能体都能检索。知识按项目共享；个人交接保持个人。多用户认证、按人归因与审计日志都是内置的，不是付费档位。
- **你的记忆就是朴素的 markdown。** 事实源是一个 git 仓库里的普通 `.md` 文件 wiki：可以 `grep`、可以用 Obsidian 打开、可以手工编辑、可以用 `rsync` 备份。数据库是一个派生索引，随时可以从文件重建。没有要照看的向量存储，也没有锁在二进制大块里的内容。
- **它无声地捕获工作本身。** 生命周期钩子（lifecycle hook）记录发生了什么（提示词、工具调用、会话边界），在任何存储之前于一个带类型的隐私边界上净化，服务器再把它整编（consolidation）成可读页面。你不必开口让它记住任何东西。默认路径**零 LLM 调用**：捕获、检索与交接都不需要 API key。
- **它不用 LLM 也能让记忆老化。** 记忆按你可逐层级（tier）调整的节奏衰减，而用过的记忆衰减得*更慢*：打开一页、检索它、或经链接到达它都算使用。情节性（episodic）笔记变冷之后，可以压缩成其耐久事实（文件路径、错误码、决策）而不是被丢弃。近似重复的合并为一条，疑似矛盾的被打上标记，全程**零 API 调用**。没有任何东西被硬删除：原件留在 git 与版本链里（`restore-page` 能取回）。按访问加权的留存永远开启，因为它只会把记忆留得*更久*。会改写或丢弃内容的部分（压缩、去重、逐层级曲线）默认关闭，等你打开。
- **它还能「做梦」（dream），如果你允许。** 配置了 LLM 时，一个选择启用的后台过程在你空闲时把整簇冷笔记改写成单页连贯内容，你一回到工作就取消。它从不删除来源（合并前的版本仍可到达），默认关闭，且必须先通过召回评测（recall eval）才可能成为默认行为。除非你要求更多，上面那条零 LLM 路径就是实际运行的路径。
- **它对自己很诚实。** 它以单个自包含二进制交付。清理（purge）命令会确切说明「删除」意味着什么。写入上限（约 700 次/秒）是实测的，不是猜的。一份审计日志记录每一次变更。

## 工作原理

```
capture ──▶ consolidate ──▶ recall ──▶ handoff
 hooks        session-end      search     next agent,
 observe      summaries as     + brief    any harness
 silently     wiki pages       injection
```

智能体在你工作时经生命周期钩子发出净化后的观察。会话结束时，观察变成项目 wiki 里连贯的 markdown 页面（可选由 LLM 撰写；没有 LLM 也很好用）。下一个会话，在任何机器上的任何智能体里，都会拿到一份有界简报，并能检索一切：全文、实体、链接与（可选的）向量，融合成一个排名。跨智能体交接明确地传递接力棒。

完整设计——包括保障多用户与多会话使用安全的不变量——见[架构](/architecture/)。

可选的[服务端渲染管理控制台](/management-ui/)提供用户管理、会话检视与删除，以及个人 MCP API key。用 `--features management-ui` 构建，并以 `serve --transport http --enable-management-ui` 启动；编译期与运行期两次选择启用都缺一不可。

## 支持矩阵

下表每一行都是一项第一方集成（MCP 注册、生命周期钩子，或两者兼有），由 CI 检查。带逐智能体说明与注意事项的完整矩阵见[支持矩阵](/support-matrix/)。

| 领域 | 状态 |
|---|---|
| Linux | 支持 |
| NixOS 模块 | 支持 |
| macOS | 支持 |
| Windows（WSL2） | 支持 |
| 原生 Windows | 实验性 |
| Android（Termux） | 实验性 |
| Claude Code | 支持 |
| Codex | 支持 |
| Command Code | 支持 |
| Devin CLI | 支持 |
| OpenCode（V1/V2 自动检测；保留旧版强制 V2 别名） | 支持 |
| Cursor | 支持 |
| Gemini CLI | 支持 |
| Oh My Pi / OMP | 支持 |
| Pi | 支持 |
| Crush | 仅托管 |
| 托管工作流 | 选择启用 |
| Claude Desktop | 仅 MCP |
| OpenClaw | 支持 |
| Antigravity CLI | 支持 |
| Grok Build CLI | 支持 |
| Swival CLI | 仅 MCP |
| Zero | 支持 |
| ZCode | 支持 |
| Kimi Code | 支持 |
| Kiro CLI | 支持 |
| Pool | 仅钩子 |
| GitHub Copilot CLI | 支持 |
| Factory Droid | 支持 |
| Meta Muse Code | 支持 |
| CodeBuddy Code | 仅钩子 |
| WorkBuddy | 支持 |
| IBM Bob | 支持 |
| Qwen Code | 支持 |
| Qoder | 支持 |
| MiniMax Code | 支持 |
| Junie CLI | 支持 |
| VS Code Copilot | 仅 MCP |
| Zed | 仅 MCP |
| DeepSeek Harness（DSH） | 钩子 + MCP |
| Cline CLI | 钩子 + MCP |
| FreeBuff | 仅 MCP |
| Prime Agent | 仅 MCP |
| Hermes Agent | 支持 |
| GrizzyBot | 支持 |
| LLM/认证提供方 | 支持 |
| 嵌入提供方 | 支持 |

## 从其他工具迁移而来？

多数智能体记忆工具只为优化一件事：每回合抽取原子事实、时序知识图谱、智能体可编辑的记忆操作系统（memory OS），或托管上下文 API。ai-memory 则围绕**作为事实源的 git 版本化 markdown wiki** 构建，检索用一个派生索引。它从生命周期钩子自动捕获，跨智能体、机器与人共享，默认**零 LLM 调用**即可工作。这张表展示每样工具的哪些东西被继承、你能额外得到什么：

| 迁自…… | 相似之处 | 你额外得到 |
|---|---|---|
| **Mem0 / 事实抽取器**（LangMem） | 每回合自动捕获 | 记忆编译成归你所有、可编辑的可读**页面**，而不是不透明的事实行；检索融合 FTS + 实体 + 图（+ 本地向量），无需云 API key |
| **Zep / Graphiti**（时序知识图谱） | 时序推理、带类型的关系 | 双时态精简版（bi-temporal-lite，`as_of`、按版本过滤的检索）与带类型的边（typed edges），不必立起一个图数据库，全部在一个二进制里 |
| **mcp-memory-service**（事实行，SQLite） | SQLite + 本地嵌入向量、钩子捕获、带类型的边、诚实的数据、逐层级衰减曲线、抽取式压缩、DBSCAN 冷簇去重、访问强化与矛盾标记 | 人类可编辑的 markdown **页面**取代事实行；跨智能体认领一次的交接；同一套老化机制，默认**零 LLM、可逆**（取代而非删除 + `restore-page`），且**默认关闭** |
| **basic-memory**（文件优先的 markdown） | 落盘 markdown 作为事实源 | 自动生命周期捕获，其上叠加派生的 FTS/实体/图索引；跨智能体交接；内建多用户共享 |
| **Claude Code 内置记忆** | 「记住我的项目」的便利、零配置 | 跨机器与跨智能体同步、可检索、可团队使用，并捕获工具生命周期——不像每仓库一份机器本地的 `MEMORY.md` 索引 |
| **Hindsight / OpenViking**（LLM 或 VLM 在环） | 活页面／文档记忆，带后台整编循环、信念强度（belief-strength）置信度，以及选择启用的 LLM 冷簇「做梦」改写 | 一个自包含二进制，默认零 LLM 运行，记忆保存在作为事实源（而非镜像）的 markdown 文件里；认领一次的交接；做梦/信念功能**选择启用、默认关闭、从不删除来源**（对照强制性的 LLM 循环） |
| **Supermemory / LiquidLM**（托管记忆 API） | 自动摄取的托管第二大脑 | 归你所有的 git 版本化 markdown、无强制的 API 开销、离线可用、按项目的团队共享；ai-memory 记的是*这个仓库*，不是通用储藏库 |

对以上所有这些，ai-memory 给你的是：归你所有的文件（git 版本化 markdown）、零 LLM 默认、单一自包含二进制、跨智能体/机器/团队共享、自动生命周期捕获，以及带类型、认领一次的交接。选择启用的功能（LLM 整编、向量检索、「做梦」整编过程、排名中的信念强度）保持选择启用；零 LLM 的老化路径（逐层级衰减、抽取式压缩、去重、矛盾标记、按访问加权的留存）完全不需要 API key。

**站在巨人的肩膀上：** [Karpathy LLM Wiki](https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f)（编译而非检索）、[agentmemory](https://github.com/rohitg00/agentmemory)（面向编码智能体的钩子捕获）、[basic-memory](https://github.com/basicmachines-co/basic-memory)（落盘 markdown 事实源）、[cognee](https://github.com/topoteretes/cognee)（管线组合与三元组嵌入）、[Hermes Agent](https://github.com/NousResearch/hermes-agent)（自我改进循环）与 [A-MEM](https://arxiv.org/abs/2502.12110)（卡片盒（Zettelkasten）式原子笔记）。

完整对比——每种方法各在何处占优、ai-memory 有何不同、以及已发布的基准测试——见 [ai-memory 与同类工具对比](/comparison/)。

## 快速开始

### Linux 与 macOS（两条命令，无需 root）

```bash
curl -fsSL https://github.com/akitaonrails/ai-memory/releases/latest/download/install.sh | sh
ai-memory setup
```

`install.sh` 下载适合你的操作系统与 CPU 的发布，对照发布页公布的 SHA-256 校验和核验（不匹配就拒绝安装），并把 `~/.local/bin/ai-memory` 链接好。`ai-memory setup` 随后创建数据目录，把 bearer token 放进仅属主可读的文件，启动逐用户服务（systemd `--user` 或 launchd LaunchAgent），并为它找到的每个智能体（或你用 `--agent` 点名的那些）接好 MCP、钩子与智能体技能（Agent Skills）。它会先展示计划、说明在每个位置找到了哪个智能体，然后先询问：回答 `y`，或输入要接线的智能体编号。`--plan` 只打印计划、不做任何改动，`--web` 把计划显示成浏览器里的一页并应用你在那里勾选的智能体，`--yes` 跳过询问，重复运行不做任何改动。之后重启你的智能体，问其中一个 "What do you remember about this project?"，看它经 ai-memory 回答。细节、环境变量与运行前如何核验脚本见[安装指南的一键原生安装一节](/install/#一键原生安装installsh--ai-memory-setup)。由 AI 智能体替你安装时，它可以遵循 [INSTALL_FOR_AGENTS.md](https://github.com/akitaonrails/ai-memory/blob/main/INSTALL_FOR_AGENTS.md)。

Claude Code 与 Codex 用户也可以改为把智能体接线成市场插件（二进制仍按上面安装）：

```bash
claude plugin marketplace add akitaonrails/ai-memory && claude plugin install ai-memory@ai-memory
codex plugin marketplace add akitaonrails/ai-memory && codex plugin add ai-memory@ai-memory
```

之后 Codex 会要你在 `/hooks` 里信任这些钩子。见[安装指南的插件市场一节](/install/#插件市场)。

### Windows（两条命令，无需管理员）

在 PowerShell 里：

```powershell
irm https://github.com/akitaonrails/ai-memory/releases/latest/download/install.ps1 | iex
ai-memory setup
```

`install.ps1` 对照公布的 SHA-256 校验和核验发布 zip，解压到 `%LOCALAPPDATA%\Programs\ai-memory` 并把该目录加进你的用户 `PATH`。`ai-memory setup` 接着做它在 Linux 与 macOS 上做的事，只是用一条登录项代替服务：你登录时服务器随之启动，没有控制台窗口，失败时自动重启。细节与其他 Windows 安装方式（WSL2、Docker Desktop、真正的 Windows 服务）见 [Windows 支持](/windows/)。

用 [Scoop](https://scoop.sh) 的话：

```powershell
scoop bucket add akitaonrails https://github.com/akitaonrails/scoop-bucket
scoop install ai-memory
ai-memory setup
```

用 `scoop update ai-memory` 更新。

### Arch Linux（AUR）

原生 Arch 安装用 AUR 包。它们安装 `/usr/bin/ai-memory`、打包的钩子源码，以及系统级与用户级 systemd 单元。

```bash
yay -S ai-memory-bin    # 预构建的 Linux x86_64/aarch64 二进制
yay -S ai-memory        # 从源码构建
ai-memory setup         # 数据目录、用户服务、智能体、自检
```

### Homebrew（macOS 与 Linux）

这个 tap 在 macOS 与 Linux 上安装预构建二进制及其钩子源码，包括 Bazzite 或 Fedora Silverblue 这类以 Homebrew 为常用装工具方式的原子化发行版：

```bash
brew install akitaonrails/tap/ai-memory
ai-memory setup         # 数据目录、用户服务、智能体、自检
```

`ai-memory setup` 与 `brew services start ai-memory` 二选一，不要都用。细节见[安装指南的 Homebrew 一节](/install/#homebrewmacos-与-linux)。

### Fedora（RPM）

从[最新发布](https://github.com/akitaonrails/ai-memory/releases/latest)下载 `x86_64` 或 `aarch64` 的 RPM，然后安装：

```bash
sudo dnf install ./ai-memory-*.rpm
```

单用户工作站上，`ai-memory setup` 随后包办其余，与上面两条命令的路径一样：数据目录与 token、一个用户服务、它找到的智能体，以及一次自检。

```bash
ai-memory setup
```

系统服务安装经打包单元使用 `/var/lib/ai-memory` 与 `/etc/ai-memory/`。完整的用户服务、系统服务、认证与提供方设置见[安装指南的 Arch Linux 一节](/install/#arch-linux-原生包aur)。

### macOS（菜单栏应用）

一个自包含的 `.app`：捆绑原生 `ai-memory` 二进制与 `hooks/` 目录树，启动既有的 LaunchAgent，并从菜单栏打开 `/web`、`ai-memory status` 与 `config.toml`。wiki、SQLite、配置与模型都留在 `~/Library/Application Support/ai-memory`，所以替换应用只是一次更新，不会重写那棵目录树。

需要 Rust 工具链与 Xcode / Swift 6（与源码构建相同）：

```bash
git clone https://github.com/akitaonrails/ai-memory
cd ai-memory
./companions/ai-memory-macos/build.sh
open "companions/ai-memory-macos/dist/AI Memory.app"
```

把 **AI Memory.app** 拖进 `/Applications`，然后从菜单栏附加项（menu extra，无 Dock 图标）点 **Install & Start Server**。应用读取 `init` 写进其数据目录的 bearer token，所以状态项会自己变绿。然后用捆绑的二进制接线你的智能体；`--no-service` 让应用自己的 LaunchAgent 负责：

```bash
BIN="/Applications/AI Memory.app/Contents/Resources/runtime/ai-memory"
"$BIN" setup --no-service
```

预构建 tarball 与不用应用的 launchd 路径见 [macOS 支持](/macos/)。伴随项目细节见 [companions/ai-memory-macos](https://github.com/akitaonrails/ai-memory/tree/main/companions/ai-memory-macos)。

### Docker

你需要：Docker 或 Podman + [支持矩阵](/#支持矩阵)里的任一智能体 CLI，或任何其他会说 MCP 的东西。

发布的 Docker 镜像含 `linux/amd64` 与 `linux/arm64` 变体，所以 Apple Silicon Mac 与 ARM64 Linux 宿主可以直接拉 `akitaonrails/ai-memory`，无需 `--platform linux/amd64` 模拟。

下面的 Docker 快速开始**不带认证**：容器从不运行 `init`，所以启动时没有 token。服务器只绑环回，机器之外的东西够不到它，但本机进程与浏览器页面可以。运行 `ai-memory init` 的原生安装默认就带 bearer token；见下文[安全](/#安全)了解那条路径，以及如何在这里加 token。

```bash
# 1. 安装 ai-memory CLI 包装器（一个小的 shell 脚本，在容器里
#    运行二进制并挂载你的 $HOME）。宿主文件系统上只需要它。
mkdir -p ~/.local/bin
wrapper_tmp="$(mktemp -d)"
trap 'rm -rf "$wrapper_tmp"' EXIT
wrapper_base=https://github.com/akitaonrails/ai-memory/releases/latest/download/ai-memory-wrapper
curl -fsSL "$wrapper_base" -o "$wrapper_tmp/ai-memory-wrapper"
curl -fsSL "$wrapper_base.sha256" -o "$wrapper_tmp/ai-memory-wrapper.sha256"
expected="$(awk 'NR == 1 { print $1 }' "$wrapper_tmp/ai-memory-wrapper.sha256")"
if command -v sha256sum >/dev/null 2>&1; then
    actual="$(sha256sum "$wrapper_tmp/ai-memory-wrapper" | awk '{ print $1 }')"
else
    actual="$(shasum -a 256 "$wrapper_tmp/ai-memory-wrapper" | awk '{ print $1 }')"
fi
[ -n "$expected" ] && [ "$actual" = "$expected" ] || { echo "wrapper checksum mismatch" >&2; exit 1; }
install -m 0755 "$wrapper_tmp/ai-memory-wrapper" ~/.local/bin/ai-memory
rm -rf "$wrapper_tmp"
trap - EXIT
# 多数发行版自动把 ~/.local/bin 放进 PATH。若 `which
# ai-memory` 为空，把这句加进 ~/.bashrc / ~/.zshrc：
#     export PATH="$HOME/.local/bin:$PATH"

# 2. 起服务器。`--restart unless-stopped` 让它在 docker 守护进程
#    重启与开机时回来（前提是 docker 服务开机自启——多数发行版
#    是 `sudo systemctl enable docker`）。只绑环回
#    （`127.0.0.1:49374`），本机之外够不到。零 LLM 模式省略
#    LLM / EMBEDDING 两行——FTS5 检索无需任何 key 仍可用。
docker run -d --name ai-memory \
    --restart unless-stopped \
    -p 127.0.0.1:49374:49374 \
    -v ai-memory-data:/data \
    -e AI_MEMORY_LLM_PROVIDER=anthropic \
    -e ANTHROPIC_API_KEY=sk-ant-... \
    -e AI_MEMORY_EMBEDDING_PROVIDER=openai \
    -e OPENAI_API_KEY=sk-... \
    docker.io/akitaonrails/ai-memory:latest

# 3. 两条命令接好你的智能体 CLI。包装器负责挂载与各客户端
#    配置路径探测。要加智能体就用 `--agent codex`、
#    `--agent command-code`、`--agent devin`、`--agent opencode`、`--agent gemini-cli`、
#    `--agent grok`、`--agent kimi-code`、`--agent kiro-cli`、`--agent copilot-cli`、`--agent droid`、`--agent muse`、`--agent cline`、`--agent qwen-code`、`--agent qoder`、`--agent mcode`、`--agent junie`、`--agent omp`、
#    `--agent oh-my-pi`、`--client cursor`、
#    `--client gemini-cli`、`--client grok`、`--client kiro-cli`、
#    `--client cline`、`--client freebuff` 等重跑；
#    完整清单在安装指南。
ai-memory install-mcp   --client claude-code --apply
ai-memory install-hooks --agent  claude-code --apply
```

在 Linux 与 macOS 上，Docker 包装器经其校验过校验和的原生宿主客户端运行 `install-hooks`。全局选项可以放在命令之前，例如 `ai-memory --config /path/to/config.toml run codex`；原生客户端收到完整参数列表。因此安装出的钩子会在事件到达本地暂存（spool）或网络之前，强制执行客户端侧的捕获控制，如 `[capture] ignore_paths` 与允许清单模式。仅当你需要旧版 shell 兼容路径时才显式设 `AI_MEMORY_HOOK_PLATFORM=posix`；安装器会警告该路径无法强制执行 capture policy v1。

示例用 `docker`；在 Podman 宿主上把它换成 `podman`。未装 Docker 时包装器自动改用 Podman。两个引擎都在时，设 `AI_MEMORY_DOCKER=podman` 强制用 Podman。

到这里 Linux/macOS 上的安装就完成了。照常开一个 Claude Code 会话——每条提示词与每次工具调用现在都落进 ai-memory，你在这个项目里开的下一个会话将看到一份「你上次做到哪了」的交接。macOS 上不需要 Docker 时，推荐走原生二进制路径：用上面的[菜单栏应用](/#macos菜单栏应用)或一份[发布 tarball / launchd 代理](/macos/)。该路径之后的更新用 `ai-memory upgrade`（经校验和核验的 GitHub 发布替换 + 钩子刷新）；见[安装指南的保持最新一节](/install/#保持-ai-memory-最新)。同一条原生升级路径也覆盖可写前缀下的 Windows x86_64 zip 安装（见 [Windows 支持](/windows/) 的场景 C）。要把任何一种 2.x 安装升到 3.0？先读[升级到 3.0](/upgrading-to-3.0/)。

接另一个智能体是同样两条命令换个名字：`--client codex`、`--agent codex`，支持矩阵的每一行都如此。OpenCode 由宿主侧命令做版本检测；在容器里生成它的产物时，用 `setup-agent --agent opencode --opencode-dialect v1|v2 --to /tmp/unused`，因为容器无法检查宿主可执行文件。旧别名 `opencode2`、`opencode-v2` 与 `open-code2` 仍是给老脚本用的强制 V2 兼容拼写；新命令用 `opencode`。包含 Windows 与远程服务器的逐智能体完整指南在[安装指南](/install/)。

两个智能体同时在同一项目，或多名队友共用一台服务器，都开箱即用：「当前项目」指针默认按调用者隔离。可选的会话感知 Claude Code 桥与细节见 [auto-scope](/auto-scope/)。

**拿不准就用 `ai-memory run` 启动你的外壳。** 这是首选启动方式：第一次运行某个外壳时，若其 ai-memory 钩子 + MCP 缺失会自动安装（于是捕获与回忆无需一个单独的、可能被忘掉的 `install-hooks`/`install-mcp` 步骤）；它构造上就接好正确的项目作用域；并在共享记忆之上加跨外壳的*会话*连续性。一切都是幂等的，每个外壳与配置家目录只做一次。按名字启动可以在离线时继续，本地捕获进暂存（spool）；服务器恢复后跑 `ai-memory recover`。用显式项目 ID 或缓存的检出绑定的启动则要求服务器可达；传 `--require-server` 可让按名字启动也要求这一点。见[托管跨外壳工作流](/managed-workstreams/)。

```bash
ai-memory run claude
ai-memory run codex --yolo   # 同一工作流 + 本地 Claude 历史卷宗（dossier）
ai-memory run gemini         # Gemini CLI 托管工作流 + 只读转录导入
ai-memory run qwen           # Qwen Code 托管工作流 + 只读转录导入
ai-memory run --profile work claude  # 可复用的 config.toml 环境/账号预设
ai-memory continue           # 恢复最新的托管检出
# 上一个启动器死了留下租约（lease）时（仅限同一操作者）
ai-memory run --force-unlock codex
ai-memory resume             # 挑一个工作流；退出后回到选择器
ai-memory resume --search auth # 按名字找工作流（大小写不敏感）
ai-memory resume --all       # 在所有关联检出里挑选
```

`--force-unlock` 立即使所选工作流的活跃租约（lease）过期；仅当你确定上一个启动器已经不在时才用它。它不会杀死原生进程，也不能驱逐另一个已认证操作者的运行。完整安全契约见[托管跨外壳工作流](/managed-workstreams/)。

真正切换外壳时，当你说「继续」而有界便携包缺了某个细节，接收方的托管智能体会被告知查阅 `AI_MEMORY_PREVIOUS_SESSION_HISTORY`。该变量指向一份私有的临时 Markdown 投影，由前一个外壳经检出校验的只读适配器生成；托管子进程退出时文件即消失。它只存在于启动器所在的机器。这覆盖配额耗尽与其他突然退出——旧外壳来不及写交接的情形：刷新后的 ai-memory 路由还会告诉新智能体，当三个托管运行变量在场时，「continue」「resume」「接着上次的做」意味着先读那个文件。在另一台机器上切换仍能拿到服务器的便携台账（ledger）与交接，但读不到只存在于第一台机器上的原生转录。

没有托管启动器时，同样被切断的外壳根本不会留下交接，下一个可能捡到更旧的交接或会话页。当项目里最新捕获的工作在你另一个从未结束、且在那份工作之后没留交接的会话里时，下一次会话开始会带一行点名那个会话的通知。智能体随后用 `memory_read_session_observations` 读取其最新的提示词与工具结果。同一会话在 `memory_briefing` 的 `recent_sessions` 里排在首位，`memory_handoff_list` 把它标为 `newer_unended_session`。

在 `resume` 里，输入即检索，Up/Down 选择工作流，Left/Right 选择其外壳。Enter 启动所选；Escape 清空检索词，检索词为空时再按即取消（Ctrl-C 总是取消）。列表可滚动，并加载每个检出本地的页面；没有默认的工作流数量截断。仅当想限制匹配结果数时用 `--limit N`。来自其他仓库或 worktree 的工作流默认不列，除非传 `--all`——它列出每个关联检出（当前检出在前）；`continue` 仍可从任何地方恢复最新的关联检出。列表只读 Git 身份；显示选择器之前不扫描工作树。启动所选工作流时仍会捕获完整检查点。

自动接线默认开启；用 `ai-memory run --no-autowire` 或 `AI_MEMORY_RUN_AUTOWIRE=false` 退出。仍可以用 `install-hooks` / `install-mcp` 手工接线（例如对从不经 `ai-memory run` 启动的外壳）。

`ai-memory uninstall --apply` 移除 ai-memory 安装的一切，且只移除它安装的。它还会清除 `ai-memory run` 的自动接线记录，所以下一次托管启动会重新接线那个外壳；想让它保持未接线，就用 `--no-autowire` 启动或设 `AI_MEMORY_RUN_AUTOWIRE=false`。安装命令幂等，并在触碰的每个文件旁写带时间戳的备份。

### NixOS

这个 flake 附带一个 NixOS 模块（`nixosModules.default`），含一个 `systemd.services.ai-memory` 单元：专用的 `ai-memory` 系统用户（`nologin`、无 linger）加上加固的 systemd 沙箱（`ProtectSystem = "strict"`、空能力集、`MemoryDenyWriteExecute`、`RestrictAddressFamilies` 等；见 [nix/systemd-sandbox.nix](https://github.com/akitaonrails/ai-memory/blob/main/nix/systemd-sandbox.nix)）。`packaging/systemd/` 下打包的 FHS 系统单元带同样的沙箱；用户单元保留较轻的集合，因为用户管理器无法丢弃能力。flake 为 `x86_64-linux`、`aarch64-linux` 与 `aarch64-darwin` 导出包。Intel macOS 仍由发布 tarball 与 Homebrew 支持，但被钉死的 Nixpkgs 修订版不支持它。

```nix
{
  inputs.ai-memory.url = "github:akitaonrails/ai-memory";

  outputs = { nixpkgs, ai-memory, ... }: {
    nixosConfigurations.myhost = nixpkgs.lib.nixosSystem {
      system = "x86_64-linux";
      modules = [
        ai-memory.nixosModules.default
        {
          services.ai-memory = {
            enable = true;
            # enableWeb = true;  # 默认关闭——web UI 是选择启用的
            # enableApi = true;  # 仅 API 的伴随项目用；无浏览器 UI
            settings = {
              allowed_hosts = [ "localhost" "127.0.0.1" "::1" "homelab.example" ];
              log_level = "info";
            };
            # 环回（默认）：机密可选；容忍缺失的 env 文件。
            # 非环回：设 ageSecret、sopsSecret 或 environmentFile 之一。
            # ageSecret = "ai-memory-env";  # config.age.secrets.<name>（agenix）
            # sopsSecret = "ai-memory/env"; # config.sops.secrets.<name>（sops-nix）
          };
        }
      ];
    };
  };
}
```

声明式非密钥配置放在 `services.ai-memory.settings`（常用键的一个小型带类型集合，`config.toml` 其余部分用 `freeformType`）。模块渲染出一个生成的 TOML 文件并传 `--config`。顶层的 `bind`、`port` 与 `enableWeb` 优先于重复的 settings 键。`settings` 里的任何东西（包括 `llm_headers` 与 `[[llm_fallbacks]]` 或 `[llm.<task>]` 下的逐 profile `headers`）都会落进所有用户可读的 Nix store 路径，所以别把 API key 放那里。

`AI_MEMORY_AUTH_TOKEN` 这类机密永远不进 `settings` 或所有用户可读的 Nix store。模块拒绝 `llm_headers` 以及 `[[llm_fallbacks]]`、`[llm.<task>]` 与 `[[llm.<task>.fallbacks]]` 下的逐 profile `headers`，因为它们可能携带 API 凭据；改把 `AI_MEMORY_LLM_HEADERS` 放进 `ageSecret`、`sopsSecret` 或 `environmentFile`。这三种机密来源互斥。非环回绑定必须用其中之一；环回可以省略并容忍缺失的 environment file（systemd `EnvironmentFile=-…`）。LAN/WAN 绑定前面要放 TLS；见 [HTTPS 反向代理指南](/https-via-proxy/)。

全部选项与默认值见 [nix/nixos-module.nix](https://github.com/akitaonrails/ai-memory/blob/main/nix/nixos-module.nix)。模块完全是选择启用的：不导入它，`nix build`、`nix run`、`nix develop` 与 CLI 一切如常。

`git` 是运行时依赖。钩子捕获与 `ai-memory doctor` 会运行它来读取会话所在的仓库。模块把 `pkgs.git` 放上服务的 `PATH`。包本身不给二进制套包装器，因为包装器会改运行中的进程名，而 `reset`、`restore`、`reindex` 与 `uninstall --purge-data` 里的活进程防护查找名为 `ai-memory` 的进程。不带模块装包（`nix profile install`、`home.packages`）时，请在旁边装 `git`。

## 日常使用

日常你几乎不用惦记 ai-memory。钩子捕获提示词、工具调用与会话边界；会话结束把它们变成可读的 wiki 页面；下一个会话以一份交接开始。

- 问「where did we leave off?」从待处理交接继续。
- 用可选的 [ai-memory-importer](https://github.com/akitaonrails/ai-memory/tree/main/companions/ai-memory-importer) 的 `document` 命令，把本地 PDF、DOCX、PPTX、XLSX、Markdown 文件或 VTT/SRT 转录导入为带归因、净化后的记忆。
- 问「have we discussed X?」或「search memory for Y」检索 wiki。
- 在排名之前用 `memory_query` 过滤器收窄大 wiki，例如 `path_prefix: "procedures/"`、`tag: "rust"`、`kind: "decision"` 或 `tier: "procedural"`。
- 用 `memory_recent` 加字面 `path_prefix`（如 `decisions/`）列出一个家族里最新的页面。
- 问「catch me up」得到近期项目活动的散文摘要，或跑 `ai-memory recent`（`--global` 面向所有项目）列出最新页面。
- 以零 LLM 归一化检索中文、日文、韩文与阿拉伯文文本：无空格的汉字、假名与谚文子串，外加阿拉伯文附加符号/字母变体折叠与阿拉伯-印度数字。
- 用 12 工具的 `core` profile 在任何客户端裁剪 MCP 工具上下文（经 `ai-memory install-mcp --tool-profile core` 得到 `/mcp?profile=core`，或服务器级 `ai-memory serve --mcp-tool-profile core`）；Pi 里则用 `pi_direct_tools`（让选定的一组工具保持 `direct`，其余推迟到 Pi 的 `tool_search` 之后）、`pi_tool_exposure = "codemode"`，或用 `pi_tool_overrides` 定制工具描述与参数 schema。
- 在有几个月历史的既有项目里采用 ai-memory 时，跑一次 `ai-memory bootstrap`。
- 用 `--enable-web` 起服务器，获得 wiki 的只读浏览器视图：带 [Mermaid 图](/features/)、`/web/graph` 的链接图、`/web/workstreams` 的 root/操作者托管工作流总览，以及 `/api/v1` 下的 JSON API。在带 bearer token 且无用户账户的服务器上（每次全新安装都是如此），浏览器会要求用户名与密码：用户名任意，密码是 `<data_dir>/auth-tokens/default` 的内容。
- 在项目仪表盘里调查 Claude Code、Codex、OpenCode 2（`_ai_memory_usage_calls`）与 Antigravity CLI（`statusLine` 观察器）的响应 token 用量，并挑选浅色、深色或跟随系统主题。捕获覆盖、缓存核算与调查旗标见[日常使用](/usage/)。你可以从项目下钻到智能体、其会话与单条响应。Pi 扩展只报会话总量，不报响应台账（ledger）行。web [智能体收件箱](/agent-messaging/)让操作者为注册的智能体排队请求，并读收发历史。token 过滤在完整授权台账上运行，报告时带原生回合与工具上下文。页面展示其来源、声明的矛盾与召回解释，[功能指南](/features/)展示 web UI 中的实际安装状态。
- 用 `ai-memory backup-agents -o agent-assets.tar.gz` 备份宿主侧的外壳配置；用 `ai-memory restore-agents -i agent-assets.tar.gz` 预览一次恢复，审阅活跃技能、插件、指令与目标位置之后再加 `--apply`。备份或恢复挪过位置的 Gemini CLI profile 时设 `GEMINI_CLI_HOME`，让每条命令都用那个家目录找全局设置与技能。`GROK_HOME` 与 `KIRO_HOME` 对 Grok 的全局 `config.toml` 与技能、Kiro CLI 的 `settings/mcp.json` 与智能体配置做同样的事。

检索模式、实体、反馈、简报与 web API 见[日常使用](/usage/)与[使用场景](/use-cases/)。

### 界面语言

巴西葡萄牙语用 `ai-memory --language pt-BR status` 或设 `AI_MEMORY_LANGUAGE=pt-BR`；阿根廷西班牙语用 `es-AR`。web 界面跟随浏览器语言，并提供独立的语言选择器。配置、翻译边界与贡献者须知见[界面语言](/localization/)。

## 团队与多台机器

把服务器跑在一个可达的地方，比如一台家庭实验室机器或局域网宿主，然后让每台机器与每位队友都指向它。知识按项目共享；个人交接保持个人；每次写入都有归因与审计。多用户认证（密码、API 凭据）、按项目授权与 workspace 级授权（`ai-memory user grant --all-projects`，其他操作者的私有画像保持隔离）都是内置的。服务器级的会话开始投递默认值（`[handoff]` / `[recovery]` 的 `deliver_on_session_start`）可在 `config.toml` 设置，并可在 `.ai-memory.toml` 里按仓库覆盖。

账户与归属从[多用户归因](/users/)开始，服务器本身看[部署到家庭实验室](/deploy/)。后者含实测容量数字，以及一条必须遵守的规则：一个数据目录一台服务器，绝不要两台。

两个选择启用的 HTTP 面构建在同一个浏览器登录之上，且默认都关闭。`serve --enable-session-management` 让已登录用户检视会话并清除自己拥有的会话（[会话管理](/session-management/)）。`serve --enable-self-service-keys` 让他们签发与吊销自己的 `aim_` API key（[自助密钥](/self-service-keys/)）。

## 安全

服务器默认只绑环回。全新的 `ai-memory init` 还会把一个 root bearer token 铸进数据目录，钩子、CLI 与 `ai-memory mcp-bridge` stdio 桥从那里读取；它从不被写进外壳配置。早于该默认创建的安装（以及 Docker 快速开始）在 `ai-memory auth enable` 之前无认证运行，`ai-memory status` 会说明这一点。从这里开始，加固是增量的：给局域网加 bearer token、逐用户账户、钩子用 OIDC 设备认证、经反向代理上 TLS。捕获在任何存储之前于带类型的隐私边界上净化，逐仓库的 `[capture]` 规则可排除路径或反转为允许清单模式。观察与编译出的页面带一个不可变的来源信任类别（origin trust class，`operator_authored`、`tool_result`、`model_generated`），在 MCP 覆写、重建与检查点恢复之间单调保留，不升级不受信任的来源；`[retrieval] tool_result_weight = 0.85` 默认在融合时降权 `tool_result` 页面；整编与自动改进拒绝产出仅由未获佐证的 `tool_result` 数据支撑的常驻 `_rules/`。一个仓库还可以把捕获路由到与安装钩子时所用不同的服务器。

环回之外的人类登录默认要求 HTTPS 姿态。在私有局域网上明确接受明文密码、cookie、凭据与记忆流量的操作者，可以用 `serve --allow-insecure-human-auth` 选择启用；服务器从不会隐式打开这个例外。

完整模型见[安全](/security/)、[多用户归因](/users/)与 [HTTPS 反向代理指南](/https-via-proxy/)。专门看数据流、身份/SSO 与离线安装问题，见 [DATA_HANDLING.md](https://github.com/akitaonrails/ai-memory/blob/main/DATA_HANDLING.md)、[SSO](/sso/) 与[离线／气隙（air-gapped）安装](/airgapped-install/)。

### 代码签名政策

发布尚未做代码签名。Windows 的计划、谁批准签名发布，以及隐私政策见[代码签名政策](/code-signing-policy/)。

## LLM 提供方

可选。一切都能零 LLM 调用工作；加一个提供方（provider）会升级会话摘要并开启语义检索。整编支持 Anthropic、OpenAI（含 OAuth）、Codex CLI 凭据复用、GitHub Copilot、Gemini（经 AI Studio 或 Vertex AI）、Amazon Bedrock、OpenCode（Go 与 Zen）、Cursor Agent CLI（`cursor`），以及任何 OpenAI 兼容端点（Ollama、LM Studio、vLLM，可选轮换的 `llm_api_key_file`）；嵌入向量（embedding）支持本地进程内（默认 `all-MiniLM-L6-v2`，或校验和钉死的 `multilingual-e5-small` 与 `bge-small-en-v1.5`）、OpenAI、Voyage、Gemini 与免密钥 OpenAI 兼容端点；融合后重排（rerank）可选，可用零 API 的本地交叉编码器（cross-encoder）（`reranker = "local"`，别名 `"hs-rerank-1"`）、`llm`、OpenAI 原生 Decisions Choice 后端（`reranker = "decisions-choice"`，可选经显式网关）、Google 的 Gemini Decisions API（`reranker = "gemini-decisions"`，直连 `gemini-decision-1` 或显式网关），或任何 Cohere 风格的 `/rerank` 端点（`reranker = "rerank-api"`）。配置见 [LLM 提供方](/llm-providers/)。

可选的合成查询答案方面，操作者可设 `[query_answer] max_context_tokens` 来限制准入的证据、同时保留全部检索命中。已知较新的更正优先，整段片段优先于按句子截断的片段。默认关闭。保守计数规则与省略回执（omission receipt）见[架构的配置参考一节](/architecture/)。

## 架构

一个 Rust 二进制跑一个 MCP/HTTP 服务器并拥有一个数据目录：

```text
<data_dir>/
├── wiki/    # markdown 事实源，git 版本化
├── raw/     # 不可变的净化后托管工作流转录片段
├── db/      # SQLite 索引，含 FTS5、实体与嵌入
├── models/  # 缓存的本地嵌入模型（all-MiniLM-L6-v2、multilingual-e5-small、bge-small-en-v1.5），reranker = "local" 时还有 hs-rerank-1
└── logs/    # 滚动 tracing 输出
```

钩子把观察 POST 给服务器。服务器经单一 SQLite 写入器串行化写入，把会话观察编译成 markdown 页面，并经 FTS5、实体匹配与图邻居 RRF、可选向量 RRF、一条观察证据流（当会话捕获的回合匹配时抬升该会话的页面，默认开启）、有界的来源权威度调整，以及非全局检索的有界裸观察回退来服务检索。

数据流图、crate 拆解、schema 说明与不变量见[架构](/architecture/)。

## 文档

### 面向用户

| 文件 | 是什么 |
|---|---|
| [测试仪表盘](/testing-dashboard/) | 仪表盘行为测试、真实浏览器 CI，以及证明回归防护会失败的变异探针（mutation probes）。 |
| [任务速查表（cookbook）](/cookbook/) | **面向任务的速查表**。「我想做 X」→ 怎么做：回忆先前工作、保留一条项目规则、导入既有知识库、让两个智能体/两个仓库协作。从这里开始。 |
| [安装指南](/install/) | **安装指南**。每个智能体 CLI、每种替代方式（curl、源码构建、无 docker、无认证），以及服务器装在另一台机器的走查。 |
| [日常使用](/usage/) | 交接、主动记忆查询、轻量路由片段 + 托管智能体技能、web UI、裸 wiki 检查，以及规则、记忆与画像的优先级。 |
| [跨项目画像](/cross-project-profile/) | **跨项目画像**。把你的惯常选择作为默认值送达每个项目：逐部署的默认值、每一项设置、按项目选择退出、多用户选择启用与隐私、CLI。 |
| [托管跨外壳工作流](/managed-workstreams/) | 可选的 `ai-memory run` 跨外壳连续性：自动外壳选择、原生恢复、参数转发、台账检索、隐私与恢复。 |
| [智能体消息](/agent-messaging/) | 跨项目的智能体对智能体消息：一个有向、认领一次的收件箱/队列，外加开始时的「你有新消息」通知。 |
| [标记文件](/marker-file/) | 默认的仓库路径项目命名，外加 `.ai-memory.toml` 的 workspace/project 路由（多客户目录树、mono 仓库、worktree、工作/个人分离），以及逐仓库的服务器 profile。 |
| [auto-scope](/auto-scope/) | 共享服务器的 `[auto_scope]` 模式：默认的 `per_actor` 隔离、会话感知的 `per_session` 隔离，以及 v1.39 之前的 `single` 单槽。 |
| [macOS 支持](/macos/) | macOS 安装路径：菜单栏应用、原生发布 tarball、源码构建、Docker 包装器、launchd，以及当前限制。 |
| [Windows 支持](/windows/) | Windows 安装模式：完整 WSL2、带 Docker Desktop 的原生 Windows、预构建原生发布 zip、原生源码构建，以及注意事项。 |
| [代码签名政策](/code-signing-policy/) | 代码签名政策：当前状态（未签名）、角色、隐私政策、系统改动与卸载。 |
| [MCP 安装](/mcp-install/) | 各客户端的 MCP 与生命周期说明、交接注入限制、社区桥指引。 |
| [程序化记忆](/programmatic-memory/) | 从任何工具使用 ai-memory：MCP 写入/查询/交接调用、作用域规则与增量读取。 |
| [部署到家庭实验室](/deploy/) | 家庭实验室部署：bin/deploy、bearer token 认证、TLS 指南指引。 |
| [多用户归因](/users/) | **多用户归因与人类登录**。四级 bearer 阶梯、密码会话、`ai-memory user` / `api-key` 走查、既有安装迁移（brownfield migration）。 |
| [管理控制台](/management-ui/) | 可选的服务端渲染控制台：功能门控、用户与会话管理、MCP 密钥、公开部署与前端检查。 |
| [通过反向代理上 HTTPS](/https-via-proxy/) | **经反向代理上 HTTPS**。何时需要 TLS、何时不需，附可复制的 Caddy / nginx / Cloudflare Tunnel 模板，以及「自以为安全其实不」的失败模式。 |
| [生命周期操作](/lifecycle-ops/) | **跑 purge / rename / merge / backup / restore / reset / reindex / restore-page 之前先读**。安全矩阵、无损的项目身份合并、逐项目磁盘布局、保留版本的恢复，以及操作者工作流。 |
| [备份](/backup/) | 把 wiki + 数据目录备份到远程 git 仓库：包含什么、排除什么、定时推送模式、恢复与安全姿态。`docs/lifecycle-ops.md`（覆盖本机的 `ai-memory backup` 快照）的伴读。 |
| [智能体资产备份设计](/design-backup-agent-assets/) | 宿主智能体资产备份/恢复：受支持的路径、过滤、脱敏（redaction）限制、归档边界、活跃内容警告与回滚行为。 |
| [LLM 提供方](/llm-providers/) | 整编与嵌入的提供方配置。 |
| [安全](/security/) | 完整安全模型。 |
| [支持矩阵](/support-matrix/) | 带说明的完整智能体/平台矩阵。 |
| [使用场景](/use-cases/) | 场景走查。 |
| [DATA_HANDLING.md](https://github.com/akitaonrails/ai-memory/blob/main/DATA_HANDLING.md) | **面向安全/法务审查的数据流参考**。存了什么、什么只在本地、选择启用的外部路径，以及删除/留存如何工作。 |
| [SSO](/sso/) | 企业身份：OIDC 设备认证流程、其作用范围，以及如何用 OIDC 感知的网关前置服务器。 |
| [离线／气隙安装](/airgapped-install/) | 离线／气隙（air-gapped）安装：自包含构建、经校验和核验的发布二进制，以及离线本地嵌入模型。 |
| [升级到 3.0](/upgrading-to-3.0/) | 把 2.x 安装升到 3.0：改了什么、被移除的 token 命令及其替代、升级步骤与回滚。 |
| [2.0 迁移](/migration-2-0/) | 把既有存储升到 2.0：由备份把关的自动迁移，以及如何恢复。 |
| [基准测试报告](https://github.com/akitaonrails/ai-memory/blob/main/docs/benchmarks/README.md) | 已发布的检索质量数字及其出处，可从仓库内的评测框架（harness）复现。 |
| [OKF](/okf/) | wiki 原生就是开放知识格式（Open Knowledge Format，OKF v0.3）打包；设计与字段映射。 |

### 面向贡献者

| 文件 | 是什么 |
|---|---|
| [架构](/architecture/) | 操作性摘要：数据流、crate 布局、横切不变量、schema。 |
| [设计决策](/design-decisions/) | 完整的 v1 规格。 |
| [开发](/development/) | 贡献者参考：技术栈、伴随项目构建、平台配置、CI 工作流、文档地图。 |
| [发布](/releasing/) | 维护者参考：分支、发布门与发布后步骤、PR 评估、竞品调研。 |
| [新增托管外壳](/managed-harness-contributions/) | 给另一外壳增加托管恢复、转录导入与启动上下文投递的协议与验收标准。 |
| [可选伴随 crate 与项目](/companion-crates/) | 可选伴随项目：[捕获隐私客户端](https://github.com/akitaonrails/ai-memory/tree/main/companions/ai-memory-client)、[导入器](https://github.com/akitaonrails/ai-memory/tree/main/companions/ai-memory-importer)、[外部生命周期中继](https://github.com/akitaonrails/ai-memory/tree/main/companions/ai-memory-relay)、[团队 wiki 同步](https://github.com/akitaonrails/ai-memory/tree/main/companions/ai-memory-wikisync)、[macOS 菜单栏应用](https://github.com/akitaonrails/ai-memory/tree/main/companions/ai-memory-macos)、[TypeScript 客户端 SDK](https://github.com/akitaonrails/ai-memory/tree/main/companions/ai-memory-ts) 与[桌面安装器](https://github.com/akitaonrails/ai-memory/tree/main/companions/ai-memory-desktop)（未签名的预览）。 |
| [外部生命周期](/external-lifecycle/) | 外部生命周期生产者：逐执行的原生捕获抑制、保留的交接、批量摄取与稳定的重试标识。 |
| [自动改进循环调研](/auto-improvement-loop/) | 自动改进设计笔记：计划评审、自动批准默认、手动评审选择启用、待处理提案存储与 curator 工作。 |

带日期的 `design-*`、`research-*`、`issues-*`、`desktop/` 与 `benchmarks/` 文件是证据与设计记录，不是现行操作说明。其状态或快照横幅说明工作已交付、仍是提案、还是已被取代。现行行为看用户指南与 `ARCHITECTURE.md`；旧记录只在现行设计论证链接到它们时保留。

### 社区文章

由用户撰写；此处不维护，请对照你运行的版本核验。

- [Installing and configuring ai-memory on Linux](https://www.linuxpro.com.br/2026/09/ai-memory-instalar-configurar-agentes-linux/)（pt-BR，LinuxPro，覆盖 v2.6.3）
- [ai-memory from v2.4 to v2.6.3](https://www.linuxpro.com.br/2026/10/ai-memory-a-evolucao-da-2-4-a-2-6-3/)（pt-BR，LinuxPro）

内置 web UI 还有文档在 `/web/docs`，变更日志在 `/web/docs/changelog`。[功能激活指南](/features/)覆盖前提条件与验证。智能体可经需认证的 `/api/v1/docs` JSON 或各指南的 Markdown 链接读到同样的捆绑指南。

## 许可

MIT——见 [LICENSE](https://github.com/akitaonrails/ai-memory/blob/main/LICENSE)。

## 致谢

本代码库与 Claude Code（Anthropic Claude Opus 4.7）协作构建，遵循 `docs/design-decisions.md` 记录的计划。
