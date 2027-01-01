---
title: "安装指南（cookbook）"
description: "README 快速开始覆盖快乐路径（一键原生安装、Docker + Claude Code、Arch AUR、Fedora RPM、macOS 菜单栏应用）。本页覆盖其余一切。"
source: "https://github.com/akitaonrails/ai-memory/blob/main/docs/install.md"
---


[README 快速开始](/#快速开始)覆盖快乐路径（两条命令的原生安装、Docker + Claude Code、Arch AUR、Fedora RPM、macOS 菜单栏应用）。本页覆盖其余一切：

- [一键原生安装（`install.sh` + `ai-memory setup`）](#一键原生安装installsh--ai-memory-setup)
  （Linux 与 macOS，无需 root）
- [插件市场](#插件市场)
  （Claude Code 与 Codex：钩子、MCP 与技能一并装成一个插件）
- [另一台机器上的服务器](#另一台机器上的服务器)
  （家庭实验室、局域网机器、远程服务器）
- [配置 CLI URL 与认证](#配置-cli-url-与认证)
- [Fedora 原生包（RPM）](#fedorarpm)
  （systemd 系统服务或用户服务）
- [Arch Linux 原生包（AUR）](#arch-linux-原生包aur)
  （systemd 系统服务或用户服务）
- [Nix / NixOS](#nix--nixos)
  （flake 包、NixOS 模块、维护者测试阶梯）
- [macOS 菜单栏应用](#macos-菜单栏应用)
  （自包含 `.app` + LaunchAgent）
- [配置其他智能体 CLI](#配置其他智能体-cli)
  （Codex、Command Code、IBM Bob、Devin CLI、OpenCode、OpenCode 2、OMP、Pi、Cursor、Claude Desktop、Gemini CLI、Qwen Code、MiniMax Code、Antigravity CLI、Grok Build CLI、GitHub Copilot CLI、Factory Droid、Meta Muse Code、CodeBuddy Code、WorkBuddy、Hermes Agent、Zero、ZCode、Kimi Code、Kiro CLI、Cline CLI、Pool、OpenClaw、FreeBuff、VS Code Copilot、Zed，以及 Warp、Kilo Code、Goose、OpenHuman 的仅 MCP 配方）
- [不用 docker 安装钩子](#不用-docker-安装钩子)
  （基于 curl 的安装器）
- [不用 docker 运行 ai-memory](#不用-docker-运行-ai-memory)
  （mise、源码构建）
- [托管跨外壳工作流](/managed-workstreams/)
  （`ai-memory run`、透明原生恢复与参数转发）
- [LLM 提供方层级 + 自托管 Ollama](#llm-提供方层级)
- [常用子命令](#常用子命令)
- [托管路由片段与智能体技能](#托管路由片段与智能体技能)
- [人类密码引导与恢复](#人类密码引导与恢复)
- [无认证运行](#无认证运行)（仅本地）
- [保持 ai-memory 最新](#保持-ai-memory-最新)

> **速记**。多数片段用 `$TOKEN` 与 `homelab:49374`。逐字照做的话：
> ```bash
> export TOKEN=$(docker run --rm akitaonrails/ai-memory:latest generate-auth-token)
> ```
> 且服务器与智能体 CLI 同机时把 `homelab` 换成 `localhost`。

Docker 镜像发布 `linux/amd64` 与 `linux/arm64`；Apple Silicon Mac 与 ARM64 Linux 宿主不需要 `--platform linux/amd64`。

> **Podman**。未装 Docker 时，`bin/ai-memory` 包装器自动改用 rootless Podman。它也能经 `podman-docker` 的 `docker` 垫片工作；两个引擎都装了时设 `AI_MEMORY_DOCKER=podman` 强制用 Podman。默认镜像名是全限定名，满足非交互式 Podman 短名解析。它如何探测引擎的 rootless 与 SELinux 状态见 [SELinux enforcing 宿主](#selinux-enforcing-宿主)。

---

## 一键原生安装（`install.sh` + `ai-memory setup`）

在 Linux（x86_64、aarch64）与 macOS（Apple Silicon、Intel）上，两条命令就能从零得到一个跑起来的服务器、并把你的智能体接好线。都不需要 root。

```bash
curl -fsSL https://github.com/akitaonrails/ai-memory/releases/latest/download/install.sh | sh
ai-memory setup
```

`install.sh` 随每个发布一起发布，旁边有它自己的 `install.sh.sha256`。它为这台机器挑选 `ai-memory-<os>-<arch>.tar.gz`，连同 `.sha256` 文件一起下载，并在校验和文件缺失、指向其他资产或不匹配时、在解压任何东西之前停下。它还拒绝包含绝对路径或 `..` 路径的归档、拒绝任何不是普通文件或目录的成员（符号链接或硬链接），并以 `--no-same-owner` 解压。没有 curl 时回退 wget，对默认 GitHub URL 只回退到支持 `--https-only` 的 wget（这样重定向不会掉回明文 http）；BusyBox wget 在那里被拒绝。发布内容落到 `~/.local/lib/ai-memory`，`~/.local/bin/ai-memory` 成为指向二进制的链接，捆绑的 `hooks/` 目录因此与它同层，`ai-memory upgrade` 之后可以一并替换两者。链接路径上已有一个不是这类链接的 `ai-memory`（Docker 包装器、手工构建的二进制、或指向它们的链接）时，脚本不动它并退出。整个脚本从最后一个行上调用的一个函数运行，所以下载被截断时什么都不会执行。想先读一遍再跑：

```bash
curl -fsSLO https://github.com/akitaonrails/ai-memory/releases/latest/download/install.sh
curl -fsSLO https://github.com/akitaonrails/ai-memory/releases/latest/download/install.sh.sha256
sha256sum -c install.sh.sha256   # macOS：shasum -a 256 -c install.sh.sha256
sh install.sh
```

| 变量 | 默认 | 作用 |
|---|---|---|
| `AI_MEMORY_VERSION` | latest | 安装这个发布，如 `3.0.0` |
| `AI_MEMORY_BIN_DIR` | `~/.local/bin` | `ai-memory` 链接放哪 |
| `AI_MEMORY_LIB_DIR` | `~/.local/lib/ai-memory` | 发布解压到哪；用独立目录，因为重跑会整体替换它 |
| `AI_MEMORY_RELEASE_BASE_URL` | GitHub Releases | 一个提供 `latest/download/<asset>` 与 `download/v<version>/<asset>` 的镜像；`ai-memory upgrade` 读的也是同一个变量。校验和与归档同源，所以只用你自己控制的镜像。 |
| `AI_MEMORY_INSTALL_TARGET` | 自动探测 | 强制 `linux-x86_64`、`linux-aarch64`、`macos-x86_64` 或 `macos-aarch64` |

相对的 `AI_MEMORY_BIN_DIR` 与 `AI_MEMORY_LIB_DIR` 路径从你启动 `install.sh` 的目录解析。`AI_MEMORY_LIB_DIR` 的尾斜杠可有可无。

再跑一次 `install.sh` 会就地替换它自己的发布，为此它会删掉旧的 lib 目录。所以在下载之前，它拒绝一个等于 bin 目录或位于其上层的 lib 目录，也拒绝一个不含发布的 lib 目录（`ai-memory` 二进制本身、而非链接，与 `hooks/` 包同层）。新发布解压之后，它还拒绝一个装着该发布不带的东西的 lib 目录——被中断的 `ai-memory upgrade` 可能留下的 `ai-memory.new`、`.hooks.new` 与 `.hooks.old` 除外。只有当链接指向本次安装的二进制时才会替换链接。每次拒绝都会点名它发现了什么；把它挪开，或用 `AI_MEMORY_LIB_DIR` / `AI_MEMORY_BIN_DIR` 另选目录。

原生 Windows 有自己的脚本 `install.ps1`，与 `install.sh` 一同发布，带自己的 `install.ps1.sha256`。在 PowerShell 里（无需管理员权限）：

```powershell
irm https://github.com/akitaonrails/ai-memory/releases/latest/download/install.ps1 | iex
ai-memory setup
```

它下载 `ai-memory-windows-x86_64.zip` 及其 `.sha256`，在校验和文件缺失、指向其他资产或不匹配时、在解压之前停下，并拒绝绝对路径或含 `..` 的归档条目。发布落到 `%LOCALAPPDATA%\Programs\ai-memory`（`AI_MEMORY_INSTALL_DIR` 可覆盖），并加入你的用户 `PATH`，除非设 `AI_MEMORY_NO_MODIFY_PATH=1`。目标位置必须不存在：哪怕是空目录、无关文件或目录链接，都会在下载前被拒绝。空目录或安装失败留下的残留就删掉它，或另选一个专属目录；要更新既有安装用 `ai-memory upgrade`。验证过的发布先复制到一个新的同级暂存目录，只有目标仍不存在时才发布出去。复制或发布失败时，目标永远不会被删除；报错会指出遗留的暂存目录供检查与后续清理——那不是一次完成的安装。`AI_MEMORY_VERSION` 与 `AI_MEMORY_RELEASE_BASE_URL` 与 `install.sh` 中一样生效。Windows on Arm 上装的是 x86_64 构建，Windows 11 会在模拟下运行它。错误以抛异常而非退出码的方式报告，所以 `iex` 下的失败会让你的 PowerShell 窗口保持打开。详见 [`docs/windows.md`](/windows/)。

用 [Scoop](https://scoop.sh) 的话，改为添加维护者的 bucket 并从那里安装（ai-memory 3.4.0 或更高）：

```powershell
scoop bucket add akitaonrails https://github.com/akitaonrails/scoop-bucket
scoop install ai-memory
ai-memory setup
```

Scoop 用随发布发布的 SHA-256 校验 zip，并把 `ai-memory` 垫片放上 `PATH`。用 `scoop update ai-memory` 更新；Scoop 安装会被 `ai-memory upgrade` 拒绝，因为版本归 bucket 管。

`ai-memory setup [--yes] [--agent <name>]... [--no-service] [--plan [--json]] [--web [--no-open]]`
按顺序运行原生安装本需逐条执行的命令：

1. `init`。在全新数据目录上，它把 root bearer token 铸进 `<data_dir>/auth-tokens/default`（仅属主可读），并记录 `[auth] bearer_token_file`，如 [`[auth]` root bearer](/architecture/) 所述。既有安装保留其配置与认证姿态；那里的 token 仍以 `ai-memory auth enable` 选择启用。
2. 一个在该数据目录与配置上跑 `serve --transport http --enable-web` 的逐用户服务：Linux 上是 `~/.config/systemd/user/ai-memory.service`（或在 `$XDG_CONFIG_HOME` 下），由打包的用户单元渲染；macOS 上是 `~/Library/LaunchAgents/com.github.akitaonrails.ai-memory.plist`，由打包的 LaunchAgent 渲染。单元运行 `setup` 当时用的那个二进制。那个二进制位于带版本的包路径（Homebrew 的 `Cellar/ai-memory/<version>`、`/nix/store` 路径、或 Scoop 的 `apps\ai-memory\<version>`——升级加 `brew cleanup`、垃圾回收或 `scoop cleanup` 之后都会消失）时，单元改为点名一个解析到同一文件的稳定链接：被调用的路径、`PATH` 上某个 `ai-memory`（如 `~/.nix-profile/bin/ai-memory`）、Homebrew 的 `opt/ai-memory/bin/ai-memory` 或 `bin/ai-memory`、或 Scoop 的 `apps\ai-memory\current\ai-memory.exe`。找不到这种链接时，单元点名带版本的路径，升级后你需要重跑 `setup`。

   Windows 上没有逐用户服务管理器，所以 `setup` 在
   `HKCU\Software\Microsoft\Windows\CurrentVersion\Run` 下写一个 `ai-memory` 值（无需管理员权限），登录时运行 `ai-memory service-host`，并立即启动该宿主。宿主在同一数据目录与配置上跑 `serve --transport http --enable-web`，无控制台窗口，失败后重启，十秒内启动失败五次就放弃；见
   [`docs/windows.md`](/windows/)。配置的 URL 上已有 ai-memory 服务器应答、且我们的单元或登录项尚不存在（Docker、打包的系统单元、前台 `serve`）时，该步骤跳过；配置的服务器不在本机时跳过；`--no-service` 也跳过。在把一个监听者视为健康之前，setup 要求 `/healthz` 返回成功
   `application/json` 响应 `{"status":"ok"}`。无法识别的响应会保持任何本地服务不变，并以诊断信息让自检失败。查清哪个进程占着该地址，然后释放它、或修改所指 `config.toml` 里的 `bind` 并重跑 setup；显式 `server_url` 也要一并更新。
   该服务器下次启动会下载本地 embedding 模型时，计划里会写明：模型、大致大小、从哪来 到哪去、以及设 `embedding_provider = "none"` 可关掉它。embedding 关闭、配置了其他提供方、文件已就位、或后面没有服务器启动（已有服务器应答，或它在另一台机器）时，这一行不存在。`ai-memory init` 写新配置时打印同样的提示。
3. 对每个智能体：`install-mcp --apply`、`install-hooks --apply` 与 `install-skills --scope global`。不带 `--agent` 时，`setup` 会接好其会话存储或 MCP 配置存在于你家目录下的每个智能体外壳，所用存储位置与 `doctor` 相同（含 `CLAUDE_CONFIG_DIR`、`CODEX_HOME` 等迁移路径）。计划给每个智能体编号，并说明它是被什么发现的（会话存储、MCP 配置、或 Muse 的目录），然后列出 `--agent` 接受的其他智能体。Cursor、Droid 及其他没有存储可找的智能体，靠点名来接线。OpenCode 1 与 2 共享一个会话存储，所以探测到或点名的 `opencode` 会先跑一次 `opencode --version`，并按它报告的大版本接插件与 MCP 条目——与手工跑 `install-mcp --client opencode` 和 `install-hooks --agent opencode` 一致。探测失败（`PATH` 上没有 `opencode`、超时或输出不可读）时，`setup` 不写 OpenCode 插件或 MCP 条目并报告问题；`--agent opencode2` 不探测、强制 V2。Kiro CLI v3 引擎与 Kiro CLI 共享存储，所以只在点名时才接线。
4. 一个什么都不写的自检：`GET /healthz`、用安装凭据经 MCP 调一次 `memory_status`、以及 `doctor`。接了 Codex 时，`setup` 还会问 Codex 是否愿意运行 ai-memory 钩子。Codex 尚未信任它们时，收尾一行会说明，并让你打开 Codex、跑 `/hooks`、信任它们，而不是报告安装就绪。它仍然以 0 退出，因为只有你能在 Codex 里授予信任。

不带 `--yes` 时，`setup` 打印该计划并在终端上询问。`y` 应用它。计划里有不止一个智能体时，你也可以只输入要接线的智能体编号（`1 3` 或 `1,3`）；其余步骤照跑，输入计划外的编号则什么都不改。没有终端（脚本、智能体的工具调用）时它什么都不改、以非零退出，要求 `--yes`。`--plan` 打印计划并退出、不做任何更改；`--plan --json` 把计划打印成 JSON 文档供脚本或前端使用，`format` 字段只在某字段改变含义或被移除时才会递增。

`ai-memory setup --web` 把同一份计划以浏览器页面而非终端展示。它打印一个 `127.0.0.1` 上的一次性地址（并打开它，除非 `--no-open` 或没有桌面），你在页面上勾选要接线的智能体并按 Apply。Apply 运行 `ai-memory setup --yes --agent <你选的每一个>` 并把输出流式送到页面，所以结果与终端命令一致；`--no-service` 会透传。页面只应答指明其自身地址、携带 URL 中秘密部分、且（改动请求）来自页面自身的请求，所以同一浏览器里打开的另一个站点无法驱动它。它不持有 token。按 Finish、15 分钟无请求、或 Ctrl-C 时停止。远程机器上，转发它打印的端口（`ssh -L <port>:127.0.0.1:<port> <host>`）并在本地打开同一地址。每一步都幂等：重跑不重写任何文件、也不打扰运行中的服务。某一步失败不会停止其他步骤；`setup` 在结尾列出每条 `problem:` 并以非零退出。所有步骤都通过时，它以点名要重启的智能体、以及要向其中一个问的问题收尾："What do you remember about this project?"——回答它需要调用 ai-memory 的工具，所以回复能证明接线工作正常。token 永不打印、也永不经命令行传递，任何外壳配置都不持有它：钩子读取 `init` 写的凭据文件，MCP 客户端经 `ai-memory mcp-bridge` 到达服务器。

该服务在 `http://127.0.0.1:49374/web` 提供 Web UI，`setup` 最后会打印该地址。全新安装有 bearer token、没有用户账号，浏览器会要用户名与密码：用户名随便填，密码填 `<data_dir>/auth-tokens/default` 的内容。想用自己选的密码登录，按[首次 root](#首次-root全新安装)创建第一个 root 账号。

`uninstall --apply` 移除 `setup` 接的线，服务也包括在内。`setup` 渲染的每个单元都带一行身份行，内容是文件其余部分的 SHA-256；`uninstall` 只移除身份行存在且仍匹配的单元：Linux 上跑 `systemctl --user disable --now ai-memory.service`、删除文件、再跑 `systemctl --user daemon-reload`；macOS 上把 LaunchAgent 踢出并删除 plist。不是 `setup` 写的单元、或之后被改过的单元，会原地保留，`uninstall` 会说明。确实要移除这类单元、或服务管理器拒绝时，手工做：

```bash
# Linux
systemctl --user disable --now ai-memory.service
rm ~/.config/systemd/user/ai-memory.service
systemctl --user daemon-reload
# macOS
launchctl bootout "gui/$(id -u)/com.github.akitaonrails.ai-memory"
rm ~/Library/LaunchAgents/com.github.akitaonrails.ai-memory.plist
```

智能体为它的用户安装 ai-memory 时，可以照 [`INSTALL_FOR_AGENTS.md`](https://github.com/akitaonrails/ai-memory/blob/main/INSTALL_FOR_AGENTS.md) 做——归结起来就是 `ai-memory setup --yes --agent <self>`。

`scripts/onboarding-acceptance.sh` 在干净的临时家目录里、对本地构建的发布度量这条路径：两条命令，从第一条命令到一次返回了捕获钩子事件的 `memory_query` 大约一秒（Linux 工作站上的 debug 构建，本地 embedding 关闭所以不计模型下载）。目标是 60 秒。

## 插件市场

从 3.0 起，本仓库也是一个插件市场。一个插件一步接好一个智能体：生命周期钩子、ai-memory MCP 工具、路由技能，以及一个运行 `ai-memory doctor` 并总结结果的 `status` 技能。对该智能体来说，它是 `install-hooks` + `install-mcp` + `install-skills` 的替代品；无论走哪条路，其余的（数据目录、服务、其他智能体）都交给 `ai-memory setup`。

插件里没有 ai-memory 本体。先装二进制（上面，或 Homebrew、AUR、RPM、Docker 包装器、macOS 应用），再加插件。插件需要 ai-memory 3.0 或更高：旧二进制要求每个钩子都带 `--server-url`，启动器会改为对 `http://127.0.0.1:49374` 重试并在 stderr 打一行升级提示；二进制升级之前 MCP 条目连不上。
每个钩子都运行 `scripts/ai-memory-hook`——一个短小的 POSIX 脚本，找到二进制后用 `ai-memory hook` 把事件交给它，与 `install-hooks` 接的原生命令相同。因此捕获策略（`ignore_paths`、允许清单模式）、标记作用域与服务器 profile 的适用方式与配置文件钩子完全一致。没有二进制时插件什么都不捕获、会话开始打一行字、从不阻塞智能体。插件没有遥测、也不持有凭据：钩子与 MCP 桥用 CLI 已存的凭据（`ai-memory setup`、`auth login`）。

目录把每个插件钉在发布标签上，所以市场添加只安装已发布的插件内容。生成文件在 `plugins/` 下（见 [`plugins/README.md`](https://github.com/akitaonrails/ai-memory/blob/main/plugins/README.md)）。

### Claude Code

```sh
claude plugin marketplace add akitaonrails/ai-memory
claude plugin install ai-memory@ai-memory
```

（或在 Claude Code 内 `/plugin marketplace add akitaonrails/ai-memory` 与 `/plugin install ai-memory@ai-memory`。）插件在 CLI 与桌面应用的 Code 标签页都能用。选项全部可选，用 `/plugin configure ai-memory@ai-memory` 设置：

| 选项 | 默认 | 用途 |
| --- | --- | --- |
| `server_url` | 空 | 空值用你 ai-memory 配置里的 `server_url`，插件与 CLI 永远不会不一致（启动器省略 `--server-url`）。只在想让这个插件指向别处时设置。 |
| `ai_memory_bin` | `ai-memory` | 二进制不在应用看到的 `PATH` 上时的绝对路径；相对路径会被忽略，因为它会解析进检出目录。启动器还会尝试 `~/.local/bin`、`~/.cargo/bin`、`/opt/homebrew/bin`、`/usr/local/bin` 与 `/usr/bin`。 |
| `data_dir` | 空 | 只用于非默认数据目录的安装。 |

- Claude Code 默认不自动更新第三方市场，除非你打开该开关。`ai-memory upgrade` 替换二进制后会跑 `claude plugin marketplace update ai-memory` 与 `claude plugin update ai-memory@ai-memory`；二进制由包管理器托管（Homebrew、AUR、RPM）时，包升级后自己跑这两条命令。
- 插件检测与 `ai-memory doctor` 接受 Claude Code 的 `settings.json` 与 `.claude.json` 开头的 UTF-8 字节序标记（BOM）。
- `install-hooks` 已把 ai-memory 钩子放进 `~/.claude/settings.json` 或某次检出的 `.claude/settings.local.json` 时，那些生效：插件跳过它们投递的每个事件，所以不会有任何东西被捕获两次。只有 matcher 为空或 `*` 的钩子才算数；你收窄到某些工具的钩子会让插件继续捕获其余工具。`ai-memory doctor` 会报告双重安装与该删哪份，并标记早于逐事件超时的配置文件钩子：没有超时的话，被饿死的宿主能把一次工具调用扣住外壳默认的 600 秒。重跑 `ai-memory install-hooks --agent claude-code --apply` 补上它们。插件启用期间，`ai-memory setup` 与 `ai-memory run` 停止写 Claude 的配置钩子、MCP 条目与技能；仍想加就跑 `ai-memory install-hooks --agent claude-code --apply`（或 `install-mcp`、`install-skills`）。每条配置钩子都带一个有界超时：取交接的事件 30 秒，`SessionEnd` 15 秒，工具、回合结束与子智能体事件 10 秒。
- 无文件夹会话（没有项目文件夹的桌面草稿工作区）不经插件捕获。
- 接线十二个事件：`SessionStart`、`UserPromptSubmit`、`PreToolUse`、`PostToolUse`、`PostToolUseFailure`、`PreCompact`、`Stop`、`StopFailure`、`Interrupt`、`SessionEnd`、`SubagentStart` 与 `SubagentStop`。工具失败（非零退出、抛错、MCP 错误结果）时，Claude Code 触发 `PostToolUseFailure` 而*不是* `PostToolUse`。该观察记录 `outcome: error` 与错误文本，像任何工具摘录一样有界、绝不含工具参数；会话页计数失败调用并引用最新一条；自动交接追加一行 `Last failed tool call`。API 错误结束回合（限流、余额耗尽、服务器过载）时触发 `StopFailure` 而*不是* `Stop`；该回合结束被存为 `stop failure: <error>`，带错误及其细节，Claude Code 放进 `last_assistant_message` 的错误文本绝不被当作回复捕获。回合被打断时触发 `Interrupt` 而*不是* `Stop`（Claude Code 2.1.335 及更高；`Stop` 对此不运行）；该回合结束被存为 `interrupt`，带结束原因（`reason`）与停止者（`source`：`user`、`session` 或 `system`）。在这些修复之前装的安装只有九、十或十一个事件；重跑 `ai-memory install-hooks --agent claude-code --apply`（或 `ai-memory setup`）补齐其余。`ai-memory upgrade` 以同样方式刷新钩子。
  `install-hooks` 先问 `claude --version`，对低于 2.1.335 的 Claude Code 不把 `Interrupt` 写进配置钩子——否则每次启动都会弹未知事件警告；Claude Code 更新后重跑即补上该事件，而在旧版本上重跑会移除早前安装写入的 `Interrupt` 条目（你自己的该事件钩子保留）。跑不了 `claude` 时（比如在 Docker 包装器的容器里），它照常接线该事件。插件的钩子文件永远列着它，因为一个文件要服务所有 Claude Code 版本，所以市场插件在低于 2.1.335 的 Claude Code 上仍会显示那个警告：升级 Claude Code，或改用 `install-hooks` 代替插件。
- Factory Droid 可以经其 Claude 市场回退安装本插件。它的事件被记录为 `droid`；`install-hooks --agent droid` 的钩子投递同一事件时（`~/.factory/hooks.json`，或 `hooks.json` 不存在时 `~/.factory/settings.json` 的 `hooks` 键），插件跳过它，与对 Claude 配置钩子的处理相同。
- Meta Muse Code 能读 `.claude-plugin/plugin.json` 捆绑包，但 Muse Code 1.4.7 拒绝安装这个（`plugin declares a retained unsupported MCP boundary`），因为它的 `.mcp.json` 用了 `${user_config.*}` 占位符；改用 `install-hooks --agent muse` 与 `install-mcp --client muse`。启动器已为会加载它的 Muse 做好准备：它按 Muse 为插件钩子设置的 `MUSE_PLUGIN_ID` 与 `MUSE_SESSION_ID` 区分 Muse，把事件记录为 `muse`，跳过 `install-hooks --agent muse` 钩子已投递的事件（`${XDG_CONFIG_HOME:-~/.config}/muse/settings.json` 的 `hooks` 键下的捕获全部 matcher），并丢弃插件的 `SubagentStart` 与 `SubagentStop` 事件——`install-hooks --agent muse` 从不接线它们。
- Windows 上，Claude Code 经它本就依赖的 Git Bash 运行插件钩子，所以启动器不需要别的东西。
- 用 Docker 包装器时，插件钩子需要一个经其原生宿主客户端跑 `ai-memory hook`（而非在容器里跑）的 `bin/ai-memory` 包装器（否则每个事件付一次 `docker run`，且 `127.0.0.1` 指向容器内部）。跑 `ai-memory upgrade` 拿到带该路由的包装器。
- 每个发布都附带 `ai-memory-claude-plugin.zip`，供 **Customize > Plugins > Upload plugin** 使用。Cowork 里，捕获在你自己的电脑上跑、且需要那里装了 ai-memory；记忆工具仍可用。
- 移除用 `claude plugin uninstall ai-memory@ai-memory`；`ai-memory uninstall` 也能做。

#### Claude Projects 中的云端线程

[Project 云端线程](https://code.claude.com/docs/en/claude-projects#what-threads-pick-up-from-your-repositories)会读 `CLAUDE.md`、能加载仓库技能。它跳过仓库 `.claude/settings.json` 里的钩子与 `env`、以及 `.mcp.json` 里的服务器。在跑该 Project 的 claude.ai 账号上启用插件与 MCP 连接器。只装在你电脑上的插件就留在你电脑上。

**检查 worker**。发布 ZIP 需要钩子运行处另有一份独立的 `ai-memory` 可执行文件。装进云环境的 setup 脚本，并在新线程里查 `ai-memory --version`。启用插件前先审一遍[捕获排除](/marker-file/#捕获排除capture-exclusions)。用带持久存储的[远程服务器](#另一台机器上的服务器)，并在运行中的线程里核查经 HTTPS 的认证访问。只给 worker 测试项目的访问权。凭据不要进归档、仓库、提示词与日志。worker 绝不该看到服务器密钥的话，让受信代理供给它，并同时限制操作与项目。

**单独测试钩子加载**。保持捕获关闭。在空目录里，按下面的顺序创建 `.claude-plugin/plugin.json` 与 `hooks/hooks.json`。探针忽略 stdin、什么都不打印、也不发网络请求。两个标志都匹配时，它创建一个空目录。

```json
{
  "name": "memory-stop-probe",
  "version": "1.0.0",
  "description": "Check whether a Stop hook ran.",
  "author": {"name": "Example"}
}
```

```json
{
  "hooks": {
    "Stop": [
      {
        "hooks": [
          {
            "type": "command",
            "timeout": 5,
            "command": "if [ \"$CLAUDE_CODE_REMOTE\" = true ] && [ \"$MEMORY_PROBE\" = 1 ] && [ -n \"$HOME\" ]; then umask 077; mkdir \"$HOME/.ai-memory-stop-seen\" 2>/dev/null || :; fi"
          }
        ]
      }
    ]
  }
}
```

跑 `zip -r probe.zip .claude-plugin hooks`，把插件[上传](https://claude.com/docs/plugins/overview#upload-a-plugin-file)到测试账号。插件可以同步到其他客户端。只在用完即弃的云环境里设 `MEMORY_PROBE=1`。让 Claude 自己设 `CLAUDE_CODE_REMOTE`。在新线程里，第一句回复之前跑 `test ! -e "$HOME/.ai-memory-stop-seen"`，同一 worker 的下一回合跑 `test -d "$HOME/.ai-memory-stop-seen"`。两者都通过说明钩子跑过。标记缺失时，检查插件加载、两个标志、worker 变更与 `$HOME` 写权限。然后移除插件与标志、丢弃该 worker。

### Codex

```sh
codex plugin marketplace add akitaonrails/ai-memory
codex plugin add ai-memory@ai-memory
```

然后打开 Codex、跑 `/hooks`、信任 ai-memory 钩子。Codex 只有在你信任之后才运行插件的钩子，未信任的会被无声跳过。信任以 `${PLUGIN_ROOT}` 展开之前的钩子命令为键，命令跨发布保持一致，所以插件升级不会丢信任；不得不改命令的发布会在 changelog 里说明。`ai-memory doctor` 与 `status` 技能会报告被 Codex 跳过的钩子。Codex 插件没有选项：服务器 URL 与凭据来自你的 ai-memory 配置，MCP 条目从 `PATH` 运行 `ai-memory mcp-bridge --no-session-id`。Windows 上钩子直接调 `ai-memory hook`（`commandWindows`），所以 `ai-memory` 必须在 `PATH` 上。这个直接调用是已知限制：它绕过启动器，所以 Windows 事件不会标记为插件启动（无文件夹会话会被捕获，与配置钩子一样），且没有二进制时 Codex 报告钩子失败而非启动器的无声 no-op。改它也会改 Codex 钩子信任所 keyed 的命令。

Windows 上，原生后台上传与回填 worker 只继承自己的标准流。它们无法在等服务器时保持钩子执行器的输出管道开着。会话启动积压恢复与交接投递仍在注入上下文之前同步运行。

Codex 并排运行插件钩子与 `~/.codex/hooks.json` 钩子，未信任的配置钩子被无声跳过，所以插件无法像 Claude Code 插件那样安全地丢弃自己的副本。只留一份：插件启用期间 `ai-memory setup` 不加 Codex 配置钩子，`doctor` 会标记双重安装。更新用 `codex plugin marketplace upgrade ai-memory` 与 `codex plugin add ai-memory@ai-memory`（`ai-memory upgrade` 会打印它们）。移除用 `codex plugin remove ai-memory@ai-memory` 或 `ai-memory uninstall`。

## 另一台机器上的服务器

ai-memory 服务器跑在局域网机器（家庭实验室、无头服务器）上、而你在笔记本上用 Claude Code / Codex / 等时：

### 服务器侧（家庭实验室宿主）

```bash
docker run -d --name ai-memory \
    --restart unless-stopped \
    -p 0.0.0.0:49374:49374 \
    -v ai-memory-data:/data \
    -e AI_MEMORY_AUTH_TOKEN="$TOKEN" \
    -e AI_MEMORY_ALLOWED_HOSTS="<server-ip>,localhost,127.0.0.1" \
    -e AI_MEMORY_LLM_PROVIDER=anthropic \
    -e ANTHROPIC_API_KEY=sk-ant-... \
    akitaonrails/ai-memory:latest
```

> 把 `<server-ip>` 换成客户端写进 `AI_MEMORY_SERVER_URL` 的地址；不要留着占位符。服务器拿它与每个请求的 HTTP `Host` 头比较，而不是与调用方源 IP 比较。占位符还在、或值与客户端所用地址不一致时，每个非环回请求都以 `403 Forbidden: forbidden host` 失败——哪怕带着有效 auth token，因为主机检查先跑。客户端可能用局域网 IP 也可能用主机名时，两个都列上：
> `-e AI_MEMORY_ALLOWED_HOSTS="192.168.1.50,homelab.local,localhost,127.0.0.1"`。
> 每个条目里端口可选：`192.168.1.50` 与 `192.168.1.50:49374` 都能匹配。

为什么正常非环回绑定同时需要 `AI_MEMORY_AUTH_TOKEN` 与 `AI_MEMORY_ALLOWED_HOSTS`，见 README 的[安全](/#安全)。bearer 认证不加密流量：局域网或远程访问请用 [HTTPS 反向代理指南](/https-via-proxy/)里现成的 [Caddy](https://github.com/akitaonrails/ai-memory/blob/main/docker/compose.tls.caddy.yml) 或 [Cloudflare Tunnel](https://github.com/akitaonrails/ai-memory/blob/main/docker/compose.tls.cloudflared.yml) 模板。代理经 HTTPS 服务 `/web` 时，还要在服务器环境设 `AI_MEMORY_AUTH__SECURE_COOKIE=true` 并关闭或重定向到该主机名的直接 HTTP 访问。直接 HTTP 下不要设它：浏览器那时会正确地扣住会话 cookie。

### 客户端侧（笔记本）

> 下面这些 `ai-memory` 命令需要这台机器上装了原生二进制或包装器；只有 Docker 镜像不够。它们改的是笔记本上的文件（`~/.claude.json` 与该智能体的钩子配置），`docker run --rm` 起的容器写不了。目前只有 Docker 的话，先装客户端。Windows 上照 [`docs/windows.md`](/windows/) 选场景 B、C 或 D——取决于你用 Docker Desktop、预构建二进制还是源码构建。其他平台见[不用 docker 运行 ai-memory](#不用-docker-运行-ai-memory)；`mise use -g github:akitaonrails/ai-memory` 覆盖大多数场景。继续之前用 `ai-memory --version` 验一下。它打印 "command not found" 说明安装还没把二进制放进这个 shell 的 `PATH`（Windows 上开个新终端，让安装器的 PATH 改动生效）。

```bash
export AI_MEMORY_SERVER_URL="http://<server-ip>:49374"
export AI_MEMORY_AUTH_TOKEN="$TOKEN"

ai-memory install-mcp   --client claude-code --apply
ai-memory install-hooks --agent  claude-code --apply
```

这会把钩子装到用户级（`~/.claude/settings.json`），每个 Claude Code 会话都被捕获。想改成逐仓库选择启用，在检出内部运行：

```bash
ai-memory install-hooks --agent claude-code --scope project --apply
```

它把该仓库被 gitignore 的 `.claude/settings.local.json` 写在 git 根（worktree 时是主检出的根）——即便从子目录启动，Claude Code 也从那里读这个文件（见 [Claude Code 在哪找每个文件](https://code.claude.com/docs/en/settings#where-claude-code-looks-for-each-file)）。Windows 上、以及仓库根就是你的家目录时，Claude Code 改读启动目录，所以安装器那时写到当前目录：从同一目录运行安装命令并启动 Claude Code。用户级文件不动。Claude Code 会把项目文件的钩子与用户级的合并，所以每台机器选一个作用域；另一作用域已带 ai-memory 钩子时安装器会提示。文件未被 git 忽略时安装器会警告（只有 Claude Code 自己创建该文件时才会把 `**/.claude/settings.local.json` 加进你的全局排除），且 token 无法持久化到数据目录之下时拒绝把 bearer token 嵌进去。更新既有文件时，备份写到 `<data_dir>/backups/claude-settings-local/`（仅属主可读），不放文件旁边，所以 `git status` 里不会出现新东西。在检出内部跑 `ai-memory uninstall --only hooks --apply` 会再次移除这些条目；在别处跑它不会伸进仓库，所以移除 ai-memory 之前要在每个项目作用域检出里各跑一次。否则那些文件会继续调用已被移除的二进制与数据目录。项目作用域安装是唯一存在的安装时，`upgrade` 与 `ai-memory run` 自动接线不动用户级文件。`upgrade` 替换钩子命令调用的二进制但不重写项目文件；想拿到钩子命令的变化，在每个检出里重跑 `install-hooks --scope project --apply`。`setup-agent` 与 `backup-agents` 只认用户级文件。仅限 Claude Code；其他智能体保持用户级钩子文件。

**SDK/ACP 宿主**（OpenBot、ACP 启动器）。以 `--setting-sources=project,local`（或任何排除 `user` 的值）为子进程启动 Claude Code、或经 `CLAUDE_AGENT_SDK_*` 环境启动 Claude Code 的桌面宿主，刻意不加载用户级 `~/.claude/settings.json` 与插件，所以用户作用域的 `install-hooks --apply` 与 `ai-memory@ai-memory` 插件对这些会话从不生效——`ai-memory doctor` 会显示该外壳在此运行、捕获会话为零。项目作用域声明的钩子在这些标志下会生效。把它们装进宿主启动智能体的那个文件夹（未必是你的当前目录），直接点名配置文件：

```bash
ai-memory install-hooks --agent claude-code --apply \
    --config-file <launch-dir>/.claude/settings.local.json
```

`--config-file` 把 ai-memory 钩子幂等地合并进该文件，保留其他键与第三方钩子；`uninstall --only hooks --apply --config-file <同一路径>` 再移除。在它旁边放一个 `.ai-memory.toml` 标记（`workspace = "<ws>"`、`project = "<proj>"`），会话才能归到正确的项目。之后 SessionStart 简报与交接会注入、会话被捕获。`doctor` 在未捕获的 Claude Code 行下打印同样的指引。

常见的客户端侧错误：

| 症状 | 原因 | 修复 |
|---|---|---|
| `ai-memory: command not found`（或 PowerShell `The term 'ai-memory' is not recognized`） | 这台机器没装原生客户端。只有 Docker 镜像，它写不了你的本地配置文件。 | 安装原生客户端（见上面的提示），开个新终端再试。 |
| `Error: GET /admin/status: server returned 403 Forbidden: forbidden host` | 服务器的 `AI_MEMORY_ALLOWED_HOSTS` 不含你连接所用的地址，常见原因是服务器的 `docker run` 里 `<server-ip>` 占位符没换。 | 在服务器上把 `AI_MEMORY_ALLOWED_HOSTS` 设成真实地址（见[服务器侧](#服务器侧家庭实验室宿主)），重启该容器，再从客户端跑一次 `ai-memory status`。 |
| `401 Unauthorized` | 客户端的 `AI_MEMORY_AUTH_TOKEN` 与服务器启动时的 token 不一致。 | 两侧用同一个 token 值。`generate-auth-token` 每次运行都造一个新随机 token；它不会取回既有的那个。 |

`--session-aware` 是可选的 Claude Code MCP 模式：

```bash
ai-memory install-mcp --client claude-code --session-aware --apply
```

它把静态 HTTP MCP 条目替换为本地 ai-memory stdio 桥——桥仍连接配置的远程服务器与 bearer token，同时转发 Claude 的生命周期会话 id。Docker 包装器安装上，包装器经其校验和验证的原生宿主客户端运行该桥，所以配置的环回服务器 URL 在宿主上解析。同一操作者在不同项目跑并发 Claude Code 会话时，配合 `[auto_scope] mode = "per_session"`。一次一个活跃项目时默认静态 HTTP 注册仍然合适。

设了 `CLAUDE_CONFIG_DIR` 时，claude-code 安装器匹配 Claude Code 自己的配置解析：`install-mcp` 把 MCP 注册写进 `$CLAUDE_CONFIG_DIR/.claude.json`（而非 `~/.claude.json`），`install-hooks` / `setup-agent` 定位 `$CLAUDE_CONFIG_DIR/settings.json`（而非 `~/.claude/settings.json`），`install-skills --scope global` 用 `$CLAUDE_CONFIG_DIR/skills`（而非 `~/.claude/skills`）。`uninstall` 同时扫家默认值与活跃的迁移路径。它发现不了不再设置的旧任意 `CLAUDE_CONFIG_DIR`。`install-hooks --scope project` 忽略该变量：Claude Code 从检出解析项目文件，不从配置目录。Docker 包装器为其既有 `$HOME` 绑定挂载之下的配置根转发该变量；迁移根在 `$HOME` 之外时用原生二进制。

macOS 与 Linux 上，原生钩子命令在二进制与数据目录位于你家目录之下时，以相对家目录的形式书写它们，如
`"$HOME/.local/share/ai-memory/native-runner/ai-memory" --data-dir "$HOME/..."`，
这样存进点文件仓库的配置文件对相同布局的其他用户或机器同样可用，重复应用也不改动它。`$HOME` 之外的路径、或含 `"`、`$`、`` ` ``、`\` 的路径保持绝对。给 `install-hooks` 或 `setup` 传 `--absolute-paths`，或设 `AI_MEMORY_HOOK_ABSOLUTE_PATHS=1`（`upgrade` 也遵守它），处处保留绝对路径。智能体必须在设了 `HOME` 的环境下运行钩子，因为 `"$HOME/..."` 形式要在 shell 里展开；智能体给不了 `HOME` 时用 `--absolute-paths`。Hermes 与 Pool 永远拿绝对路径，因为它们不经 shell 运行命令。

CLI 命令（`bootstrap`、`status`、`search`、`lint`、`auto-improve`、`curator`、`pending-writes` 等）自动继承这两个环境变量。`install-mcp`、`install-hooks`、`setup-agent` 也是：设了 `AI_MEMORY_SERVER_URL` 时，`install-mcp` 派生 `/mcp` 端点、`install-hooks` 用裸服务器源。

升级 ai-memory 之后，刷新既有项目里的托管路由包，让 Claude Code/OpenCode/Codex/Gemini 拿到新的工具指引与主动检索规则。从智能体里说 "refresh the ai-memory routing in this project"；从终端跑 `ai-memory install-instructions`（或非 Claude 提示词文件传 `--target AGENTS.md`）。更新幂等：`<!-- ai-memory:start -->` / `<!-- ai-memory:end -->` 之间的遗留长片段被就地替换为轻量片段，托管智能体技能随之安装或更新。

装进 `AGENTS.md` 且该项目也会从 Claude Code 使用时，让 `CLAUDE.md` 以裸的 `@AGENTS.md` 首行导入它。Claude Code 2.1.277 及更高只在不存在 `CLAUDE.md`、`.claude/CLAUDE.md` 或 `CLAUDE.local.md` 时才读 `AGENTS.md`——工作目录及其上层皆然。没有那条导入，只读 `CLAUDE.md` 的会话（旧版 Claude Code、AGENTS.md 插件关闭、`claude-md` Project instructions 设置、或开发者自己的 `CLAUDE.local.md`）会在会话开始错过已安装的块。见 [Claude Code memory](https://code.claude.com/docs/en/memory#agents-md)。

导入文件在上层目录时，用相对该文件的路径。每个空格用反斜杠转义，如 `@mobile\ app/AGENTS.md`；文件夹分隔用正斜杠，Windows 也不例外。`install-instructions` 打印的导入语句可直接复制。

---

## 配置 CLI URL 与认证

`ai-memory` 二进制是瘦 HTTP 客户端。它从不直接打开 wiki 或 SQLite；触碰状态的命令经运行中的服务器——唯一写入者。

配置是两个可选环境变量：

| 变量 | 默认 | 何时设置 |
|---|---|---|
| `AI_MEMORY_SERVER_URL` | `http://127.0.0.1:49374` | 服务器不在同一台机器上时，如 `http://192.168.0.90:49374`。 |
| `AI_MEMORY_AUTH_TOKEN` | 未设 | 服务器启用 bearer 认证时。 |

单笔记本环回服务器两者都不设。远程或家庭实验室服务器把两个都放进 shell rc 或 direnv 文件：

```bash
export AI_MEMORY_SERVER_URL="http://192.168.0.90:49374"
export AI_MEMORY_AUTH_TOKEN="<token>"
```

`install-mcp`、`install-hooks`、`setup-agent` 上的显式 `--server-url` 与 `--auth-token` 标志覆盖环境。为与你默认 CLI 目标不同的服务器生成配置时有用。

先跑了 `install-mcp --apply`、之后不带环境变量或标志跑 `install-hooks --apply` 时，钩子尽可能复用该智能体既有的 ai-memory MCP 条目。这让远程 MCP 配置与生命周期捕获指向同一服务器、而不是回退环回。

所有安装器的 `--apply` 模式保留符号链接的配置文件：原子更新写到符号链接目标（含缺失的最终目标），带时间戳的备份留在面向用户的配置路径旁。这保持 stow、chezmoi 等点文件管理安装的链接。

`init`、`serve`、`generate-auth-token` 不需要这些环境变量——它们要么创建本地文件、要么启动服务器本身。

### 默认项目解析（`--project-strategy`）

默认下，带有效 `upstream` 或 `origin` 远端的未声明检出使用规范化的仓库路径项目名；为升级安全，当前客户端显式发送这一选择。没有有效远端的仓库用 `basename(cwd)`，从 git 子目录运行也不例外。因为智能体外壳在工具调用之间保持工作目录，一次 `mkdir sub && cd sub` 就把会话剩余部分重新挂父到一个叫 `sub` 的幽灵项目。想让安装的每个会话都从 git 仓库根解析项目——收拢子目录与 worktree——把策略固化进钩子：

```bash
ai-memory install-hooks --apply --agent claude-code --project-strategy repo-root
```

`--project-strategy` 接受 `basename`（新安装默认；不固化任何东西）或 `repo-root`。之后的 `--apply` 省略它时保留已固化进该智能体 ai-memory 钩子的策略——包括包装器升级后的自动刷新。显式传 `basename` 移除既有的 `repo-root` 默认。这对每个智能体与投递路径都有效。逐仓库 `.ai-memory.toml` 标记自己的 `project_strategy` / `project` 仍然优先——见[标记文件参考](/marker-file/#安装级默认无标记)。

DeepSeek Harness（DSH）把这一选择存进其 Cordis 补丁指向的生成的 `dsh/hooks.json`。安装期间设过 `AI_MEMORY_HOOKS_HOST_ROOT` 的话，刷新钩子时保持指向同一目录，`upgrade` 才能同时恢复项目策略与服务器 URL。

---

## Android（Termux，实验性）

`linux-aarch64` 发布链接 glibc，所以在 Android 上起不来——Android 的加载器是 bionic。发布还提供 `ai-memory-android-aarch64.tar.gz`，用 Android NDK 为 `arm64-v8a`（API level 30，Android 11 或更新）构建。从发布页下载它与 `.sha256` 文件，核对校验和，解压进一个专属目录，比如 Termux 里的 `~/.local/lib/ai-memory`；`hooks/` 包必须与二进制同层。

`install.sh` 把 Termux 当 Linux、会挑 glibc 压缩包，`ai-memory upgrade` 也没有 Android 资产，所以安装与升级都要手工做。这个构建只验证过能启动（`ai-memory --version`）；HTTPS 连接（如 LLM 提供方、或通向远程服务器的 `mcp-bridge`）没有在上面测过。

## Homebrew（macOS 与 Linux）

`akitaonrails/tap` formula 为 macOS（Apple Silicon 与 Intel）与 Linux（x86_64 与 aarch64）安装发布二进制与钩子源。Linux 上它与 Linux 版 Homebrew 协作——Bazzite、Fedora Silverblue 这类原子发行版通常就是这样加命令行工具的。

```bash
brew install akitaonrails/tap/ai-memory
ai-memory setup
```

`ai-memory setup` 创建数据目录与它的 bearer token、安装并启动自己的用户服务（macOS 上是 LaunchAgent，Linux 上是 systemd 用户单元）、接好它发现的智能体并检查结果。formula 还定义了 `brew services` 条目。两者选一个，不要都用：用 `brew services start ai-memory` 时，先跑 `ai-memory init`，再用 `ai-memory setup --no-service` 接线智能体。`brew upgrade ai-memory` 在带版本的 Cellar 路径下替换二进制，所以 `ai-memory setup` 启动的服务应指向稳定的 `$(brew --prefix)/bin/ai-memory`（见上文关于带版本包路径的说明）。

## Fedora（RPM）

从[最新 GitHub 发布](https://github.com/akitaonrails/ai-memory/releases/latest)下载 `x86_64` 或 `aarch64` RPM，用 `sudo dnf install ./ai-memory-*.rpm` 安装。包含二进制、钩子源、系统与用户 systemd 单元、以及系统服务配置。单用户机器上照[一键原生安装](#一键原生安装installsh--ai-memory-setup)跑 `ai-memory setup`。手工路线则照下文[用户级服务](#用户级服务)或[系统服务](#系统级服务)的步骤。

## Arch Linux 原生包（AUR）

想要 `/usr/bin/ai-memory` 加 systemd 单元而非 Docker 包装器时用原生包。包安装一次二进制与钩子源；每个用户仍用自己的 `install-hooks --apply` 把智能体钩子脚本暂存进自己的家目录。

### 包选择

```bash
yay -S ai-memory-bin    # 预构建 Linux x86_64/aarch64 二进制，安装最快
yay -S ai-memory        # 从源码构建，x86_64 与 aarch64 都行
```

两个包安装相同的运行时布局：

| 路径 | 用途 |
|---|---|
| `/usr/bin/ai-memory` | 原生 CLI/服务器二进制。 |
| `/usr/share/ai-memory/hooks/` | `install-hooks` 用的打包钩子源包。 |
| `/usr/lib/systemd/system/ai-memory.service` | 系统级服务单元。 |
| `/usr/lib/systemd/user/ai-memory.service` | 逐用户服务单元。 |
| `/usr/lib/sysusers.d/ai-memory.conf` | 创建 `ai-memory` 系统用户。 |
| `/usr/lib/tmpfiles.d/ai-memory.conf` | 为系统服务创建 `/var/lib/ai-memory`。 |
| `/etc/ai-memory/config.toml` | 系统服务配置文件，作为 pacman 备份文件跟踪。 |
| `/etc/ai-memory/env` | 系统服务环境/秘密文件，作为 pacman 备份文件跟踪。 |

二进制本身不在系统与用户模式间猜。单元文件显式选择：

| 模式 | 数据目录 | 配置 | 环境/秘密 | 需要 sudo？ |
|---|---|---|---|---|
| 用户服务 | `~/.local/share/ai-memory` | `~/.config/ai-memory/config.toml` | `~/.config/ai-memory/env` | 否 |
| 系统服务 | `/var/lib/ai-memory` | `/etc/ai-memory/config.toml` | `/etc/ai-memory/env` | 是 |

不要在同一绑定地址上跑两个服务。它们可在磁盘上共存，但除非改一个配置里的 `bind`，只有一个能听 `127.0.0.1:49374`。

### 用户级服务

单用户工作站上用它。包装安装后无需 sudo、全部状态留在你的家目录。

捷径是 `ai-memory setup`：它做完下面所有事、还顺手接好你的智能体（见[一键原生安装](#一键原生安装installsh--ai-memory-setup)）。它把自己的单元写到 `~/.config/systemd/user/ai-memory.service`——同名时优先于打包单元——配置在 `~/.local/share/ai-memory/config.toml`。下面的手工步骤用的则是打包单元及其路径。

```bash
mkdir -p ~/.config/ai-memory ~/.local/share/ai-memory
ai-memory \
  --data-dir ~/.local/share/ai-memory \
  --config ~/.config/ai-memory/config.toml \
  init
```

全新数据目录上的 `init` 已经打开了 bearer 认证（token 在数据目录下的 `auth-tokens/default`）。想要 LLM 整编就编辑提供方设置：

```bash
$EDITOR ~/.config/ai-memory/config.toml
$EDITOR ~/.config/ai-memory/env
```

全新数据目录上的 `init` 还把一个随机的 root bearer token 写到 `~/.local/share/ai-memory/auth-tokens/default`（仅属主可读），并在配置里记录 `bearer_token_file = "auth-tokens/default"`，于是服务在除 `/healthz` 外的每条路由上都要求它。你从不需要手工复制它：`install-hooks --apply` 与 `install-mcp --apply` 在数据目录里找到它，钩子从那里读，Claude Code 被注册为 `ai-memory mcp-bridge` stdio 桥——启动时读该文件。Codex 与 Prime Agent 改为引用 `$AI_MEMORY_AUTH_TOKEN`；在启动它们的地方导出：

```bash
export AI_MEMORY_AUTH_TOKEN="$(cat ~/.local/share/ai-memory/auth-tokens/default)"
```

`install-mcp` 支持的其他每个客户端拿到的都是本地 stdio 条目，运行 `ai-memory mcp-bridge --no-session-id`、启动时同样读 token 文件，所以 `ai-memory` 必须在客户端看到的 `PATH` 上。ZCode 只收 HTTP 条目、会被拒绝；接受把 token 放进其配置的话，带标头手工加它的条目。

在这个默认之前创建的安装继续无认证运行。那时 `ai-memory status` 显示 `auth: none (loopback)`；跑 `ai-memory auth enable` 并重启服务即可打开 token。

启动并检查服务：

```bash
systemctl --user daemon-reload
systemctl --user enable --now ai-memory.service
systemctl --user status ai-memory.service
journalctl --user -u ai-memory.service -f
```

想让服务在你登出后继续跑：

```bash
loginctl enable-linger "$USER"
```

验证 HTTP 服务器：

```bash
curl -s http://127.0.0.1:49374/healthz
# 预期 {"status":"ok"}。/healthz 不需要 token；`curl -sI http://127.0.0.1:49374/mcp`
# 没有它时回答 401。
```

### 系统级服务

共享工作站、局域网机器、或服务器应独立于任何登录用户运行的家庭实验室式宿主上用它。

确保包创建的用户与状态目录存在，然后以该服务用户初始化数据布局：

```bash
sudo systemd-sysusers /usr/lib/sysusers.d/ai-memory.conf
sudo systemd-tmpfiles --create /usr/lib/tmpfiles.d/ai-memory.conf
sudo -u ai-memory ai-memory \
  --data-dir /var/lib/ai-memory \
  --config /etc/ai-memory/config.toml \
  init
```

编辑系统配置与秘密：

```bash
sudoedit /etc/ai-memory/config.toml
sudoedit /etc/ai-memory/env
```

包把 `/etc/ai-memory/env` 装成仅 root 可读，因为它可能持 API key。让其他用户能读的备份或日志别碰它。

`init` 还把 root bearer token 写到了 `/var/lib/ai-memory/auth-tokens/default`，仅 `ai-memory` 用户可读。想把自己登录的智能体接到这台服务器，先把它复制进你用户的数据目录一次；之后 `install-mcp` 与 `install-hooks` 就能在那里找到它：

```bash
install -d -m 0700 ~/.local/share/ai-memory/auth-tokens
sudo cat /var/lib/ai-memory/auth-tokens/default \
  | install -m 0600 /dev/stdin ~/.local/share/ai-memory/auth-tokens/default
```

局域网暴露时，在 `/etc/ai-memory/config.toml` 设非环回绑定与允许主机。`init` 写入的 bearer 已保护每条路由；`/etc/ai-memory/env` 里设 `AI_MEMORY_AUTH_TOKEN` 只是为了替换它：

```toml
bind = "0.0.0.0:49374"
allowed_hosts = ["homelab", "192.168.0.90", "localhost", "127.0.0.1"]
```

这里不需要设 `server_url`。`config.toml` 与 `AI_MEMORY_SERVER_URL` 都没点名时，瘦客户端命令从 `bind` 派生它，所以本地 `ai-memory status` 到达的是这台服务器而非默认端口。未指定的 bind 映射到环回（`0.0.0.0` 变 `127.0.0.1`，`[::]` 变 `[::1]`）。只有客户端经一个它不绑定的地址到达服务器时才设 `server_url`，比如反向代理或隧道之后：

```toml
server_url = "https://memory.example"
```

```bash
# 可选：替换 init 写的 token
TOKEN=$(ai-memory generate-auth-token)
printf 'AI_MEMORY_AUTH_TOKEN=%s\n' "$TOKEN" | sudo tee -a /etc/ai-memory/env
```

系统单元跑在与 NixOS 模块相同的沙箱里：无 capabilities、`MemoryDenyWriteExecute`、受限的地址族与命名空间、私有 `/dev`、`UMask=0077`。二进制依赖 JIT 运行时的 CLI 型 LLM 提供方（比如构建在 Node.js 上的）在 `MemoryDenyWriteExecute` 下起不来。用 drop-in 只放宽那一条指令（`sudo systemctl edit ai-memory.service`，然后在 `[Service]` 下加 `MemoryDenyWriteExecute=false`）。

启动并检查服务：

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now ai-memory.service
sudo systemctl status ai-memory.service
journalctl -u ai-memory.service -f
```

从宿主验证：

```bash
curl -sI http://127.0.0.1:49374/handoff
# 没有 bearer token 时 401 Unauthorized。
```

### 原生服务的 LLM 提供方登录

> **你不需要付费的平台 API key**。ai-memory 的 LLM 功能（整编、lint、auto-improve）都是选择启用的，启用时你可以用**已经在付费的订阅**认证，而不是按量计费的 API key：ChatGPT Plus/Pro/Codex 套餐经 `openai-oauth`（`ai-memory auth login openai-oauth`），或 GitHub Copilot 套餐经 `copilot`（`ai-memory auth login copilot`）。（经 `anthropic-oauth` 的 Claude Pro/Max 目前会被 Anthropic 拒绝；见[下文](#经-claude-订阅接入-anthropicoauth)。）完整表格见 [`docs/llm-providers.md`](/llm-providers/)。也完全可以不用 LLM：默认的零 LLM 路径在没有任何提供方的情况下照样捕获、检索（FTS）并写基于规则的摘要，[`docs/local-embeddings.md`](/local-embeddings/) 还能让向量检索免密钥。

API-key 提供方放进相应的 env 文件：

```bash
# 用户服务
printf 'AI_MEMORY_LLM_PROVIDER=anthropic\nANTHROPIC_API_KEY=sk-ant-...\n' >> ~/.config/ai-memory/env
systemctl --user restart ai-memory.service

# 系统服务
sudoedit /etc/ai-memory/env
sudo systemctl restart ai-memory.service
```

OAuth 式提供方把 token 写进所选数据目录。用与服务相同的 `--data-dir` 与 `--config` 对跑登录：

```bash
# 用户服务
ai-memory \
  --data-dir ~/.local/share/ai-memory \
  --config ~/.config/ai-memory/config.toml \
  auth login openai-oauth

# 系统服务
sudo -u ai-memory ai-memory \
  --data-dir /var/lib/ai-memory \
  --config /etc/ai-memory/config.toml \
  auth login openai-oauth
```

GitHub Copilot 同样用 `auth login copilot`。对 OIDC issuer 做逐开发者原生钩子认证时，改在开发者选定的数据目录跑 `auth login oidc-device`：

```bash
ai-memory auth login oidc-device \
  --issuer "https://issuer.example.com/realms/team" \
  --client-id "ai-memory-cli"
```

issuer、及其发现文档列出的 device 与 token 端点必须用 `https`。明文 `http` 只在 `localhost`、`127.0.0.1` 与 `::1` 上接受，用于本地测试 issuer。认证请求不跟随重定向；刷新前会先复核旧版本存下的 token 端点，再发送 refresh token。

存储的 OIDC access token 也被瘦客户端 HTTP 命令（`status`、`search`、`read-page`、`write-page`、`backup`、`embed` 等）在未配置静态 `AI_MEMORY_AUTH_TOKEN` / `[auth].bearer_token` 时使用。静态 bearer 认证仍优先。这面向外部 OIDC 感知的网关/桥；原生 ai-memory 服务器认证仍用静态 root bearer / DB 用户 token，且除非网关把接受的 OIDC 认证翻译成 ai-memory 接受的上游认证，`/admin/*` 保持仅 root。

OIDC/Keycloak 的 `sid` 声明描述登录提供方的会话，不是 ai-memory 用于 `[auto_scope]` 隔离的编码智能体会话。网关可以传播已认证的 user/client/agent 头，但 `X-Memory-Actor-Session-Id` 应只含来自会话感知桥的真实生命周期钩子会话 id。

改提供方设置后重启服务：

```bash
systemctl --user restart ai-memory.service      # 用户模式
sudo systemctl restart ai-memory.service        # 系统模式
```

### 原生安装后接智能体 CLI

本地环回服务器（CLI 会找到 `init` 写的 token 文件，所以命令行上不带 token）：

```bash
ai-memory install-mcp   --client claude-code --apply
ai-memory install-hooks --agent  claude-code --apply
```

并发 Claude Code 会话：在服务器配置设 `[auto_scope] mode = "per_session"` 并给 `install-mcp` 命令加 `--session-aware`。本地与局域网服务器都适用；生成的 stdio 桥继续用 `AI_MEMORY_SERVER_URL` / `--server-url` 与 `AI_MEMORY_AUTH_TOKEN`。

bearer 保护的本地或局域网服务器：先导出端点。MCP URL 含 `/mcp`；钩子 URL 是裸源。

```bash
export AI_MEMORY_SERVER_URL="http://127.0.0.1:49374"
export AI_MEMORY_AUTH_TOKEN="$TOKEN"

ai-memory install-mcp   --client claude-code --apply
ai-memory install-hooks --agent  claude-code --apply
```

`install-hooks` 在 `/usr/share/ai-memory/hooks` 下找打包的钩子源，然后把可运行副本暂存到 `~/.local/share/ai-memory/hooks/<agent>/` 下，让智能体能执行你用户拥有的文件。包升级后重跑 `install-hooks --apply` 刷新那些暂存副本。

### 钩子延迟预期

有钩子能力的智能体为每个生命周期事件起一个短命钩子进程。一次成功的工具调用通常同时触发 pre-tool 与 post-tool 事件，所以每次调用的开销付两遍。作为量级参考，原生 macOS aarch64 上一次独立的 v1.29.0 评测测得每次 `posix-native` 调用约 145 ms（每次完成的工具调用约 290 ms）、每次遗留 `.sh` 调用约 172 ms。

那些数字是一台主机的测量，不是基准也不是性能保证。进程启动、文件系统与安全软件、所选数据目录、认证与宿主负载都会改变结果。原生钩子快路径跳过完整配置加载与追踪，通常本地暂存而不是等服务器，所以在受支持处保持安装器的原生默认。延迟敏感的部署在选择启用额外捕获事件或选脚本回退之前，应该先测自己的智能体宿主。

### 捕获策略能力与刷新

`[capture] ignore_paths` 只由原生 `ai-memory hook` 命令与生成的 OpenCode/OMP/Pi/OpenClaw 集成强制。本地安装器在受支持处选原生命令。Linux/macOS Docker 包装器还把普通 `install-hooks` 经其校验和验证的原生宿主客户端路由，所以快速开始路径也被覆盖。遗留 `.sh`/`.ps1` 钩子、显式 `AI_MEMORY_HOOK_PLATFORM=posix|windows`、`setup-agent`、以及纯远程/手工 Docker 脚本包不强制。升级后重跑 `install-hooks --agent <agent> --apply` 或刷新/重装生成的插件；安装器能力输出反映所选集成。权威参考见[捕获排除](/marker-file/#捕获排除capture-exclusions)。

生命周期观察体的限额独立于 10 MiB 的 HTTP 请求限制。用户提示词与压缩后摘要保留至多 16 KiB；通知与工具摘录保留至多 2 KB。原生 `ai-memory hook` 命令在那些字段进入本地暂存或链路之前 UTF-8 安全地截断。服务器对每个集成（含脚本与生成的客户端）重复事件专属上限——与原生钩子一样同时保留超长用户提示词的开头与结尾——然后在任何观察到达 SQLite 或 FTS 之前、净化之后施加 16 KiB 兜底。原生钩子命令直接调已安装的二进制，所以升级那个二进制就足以拿到客户端侧上限。

**禁用 Claude Code 提示词捕获**。受监管或混合信任的机器可以让 Claude Code 其余的生命周期捕获保持开启，同时阻止 `UserPromptSubmit` 文本进入本地暂存或链路：

```bash
ai-memory install-hooks --agent claude-code --no-capture-prompts --apply
```

安装器只移除 ai-memory 的提示词钩子，保留注册在同一事件下的第三方钩子。之后的裸 `install-hooks --apply`（含升级刷新）继承该禁用状态。用 `--capture-prompts` 显式重新启用。这两个选项仅限 Claude Code：一些其他智能体用其提示词钩子注入交接上下文，移除它会打断连续性。禁用提示词捕获会降低会话摘要与召回质量，因为用户意图不再进入观察流；工具与会话边界捕获照旧。

**只捕获选择启用的仓库**。上面的控制收窄捕获*什么*；这个收窄*哪里*。默认下没有 `.ai-memory.toml` 标记的仓库仍被捕获，所以一台跨很多检出工作的机器自动捕获每一个新检出——忘掉标记意味着捕获更多而不是更少。允许清单模式反转这一点：

```bash
ai-memory install-hooks --apply --capture-mode allowlist
```

没有标记的仓库于是**完全不发出生命周期事件**——不是裁剪过的事件。事件在钩子进程里被丢弃，到不了本地暂存也到不了链路，所以从未选择启用的仓库不会有任何东西写盘。让一个仓库选择启用只需在其中放一个 `.ai-memory.toml` 标记——正是那个已经配置路由与 `ignore_paths` 的文件。

**它只由原生 `ai-memory hook` 命令强制执行**——与 `[capture] ignore_paths` 已适用的同一边界、同样的原因：门跑在钩子二进制内部、就在它暂存之前。

那是普通 `install-hooks --apply` 在 Linux、macOS 与 Windows 上写入的东西，所以常规安装被覆盖。不被覆盖的是*脚本*安装：打包的 shell/PowerShell 钩子直接 POST 到服务器、从不执行二进制，所以没有任何东西读取该模式。实践中即遗留 `posix`/`windows` 平台覆盖（`AI_MEMORY_HOOK_PLATFORM`）、远程 `setup-agent` 流程与手工 Docker 脚本包安装。Linux/macOS Docker 包装器的普通 `install-hooks` 路径用其原生宿主客户端、已被覆盖。`install-hooks --apply` 打印生效的模式，并在它写入的安装无法强制执行时警告。

在该边界内模式不按智能体分：它一次存进数据目录、每个原生钩子命令都读它，无论哪个智能体调用。这也意味着之后的裸 `install-hooks --apply`——包括 `ai-memory upgrade` 里的自动刷新——按构造不打扰它而不是重新探测它。每次 `--apply` 都打印生效模式。用 `--capture-mode denylist` 回到默认。

在任何仓库上验证而不改变任何东西：

```bash
printf '{"cwd":"%s"}' "$PWD" | ai-memory hook --event user-prompt-submit \
    --agent claude-code --server-url "$AI_MEMORY_SERVER_URL" --check-capture
```

`--check-capture` 只检查策略、不暂存、不排放、不联系服务器，需要一个命名待测目录的 JSON payload。输出里 `"admits_capture": false` 意味着该仓库什么都不捕获；`"marker_present"` 显示向上查找是否发现了标记。

注意代价：每个你没标记的仓库失去召回，而你*本打算*捕获的仓库在你补上它的标记之前保持沉默。

**把不同仓库发给不同服务器**。一个安装可以把捕获投递到多个 ai-memory 服务器，比如每个组织一个。用 `ai-memory server add <name> --url <url> --root <dir> --auth-token-stdin` 注册每台服务器一次，然后在每个仓库的 `.ai-memory.toml` 里设 `server = "<name>"`。没有该键的仓库继续用 `install-hooks` 配置的服务器。解析不了的 profile 丢弃事件而不是回退。原生钩子命令路由 profile，生成的 OpenCode 插件（`opencode`、`opencode2`）让 profile 仓库经那条原生钩子路由（传 `--expected-profile`，所以查找分歧或缺二进制时丢弃而非回退）；其他生成的集成与脚本钩子仍会丢弃被路由的仓库。见 [`marker-file.md`](/marker-file/)。

有些智能体外壳把助手最后一轮附在其 `Stop` 事件上——Claude Code 以原始 `last_assistant_message` 发送。默认该文本从不持久化：原生钩子二进制在它到达本地暂存或链路之前剥掉原始字段，服务器到达时防御性地再剥。

**选择启用捕获**（#196）。可以选择启用存储助手最后一轮的净化、2 KB 钳制摘录作为 Stop 体。这是**双重选择启用**——先开服务器、再开客户端：

1. **服务器**：在生效的 `<data_dir>/config.toml`（或服务配置的 TOML 文件）设 `capture_assistant = true`，或设 `AI_MEMORY_CAPTURE_ASSISTANT=true`，然后重启 `ai-memory serve`。
2. **客户端**：带标志为你的智能体重装钩子：

   ```bash
   ai-memory install-hooks --agent claude-code --capture-assistant --apply
   ai-memory install-hooks --agent codex --capture-assistant --apply
   ai-memory install-hooks --agent opencode --capture-assistant --apply
   ai-memory install-hooks --agent antigravity --capture-assistant --apply
   ai-memory install-hooks --agent pi --capture-assistant --apply
   ai-memory install-hooks --agent omp --capture-assistant --apply
   ```

客户端在摘录碰暂存或链路之前净化（内建模式）并截断；服务器存储前用自己的 `[sanitize]` 模式重洗。任一侧关闭——或标记畸形——Stop 保持为空。不带 `--capture-assistant` 重跑 `install-hooks` 保留既有的选择启用。要移除它，跑 `ai-memory uninstall --only hooks --apply --yes`，再不带标志重装。`--capture-assistant` 在原生钩子平台上支持 Claude Code、Codex、OpenCode 2（`--agent opencode`，或 `--agent opencode2` 不探测）、Antigravity CLI（`--agent antigravity-cli`，别名 `antigravity`）、Junie、OMP（`--agent omp`）与 Pi（`--agent pi`）。其他智能体或使用兼容脚本时安装器拒绝该标志、而不是启用一个无法生效的东西。Pi 与 Antigravity CLI 到达回复的路径与 Claude Code、Codex 不同——Pi 没有原始助手字段，它的扩展从已保存会话里读最后一条 `role: "assistant"` 消息、经原生 `ai-memory hook` 二进制管道送出（绝不经扩展自己的 HTTP），这是唯一运行净化器的路径；Antigravity CLI 在完成的回合检查点 `Stop` 上，从对话经校验的 `transcriptPath` 读该回合最后的 `DONE` `PLANNER_RESPONSE` `content`（从不读 `thinking`）。助手文本隐私敏感——启用前读 `SECURITY.md` 里关于它能含什么、流向哪里（整编/评审者提示词、以及配置了云 LLM 提供方时发出去）的笔记。

原生 Claude Code 安装升级二进制即可，暂存中待排的事件排放时同样剥掉原始字段。Linux/macOS Docker 包装器经其校验和验证的宿主客户端安装同一条原生钩子命令。显式选择 `.sh`/`.ps1` 兼容回退（`AI_MEMORY_HOOK_PLATFORM=posix|windows`）或使用远程/手工 Docker 脚本包的安装无法净化助手文本，所以仍带原始字段的 `Stop` payload 被脚本整体丢弃而不是逐字 POST。即便保留该回退，服务器收到时仍会在持久化前剥掉任何原始字段。

原生 `ai-memory hook --event ...` 命令在本地暂存事件。POSIX shell 包与 PowerShell（`.ps1`）包也暂存，但只在失败时：它们先 POST，当服务器不可达、答 5xx、或答 408、425、429（过载的服务器会要求重试）时才把事件写进同一个 `<data_dir>/hook-spool/` 契约，然后在下一次投递成功后排放积压。其他任何 4xx 是永久拒绝、不重试。POSIX、PowerShell 与生成的 TypeScript 排放对原生 OIDC 条目不动，留给 `ai-memory hook-drain` 去解析或从 `auth.json` 刷新凭据。它们在同一有界扫描内继续处理其他合格条目。会话启动在取交接前做短的有界清理排放；易取消的边界事件（`stop`、`pre-compact`、`session-end`）启动分离的 `hook-drain` 辅助进程，让投递不依赖单个关机钩子活下来。脚本包在首次 POST 前分配一个幂等键，事件进暂存后保持该键。处理了事件但丢了批次响应的服务器不会重复其观察或已完成的会话结束效果；观察提交后处理停止的话，重试重跑下游工作。SessionEnd 原子地提交其结束水位线与自动交接；发现该事务已完整的重试完成任何被中断的 wiki 提交、持久提供方入队与摄取键完成，而不加第二条交接。那些不完整的效果在服务器标记事件完成前保持至少一次。

外壳在发出 `SessionEnd` 之前被终止（含 API 配额或 429 截断）时，下一次会话启动不需要合成的关闭来恢复上下文。服务器在同一项目与所有者边界内挑最近活跃的实质性开放会话，注入其最新 64 条净化观察的只读快照，上限 6,000 字符。它不做滚动转录副本、不读其他项目的观察、也不关闭源会话——那可能仍是一个合法的并行智能体。近期提示词与有界的工具及生命周期元数据始终可用。最新的助手状态只有在上文所述的 Claude Code 助手捕获开启时才出现。确认被弃置的源不再活跃后，用 `finalize-session` 收尾。

Unix 上，辅助进程可用时用受信 `setsid` 启动器、否则回退独立进程组；Windows 用 detached/breakaway 进程标志。暂存有上限，所以永久不排的积压最终被修剪而非无界，但旧的未投递事件可能丢失。到 10,000 文件上限时原生钩子不再排新事件。它做一次有界 200 ms 的直接投递尝试，失败时把事件携带的转录数据（token 用量、Antigravity 提示词与回复）留在未读状态，等暂存腾出空间后由后续事件一并发出。Antigravity 的回复只随同一回合更晚的 `Stop` 回来，而其提示词也被满暂存拒绝的 `Stop` 会跳过直接尝试，所以该回复既不会被发两次、也不会先于其提示词发出。

原生钩子排放默认在 8 次失败轮次后丢弃事件，含服务器不可达的轮次。在 `<data_dir>/config.toml` 的 `[hook_spool]` 下设 `max_attempts = 0`（或设 `AI_MEMORY_HOOK_SPOOL_MAX_ATTEMPTS=0`）可以一直重试，直到 7 天年龄上限或 10,000 文件暂存上限生效。正值设定丢弃前的失败轮次数。同样的边界适用于 `ai-memory run` 退化离线启动所依赖的这份暂存（见[托管工作流](/managed-workstreams/)）。

内置时序在面向智能体的路径上保持短，但高延迟或大积压实例可在智能体环境用整分钟运行时环境变量调高；无需重跑 `install-hooks`：

| 环境变量 | 内置默认 | 最大覆盖 | 钳制什么 |
|---|---:|---:|---|
| `AI_MEMORY_HOOK_DRAIN_TIMEOUT_MINUTES` | 3 秒 | 60 分钟 | 排放期间每个事件 POST |
| `AI_MEMORY_HOOK_HANDOFF_TIMEOUT_MINUTES` | 3 秒 | 60 分钟 | 同步的 `session-start` 交接 GET |
| `AI_MEMORY_HOOK_START_BUDGET_MINUTES` | 3 秒 | 60 分钟 | `session-start` 等待排放锁与清理排放的总时长 |
| `AI_MEMORY_HOOK_BACKGROUND_DRAIN_BUDGET_MINUTES` | 5 分钟 | 60 分钟 | 分离的 `hook-drain` 辅助在后台排放边界之后可花的总时长 |
| `AI_MEMORY_HOOK_INCREMENTAL_THRESHOLD` | 32 条事件 | 正整数 | 触发一次 250 ms `post-tool-use` 追赶排放的暂存积压量 |
| `AI_MEMORY_HOOK_SPOOL_MAX_ATTEMPTS` | 8 次失败轮次 | 非负整数 | 丢弃事件前的失败排放轮次；`0` 只禁用按轮次数的丢弃 |

重试设置也可写成 `<data_dir>/config.toml` 里 `[hook_spool]` 下的 `max_attempts`；两者都设时运行时环境优先。设了但无效的 `AI_MEMORY_HOOK_SPOOL_MAX_ATTEMPTS` 值（非数字）回退内置默认 8、压过任何 `config.toml` 值，与时序变量同一约定。零值下 7 天年龄上限与 10,000 文件暂存上限仍然生效。

时序值必须是正整分钟。缺失、空、非数字或零值回退内置默认；超过 60 被钳制。增量阈值是正的事件计数；无效值回退 32。

服务器侧钩子摄取还有可选的逐来源限流器，供需要防护单个失控智能体会话的共享或远程安装。在服务器上把 `AI_MEMORY_HOOK_RATE_PER_SEC` 设为每行为者/会话来源的令牌补充率；`0` 或未设禁用限流器。设 `AI_MEMORY_HOOK_RATE_BURST` 覆盖突发大小（默认等于补充率，启用时最少一令牌）。限流器在键数与键字节数上都有界，`/hook/batch` 排放可跳过超预算来源、仍接受之后无关来源。

### 原生服务操作

```bash
# 用户服务
systemctl --user restart ai-memory.service
systemctl --user stop ai-memory.service
journalctl --user -u ai-memory.service -n 100

# 系统服务
sudo systemctl restart ai-memory.service
sudo systemctl stop ai-memory.service
journalctl -u ai-memory.service -n 100
```

备份仍用同一 CLI，只要指向服务数据目录：

```bash
# 用户服务
ai-memory --data-dir ~/.local/share/ai-memory backup --to ~/ai-memory-backup.tar.gz

# 系统服务
sudo -u ai-memory ai-memory --data-dir /var/lib/ai-memory backup --to /var/lib/ai-memory/backup.tar.gz
```

包移除不删数据。只有刻意想抹掉记忆时才停服务并移除状态：

```bash
systemctl --user disable --now ai-memory.service
sudo systemctl disable --now ai-memory.service

# 可选破坏性清理：
rm -rf ~/.local/share/ai-memory ~/.config/ai-memory
sudo rm -rf /var/lib/ai-memory /etc/ai-memory
```

### 维护者集成测试

正常 CI 跑 `scripts/check-native-packaging.sh`——一个宿主安全的回归检查，用临时备用根给 `systemd-analyze`、`systemd-sysusers`、`systemd-tmpfiles`。它验证单元语法、预期路径、sysusers 输出、tmpfiles 规则、env 文件模式与 AUR shell 语法，而不写宿主 `/usr`、`/etc`、`/var` 或碰真实服务。

仓库还有一个手工 Arch 集成框架，刻意不进日常 CI——它创建一次性 distrobox、安装包、启动真实 systemd 服务、可能要几分钟：

```bash
scripts/test-native-arch-systemd-distrobox.sh
```

它验证 AUR 元数据形状、构建当前工作树、把原生布局装进一次性 Arch 容器、用 `systemctl` 启动系统服务、在临时 systemd 监管下启动用户档命令、并检查 `/usr/share/ai-memory/hooks` 下打包的钩子源能被 `install-hooks` 暂存。

该脚本的破坏性部分检测不到容器/distrobox 环境时拒绝运行。

有用的旋钮：

```bash
AI_MEMORY_NATIVE_TEST_BOX=ai-memory-native-test scripts/test-native-arch-systemd-distrobox.sh
AI_MEMORY_NATIVE_TEST_KEEP_BOX=1 scripts/test-native-arch-systemd-distrobox.sh
AI_MEMORY_NATIVE_TEST_IMAGE=quay.io/toolbx/arch-toolbox:latest scripts/test-native-arch-systemd-distrobox.sh
```

---

## Nix / NixOS

面向用户的 NixOS 模块设置在 [README NixOS 小节](https://github.com/akitaonrails/ai-memory/blob/main/README.md#nixos)（`nixosModules.default`、`services.ai-memory.enable`）。本节是 flake 与模块的维护者测试阶梯：CI 跑什么、每层证明什么。

包不捆绑 `git`：模块把 `pkgs.git` 加进服务的 `PATH`，仅装包则需要在包旁边装 `git`。不要为了提供它而包一层二进制（原因见 README 小节）。

### 维护者测试阶梯

1. **包冒烟**：`nix build .#packages.<system>.default` 然后
   `scripts/check-nix-packaging.sh ./result`（二进制 `--version`、hooks
   树、配置模板、`nix run`）。Linux 在每个按路径过滤的
   `nix.yml` PR 上跑；Darwin 只在计划任务 / `workflow_dispatch` / `nix` 或
   `full-ci` label 下跑。
2. **求值契约**：`nix build .#checks.x86_64-linux.nixos-module-eval`
   与 `nixos-sandbox-parity`。廉价的仅 Linux 断言，覆盖 enable/bind/
   `--config`/secrets 接线、仅 API 与 web 挂载、拒绝消息（age+sops 互斥、
   `settings.auth` 与 `settings.bind` 里的秘密）、转义的 `ExecStart`（`--data-dir`、
   `serve`、`--transport http`）、默认 `StateDirectory` 与自定义
   `dataDir` 的 tmpfiles/`ReadWritePaths`、以及与
   `nix/systemd-sandbox.nix` 的沙箱键一致性。随 Linux 包作业跑在按路径过滤的 PR 上。
3. **Toplevel → OCI → 容器冒烟**：一条闭包路径。构建
   `packages.x86_64-linux.nixos-ai-memory-docker` 会（经 nixpkgs docker-image tarball）
   构建一次 `system.build.toplevel`；没有独立的裸 toplevel CI 作业。然后：

```bash
scripts/test-nixos-systemd-container.sh
```

   该脚本导入 rootfs、跑特权 systemd 容器、检查 `systemctl is-active ai-memory` 与容器内 `curl /healthz`（模块默认环回 bind 经 Docker `-p` 不可达）、在
   `/var/lib/ai-memory` 下写一个标记、重启单元，并（默认）重挂一次具名卷。在 `nix.yml` 里被门控为计划任务 /
   `workflow_dispatch` / `nix` 或 `full-ci` label（不是每个 Cargo.lock 升级都跑）。

**非目标**（不要以为上面阶梯覆盖了这些）：

- A→B flake/包升级或 SQLite-wiki 迁移矩阵
- 详尽的类型化 settings 覆盖（未知 TOML 键用 `freeformType`）
- 没有真实单元启动的软/假 systemd
- 声称已发布的 app Docker 镜像覆盖 NixOS 模块路径
- Darwin / 多架构 NixOS OCI（设计上仅 Linux x86_64）

容器冒烟的有用旋钮：

```bash
AI_MEMORY_NIXOS_TEST_KEEP=1 scripts/test-nixos-systemd-container.sh
AI_MEMORY_NIXOS_TEST_VOLUME=0 scripts/test-nixos-systemd-container.sh
AI_MEMORY_NIXOS_TEST_IMAGE=ai-memory-nixos-test scripts/test-nixos-systemd-container.sh
AI_MEMORY_DOCKER=podman scripts/test-nixos-systemd-container.sh
```

---

## macOS 菜单栏应用

Mac 上，自包含的菜单栏应用是 GUI 安装路径：它捆绑原生 `ai-memory` 二进制与 `hooks/` 树、接管既有 LaunchAgent（`com.github.akitaonrails.ai-memory`）、并打开 `/web`、`ai-memory status`、`config.toml`、数据目录与日志。它不用第二个仪表盘取代那些工具。

需要 rustup（它应用 `rust-toolchain.toml` 钉住的 Rust 版本，Homebrew 或发行版的 `rust` 不行），以及 Xcode 16.2 或更高（Swift 6）：

```bash
git clone https://github.com/akitaonrails/ai-memory
cd ai-memory
./companions/ai-memory-macos/build.sh
open "companions/ai-memory-macos/dist/AI Memory.app"
```

把 **AI Memory.app** 拖进 `/Applications`，然后从菜单条目（无 Dock 图标）点 **Install & Start Server**。状态项变绿后，用捆绑的二进制接一个智能体，让 `install-hooks` 找到同层的 `hooks/` 树：

```bash
BIN="/Applications/AI Memory.app/Contents/Resources/runtime/ai-memory"
"$BIN" install-mcp --client claude-code --apply
"$BIN" install-hooks --agent claude-code --apply
```

持久记忆仍在 `~/Library/Application Support/ai-memory`。替换 `.app` 就是一次更新，不会重写那棵树。预构建 tarball、源码构建、Docker 包装器与手工 launchd 路径仍在 [`docs/macos.md`](/macos/)。伴生源码：[`companions/ai-memory-macos`](https://github.com/akitaonrails/ai-memory/blob/main/companions/ai-memory-macos)。

## 配置其他智能体 CLI

> `install-mcp --server-url` 接受裸服务器源或完整 MCP 端点，缺失的 `/mcp` 恰好补一次。
> `install-hooks --server-url` 取裸服务器**源**（如 `http://homelab:49374`）——钩子脚本自己追加 `/hook`、`/handoff` 等。

每个智能体 CLI 需要两样东西：

1. **MCP 注册**——让智能体能调 `memory_query`、`memory_recent`、`memory_handoff_accept`。
2. **生命周期钩子**——让服务器自动捕获会话事件。
   没有它，智能体仍能查记忆，但捕获变手工。

Claude Desktop、VS Code Copilot、Zed 今天仅 MCP。[README 支持矩阵](/#支持矩阵)里带钩子能力的客户端（含 Pi 与 Zero）都有经 `install-hooks` 的生命周期捕获路径。

> **钩子安装模式**。本地受支持的配置默认宿主原生命令。Claude Code 可用其受支持的 Windows exec 形式（`command` = 真实 `ai-memory.exe`、`args` = `hook --event ...` 的 argv token）；其他智能体按各自钩子 schema 用原生单命令字符串。PowerShell/Git Bash 脚本包是兼容性回退、不强制 capture-policy v1。Linux/macOS Docker 包装器为普通 `install-hooks` 调用下载校验和验证的原生宿主客户端。纯远程/手工 Docker 脚本安装仍走两步路径：(1) `docker cp` 捆绑脚本到你的家目录，(2) `docker run --rm install-hooks` 渲染配置片段。OpenClaw、OpenCode、OMP、Pi 不同：它们用生成的 TypeScript 插件/扩展文件，所以那些客户端不需要 shell 脚本提取。

### OpenAI Codex

```bash
# MCP 片段（合并进 $CODEX_HOME/config.toml，默认 ~/.codex/config.toml）：
docker run --rm akitaonrails/ai-memory:latest \
    install-mcp --client codex \
    --server-url "http://homelab:49374/mcp" \
    --auth-token "$TOKEN"

# 钩子——提取脚本 + 渲染配置：
docker cp ai-memory:/usr/local/share/ai-memory/hooks ~/.ai-memory/
docker run --rm akitaonrails/ai-memory:latest \
    install-hooks --agent codex \
        --hooks-dir ~/.ai-memory/hooks \
        --server-url "http://homelab:49374" \
        --auth-token "$TOKEN"
```

`install-mcp` 写的 Codex 条目设 `default_tools_approval_mode =
"approve"`，所以 ai-memory 的读工具无需确认即可运行，并为每个标注破坏性的工具加 `[mcp_servers.<name>.tools.<tool>]` 与 `approval_mode = "prompt"`（`memory_delete_page`、`memory_forget_sweep`、`memory_restore_page`、交接 accept/cancel 工具、message pop/cancel 工具、以及 `memory_feedback`），Codex 运行它们前会先问。重装保留你自己设的逐工具 `approval_mode`。两个键都在 Codex 的[配置参考](https://developers.openai.com/codex/config-reference)里。

原生 Codex 工具钩子用顶层 `tool_name`、`tool_input`、`tool_response` 与 `tool_use_id` 字段（对照 CLI 0.154.0 验证）。ai-memory 在 `PreToolUse` 与 `PostToolUse` 上记录工具族与调用 ID；`Bash`、`apply_patch` 这类已识别工具还在 `PostToolUse` 上保留净化后的响应摘录，含元数据至多 2 KB。结构化 JSON 响应走同一有界摘录路径平铺。输入不会复制进观察，未知工具（含未识别的 MCP 名）只保留元数据。单凭 `PostToolUse` 证明不了成功，所以 Codex 的结果保持 `unknown`。

捕获排除仍在原生暂存之前运行。Codex 的 `apply_patch` 把补丁文本放在 `tool_input.command`，捕获策略拿不到直接文件路径。`ignore_paths` 生效时那些事件只保留元数据；ai-memory 不解析补丁或 shell 文本来推断路径。工具事件按正常的 32 事件追赶阈值或生命周期排放边界投递，所以一个小的活跃回合可能还有排队事件。

Codex CLI 0.145.0 及更高暴露原生 `SessionEnd` 钩子。`Stop` 被捕获为回合边界、会话保持开放；原生 `SessionEnd` 触发最终摘要、交接与自动改进资格。Codex 何时结束会话见 [Codex hook lifecycle](https://learn.chatgpt.com/docs/hooks#sessionend)。旧客户端或错过会话结束投递时，运行：

```bash
ai-memory finalize-session
# 加 --all 关闭此 workspace/project 下每个匹配的开放 Codex 会话
# 或精确定位一个并发会话（与 --all 互斥）
ai-memory finalize-session --session-id <uuid>
```

### Antigravity 生命周期钩子

Antigravity（`agy` CLI、桌面 App 与 IDE，读同一个全局 `~/.gemini/config/hooks.json`）没有会话结束事件，其钩子 payload 也不携带用户提示词。`install-hooks --agent antigravity-cli` 接线它五个[有文档的钩子](https://antigravity.google/docs/hooks/)：

- `SessionStart` 记录会话开始，并把待处理交接作为 `injectSteps` 系统消息注入——它在对话里保留给后续回合。
- `PreInvocation` 在每次模型调用前运行。只有 `invocationNum = 0`（用户回合的开始）才做事：原生钩子从对话转录（`transcriptPath`）读该回合的提示词并记录为用户提示词。在不触发 `SessionStart` 的构建上，第一回合的 `PreInvocation` 改为记录开始并认领交接。逐对话标记把任一种开始限制为一次，所以对话收尾期间创建的交接仍为下一会话保持开放。
- `PreToolUse` 与 `PostToolUse` 捕获工具调用。
- `Stop` 结束一个执行循环。模型完成了回合（`terminationReason` 为 `NO_TOOL_CALL`，网页上写作 `model_stop`）且没有东西还在跑（`fullyIdle: true`）时，服务器写一个回合检查点：刷新该会话的摘要页与它那支开放交接，并保持对话开放——OpenCode 2 走的也是这条路。回合开始之后转录新获得的提示词在 `Stop` 之前记录，所以检查点包含它们。被取消、失败或预算受限的循环不是检查点。

每个事件都归档在第一个非空 `workspacePaths` 条目的项目下。payload 的 `cwd` 是智能体的默认命令目录，仓库之外文件上的工具调用会把它挪到该文件所在目录，所以 `cwd` 只在 `workspacePaths` 未点名目录时使用（#2888）。

全局 CLI 安装还会在 `~/.gemini/antigravity-cli/settings.json` 里配置 `statusLine` token 观察者。Antigravity 在 Windows 上经 `cmd.exe`、在 macOS 与 Linux 上经 `sh` 启动观察者。已有 status line 命令时观察者沿用同一 shell。

转录只在 `transcriptPath` 指向对话自己的
`~/.gemini/<app>/brain/<conversationId>/.system_generated/logs/transcript.jsonl`
（或 CLI 报告的旁边那个 `transcript_full.jsonl`）时才被读，`<app>` 是 `antigravity`、`antigravity-cli` 或 `antigravity-ide` 之一。brain 目录在 `~/.gemini/<app>/brain` 之外的 Antigravity ACP 智能体，操作者可通过 `<data_dir>/config.toml` 里的 `[capture] antigravity_transcript_roots` 或 `AI_MEMORY_ANTIGRAVITY_TRANSCRIPT_ROOTS` 选择启用额外的本地根（按 OS 路径列表分隔，至多 16 个不含 `.`/`..` 段的绝对根；绝不从 `.ai-memory.toml` 或钩子 payload 读取）。别的文件、别的对话的转录、以及通向对话之外的符号链接目录都会被拒绝。一个钩子在 100 ms 文件系统时限下至多读 8 MiB；超时则光标不动，下个钩子重试。`<data_dir>/hook-state/antigravity-transcripts/` 下的有界光标从上次读停的地方续读。单行工具输出超过 8 MiB 时，后续钩子按块跳过它。助手捕获开启时，检查点 `Stop` 可以在提示词钩子之后接着跳、并捡起其后的回复。钩子自己注入的步骤被跳过，CLI 的 `<USER_REQUEST>` 包裹内的文本保留，每条提示词在服务器再净化之前都像其他任何内容一样被钳制与清洗。其摄取键来自对话与步骤，所以重复读取只存一次。shell 与 PowerShell 回退钩子不解析转录，捕获允许清单不收的检出完全不读。

没有任何东西能区分关掉的 Antigravity 窗口与仍在使用的对话，所以检查点的交接只在对话安静 10 分钟后才交给同项目的新会话。想立刻交出、或排队选择启用的 SessionEnd 整编，显式关闭对话：

```bash
ai-memory finalize-session --agent antigravity-cli
# 加 --all 只为关闭此作用域下每个匹配的开放 Antigravity 会话
# 或加 --session-id <uuid> 关闭一个确切的并发会话
# 首次 finalize 后对话若又继续，重新关闭以覆盖新的观察
# （没有新东西的重跑是无害的 no-op）
ai-memory finalize-session --agent antigravity-cli --reopen --session-id <uuid>
```

对活动钩子没捕获其提示词的会话（shell 回退钩子、或转录捕获之前的安装），`finalize-session` 在会话结束前从 `agy` 的 `~/.gemini/antigravity-cli/history.jsonl` 重放其类型化提示词（仅对话与 workspace 都匹配该会话的行），摘要页与交接用它们构建。每条提示词按 `backfill` 键控，所以重新关闭只存一次、首次 finalize 之后输入的提示词随下一次到达。捕获允许清单不收的检出一条也不发，`--all-owners` 不重放任何东西（其他用户的提示词不在这台机器的历史里）。历史缺失或提不出提示词时，导出回退到所选对话有界的、做了包含检查的 brain 转录，只保留显式用户输入步骤。`agy -p` 不写 `history.jsonl` 行，所以该回退补上它的提示词。

升级后重跑 `ai-memory install-hooks --agent antigravity-cli --apply`。更早发布的安装把 `session-start` 处理器挂在 `PreInvocation` 上、没有 `SessionStart` 条目；原生钩子把它读作首回合回退（带转录提示词与回合检查点），直到重装补上 `SessionStart`。

### Devin CLI

Devin 把用户级配置放在 Linux/macOS/WSL 的 `~/.config/devin/`（Windows 是 `%APPDATA%\devin\`）：`mcp_config.json` 放 MCP 服务器，`config.json` 里的 `hooks` 键放生命周期钩子。项目级钩子给 `install-hooks` 传 `--config-file .devin/hooks.v1.json`；ai-memory 随后写入平铺的项目事件映射。

```bash
ai-memory install-mcp --client devin --apply \
    --server-url "http://homelab:49374/mcp" \
    --auth-token "$TOKEN"

ai-memory install-hooks --agent devin --apply \
    --server-url "http://homelab:49374" \
    --auth-token "$TOKEN"

ai-memory install-skills --agent devin
```

Devin 的钩子词汇表接近 Claude Code，有两个重要差异：

- Devin 在压缩后发 `PostCompaction` 并带 `summary` 字段；ai-memory 记录为 `post-compaction`。
- Devin 不暴露子智能体 start/stop 钩子，所以 ai-memory 无法为 Devin 捕获嵌套子智能体边界。

`SessionStart` 钩子经 Devin 的 `hookSpecificOutput.additionalContext` 注入待处理交接。真实 Devin 的 `SessionStart` 与 `PostToolUse` payload 可能缺 `session_id` 与 `cwd`；ai-memory 现在在 payload 省略时从 `DEVIN_PROJECT_DIR` 或钩子进程工作目录推断 cwd、必要时从钩子状态铸造/复用逐宿主会话 id，所以那些事件仍被捕获。payload 提供的值永远优先。

### Kimi Code

Kimi Code 把 MCP 服务器放 `~/.kimi-code/mcp.json`、生命周期钩子放 `~/.kimi-code/config.toml`；设 `$KIMI_CODE_HOME` 时两者一起移动。CLI 也接受 `--agent kimi` 别名。`install-mcp` 写服务器 URL 时带 `?flavor=moonshot` 查询，因为 Moonshot API 拒绝工具参数 schema 里根级 `anyOf`/`oneOf`/`allOf`（「moonshot 风味 json schema」）。ai-memory 服务器以平铺 schema 应答风味请求，其他客户端保持上游形状。

```bash
ai-memory install-mcp --client kimi-code --apply \
    --server-url "http://homelab:49374/mcp" \
    --auth-token "$TOKEN"

ai-memory install-hooks --agent kimi-code --apply \
    --server-url "http://homelab:49374" \
    --auth-token "$TOKEN"
```

`install-hooks` 把 `[[hooks]]` 条目合并进 `config.toml`，保留同一文件持有的提供方/模型设置。条目覆盖 12 个事件（`SessionStart`、`SessionEnd`、`UserPromptSubmit`、`PreToolUse`、`PostToolUse`、`PostToolUseFailure`（Kimi Code 把工具失败与成功调用分开报告；它复用 post-tool-use 处理器）、`Stop`、`StopFailure` 与 `Interrupt`（错误结束回合或用户打断时，两者都替代 `Stop` 触发并复用 stop 处理器）、`SubagentStart`、`SubagentStop`、`PreCompact`），且本地安装默认用原生 `ai-memory hook --event … --agent kimi-code` 命令（本地暂存加批量投递、强制 capture-policy v1）；`~/.local/share/ai-memory/hooks/kimi-code/` 下暂存的脚本包是兼容性回退（POST 到 `/hook`，失败的投递先暂存等后续排放，不强制 capture-policy v1）。待处理交接经钩子 stdout 在 `UserPromptSubmit` 注入，Kimi Code 把它作为用户消息附加到回合前的模型上下文；Kimi Code 触发 `SessionStart` 但丢弃该钩子的 stdout，所以旧版本装的钩子消费了交接却没投递。既有原生钩子命令调当前 `ai-memory` 二进制、升级即拿到修正的投递行为。只为脚本回退安装重跑 `ai-memory install-hooks --agent kimi-code --apply` 刷新其暂存脚本。

Kimi Code 钩子条目只接受 `event`、`matcher`、`command`、`timeout`；多余字段让整个 `config.toml` 加载失败，所以偏好 `install-hooks --apply` 而非手编。

### Command Code

Command Code 把用户作用域 MCP 与钩子配置放在 `~/.commandcode/` 下独立 JSON 文件里。两样都装：

```bash
ai-memory install-mcp --client command-code --apply \
    --server-url "http://homelab:49374/mcp" \
    --auth-token "$TOKEN"

ai-memory install-hooks --agent command-code --apply \
    --server-url "http://homelab:49374" \
    --auth-token "$TOKEN"
```

接受别名 `commandcode`、`cmdc`、`cmd`。`install-mcp` 把原生 HTTP 条目合并进 `~/.commandcode/mcp.json`；`install-hooks` 只把 Command Code 的四个稳定事件（`SessionStart`、`PreToolUse`、`PostToolUse`、`Stop`）合并进 `~/.commandcode/settings.json`，保留其他设置与钩子处理器。钩子定义刻意省略 `matcher`：Command Code 文档把省略解释为「所有工具」，而 `SessionStart` 或 `Stop` 上任何 matcher 都会阻止该生命周期钩子触发。

本地安装用原生 `ai-memory hook` 命令，所以 Command Code 原生的 `session_id` 与 `cwd` 直接归因；识别的 `shell_command`、`read_file`、`write_file`、`edit_file` payload 与其他原生集成走同一有界捕获排除策略。待处理交接经 `hookSpecificOutput.additionalContext` 在 `SessionStart` 注入。

Command Code 稳定的 `Stop` 事件结束一个回合、不是会话。需要立即整编与交接时，最后一轮之后收尾开放会话：

```bash
ai-memory finalize-session --agent command-code
ai-memory finalize-session --agent command-code --session-id <uuid>
```

ai-memory 不安装 Command Code Mods。Mods 跑任意非沙箱代码、稳定钩子或托管会话路径不需要它们。

托管会话选择启用：

```bash
ai-memory run command-code
ai-memory run command-code --yolo --model <model-id>
```

别名 `commandcode`、`cmdc`、`cmd` 选同一适配器。默认可执行文件在 Unix 上是 `command-code`、原生 Windows 上是 `cmdc`。全新会话保留 Command Code 原生 UUID；回来的会话用精确 `--session <uuid>`。只读适配器只接受观察到的 v3 头、要求其 UUID 文件名与规范 `cwd` 匹配检出、排除 checkpoint/prompt sidecar、隐藏推理、图像与提供方元数据，并在可见事件上保留 `parentId` 作分支出处。未知的未来转录版本在 schema 审计前失败关闭。直接 `cmd`、`cmdc`、`command-code` 启动保持不变。

### IBM Bob

IBM Bob IDE 与 Bob Shell 共享 `~/.bob/settings` 之下的全局设置。MCP 与生命周期捕获一起装：

```bash
ai-memory install-mcp --client ibm-bob --apply \
    --server-url "https://memory.example/mcp" \
    --auth-token "$TOKEN"
ai-memory install-hooks --agent ibm-bob --apply \
    --server-url "https://memory.example" \
    --auth-token "$TOKEN"
```

接受 `bob` 别名。MCP 以 Bob 原生的 `streamable-http` 条目带 `protocolNegotiation: "legacy"` 合并进 `mcp.json`；这跳过 Bob 非标准的发现探测、改用标准 MCP 握手。钩子合并进 `settings.json` 的根 `hooks` 对象，保留其他设置与处理器。安装器只用 IDE 与 Shell 共有的五个事件，把待处理交接作为普通 `SessionStart` 上下文投递，并对工具事件强制捕获排除。

Bob 没有真正的会话结束事件。需要立即拿摘要与交接时，最后一轮之后用 `ai-memory finalize-session --agent ibm-bob`。托管 `ai-memory run ibm-bob` 恢复不受支持，因为 Bob 没有文档化稳定的原生转录存储。见 [IBM Bob 的 MCP 与钩子细节](/mcp-install/)。

### Qwen Code

Qwen Code（`qwen`）把 MCP 服务器与生命周期钩子放在同一个用户文件 `~/.qwen/settings.json` 里。两者一起装：

```bash
ai-memory install-mcp --client qwen-code --apply \
    --server-url "https://memory.example/mcp" \
    --auth-token "$TOKEN"
ai-memory install-hooks --agent qwen-code --apply \
    --server-url "https://memory.example" \
    --auth-token "$TOKEN"
```

接受 `qwen` 与 `qwencode` 别名。MCP 以 Qwen 的 `httpUrl` streamable-HTTP 条目（`timeout` 单位毫秒）合并进 `mcpServers`；裸 `url` 键是遗留 SSE 传输。token 文件安装改写 stdio `ai-memory mcp-bridge --no-session-id` 条目，而不把 bearer 放进 `headers`。钩子合并进根 `hooks` 对象，保留其他设置与处理器。每条都运行带空 matcher 的原生 `ai-memory hook --event … --agent qwen-code` 命令；没有脚本包。接线十一个事件：`SessionStart`、`UserPromptSubmit`、`PreToolUse`、`PostToolUse`、`PostToolUseFailure`（工具抛错时 Qwen 用它替代 `PostToolUse`）、`PreCompact`、`Stop`、`StopFailure`（API 错误或循环检测结束回合时替代 `Stop` 触发）、`SessionEnd`、`SubagentStart` 与 `SubagentStop`。捕获排除适用于 Qwen 的 Gemini 式工具（`write_file`、`read_file`、`run_shell_command`、`grep_search`、`glob`）。用户提示词捕获只用 Qwen 带来源信息的 `submitted_prompt`；只出现在 `prompt` 里的自动续写或重试内容不会被存储、也不会被解读为重载请求。

`SessionStart` 钩子经 `hookSpecificOutput.additionalContext` 投递上一会话的交接。没有可投递的东西时，`SessionStart` 与 `UserPromptSubmit` 什么都不打印，因为 Qwen 会把那个 stdout 注入会话。交互式 `SessionStart` 可能不带 `cwd`；钩子随后用 `QWEN_PROJECT_DIR`——Qwen 在每条命令钩子上都导出它。两者都没点名目录时，钩子仍记录事件但不取交接；接力棒（baton）保持开放给 `memory_handoff_accept`。Qwen 触发真正的 `SessionEnd`，所以不需要 `finalize-session`。

`ai-memory setup` 在 `~/.qwen` 存在时接线 Qwen Code。`ai-memory uninstall` 移除条目。Qwen 读 `AGENTS.md` 与 `QWEN.md`；仅 Qwen 的 `backup-agents` 运行保留这两个文件、`~/.qwen/settings.json`、`~/.qwen/skills` 与共享的 `~/.agents/skills`。托管 `ai-memory run qwen` 恢复不受支持，因为 Qwen 没有文档化稳定的原生转录存储。装完新开一个 Qwen 会话，让它重载 `settings.json`。见 [Qwen Code 的 MCP 与钩子细节](/mcp-install/)。

### Qoder

Qoder CLI 与 IDE 共享 `~/.qoder/settings.json`。MCP 与生命周期捕获一起装：

```bash
ai-memory install-mcp --client qoder --apply \
    --server-url "https://memory.example/mcp" \
    --auth-token "$TOKEN"
ai-memory install-hooks --agent qoder --apply \
    --server-url "https://memory.example" \
    --auth-token "$TOKEN"
```

MCP 条目用 Qoder 的 stdio 形状运行 `ai-memory mcp-bridge --no-session-id`。因此它无需起第二个服务器就能到达本地或远程 ai-memory 服务器，但仍是静态客户端：项目作用域的 MCP 调用必须传 `workspace` 与 `project`。钩子安装器在添加 `SessionStart`、`UserPromptSubmit`、`PreToolUse`、`PostToolUse`、`PostToolUseFailure`、`PreCompact`、`Stop` 与 `SessionEnd` 时保留其他设置、服务器与处理器。待处理交接作为 SessionStart `hookSpecificOutput.additionalContext` 投递；仅捕获的上下文钩子保持沉默。payload 省略 `cwd` 时，只用 Qoder 有文档的 `QODER_PROJECT_DIR`。

`ai-memory setup` 探测 `~/.qoder`；Qoder 拥有那些共享路径时，`backup-agents` 保留其设置与共享的 `~/.agents/skills` / `AGENTS.md` 资产。改钩子后重启 Qoder。托管 `ai-memory run qoder` 与原生转录回填都不声称支持，因为 Qoder 没有文档化稳定的转录存储契约。见[详细 MCP 与钩子说明](/mcp-install/)。

### MiniMax Code

MiniMax Code（`mcode`，别名 `minimax-code`）把用户 `mcp.json` 与本地插件放在其数据目录 `$MINIMAX_DATA_DIR` 或 `~/.minimax` 里。MCP、钩子与技能一起装：

```bash
ai-memory install-mcp --client mcode --apply \
    --server-url "https://memory.example/mcp" \
    --auth-token "$TOKEN"
ai-memory install-hooks --agent mcode --apply \
    --server-url "https://memory.example" \
    --auth-token "$TOKEN"
ai-memory install-skills --scope global --agent agents
```

MCP 条目是 Claude Code 的形状（`type: "http"`、`url`、可选 `headers`），位于 `<data dir>/mcp.json` 的根 `mcpServers` 映射下。TUI、`mcode exec` 与 `mcode acp` 都读该文件。token 文件安装改写 stdio `ai-memory mcp-bridge --no-session-id` 条目，bearer 永不进 `mcp.json`。mcode 不向 MCP 转发生命周期会话 id，所以项目作用域调用要显式传 `workspace` 与 `project`。

钩子是本地插件。`--apply` 写 `<data dir>/plugins/ai-memory/.claude-plugin/plugin.json`（清单），并把 ai-memory 的条目合并进旁边的 `hooks/hooks.json`，保留该文件里的其他钩子。重跑改动任一文件时，旧副本进 ai-memory 自己数据目录下的 `backups/mcode-plugin/`、不进插件目录，所以 `uninstall` 仍能移除整个目录。mcode 自行发现并启用本地插件，无需 `mcode plugin enable` 步骤，并在 TUI、`mcode exec` 与 `mcode acp` 里加载其钩子。`mcode plugin list` 把它显示为 `ai-memory@local`。每条都运行带空 matcher、10 秒 `timeout` 的原生 `ai-memory hook --event … --agent mcode` 命令；mcode 会丢弃 timeout 不是 1 到 10 整数的处理器。接线九个事件：`SessionStart`、`UserPromptSubmit`、`PreToolUse`、`PostToolUse`、`PreCompact`、`Stop`、`SessionEnd`、`SubagentStart` 与 `SubagentStop`。钩子在清空的环境里运行，所以 bearer 从数据目录下的 token 文件到达它，绝不来自 shell。

mcode 发送 Claude Code 形状的 payload。输入符合 Claude Code schema 时，它把 `bash`、`read`、`write`、`edit`、`task` 改名为 `Bash`、`Read`、`Write`、`Edit`、`Agent`，否则保留自己的小写名（`read` 与 `write` 用 `path`）。捕获排除两种拼写都读，外加 `grep` 与 `glob`。`[capture] ignore_paths` 生效时，`task_output` 与 `run_code` 只记元数据，因为两者都可能返回策略要隐藏的文件。TUI 与 `mcode exec` 默认用 Programmatic Tool Calling：模型写一个 `run_code` 程序去调其他工具。mcode 随后为 `run_code` 触发 `PreToolUse`、为程序做的每次调用触发 `PreToolUse`/`PostToolUse`（用 Claude Code 的名字），所以排除对那些调用同样生效。

`SessionStart` 钩子打印上一会话的交接，mcode 把它加进会话。没有可投递的东西时，`SessionStart` 与 `UserPromptSubmit` 什么都不打印。payload 省略 `cwd` 时，钩子只回退到 mcode 的 `MINIMAX_PROJECT_DIR`。

**mcode 只在会话被归档时、或在仍运行的进程里闲置 30 分钟后才触发 `SessionEnd`**。`mcode exec` 的一次运行与 ACP 的 `session/close` 结束都没有它。用 `ai-memory finalize-session --agent mcode` 关闭完成的会话——它写摘要页并把接力棒交给下一个会话。

mcode 读 `CLAUDE.md` 再读 `AGENTS.md`，并从共享的 `~/.agents/skills` 与 `.agents/skills` 加载智能体技能。数据目录存在时 `ai-memory setup` 接线 mcode，`backup-agents` 保留 `mcp.json`、`plugins/` 与共享资产，`ai-memory uninstall` 移除 MCP 条目、并在 ai-memory 独占时删除 `<data dir>/plugins/ai-memory`（与第三方钩子共享时只剥离 ai-memory 的钩子条目）。没有 `ai-memory run mcode` 适配器、也没有转录回填。装完新开一个 mcode 会话让它加载插件。见 [MiniMax Code 的 MCP 与钩子细节](/mcp-install/)。

### Kiro CLI

Kiro CLI 有一个 MCP 面与两个互不兼容的生命周期钩子格式。ai-memory 经显式安装器目标支持两者：`kiro-cli` 保持 v2 目标、`kiro-cli-v3` 选独立 v3 注册。全局 MCP 文件是 `$KIRO_HOME/settings/mcp.json`、默认 `~/.kiro/settings/mcp.json`；项目作用域条目传 `--config-file .kiro/settings/mcp.json`。

```bash
ai-memory install-mcp --client kiro-cli --apply \
    --server-url "https://memory.example/mcp" \
    --auth-token "$TOKEN"
```

`kiro` 别名等价。安装的 URL 含 `?flavor=bedrock`，让 Kiro 的 Bedrock 后端拿到无根级 `anyOf`、`oneOf`、`allOf` 的 schema；嵌套 schema 与运行时校验保持完整。Kiro 对非环回远程服务器要求 HTTPS，所以 CLI 在改文件之前拒绝明文 HTTP 的家庭实验室 URL。按[HTTPS 反向代理](/https-via-proxy/)配置反向代理。

用 `kiro-cli` 智能体值装 v2 钩子。省略 `--server-url` 时，`install-hooks` 可从上面的托管 MCP 条目推断钩子源与 bearer token。

```bash
# 默认 v2 引擎：把钩子合并进每个既有全局智能体配置。
ai-memory install-hooks --agent kiro-cli --apply

# 项目本地的 v2 智能体覆盖同名全局智能体。显式更新所选
# 本地配置，而不是假设全局副本在跑。
ai-memory install-hooks --agent kiro-cli --apply \
    --config-file .kiro/agents/<agent-name>.json
```

v2 引擎把 camelCase 钩子存在智能体 JSON 文件里。ai-memory 只更新既有 `$KIRO_HOME/agents/*.json` 文件；它不会捏造 Kiro 从不选择的智能体。那个目录为空时先创建并选择一个智能体。Kiro 给[项目本地智能体优先于全局](https://kiro.dev/docs/cli/custom-agents/configuration-reference/)，所以活跃定义在 `.kiro/agents/` 下时用 `--config-file`。任何文件被改之前先全部解析，无关智能体字段、第三方钩子、以及每个智能体既有的 `--project-strategy` 保持完好。

安装注册 spawn、user-prompt、pre-tool、post-tool 与 stop 捕获，ai-memory 不可用时保持失败开放，并经成功的 `agentSpawn` stdout 投递待处理交接。已验证的 v2 工具 payload 强制 `[capture] ignore_paths`；未识别的 payload 形状存为有界元数据而不暴露文件内容。

用显式 `kiro-cli-v3` 目标装 v3 钩子。这个区分是刻意的：`kiro` 与 `kiro-cli` 继续指 v2，升级就不能静默把既有安装改写成不兼容格式。独立注册经交互式 Kiro CLI 2.16.2 `--v3` 会话做过验收测试。

```bash
# $KIRO_HOME/hooks（默认 ~/.kiro/hooks）下的全局 v3 注册。
ai-memory install-hooks --agent kiro-cli-v3 --apply

# 项目本地 v3 注册。
ai-memory install-hooks --agent kiro-cli-v3 --apply \
    --config-file .kiro/hooks/ai-memory.json
```

v3 安装器写有文档的独立 `version: "v1"` schema、PascalCase 触发器。它保留共享文件里的第三方条目、拒绝不支持的 schema 版本或与 ai-memory 保留钩子名冲突的第三方条目、并把仅捕获命令限定在一秒。SessionStart 得五秒，让 ai-memory 有界的交接取数能完成。两个引擎用同一净化钩子入口边界：有文档与实时的 `tool_name`/`tool_input` 文件操作遵守 `[capture] ignore_paths`，未知文件工具 payload 形状退化为仅元数据捕获。

Kiro v2 的 `stop` 事件结束一个回合、不是会话。最后一轮之后显式关闭匹配的会话；同项目开着多个 Kiro 会话时用确切 id：

```bash
ai-memory finalize-session --agent kiro-cli
ai-memory finalize-session --agent kiro-cli --session-id <uuid>
```

`ai-memory uninstall --only hooks --apply --yes` 只从全局 v2 智能体、当前项目的 `.kiro/agents` 目录、以及 ai-memory 的全局/当前项目 v3 注册中移除精确的 ai-memory 条目。纯生成的 v3 文件被删除；共享文件里的第三方条目留下。`ai-memory run kiro`（别名 `kiro-cli`）管理默认 v2 引擎并尊重 `$KIRO_HOME`；加 `--v3`、`--mode`、或 `--agent-engine v3` 做版本安全的 v3 恢复。一旦关联，之后裸的 Kiro 启动透明恢复存储的引擎，且裸 `ai-memory run` 会考虑两个互不兼容存储的检出本地会话。见[托管工作流](/managed-workstreams/#原生适配器行为)。

### Pool（Poolside Agent CLI）

Pool 从其运行的每个仓库根的项目作用域 `.poolside/settings.yaml` 读生命周期钩子——没有用户全局钩子文件供 ai-memory 合并。`install-hooks --agent pool`（别名 `poolside`）因此把钩子脚本暂存到稳定的用户全局位置，并打印可直接粘贴的 `hooks:` 片段；ai-memory 刻意不写你仓库内部的文件（`--scope project` 为 Claude Code 写的、被 gitignore 的 `.claude/settings.local.json` 是唯一例外）。

```bash
# 暂存脚本并打印待粘贴进
# <repo>/.poolside/settings.yaml 的片段：
ai-memory install-hooks --agent pool --apply \
    --server-url "http://homelab:49374" \
    --auth-token "$TOKEN"
```

该片段接上 Pool 的五个有文档事件——`SessionStart`、`UserPromptSubmit`、`PreToolUse`、`PostToolUse` 与 `Stop`（Claude 形状名，stdin 上 snake_case JSON payload，对照 Poolside CLI v1.0.16 验证）。本地安装用原生 `ai-memory hook` 命令，所以 Pool 有文档的 `tool_name`/`tool_input` 文件操作遵守 `[capture] ignore_paths`，未知文件工具 payload 形状退化为仅元数据捕获。

Pool 没有真正的会话结束事件；`Stop` 是轮次边界。最后一轮之后显式关闭会话；同项目开着多个 Pool 会话时用确切 id：

```bash
ai-memory finalize-session --agent pool
ai-memory finalize-session --agent pool --session-id <uuid>
```

Pool 容忍钩子 stdout，但来自 `SessionStart` stdout 的模型可见上下文注入未被证实，所以会话启动钩子只捕获、从不取（单次使用的）交接——前一会话的交接经 MCP `memory_handoff_accept` 工具恢复。不声称有第一方 `install-mcp` 客户端与托管工作流（`ai-memory run pool`）：Pool 的原生存储契约未被证实，见[托管外壳贡献](/managed-harness-contributions/)。

### ZCode（z.ai）

ZCode 在 `~/.zcode/cli/config.json` 的根 `hooks` 块里接生命周期钩子——与它其他 CLI 注册同一文件。`install-hooks --agent zcode`（别名 `zai`）把你已有的第三方钩子围绕其左右、把 ai-memory 的条目合并进该块，且幂等：重跑只剥离 ai-memory 自己的条目（以 `statusMessage: "ai-memory capture"` 标记）并就地重写。

```bash
ai-memory install-hooks --agent zcode --apply \
    --server-url "http://homelab:49374" \
    --auth-token "$TOKEN"

# 预览确切的 hooks 块而不写任何东西：
ai-memory install-hooks --agent zcode \
    --server-url "http://homelab:49374"
```

条目是 exec 形式 `{"type": "process", "command": <ai-memory>, "args": […]}`。ZCode 以事件 JSON 在 stdin、无 shell 地启动它们，原生 `ai-memory hook` 命令直接读取，所以本地暂存、bearer 认证与 `[capture] ignore_paths` 排除全部适用。每个发出的键都来自 ZCode 有文档的钩子 schema（`type`、`command`、`args`、`enabled`、`timeoutMs`、`statusMessage`）；ZCode 丢弃带未文档化键的条目，所以一个都不发。接线六个有文档的触发器：`SessionStart`、`UserPromptSubmit`、`PreToolUse`、`PostToolUse`、`PostToolUseFailure` 与 `Stop`（对照内嵌引擎 v0.16.5 实测验证）。工具抛错时 `PostToolUseFailure` *替代* `PostToolUse` 触发，并被转发到同一捕获通道、错误保留为观察结果。`PermissionRequest` 刻意不装：它的钩子链与交互式权限客户端竞争，快的客户端决定会中止落败的钩子，所以被动捕获该事件在设计上不可靠。

ZCode 把 `SessionStart` stdout 作为模型上下文注入（`hookSpecificOutput.additionalContext`），所以与 Pool、Zero、Grok 不同，上一会话的交接在会话开始时自动投递。没有真正的会话结束事件（每回合结束都触发 `Stop`），所以显式关闭完成的会话；同项目开着多个 ZCode 会话时用确切 id：

```bash
ai-memory finalize-session --agent zcode
ai-memory finalize-session --agent zcode --session-id <uuid>
```

尚不声称有第一方 `install-mcp` 客户端与托管工作流（`ai-memory run zcode`）。

### GitHub Copilot CLI

Copilot CLI 的配置在 `~/.copilot`（或 `$COPILOT_HOME`）。`install-mcp --client copilot-cli` 把远程服务器条目合并进那里的 `mcp-config.json`，`install-hooks --agent copilot-cli` 用 Copilot 独立的 `{"version": 1, "hooks": {…}}` 格式写 `hooks/ai-memory.json`，围绕每个文件里已有的第三方条目合并：

```bash
ai-memory install-mcp --client copilot-cli --apply \
    --server-url "http://homelab:49374/mcp" \
    --auth-token "$TOKEN"
ai-memory install-hooks --agent copilot-cli --apply \
    --server-url "http://homelab:49374" \
    --auth-token "$TOKEN"
```

确切的条目与项目级 `.mcp.json` / `.github/mcp.json` 替代方案见 [MCP 指南](/mcp-install/)。

事件用 PascalCase 名（`SessionStart`、`PreToolUse`……）配置，这让 Copilot 发送 VS Code/Claude 兼容的 snake_case payload（`session_id`、`cwd`、`tool_name`、`tool_input`、`tool_result`），ai-memory 既有的提取因此适用、原生命令强制 `[capture] ignore_paths`。接线十个事件（Claude Code 十二个减去 `StopFailure` 与 `Interrupt`），含 `PostToolUseFailure`——工具出错时 Copilot 用它替代 `PostToolUse`。条目直接位于各事件数组里、无 `matcher`：Copilot 在 `SessionStart`、`Stop`、`SessionEnd` 与子智能体事件上拒绝 `matcher`，在其他地方省略它意味着「每次调用」。工具输出从 `tool_result.text_result_for_llm` 读。

`SessionStart` 钩子投递上一会话的交接：Copilot 从 `SessionStart` stdout 读顶层 `additionalContext`（不是 Claude Code 的 `hookSpecificOutput` 信封），钩子恰好打印它、无待处理时打印 `{}`。

`--scope project` 刻意不支持 Copilot CLI。Copilot 的仓库钩子文件（`.github/hooks/*.json`）被版本化、与团队共享、并被 Copilot 云智能体加载，而 ai-memory 的钩子条目带着这台机器的绝对可执行文件与数据目录路径；提交它们会让每个队友都指向同一个人的安装与服务器。`ai-memory run copilot`（别名 `copilot-cli`）以托管工作流外壳启动 Copilot CLI（见[托管工作流](/managed-workstreams/)）；`install-mcp --client copilot` 仍是 VS Code Copilot 客户端。

### Factory Droid

Droid（`droid`）的用户配置在 `~/.factory`。`install-mcp --client droid`（别名 `factory-droid`）把服务器条目合并进那里的 `mcp.json`，`install-hooks --agent droid` 把生命周期钩子合并进 `hooks.json`，两个文件里你已有的条目全部保留（#1240）：

```bash
ai-memory install-mcp --client droid --apply \
    --server-url "http://homelab:49374/mcp"
ai-memory install-hooks --agent droid --apply \
    --server-url "http://homelab:49374" \
    --auth-token "$TOKEN"
```

MCP 条目是 `mcpServers` 下的 `{"type": "http", "url": …}`。Droid 展开 `headers` 里的 `${NAME}` 但从不展开 `url`，所以 URL 按字面写入。服务器有 bearer token 时，条目改为带 `"headers": {"Authorization": "Bearer ${AI_MEMORY_AUTH_TOKEN}"}` 而非 token 本身，所以在启动 droid 的 shell 里导出 `AI_MEMORY_AUTH_TOKEN`：未设置时 Droid 让该连接失败并点名该变量。项目的 `.factory/mcp.json` 也可用（用 `--config-file` 传入），但 Droid 文档建议别把认证标头放进那个被提交的文件。没有 token 时，`droid mcp add ai-memory http://127.0.0.1:49374/mcp --type http` 写同一条目。

`~/.factory/hooks.json` 直接装事件映射本身、没有 `hooks` 包裹。Droid 在 stdin 上发 Claude Code 形状的 JSON（`session_id`、`cwd`、`tool_name`、`tool_input`、`tool_response`），所以每条都运行原生 `ai-memory hook --event … --agent droid` 命令；没有脚本包，本地暂存、bearer 认证与 `[capture] ignore_paths` 都适用。Droid 的 `Read`、`Create`、`Edit`、`ApplyPatch`（Codex 风格补丁信封）、`LS`、`Grep`、`Glob` 与 `Execute` 工具映射到那些排除所用的文件、搜索与 shell 族，对照 Droid 0.240.0 工具 schema 验证。Droid payload 不带工具调用 id。接线七个事件：`SessionStart`、`UserPromptSubmit`、`PreToolUse`、`PostToolUse`、`PreCompact`、`Stop` 与 `SessionEnd`。`SubagentStop` 被排除，因为 Droid 没有可与配对的 `SubagentStart`。

只有 `hooks.json` 不存在时 Droid 才读 `~/.factory/settings.json` 的 `hooks` 键。你的钩子住在那里时，`--apply` 拒绝创建会关掉它们的 `hooks.json`，并说明缘由。要么把那个 `hooks` 对象挪进 `~/.factory/hooks.json` 再跑一次命令，要么自己把 `ai-memory install-hooks --agent droid`（不带 `--apply`）打印的条目合并进 `settings.json` 的 `hooks` 键。

`SessionStart` 钩子经 `hookSpecificOutput.additionalContext` 投递上一会话的交接，Droid 把它加进会话；Droid 自己的 `SessionEnd` 关闭会话，所以不需要 `finalize-session`。装完新开一个 droid 会话让它加载钩子。`ai-memory setup --agent droid` 两个安装器都跑；`setup` 自己探测不到 Droid，也不声称托管工作流（`ai-memory run droid`）。

### Meta Muse Code

Muse Code（`muse`，也安装为 `muse-code`）把用户设置放在 `${XDG_CONFIG_HOME:-~/.config}/muse/settings.json`——钩子与 MCP 服务器共用的一个文件。`install-hooks --agent muse`（别名 `muse-code`、`musecode`）把生命周期钩子合并进其 `hooks` 键，`install-mcp --client muse` 合并 MCP 条目，保留 `"schema_version": 1`、每个其他键与你已有的每个条目：

```bash
ai-memory install-mcp --client muse --apply
ai-memory install-hooks --agent muse --apply
```

`settings.json` 没有 `schema_version` 时 Muse 会让每条命令在启动时失败，所以两个安装器都在缺失时加 `"schema_version": 1`、从不改写既有值。每次 `--apply` 在改动文件时都在旁边写备份，重跑则什么都不改。

Muse 在 stdin 上发 Claude Code 形状的 JSON（`session_id`、`cwd`、`tool_name`、`tool_input`、`tool_use_id`、`tool_response`），所以每条都运行带空 matcher、30 秒 `timeout` 的原生 `ai-memory hook --event … --agent muse` 命令。没有脚本包。Muse 以清空的环境运行钩子（`HOME`、`PATH`、`PWD` 与它自己的 `MUSE_*` 变量），所以服务器 URL 与数据目录被写进每条命令，你 shell 里导出的 `AI_MEMORY_*` 变量到不了钩子；任一改动后再跑一次安装器。本地暂存、bearer 认证与 `[capture] ignore_paths` 适用。Muse 的 `read_file`、`write_file`、`edit_file`、`apply_patch`、`search`、`bash`、`monitor`、`web_fetch` 与 memory 工具映射到那些排除所用的文件、搜索与 shell 族；相对 `path` 对着会话的 `cwd` 解析。`project` 作用域的记忆路径落在 `.agents/memory/` 下；个人记忆作用域在仓库之外，`[capture]` 标记活跃时只按元数据存储。

接线八个事件：`SessionStart`、`UserPromptSubmit`、`PreToolUse`、`PostToolUse`、`PostToolUseFailure`（工具失败时 Muse 用它替代 `PostToolUse`）、`PreCompact`、`Stop` 与 `SessionEnd`。`SubagentStart` 与 `SubagentStop` 被排除：Muse 在每个回合为内建提醒观察者触发它们、各自带会话 id，接线它们会让每条提示词记下多个空会话。`SessionStart` 钩子经 `hookSpecificOutput.additionalContext` 投递上一会话的交接，Muse 把它作为开发者上下文加进会话；Muse 自己的 `SessionEnd` 关闭会话，所以不需要 `finalize-session`。没有交接可投递时，`SessionStart` 与 `UserPromptSubmit` 钩子什么都不打印，因为 Muse 也把那个 stdout 加进模型上下文。

MCP 条目是 stdio `ai-memory mcp-bridge --agent muse` 带 `"mode": "optional"`（Muse 默认的 `required` 会在服务器起不来时中止运行）。Muse 给它的 stdio 服务器 `MUSE_SESSION_ID`，桥转发它，所以 Muse 是会话感知客户端：未限定的记忆调用跟随会话自己的项目。streamable-HTTP 条目不会携带会话 id。条目放在 `mcpServers` 下，文件已有旧 `mcp_servers` 映射时放在那里，绝不同时放两处：两个映射都在时 Muse 忽略每个 MCP 服务器，所以 `--apply` 拒绝已有两者的文件、`ai-memory doctor` 会报告。条目点名安装的数据目录（`--data-dir`），因为桥在 Muse 清空的环境里启动、从那里读 token；用 `--auth-token` 显式传的 token 进条目的 `env`，那时把该文件当私密对待。`ai-memory` 必须在 Muse 启动所带的 `PATH` 上。

ai-memory 路由技能无需额外步骤：Muse 读 `install-skills` 写的 `~/.agents/skills`，且在指令文件中最先读 `AGENTS.md`。Muse 按其配置或数据目录被 `ai-memory setup` 探测并跑全部三个安装器；`ai-memory setup --agent muse` 显式点名。Muse 还会在受信 workspace 里读项目的 `.muse/hooks.json`；ai-memory 不写它，因为其命令带这台机器的路径。尚不声称托管工作流（`ai-memory run muse`）与来自 `${XDG_DATA_HOME:-~/.local/share}/muse/sessions` 的转录回填。

### CodeBuddy Code

CodeBuddy Code（`codebuddy`），腾讯的编码智能体，从 `~/.codebuddy/settings.json` 的 `hooks` 键读生命周期钩子。`install-hooks --agent codebuddy`（别名 `code-buddy`）把 ai-memory 的条目合并进去，保留你的其他设置与已有钩子（#1299）：

```bash
ai-memory install-hooks --agent codebuddy --apply
```

不带 `--apply` 时命令打印待手工合并的块；`ai-memory setup-agent --agent codebuddy` 为对着远程服务器跑 CodeBuddy 的宿主打印同一块。重跑 `--apply` 什么都不改。

CodeBuddy 在 stdin 上发带 Claude Code 工具名的 Claude Code 形状 JSON（`session_id`、`cwd`、`tool_name`、`tool_input`、`tool_use_id`、`tool_response`），所以每条都运行带空 matcher 的原生 `ai-memory hook --event … --agent codebuddy` 命令。没有脚本包；本地暂存、bearer 认证与 `[capture] ignore_paths` 适用。接线七个事件：`SessionStart`、`UserPromptSubmit`、`PreToolUse`、`PostToolUse`、`PreCompact`、`Stop` 与 `SessionEnd`。

`SessionStart` 钩子经 `hookSpecificOutput.additionalContext` 投递上一会话的交接，CodeBuddy 把它附加进会话。没有可投递的东西时，`SessionStart` 与 `UserPromptSubmit` 钩子什么都不打印，因为 CodeBuddy 也附加它们的输出。交互式会话可以在 payload 缺 `cwd` 的情况下开始；钩子随后用 `CODEBUDDY_PROJECT_DIR`——CodeBuddy 为其钩子设置它。两者都没点名目录时，钩子仍记录事件但不取交接，因为服务器无法判断该认领哪个项目的交接；交接保持开放给 `memory_handoff_list` 与 `memory_handoff_accept`。

`~/.codebuddy` 存在时 `ai-memory setup` 接线 CodeBuddy，`ai-memory uninstall` 移除条目。CodeBuddy 还没有 `install-mcp` 客户端、没有转录回填、无头 `codebuddy -p` 运行没有会话关闭、也没有托管工作流。本集成遵循 CodeBuddy 的钩子文档与 v2.164 到 v2.167 上报的 payload；维护者尚未端到端跑过它。装完新开一个 CodeBuddy 会话让它加载钩子。

### Junie CLI

JetBrains Junie CLI（`junie`，别名 `junie-cli`）尊重 `JUNIE_HOME`（默认 `~/.junie`）。钩子在 `$JUNIE_HOME/config.json`（出于安全，Junie 默认忽略项目本地 `.junie/config.json` 钩子），MCP 服务器在 `$JUNIE_HOME/mcp/mcp.json`（HTTP 时省略 `"type"` 的 `url` + 可选 `headers`），智能体技能装到 `$JUNIE_HOME/skills`（全局）或 `.junie/skills`（项目）：

```bash
ai-memory setup --agents junie
# 或逐个装：
ai-memory install-hooks --agent junie --apply
ai-memory install-mcp --client junie --apply
ai-memory install-skills --scope global --agent junie
```

Junie 在后台跑 `SessionStart` 并忽略其 stdout，所以 ai-memory 在交互式 TUI 会话里经 `UserPromptSubmit`（`hookSpecificOutput.additionalContext`）注入待处理交接、每会话一次的项目简报与 `reload context` 摘要；无头（`--task` 或位置参数任务）或 ACP 运行里，经 MCP 调 `memory_handoff_accept`。对 `$JUNIE_HOME/config.json` 的编辑自动重载。托管工作流（`ai-memory run junie`）、会话 token 用量提取、`uninstall`、`backup-agents`/`restore-agents` 受支持。见 [`mcp-install.md#junie-cli`](/mcp-install/)。

### WorkBuddy

WorkBuddy（`workbuddy`），腾讯的编码智能体，从 `~/.workbuddy/settings.json` 的 `hooks` 键读生命周期钩子、从 `~/.workbuddy/mcp.json` 的 `mcpServers` 映射读 MCP 服务器。两个安装器都模仿其腾讯 CodeBuddy 与 Claude Code 对应物：

```bash
ai-memory install-hooks --agent workbuddy --apply
ai-memory install-mcp --client workbuddy --apply
ai-memory install-skills --scope global --agent workbuddy
```

不带 `--apply` 时每条命令打印待手工合并的块；`ai-memory setup-agent --agent workbuddy` 为对着远程服务器跑 WorkBuddy 的宿主打印钩子块。重跑 `--apply` 什么都不改。

WorkBuddy 采用 CodeBuddy 的 Claude Code 形状钩子契约：stdin 上发 `session_id`、`cwd`、`tool_name`、`tool_input` 与 `tool_response`，带 Claude Code 工具名，所以每条都运行带空 matcher 的原生 `ai-memory hook --event … --agent workbuddy` 命令。没有脚本包；本地暂存、bearer 认证与 `[capture] ignore_paths` 适用。接线六个事件：`SessionStart`、`UserPromptSubmit`、`PreToolUse`、`PostToolUse`、`PreCompact` 与 `Stop`。

`SessionStart` 钩子经 `hookSpecificOutput.additionalContext` 投递上一会话的交接，WorkBuddy 把它附加进会话。没有可投递的东西时，`SessionStart` 与 `UserPromptSubmit` 钩子什么都不打印，因为 WorkBuddy 也附加它们的输出。

**WorkBuddy 从不触发 `SessionEnd` 事件**。`Stop` 是回合边界、不是会话结束，所以闲置的 WorkBuddy 会话保持开放。最后一轮之后用 `ai-memory finalize-session --agent workbuddy` 关闭它；那会写摘要页并把接力棒交给下一个会话。没有托管工作流、也没有转录回填。

MCP 条目用 `mcpServers` 下 Claude Code 的 HTTP 形状（`type: "http"`、`url`、可选 `headers`）。安装的 bearer 来自 `[auth].bearer_token_file` 时，`install-mcp` 改写无会话的 `mcp-bridge` stdio 条目，token 永不进 `mcp.json`；不假设客户端自带会话 id，所以项目作用域 MCP 调用要显式传 `workspace` 与 `project`。

**WorkBuddy 信任它之前，新服务器不可用**。`install-mcp --apply` 之后，打开 WorkBuddy 的 **custom connector**（自定义连接器）设置并批准新加的 `ai-memory` MCP 服务器。信任之前，条目躺在 `mcp.json` 里，但 ai-memory 的工具不出现在会话里。

技能进 `~/.workbuddy/skills`（全局）或 `.workbuddy/skills`（项目）。`~/.workbuddy` 存在时 `ai-memory setup` 接线 WorkBuddy，`ai-memory uninstall` 移除钩子条目。装完新开一个 WorkBuddy 会话让它加载钩子。

### Hermes Agent（Nous Research）

Hermes 在其家目录 `config.yaml` 的 `hooks:` 块声明生命周期钩子：设了就是 `$HERMES_HOME/config.yaml`，否则 Windows 上是 `%LOCALAPPDATA%\hermes\config.yaml`、其他平台是 `~/.hermes/config.yaml`（Windows 安装不导出 `HERMES_HOME`），默认名后附 `$HERMES_DATA_DIR_SUFFIX`。`install-hooks --agent hermes`（别名 `hermes-agent`）打印待粘贴的块：

```bash
ai-memory install-hooks --agent hermes --server-url "http://homelab:49374"
```

Hermes 用 `shlex.split` 切分每条配置的 `command` 并以**无 shell** 方式运行、事件 JSON 走 stdin，所以生成的条目直接调用原生 `ai-memory hook` 命令（与 Zero、ZCode 用的 exec 形状相同），没有脚本包要暂存。粘贴该块、或在上面命令上加 `--apply` 直接装钩子。在 Hermes 里批准它们，然后重启 Hermes 与其网关。

两个安装器都接受 `--apply` 与可选的 `--config-file` 指定具体 profile。它们补缺失条目、既有命令保序、替换前备份既有文件。重跑同一命令不动文件。两条命令都不改钩子批准。ai-memory 条目有差异或 YAML 布局无法安全合并时，不带 `--apply` 运行并审阅预览。改服务器或卸载时手工移除旧条目。

Hermes 只在确切的 `(event, command)` 对位于该家目录的 `shell-hooks-allowlist.json` 里、或 `hooks_auto_accept`、`--accept-hooks`、`HERMES_ACCEPT_HOOKS` 批准了它时才运行钩子。每个 profile（`<Hermes home>/profiles/<name>`）都是带自己允许清单的独立家目录，所以把块粘进 profile 的 `config.yaml` 不够：在那里用 `hermes -p <name> --accept-hooks chat` 批准一次，或跑 `hermes -p <name>` 接受提示。网关没有终端可弹提示，所以它跳过未批准的钩子并在每个事件上记 `not allowlisted — skipped`。`ai-memory doctor` 检查根家目录与每个 profile，点名 ai-memory 钩子未批准的每个 profile。它按 Hermes 的方式解析 Hermes 家目录（`$HERMES_HOME`，否则平台默认），只读两个文件、从不改它们；只设在网关环境里的 `HERMES_ACCEPT_HOOKS` 它看不见。

接线六个事件，各带 20 秒超时：

| Hermes 事件 | ai-memory 事件 | 做什么 |
| --- | --- | --- |
| `pre_tool_call`、`post_tool_call` | `pre-tool-use`、`post-tool-use` | 工具观察、工具族标题与 `[capture] ignore_paths` 强制。 |
| `on_session_start` | `session-start` | 记录开始。Hermes 忽略该钩子输出，所以这里不取交接。 |
| `pre_llm_call` | `user-prompt-submit` | 从 `extra.user_message` 捕获提示词（仅文本部分，绝不含对话历史）。每个主会话回合它检查待处理交接并打印为 `{"context": "..."}`，Hermes 把它加进该回合。原生 Hermes 会话恢复之后同样有效。 |
| `on_session_end` | `stop` | 回合边界：Hermes 每回合后都触发，不是会话结束。 |
| `on_session_finalize` | `session-end` | CLI 退出、`/new` 或网关关闭时结束会话。网关 `/new` 之后只关闭那个正在结束的会话。 |

`delegate_task` 子任务作为 Hermes 自己的一个会话运行（`platform` 为 `subagent`）。其生命周期事件被丢弃：它的目标不是用户提示词、它的第一回合不能认领交接、也永远不会有东西收尾它。其工具事件仍被捕获。

单纯闲置不会在 Hermes 网关里触发 `on_session_finalize`。从项目目录跑，第一条命令关闭最新的匹配开放会话。多个对话共享该项目时，用第二条命令加会话页 URL 里的 ai-memory 会话 UUID。

```bash
ai-memory finalize-session --agent hermes
ai-memory finalize-session --agent hermes --session-id <id>
```

要自动关闭，在**服务器**的配置里设闲置阈值。下例设六小时阈值。

```toml
[sessions]
idle_end_after_hours = 6
```

维护开启时服务器每 15 分钟检查一次。该设置覆盖**所有智能体**，并取代遗忘清扫的 48 小时关闭。清扫跳过活跃托管运行拥有的会话、不创建交接。[默认阈值](/config-properties/)为 `0`（关）。

Hermes 把自己的进程目录作为 payload `cwd` 上报；网关就是网关启动处。网关内钩子会查 Hermes 为该会话记录的目录并按它路由（见[下文](#hermes-gateway-sessions)）。否则按 `TERMINAL_CWD` 路由——Hermes 经它导出 `terminal.cwd` 的变量——当它指名一个存在的绝对目录时。多路复用网关从默认 profile 的进程服务每个 profile、只导出默认 profile 的 `terminal.cwd`，所以网关内该变量只用于 `default` profile 触发的事件。其他 profile 的事件保持在进程目录，除非那个 profile 自己的 Hermes 家目录（`<Hermes home>/profiles/<name>`，网关设了 `HERMES_HOME` 时在其下）带 `.ai-memory.toml`；那时钩子按该标记路由它们。一个网关的各个 bot 就是这样到达它们服务的项目：

```toml
# ~/.hermes/profiles/sc-seo/.ai-memory.toml   （Windows 上是 %LOCALAPPDATA%\hermes\profiles\sc-seo）
workspace = "default"
project = "smart-compost"
```

该标记是普通本地标记，所以它的 `[capture]` 排除与 `server` profile 管辖该 profile 的事件。没有标记的 profile 留在原处。绝对位置能证明时，工具调用仍可挪去另一检出：`terminal` 的 `workdir`、文件工具的 `path`、或 `search_files` 的 `path`。两者皆无时，事件留在进程目录，且 `capture_mode = allowlist` 下只有该目录带标记才被捕获。路由规则见 [marker-file.md](/marker-file/)。

<a id="hermes-gateway-sessions"></a>
Hermes 1.0 把 TUI、桌面与一次性会话跑在一个常驻网关里，到 1.0.8 为止其钩子在 `cwd` 与 `TERMINAL_CWD` 里都上报[网关的目录](https://github.com/NousResearch/hermes-agent/issues/146570)。payload 确实带会话 id，所以钩子从触发事件的 profile 家目录的 `state.db` 里读该会话的 `cwd`。读取是只读的、限 100 ms。

Hermes 文档化了那个数据库但可能改变它。存储缺失、被锁、从 Hermes 家目录外链接而来或形状不同、会话没有记录目录、以及目录在本机不存在或只是用户家目录、Hermes 家目录或文件系统根时，钩子忽略该查找、按上文路由。

消息聊天（Telegram、Discord 等）没有记录目录。它们用默认 profile 的 `terminal.cwd` 或具名 profile 的标记。包装器知道这类会话更好的目录时，**只对钩子子进程**把 `TERMINAL_CWD` 设为那个绝对路径。它优先于被改写的 JSON `cwd`，但不及 Hermes 记录的目录。

Hermes 跑在没有 `ai-memory` 二进制的容器里时，改用第一方 [memory-provider 插件](https://github.com/akitaonrails/ai-memory/blob/main/companions/ai-memory-hermes/README.md)而非这些钩子。它只需要对服务器的 HTTP 访问，在其首个 PyPI 发布前从本仓库安装。二选一地跑，因为一起跑会把每条提示词捕获两次。

社区 [`ai-memory-hermes-plugin`](https://github.com/MrLuciano/ai-memory-hermes-plugin) memory provider 也上报提示词与会话结束并认领交接。它装在 `$HERMES_HOME/plugins/ai-memory` 时，`install-hooks` 与 `setup-agent` 只生成两个工具事件，提示词不会被捕获两次、交接也不会被认领两次。之后才装插件的话，删掉那四个生命周期条目。该检查只问命令运行处那个目录是否存在：用 `hermes plugins disable` 禁用但仍留在原处的插件仍会选出仅工具事件；装在某个 profile 的 `HERMES_HOME` 下的插件，只在命令带着那个 `HERMES_HOME` 运行时才被看见。任一情形都手工调整粘贴的块。

MCP 方面，`ai-memory install-mcp --client hermes` 为同一文件打印 `mcp_servers:` 条目。加 `--apply` 安装（见 [mcp-install.md](/mcp-install/)）。Hermes 不读 MCP 服务器指令，所以也装技能：`ai-memory install-skills --scope global --agent hermes` 把它们写进 Hermes 家目录的 `skills/`（`$HERMES_HOME`，Windows 上 `%LOCALAPPDATA%\hermes`，其他平台 `~/.hermes`）。不声称托管工作流（`ai-memory run hermes`）。

#### 容器化 Hermes（Docker Compose）

Hermes 在自己的进程命名空间内直接执行每条配置的钩子命令（`shlex.split`、无 shell），所以生成片段时与每次运行时 `/hook` 调用时，`ai-memory` CLI 二进制都必须**在 Hermes 容器内**。最干净的做法是在你的 Hermes 镜像里做多阶段 `COPY`（或用一个 init 容器填充共享的 `/opt/ai-memory/bin` 卷）：

```dockerfile
# Hermes Dockerfile
FROM nousresearch/hermes-agent:latest
COPY --from=akitaonrails/ai-memory:latest /usr/local/bin/ai-memory /usr/local/bin/ai-memory
```

把 Hermes 服务经 Compose 网络指向 `ai-memory` 服务，在 `AI_MEMORY_ALLOWED_HOSTS` 里放行 `ai-memory` 服务主机名，并把 Hermes 卷挂到镜像的 `HERMES_HOME`（`/opt/data`）。把客户端侧 `AI_MEMORY_DATA_DIR` 放在同一可写卷之下，智能体设置与钩子暂存才能在容器重建后存活。

```yaml
services:
  ai-memory:
    image: akitaonrails/ai-memory:latest
    environment:
      AI_MEMORY_AUTH_TOKEN: "${AI_MEMORY_AUTH_TOKEN}"
      AI_MEMORY_ALLOWED_HOSTS: "localhost,127.0.0.1,::1,host.docker.internal,ai-memory"
    volumes:
      - ai-memory-data:/data

  hermes:
    build: ./hermes
    command: ["gateway", "run"]
    depends_on:
      - ai-memory
    environment:
      AI_MEMORY_SERVER_URL: "http://ai-memory:49374"
      AI_MEMORY_AUTH_TOKEN: "${AI_MEMORY_AUTH_TOKEN}"
      AI_MEMORY_DATA_DIR: "/opt/data/ai-memory-client"
    volumes:
      - hermes-home:/opt/data
      - ./my-repo:/workspace

volumes:
  ai-memory-data:
  hermes-home:
```

这些命令以容器内的 `hermes` 用户运行。这会把容器的二进制路径与服务器 URL 记进 `/opt/data/config.yaml`。先跑钩子安装器，让它把共享凭据以 `0600` 模式存进 `/opt/data/ai-memory-client/auth-token`。即便 Hermes 过滤其环境，MCP 桥也能读该文件。

```bash
docker compose exec -u hermes hermes ai-memory install-hooks --agent hermes --apply
docker compose exec -u hermes hermes ai-memory install-mcp --client hermes --apply
docker compose exec -u hermes hermes ai-memory install-skills --scope global --agent hermes
```

在容器里起一个交互式 Hermes 会话、在同一 profile 里批准一次钩子，然后重启网关。想不改文件就预览 YAML，从 `install-hooks` 或 `install-mcp` 里省去 `--apply`。

**容器里的远程服务器作用域与 `ignore_paths` 取舍：**

- **显式项目作用域**：`/workspace`、`/app` 这类通用容器挂载点跨容器长得一模一样。在每个挂载检出的根提交或挂载显式的 `.ai-memory.toml`（`workspace` + `project`）（或逐网关 profile 放 `<Hermes home>/profiles/<name>/.ai-memory.toml`），没有 git 远端的检出——或分别挂在不同容器 `/workspace` 的不同仓库——才不会塌缩成一个 `workspace` 项目。
- **路径过滤**（`ignore_paths`）：`.ai-memory.toml` 里的 `[capture] ignore_paths` 由 Hermes 容器内的原生 `ai-memory hook` 客户端对 Hermes 传给其工具的路径强制；远程 `ai-memory` 服务器容器看不到 Hermes 容器的文件系统。把 `[capture] ignore_paths` 放在挂进 Hermes workspace 的 `.ai-memory.toml` 里（同一检出也在宿主上打开时用仓库相对 glob，并把家目录相对排除同时镜像进 Hermes 容器的标记与任何宿主/服务器侧检出）。

### OpenCode

```bash
# 宿主侧命令探测已装可执行文件并选择 V1/V2。
ai-memory install-mcp --client opencode --apply \
    --server-url "http://homelab:49374/mcp" \
    --auth-token "$TOKEN"
ai-memory install-hooks --agent opencode --apply \
    --server-url "http://homelab:49374" \
    --auth-token "$TOKEN"

# Docker 看不到宿主可执行文件。显式生成 V1 工件：
docker run --rm akitaonrails/ai-memory:latest \
    setup-agent --agent opencode --opencode-dialect v1 --to /tmp/unused \
    --server-url "http://homelab:49374" \
    --auth-token "$TOKEN"
```

OpenCode 1.x 把每个 `task` 子智能体跑在子会话里，task 工具可按 `task_id` 恢复更早的子会话。插件从父 OpenCode 的上报识别子会话：子智能体从不认领待处理交接，其结束——含 OpenCode 退出时插件补发的那次——不留下交接。

安装或更改插件后重启 OpenCode；插件在启动时加载。通用 `opencode` 客户端/智能体拼写直接运行已装的 `opencode --version`，只接受大版本 1 或 2，并选配对的插件与 MCP schema。`ai-memory run` 下，可执行文件查找、版本探测与启动共享同一捕获环境外加 `--env` / `--env-file` 覆盖。畸形输出、超时或不支持的未来大版本都以可操作的错误失败，而不是瞎猜。

OpenCode 1 与 2 从同一个 `~/.config/opencode/plugins/` 目录加载插件，OpenCode 2 以 "Plugin must export a default definition with an id and an effect or setup function" 拒绝 V1 插件。把 OpenCode 本体升到 2.x 后，重跑 `ai-memory install-hooks --agent opencode --apply`（或 `ai-memory upgrade`，它以同样方式探测已装大版本）：它写 `ai-memory-opencode2.ts` 并移除它拥有的 V1 `ai-memory.ts`。

OpenCode 内的 Claude Code 兼容层（比如 oh-my-opencode 的 `claude_code.hooks`）可能也运行 `~/.claude/settings.json` 里的钩子。原生 Windows 上那些条目用 Claude Code 的 exec 形式：`command` 是 `ai-memory.exe` 的裸路径、参数在 `args` 里，Claude Code 无 shell 地启动它，所以含空格的路径在那里是正确的。经 shell 运行 `command` 并丢弃 `args` 的层会在第一个空格处切开该路径、以 `unrecognized subcommand` 失败。把它的 Claude 钩子关掉；OpenCode 插件已在捕获那些事件。

### OpenCode V2 兼容性

生成的插件面向 OpenCode 2.0.10+ 事件 API（对照 2.0.14 检查）。OpenCode V2 在每个 CLI 背后跑一个长驻服务，所以关终端不是会话结束：每个完成的根回合改为写一个确定性的检查点（不调 LLM）到 `sessions/<id>.md` 并刷新该会话的自动交接，每个活跃会话保持一支开放的接力棒。下一个会话认领已十分钟无所捕获的会话的最新检查点。没有任何东西能区分关掉的终端与同目录仍在工作的并行会话，所以这是启发式：使用中的会话保住自己的接力棒，一个会话的回合从不退役另一支活跃会话的接力棒，认领只退役安静会话的更老接力棒。跑了十多分钟没有捕获事件的工具或模型调用看起来是安静的。启动上下文每根会话只认领一次、并在之后每次模型请求中保留；子会话从不认领它、也从不发布接力棒。

助手文本保持选择启用，与 Claude Code、Codex 一样：在服务器设 `capture_assistant = true`，用 `ai-memory install-hooks --agent opencode --capture-assistant --apply` 安装；通用拼写先核实已装可执行文件是 V2。插件把最后完成的文本交给原生钩子，后者在它到达暂存或链路之前净化并钳制；摘录随后搭乘下一会话的自动交接。裸重跑 `--apply` 保留该选择启用。

带注释的 `opencode.jsonc` 用 `install-mcp --client opencode2` 预览、并手工把条目合并进既有 `mcp.servers` 对象：apply 路径写严格 JSON。

`opencode2`、`opencode-v2`、`open-code2` 拼写是强制 V2 契约、不探测的遗留兼容别名。它们共享通用 OpenCode 配置目录与会话存储，不是独立外壳。常规安装偏好通用 `opencode` 拼写：

```bash
# 宿主侧通用命令自动探测 V2；兼容别名强制 V2。
ai-memory install-hooks --agent opencode2 --apply \
    --server-url "http://homelab:49374" \
    --auth-token "$TOKEN"

# Docker 看不到宿主可执行文件。显式生成 V2 工件：
docker run --rm akitaonrails/ai-memory:latest \
    setup-agent --agent opencode --opencode-dialect v2 --to /tmp/unused \
    --server-url "http://homelab:49374" \
    --auth-token "$TOKEN"
```

V2 把服务器嵌在 `mcp.servers` 下、用不同的插件 API。成功的 `--apply` 只在其确切的 ai-memory 所有权标记匹配时移除不兼容的兄弟插件。替代的 MCP 条目同样只在其端点与形状证明 ai-memory 所有权时迁移。钩子与 MCP 安装跨大版本转换复用其端点与 bearer；冲突的 owned V1/V2 条目失败并要求显式裁决，用户自写的条目保留。重复任一安装按字节幂等，`uninstall` 继续识别两个历史文件与 MCP 位置。

> **OpenCode V2 的共享后台服务默认端口 49374，与 ai-memory 的默认相同**。两边都用默认会让 OpenCode 服务起不来（`Managed service port 49374 ... is already in use`）。挪一边：`opencode service set port <free-port>`，或以 `--bind 127.0.0.1:<free-port>`（并配匹配的 `--server-url` 安装）启动 ai-memory。`ai-memory run --jail opencode` 用 jail 内 OpenCode 私有的 `--standalone` 服务器，避开共享服务冲突。

**在 Gemini/Vertex 模型上，用 Gemini 安全的 schema**。OpenCode 原样把 MCP 工具 schema 转发给配置的提供方，而 Google 的 `Schema`（Vertex/Gemini 的 `functionDeclaration.parameters`）每字段只接受单一 `type`。`schemars` 把每个可选工具参数渲染成可空联合（`"type": ["integer", "null"]`），提供方把它改写成 `any_of`、`description` 仍在旁边，Vertex 在 `tools/list` 就让整个会话失败：

```
Unable to submit request because `ai-memory_memory_auto_improve` functionDeclaration
`parameters.max_proposals` schema specified other fields alongside any_of.
When using any_of, it must be the only field set.
```

要么在服务器的 `config.toml` 设 `gemini_safe_schemas = true`（`AI_MEMORY_GEMINI_SAFE_SCHEMAS=true`），对所有客户端把这些联合折叠为 `"type": "integer"` 加 `nullable: true`；要么只给这个客户端的 MCP URL 追加 `?flavor=gemini`。运行时校验两者都不变。Gemini CLI 与 Antigravity CLI 在客户端侧归一化 schema，两个都不需要。

**上下文预算紧张时，选紧凑的 12 工具 `core` MCP profile**。默认 `/mcp` 暴露全部 27 个工具。给 `ai-memory install-mcp` 传 `--tool-profile core`（HTTP URL 上追加 `?profile=core`、可与 `?flavor=` 组合、`mcp-bridge` 条目上传 `--profile core`），或跑 `ai-memory mcp-bridge --profile core`，或用 `ai-memory serve --mcp-tool-profile core` 设服务器级下限。`core` profile 只列出并放行 `memory_query`、`memory_read_page`、`memory_recent`、`memory_write_page`、`memory_patch_page`、`memory_handoff_list`、`memory_handoff_accept`、`memory_feedback`、`memory_message_list`、`memory_message_pop`、`memory_message_send` 与 `memory_message_cancel`；调任何其他工具或传未知 `?profile=` 值都以 JSON-RPC `-32602` 失败关闭。

### Oh My Pi / OMP

```bash
docker run --rm akitaonrails/ai-memory:latest \
    install-mcp --client omp \
    --server-url "http://homelab:49374/mcp" \
    --auth-token "$TOKEN"

# 扩展——写到 ~/.omp/agent/extensions/ai-memory-omp.ts。
# 装了本地包装器的话，偏好 `--apply`：
ai-memory install-hooks --agent omp --apply \
    --server-url "http://homelab:49374" \
    --auth-token "$TOKEN"
```

安装或更改扩展后重启 OMP；扩展在启动时加载。ai-memory CLI 接受 `--client omp`（或 `--client oh-my-pi`）配 MCP、`--agent omp`（或 `--agent oh-my-pi`）配钩子；两者都定位 OMP 原生 `.omp` 集成面。

想捕获主智能体最后回复的净化摘录，在服务器开 `capture_assistant = true`、重启，然后跑 `ai-memory install-hooks --agent omp --capture-assistant --apply` 并重启 OMP。扩展只消费新鲜的、已完成的 `message_end` 里的可见文本，不消费 `agent_end.messages` 里重放的历史。它把文本经管道交给原生钩子净化，再暂存或传输。未选择启用、没有合格回复、或没有原生可执行文件时，扩展只发 Stop 元数据。双重选择启用与隐私说明见上文。

OMP 在自己的进程内跑子智能体（task 工具、评测 `agent()`、`/tan` 克隆）并把扩展加载进每一个。扩展从 OMP 的 `ctx.agent` 读会话所跑的智能体（OMP 18.3.2 及更高），并以 `agent_id` 上报子智能体会话的事件。子智能体从不认领待处理交接，其结束不留下交接，设了 `drop_subagent_captures` 的项目会丢弃它。advisor 的工具调用留在其服务的会话里。更老的 OMP 不上报 `ctx.agent`，那里的每个会话都算顶层。

### Pi

Pi 不读原生 `mcp.json`。ai-memory 经一个生成的 TypeScript 扩展支持 Pi——`~/.pi/agent/extensions/ai-memory-pi.ts`；同一文件捕获生命周期事件并用 `pi.registerTool` 把 ai-memory 的 HTTP MCP 工具桥接进 Pi。设了 `PI_CODING_AGENT_DIR`（它迁移 Pi 整个 `~/.pi/agent` 家）时，扩展写到 `$PI_CODING_AGENT_DIR/extensions/ai-memory-pi.ts`。

Pi 与 OMP 的扩展用不同文件名（`ai-memory-pi.ts` 与 `ai-memory-omp.ts`），装一个绝不覆盖另一个。它们不可互换——只有 Pi 的桥接 MCP 工具。

ai-memory 工具缺失时，查扩展的启动警告。发现在扩展加载时运行；失败的 `initialize` 或 `tools/list` 请求不会停止生命周期捕获，但工具不可用。启动或恢复服务器、核对 URL 与凭据，然后在 Pi 里跑 `/reload` 重新加载扩展、重新发现工具。光开新会话不会重试发现。

#### OMP profiles

`omp --profile <name>` 把 OMP 的智能体家迁到 `~/.omp/profiles/<name>/agent`。把安装器指向同一 profile，扩展与 MCP 条目才会装进那个目录：

```bash
ai-memory install-hooks --agent omp --profile work --apply
# 或给每个安装器传 OMP_PROFILE：
OMP_PROFILE=work ai-memory install-hooks --agent omp --apply
OMP_PROFILE=work ai-memory install-mcp --client omp --apply
```

`--profile` 优先于 `OMP_PROFILE`。遗留的 `PI_PROFILE` 只在 `OMP_PROFILE` 未设时使用。名字按 OMP 的规则修剪与校验。空的环境值、纯空白名字或 `default` 选默认 profile；显式 `--profile ""` 被拒绝。

具名 profile 忽略 `PI_CODING_AGENT_DIR`。默认 profile 使用它，除非它指向父 OMP 进程导出的具名 profile 目录。`PI_CONFIG_DIR` 按 OMP 的路径拼接规则改动相对你家目录的 `.omp` 根；它不取代显式的智能体目录。会话挪去 XDG 存储时扩展与 `mcp.json` 仍在智能体目录。会话路径见[原生适配器行为](/managed-workstreams/#原生适配器行为)。

`uninstall --profile <name>` 移除该 profile 的集成文件。`PI_CONFIG_DIR` 选了别的根时也不例外，它还检查默认 profile 与遗留的 `~/.omp` 位置。

```bash
ai-memory install-hooks --agent pi --apply \
    --server-url "http://homelab:49374" \
    --auth-token "$TOKEN"

# `install-mcp --client pi` 打印该指引而不是写 mcp.json：
ai-memory install-mcp --client pi --server-url "http://homelab:49374/mcp"
```

安装或更改扩展后重启 Pi。OMP / Oh My Pi 保持独立、继续用 `.omp` 路径。

#### Pi codemode

默认扩展把每个 ai-memory 工具连同 schema 一起声明给模型。想改经 Pi 的 `codemode` 工具到达它们，在 ai-memory 的 `config.toml` 里设这个（或 `AI_MEMORY_PI_TOOL_EXPOSURE=codemode`）并重新生成扩展：

```toml
pi_tool_exposure = "codemode"
```

```bash
ai-memory install-hooks --agent pi --apply
```

之后每个工具以 Pi 的 [`exposure: "codemode"`](https://github.com/earendil-works/pi/blob/main/packages/coding-agent/docs/extensions.md#tool-exposure) 注册：codemode 脚本能列出并调用它，模型不再收到其 schema，除非你自己激活该工具。工具名、把每次调用路由到当前项目的会话标头、以及生命周期捕获都不变。预览输出与之后每次 `--apply`（含 `ai-memory upgrade` 跑的刷新）读同一设置，所以重新生成保留你的选择。改回 `direct` 或删除该键即回到默认。

#### Pi 选择性 direct/deferred 工具（`pi_direct_tools`）

想把一小部分 ai-memory 工具直接声明给模型、其余 schema 推迟到 Pi 的 `tool_search` 之后，在 `config.toml` 设 `pi_direct_tools`（或 `AI_MEMORY_PI_DIRECT_TOOLS`，JSON 数组）并重新生成扩展：

```toml
pi_direct_tools = ["memory_query", "memory_briefing"]
```

```bash
ai-memory install-hooks --agent pi --apply
```

列出的工具以 `exposure: "direct"` 注册，其他所有 ai-memory 工具以 `exposure: "deferred"` 注册，一次性附上一条简短的 `promptGuidelines` 提示让模型知道对延后的记忆工具用 `tool_search`，Pi 暴露 `getActiveTools`/`setActiveTools` 时 `session_start` 激活 `tool_search`。设 `pi_direct_tools = []` 推迟所有 ai-memory 工具、但仍激活 `tool_search`。`pi_direct_tools` 与 `pi_tool_exposure = "codemode"` 互斥。删除该键回到默认扩展输出。

#### Pi 工具描述与参数覆盖（`pi_tool_overrides`）

想在不改 MCP 服务器的情况下，缩短生成的 Pi 扩展里所选 ai-memory 工具的声明描述、或裁剪其可选参数，把 `config.toml` 里的 `pi_tool_overrides`（或 `AI_MEMORY_PI_TOOL_OVERRIDES`）指向配置目录内的一个 JSON 文件并重新生成扩展：

```toml
pi_tool_overrides = "pi-tool-overrides.json"
```

```json
{
  "memory_recent": {
    "description": "List this project's most recently updated wiki pages, newest first.",
    "params": {
      "limit": "Max pages (default 10, max 100).",
      "project": "Omit with workspace for the current project; otherwise pass both.",
      "workspace": "Omit with project for the current project; otherwise pass both."
    }
  }
}
```

```bash
ai-memory install-hooks --agent pi --apply
```

对列出的每个工具，桥声明给定的 `description`（设了的话），`params` 设了时在 `inputSchema.properties` 里只保留那些参数及其替换描述，同时保留参数类型、枚举、`required` 与 `additionalProperties`。未列出的工具不变，服务器仍接受每个参数。`install-hooks` 离线对编译后的工具目录校验该文件（拒绝路径逃逸、超过 64 KiB 的文件、未知工具或参数、缺失的必需参数、空或超长描述）。可与 `pi_tool_exposure` 及 `pi_direct_tools` 并用。删除该键回到默认扩展输出。

### 绑定挂载 vs docker cp

`setup-agent` 子命令用绑定挂载一步完成提取 + 渲染：

```bash
docker run --rm -v "$HOME/.ai-memory:/host" \
    akitaonrails/ai-memory:latest \
    setup-agent --agent claude-code --to /host/hooks \
        --host-prefix "$HOME/.ai-memory/hooks" \
        --server-url "http://homelab:49374" --auth-token "$TOKEN"
```

容器用户 UID 与宿主用户 UID 一致时（如两者都是 1000 的家庭实验室）干净工作。它在 rootless Docker 与启用 `userns-remap` 的宿主上**失败**——容器写不了属于用户命名空间映射之外 UID 的宿主目录。

上面推荐的 `docker cp` 模式绕开这一切，因为 `docker cp` 由 docker 守护进程中介、产出的文件归运行命令的用户。作为默认偏好它；只在你的 docker 设置已知不重映射 UID 时用 `setup-agent`。

### 其他 MCP 客户端

逐客户端的 MCP 配置文件路径与片段见 [**MCP 安装指南**](/mcp-install/)，或经下面一次搞定：

```bash
docker run --rm akitaonrails/ai-memory:latest \
    install-mcp --client cursor          --auth-token "$TOKEN" \
    --server-url "http://homelab:49374/mcp"

docker run --rm akitaonrails/ai-memory:latest \
    install-hooks --agent cursor         --auth-token "$TOKEN" \
    --server-url "http://homelab:49374"

docker run --rm akitaonrails/ai-memory:latest \
    install-mcp --client claude-desktop  --auth-token "$TOKEN" \
    --server-url "http://homelab:49374/mcp"

docker run --rm akitaonrails/ai-memory:latest \
    install-mcp --client gemini-cli      --auth-token "$TOKEN" \
    --server-url "http://homelab:49374/mcp"

docker run --rm akitaonrails/ai-memory:latest \
    install-hooks --agent gemini-cli     --auth-token "$TOKEN" \
    --server-url "http://homelab:49374"

docker run --rm akitaonrails/ai-memory:latest \
    install-mcp --client qwen-code       --auth-token "$TOKEN" \
    --server-url "http://homelab:49374/mcp"

docker run --rm akitaonrails/ai-memory:latest \
    install-hooks --agent qwen-code      --auth-token "$TOKEN" \
    --server-url "http://homelab:49374"

docker run --rm akitaonrails/ai-memory:latest \
    install-mcp --client antigravity-cli --auth-token "$TOKEN" \
    --server-url "http://homelab:49374/mcp"

docker run --rm akitaonrails/ai-memory:latest \
    install-hooks --agent antigravity-cli --auth-token "$TOKEN" \
    --server-url "http://homelab:49374"

docker run --rm akitaonrails/ai-memory:latest \
    install-mcp --client grok            --auth-token "$TOKEN" \
    --server-url "http://homelab:49374/mcp"

docker run --rm akitaonrails/ai-memory:latest \
    install-hooks --agent grok            --auth-token "$TOKEN" \
    --server-url "http://homelab:49374"

docker run --rm akitaonrails/ai-memory:latest \
    install-mcp --client openclaw        --auth-token "$TOKEN" \
    --server-url "http://homelab:49374/mcp"

docker run --rm akitaonrails/ai-memory:latest \
    install-hooks --agent openclaw       --auth-token "$TOKEN" \
    --server-url "http://homelab:49374"

docker run --rm akitaonrails/ai-memory:latest \
    install-mcp --client kiro-cli        --auth-token "$TOKEN" \
    --server-url "https://memory.example/mcp"

docker run --rm akitaonrails/ai-memory:latest \
    install-hooks --agent kiro-cli       --auth-token "$TOKEN" \
    --server-url "https://memory.example"

docker run --rm akitaonrails/ai-memory:latest \
    install-mcp --client command-code    --auth-token "$TOKEN" \
    --server-url "http://homelab:49374/mcp"

docker run --rm akitaonrails/ai-memory:latest \
    install-hooks --agent command-code   --auth-token "$TOKEN" \
    --server-url "http://homelab:49374"

docker run --rm akitaonrails/ai-memory:latest \
    install-mcp --client vscode-copilot  --auth-token "$TOKEN" \
    --server-url "http://homelab:49374/mcp"

docker run --rm akitaonrails/ai-memory:latest \
    install-mcp --client zed             --auth-token "$TOKEN" \
    --server-url "http://homelab:49374/mcp"

docker run --rm akitaonrails/ai-memory:latest \
    install-mcp --client zcode           --auth-token "$TOKEN" \
    --server-url "http://homelab:49374/mcp"

docker run --rm akitaonrails/ai-memory:latest \
    install-mcp --client dsh             --auth-token "$TOKEN" \
    --server-url "http://homelab:49374/mcp"

docker run --rm akitaonrails/ai-memory:latest \
    install-mcp --client prime-agent     --auth-token "$TOKEN" \
    --server-url "http://homelab:49374/mcp"
```

Cursor、Gemini CLI、Qwen Code、MiniMax Code、Antigravity CLI、Grok Build CLI、Kiro CLI、Command Code、OpenClaw 同时支持 `install-mcp` 与 `install-hooks`。Grok 的 `install-mcp --client grok` 写 `$GROK_HOME/config.toml`（默认 `~/.grok/config.toml`）；其钩子住在 `$GROK_HOME/hooks`（默认 `~/.grok/hooks`）。`install-hooks --agent grok` 捕获生命周期事件。
Grok 忽略 `SessionStart` stdout、丢弃放行的 `UserPromptSubmit`，所以那些钩子不接受交接。`install-hooks --agent grok --apply` 还写 `$GROK_HOME/rules/ai-memory-handoff.md`，让第一回合调 `memory_handoff_list`。Grok 只经其 `use_tool` 元工具到达 MCP 工具，所以该规则把带限定名的目录键 `ai-memory__memory_handoff_list` 递给模型、而不是留给 `search_tool`。该调用先于任何文件读取；且只有清单返回为空或带作用域错误时，规则才从 `./.ai-memory.toml` 纠正 `workspace`/`project`。第一次 `PostToolUse` 打印 `hookSpecificOutput.additionalContext`（待处理交接，外加选择启用的 `[briefing]`）。模型在该工具结果之后看到它。没有工具调用也没有那条规则的会话把交接留给 `memory_handoff_accept`。Claude Desktop、VS Code Copilot、Zed、ZCode、Prime Agent 在这里仅 MCP，所以你得轻推模型自己调 `memory_query` / `memory_handoff_accept`。
DeepSeek Harness（DSH）也没有承载接力棒的钩子 stdout：其 `@deepseek-ai/dsh-hooks-claude-code` 桥分离运行 `SessionStart`，所以 `install-hooks --agent dsh` 捕获生命周期事件，但交接恢复经 `memory_handoff_list` 再 `memory_handoff_accept`，完成的会话用 `ai-memory finalize-session --agent dsh` 关闭。
Prime Agent 的片段点名 `$AI_MEMORY_AUTH_TOKEN` 而非嵌入 token，所以在启动 `prime-agent` 的地方导出该变量。
对支持 `install-hooks` 的客户端，捕获路径在会话启动或客户端最接近的等价物处处理交接注入——除了 Zero 的无 stdout SessionStart 行为。Grok 改在第一次 `PostToolUse` 投递（Antigravity 用 `SessionStart`，没有它的构建用第一回合的 `PreInvocation`）。

#### Cline CLI 与 FreeBuff

Cline CLI 是第一方钩子 + MCP 集成：

```bash
ai-memory install-mcp --client cline --apply
ai-memory install-hooks --agent cline --apply
```

MCP 写入器读 `CLINE_MCP_SETTINGS_PATH` 或默认 `~/.cline/data/settings/cline_mcp_settings.json`；它写顶层 `type`、`url` 与可选 `headers` 字段，显式选 `streamableHttp` 而非 Cline 遗留的 SSE 默认。钩子写入器面向 CLI 的 `~/.cline/hooks` 文件；单个检出里的 `.cline/hooks` 用 `--scope project`（git 忽略它之前安装器一直警告；把 `**/.cline/hooks/` 加进 `.gitignore`）。装完重启 Cline。Yolo 模式禁用 Cline 钩子，任务启动钩子是分离的，所以经 MCP 恢复待处理交接。VS Code 扩展独立的 `~/Documents/Cline/Hooks` 约定不改。

每个 Cline 事件有自己的脚本。重跑 `install-hooks --agent cline --apply` 保留每个生成脚本里的项目策略。`--project-strategy basename` 一次重置全部九个脚本。

FreeBuff 仅 MCP：

```bash
ai-memory install-mcp --client freebuff --apply
```

它在 `~/.agents/mcp.json` 的 `mcpServers` 下合并一个无会话 stdio 桥。FreeBuff 从当前目录走到家目录的途中会找到该文件，且已读 `AGENTS.md`。文件型服务器 bearer 留在 ai-memory 的数据目录；显式 `--auth-token` 存进 stdio 条目的环境映射。不声称生命周期钩子或托管工作流。

#### 没有 `install-mcp` 写入器的客户端

下面的客户端能经 streamable HTTP 到达 ai-memory，但 `install-mcp` 没有它们的 `--client` 值，所以要手工加条目。每条配方按所标版本遵循客户端自己的文档。它们都还没对 ai-memory 端到端跑过；[支持矩阵](/support-matrix/)把它们标为 `MCP-only (documented)`。有一个连不上时，请开一个 issue 并附客户端版本。

它们在这里全部仅 MCP：ai-memory 不为它们装生命周期钩子，所以没有自动捕获、也没有交接注入。离开前让智能体调 `memory_handoff_begin`，回来时调 `memory_handoff_accept`。它们都不给 ai-memory 发会话 id，所以是静态客户端：项目作用域调用需要 `workspace` 与 `project`——`ai-memory install-instructions --target AGENTS.md` 的路由片段会告诉模型。

示例用本地服务器 `http://127.0.0.1:49374/mcp`。远程服务器改 URL、加所示 bearer 标头。客户端在配置里展开环境变量时，示例从 `AI_MEMORY_AUTH_TOKEN` 读 token；在启动客户端的 shell 里导出它。客户端不文档化展开时，示例写 `<token>`，token 必须写进那个文件，所以保持该文件私密。这些客户端都原生说 HTTP MCP，所以这些手写配方不需要 `ai-memory mcp-bridge`。

##### Warp

Warp 读 `~/.warp/.mcp.json`，你批准后还读项目的 `.warp/.mcp.json`。也可以在 **Settings > Agents > MCP servers > + Add** 下添加。URL 服务器带 `url` 与可选 `headers` 映射、没有 `type` 键：

```json
{
  "mcpServers": {
    "ai-memory": {
      "url": "http://127.0.0.1:49374/mcp",
      "headers": { "Authorization": "Bearer <token>" }
    }
  }
}
```

Warp 不文档化 `headers` 里的环境变量展开。服务器没有 bearer token 时省去 `headers`。独立的 Warp Agent CLI 用同一 `mcpServers` 格式保有自己的文件（macOS 上 `~/.warp_cli/.mcp.json`；文档没给 Linux 路径）。按 Warp v0.2026.10.07.08.29 文档化。
来源：<https://docs.warp.dev/agents/capabilities/mcp>、<https://docs.warp.dev/agents/cli/configuration/>。

##### Kilo Code

Kilo Code VS Code 扩展与 Kilo CLI 共用一个配置：全局是 `~/.config/kilo/kilo.jsonc`（或 `kilo.json`），项目里是 `kilo.jsonc` / `.kilo/kilo.jsonc`。服务器在 `mcp` 键下，远程服务器 `type: "remote"`；Kilo 先试 streamable HTTP、回退 SSE。Kilo 在配置值里展开 `{env:NAME}`：

```json
{
  "mcp": {
    "ai-memory": {
      "type": "remote",
      "url": "http://127.0.0.1:49374/mcp",
      "enabled": true,
      "oauth": false,
      "headers": { "Authorization": "Bearer {env:AI_MEMORY_AUTH_TOKEN}" }
    }
  }
}
```

ai-memory 用 bearer token、不用 OAuth，所以 `"oauth": false` 阻止 Kilo 起 OAuth 流程。服务器没有 bearer token 时省去 `headers`。更老的 `mcp_settings.json` 与 `.kilocode/mcp.json` 文件不在当前文档里。按 Kilo Code 7.8.8 文档化。
来源：<https://kilo.ai/docs/automate/mcp/using-in-kilo-code>、<https://kilo.ai/docs/automate/mcp/using-in-cli>。

##### Goose

Goose 把扩展放在 `~/.config/goose/config.yaml`（Windows 上 `%APPDATA%\Block\goose\config\config.yaml`）。跑 `goose configure`、选 **Add Extension > Remote Extension (Streamable HTTP)**、输入 URL，服务器带 bearer token 时加自定义请求标头 `Authorization: Bearer <token>`。得到的条目是这个形状；注意 URL 键是 `uri`：

```yaml
extensions:
  ai-memory:
    type: streamable_http
    name: ai-memory
    enabled: true
    uri: "http://127.0.0.1:49374/mcp"
    headers:
      Authorization: "Bearer <token>"
    timeout: 300
```

Goose 不文档化 `headers` 里的环境变量展开。服务器没有 bearer token 时把 `headers` 留空（`{}`）。单次会话用 `goose session --with-streamable-http-extension "http://127.0.0.1:49374/mcp"` 加载服务器而不保存（该 flag 不收标头）。按 Goose 1.54.0 文档化。
来源：<https://goose-docs.ai/docs/guides/config-files>、<https://goose-docs.ai/docs/getting-started/using-extensions>、<https://goose-docs.ai/docs/guides/goose-cli-commands>。

##### OpenHuman

OpenHuman（tinyhumansai/openhuman）经其 MCP Servers 屏的 **mcp.json** 标签添加服务器。那份文档是 OpenHuman 自己服务器存储之上的视图，不是你在磁盘上编辑的文件。带 `url` 的服务器经 streamable HTTP 拨号，`headers` 装其凭据：

```json
{
  "mcpServers": {
    "ai-memory": {
      "url": "http://127.0.0.1:49374/mcp",
      "headers": { "Authorization": "Bearer <token>" }
    }
  }
}
```

OpenHuman 不文档化那份文档里的环境变量展开。它把标头值只写不读、绝不再显示。服务器没有 bearer token 时省去 `headers`。按 OpenHuman 0.64.15 文档化。
来源：<https://tinyhumans.gitbook.io/openhuman/features/integrations/mcp-and-skills>、<https://tinyhumans.gitbook.io/openhuman/developing/architecture/mcp-registry>。

##### Aider

Aider 在任何发布里都没有 MCP 支持（对照 0.86.2 及其发布历史核对），所以没有配方。其功能请求是 [Aider-AI/aider#3314](https://github.com/Aider-AI/aider/issues/3314)。

---

## 不用 docker 安装钩子

只需要从某台机器*使用* ai-memory（即那台机器不跑服务器）时，下载并校验发布安装器。安装器随后在写任何脚本之前下载并校验发布的钩子归档：

```bash
installer_base=https://github.com/akitaonrails/ai-memory/releases/latest/download/ai-memory-install-hooks
installer_tmp="$(mktemp -d)"
trap 'rm -rf "$installer_tmp"' EXIT
curl -fsSL "$installer_base" -o "$installer_tmp/ai-memory-install-hooks"
curl -fsSL "$installer_base.sha256" -o "$installer_tmp/ai-memory-install-hooks.sha256"
expected="$(awk 'NR == 1 { print $1 }' "$installer_tmp/ai-memory-install-hooks.sha256")"
if command -v sha256sum >/dev/null 2>&1; then
    actual="$(sha256sum "$installer_tmp/ai-memory-install-hooks" | awk '{ print $1 }')"
else
    actual="$(shasum -a 256 "$installer_tmp/ai-memory-install-hooks" | awk '{ print $1 }')"
fi
[ -n "$expected" ] && [ "$actual" = "$expected" ] || { echo "installer checksum mismatch" >&2; exit 1; }
chmod +x "$installer_tmp/ai-memory-install-hooks"
"$installer_tmp/ai-memory-install-hooks" --agent claude-code
rm -rf "$installer_tmp"
trap - EXIT

# 然后渲染 JSON 配置（仍需要某处有 `ai-memory`——
# 要么 docker 一次性，要么本地安装）：
docker run --rm akitaonrails/ai-memory:latest \
    install-hooks --agent claude-code \
        --hooks-dir "$HOME/.ai-memory/hooks" \
        --server-url "http://homelab:49374" \
        --auth-token "$TOKEN"
```

curl 脚本安装器支持
`--agent claude-code|codex|command-code|cursor|gemini-cli|kimi-code|kiro-cli|antigravity-cli|grok|opencode|opencode2|openclaw|omp|oh-my-pi|pi`
与 `--to <dir>`；`--help` 打印完整标志表。OpenCode、OpenClaw、OMP / Oh My Pi、Pi 不需要脚本提取，因为 `install-hooks` 为它们生成 TypeScript 插件/扩展文件。Pi 的生成扩展还提供 MCP 桥。

生成的 TypeScript 集成以与原生钩子相同的方式挺过服务器不可达：网络层失败的投递（或拿到 5xx、408、425、429）会以 `ai-memory hook-drain` 读取的确切格式写进 `<data_dir>/hook-spool/`，服务器重新可达后插件自己排放那份积压。所以离开服务器网络的一整天笔记本工作会被捕获，而不是被无声丢弃。每条暂存条目都带幂等键，插件的自我排放与手工 `hook-drain` 可以竞争而不重复摄取。注意暂存落在*智能体宿主*的数据目录（`AI_MEMORY_DATA_DIR` 或平台默认）——原生 `ai-memory` 安装找的正是那里。

以下情形这条路零摩擦：
- 有 curl + bash 但没有 docker
- 不需要跑本地 ai-memory 服务器（你是家庭实验室/远程 ai-memory 的客户端）

### 跨容器边界的钩子命令路径

`install-hooks --apply` 把钩子脚本暂存进数据目录并把其绝对路径写进智能体配置。CLI 跑在容器里而智能体跑在宿主上时，那些暂存路径会是宿主看不见的容器路径。把 `AI_MEMORY_HOOKS_HOST_ROOT` 设为暂存 `hooks/` 树挂载自的*宿主*目录，渲染的配置就用 `<host-root>/<agent>/…` 命令路径。捆绑的 docker 包装器（`bin/ai-memory`、`bin/ai-memory.ps1`）自动转发该变量；只有自定义容器设置才需要手工设。

---

## 不用 docker 运行 ai-memory

多数用户应坚持快速开始的 docker 包装器。Arch Linux 用户有 [AUR 包](#arch-linux-原生包aur)。任何其他宿主上，`mise` 直接从 GitHub 安装带标签的发布二进制——不需要 Rust 工具链：

```bash
mise use -g github:akitaonrails/ai-memory
```

这用 [mise 的 GitHub 后端](https://mise.jdx.dev/dev-tools/backends/github.html)：下载匹配你 OS/架构的发布归档（`ai-memory-linux-x86_64.tar.gz`、`ai-memory-macos-aarch64.tar.gz` 等）、对照发布的 `.sha256` 边车校验和验证、然后解压并把 `ai-memory` 放上 `PATH`。（mise 还能在项目发布处检查 GitHub 工件证明与 SLSA 出处；ai-memory 的发布工作流今天不产出这两者，所以只有校验和适用。）不需要专门的 mise 插件或注册表条目——该后端对任何发布资产遵循此命名惯例的仓库都有效。默认下 mise 还会把最新的发布短暂扣住一段安全窗口（[`minimum_release_age`](https://mise.jdx.dev/configuration/settings.html#minimum_release_age)），所以新打的标签可能一两天内解析到上一个版本；用 `mise use -g github:akitaonrails/ai-memory@1.30.0` 钉住确切标签绕过它。

`cargo install ai-memory` 不可用：crate 名已被 crates.io 上一个无关项目占用，`ai-memory-core`（工作区的基础内部 crate）也一样。发布至少需要给那个 crate 换注册表名——项目还没做的命名决定。

只在魔改 ai-memory 本身或跑上述都不覆盖的平台时从源码构建。macOS 上只需客户端 CLI 时，带标签的发布还提供原生 `ai-memory-macos-aarch64.tar.gz` 与 `ai-memory-macos-x86_64.tar.gz` 归档。

```bash
git clone https://github.com/akitaonrails/ai-memory ~/.ai-memory
cd ~/.ai-memory
cargo build --release --workspace
./target/release/ai-memory init                       # 一次性
./target/release/ai-memory serve --transport http \
    --bind 127.0.0.1:49374                            # MCP + 钩子 HTTP 服务器
```

数据目录默认 Linux `~/.local/share/ai-memory`、macOS `~/Library/Application Support/ai-memory`、Windows 平台本地数据目录（通常 `%LOCALAPPDATA%\ai-memory`）。用 `AI_MEMORY_DATA_DIR=/path` 覆盖。全新数据目录上的 `init` 已经要求它写到 `auth-tokens/default` 的 bearer token；服务器环境里的 `AI_MEMORY_AUTH_TOKEN` 覆盖它。

#### 可选 serve 标志

`serve` 子命令还接受：

| 标志 | 环境变量 | 作用 |
|---|---|---|
| `--enable-web` | `AI_MEMORY_ENABLE_WEB=true` | 挂载只读 Web 浏览器与 `/api/v1` JSON API。 |
| `--enable-api` | `AI_MEMORY_ENABLE_API=true` | 只挂载受保护的只读 `/api/v1` JSON API，供 companions 与其他非浏览器客户端。 |
| `--base-path /wiki` | `AI_MEMORY_BASE_PATH` | 把整个 HTTP 面（`/mcp`、`/hook`、`/admin/*`、`/api/v1`、`/web`）挂在可配置子路径下——适合共享主机名的反向代理后面。拒绝 `.` 与 `..` 段；不安全字符导致带警告回退根。见 [`docs/https-via-proxy.md`](/https-via-proxy/#挂在子路径下)。 |
| `--web-slug /web` | `AI_MEMORY_WEB_SLUG` | Web UI 在 base-path 内挂载的位置。默认 `/web`；设为 `/` 把 UI 挂在 base-path 根。 |
| `--web-ui-dir <path>` | `AI_MEMORY_WEB_UI_DIR` | 从 `<path>` 服务自定义 SPA 替代内置浏览器。ai-memory 注入 `<base href>` 与 `<meta name="ai-memory-base-path">`，让 SPA 能在配置前缀下构建相对 URL 与 API 调用。 |
| `--cors-allow-origin <origin>` | `AI_MEMORY_CORS_ALLOW_ORIGINS`（CSV） | 允许列出的源调用 `/api/v1`。层只作用于该路由——`/mcp`、`/hook`、`/admin`、`/web` 保持源锁定。 |
| `--enable-session-management` | `AI_MEMORY_ENABLE_SESSION_MANAGEMENT=true` | 向已登录的浏览器用户服务 `/management/v1` 会话检视与自有清除路由。默认关；需要 `--transport http`。见 [`docs/session-management.md`](/session-management/)。 |
| `--enable-self-service-keys` | `AI_MEMORY_ENABLE_SELF_SERVICE_KEYS=true` | 让已登录的浏览器用户在 `/management/v1/credentials` 下签发并吊销自己的 `aim_` API key。默认关；需要 `--transport http`。见 [`docs/self-service-keys.md`](/self-service-keys/)。 |
| `--enable-management-ui` | `AI_MEMORY_ENABLE_MANAGEMENT_UI=true` | 在 `/manage` 服务服务器端渲染的管理控制台。需要带 `management-ui` feature 的构建，所以默认构建里没有该标志。见 [`docs/management-ui.md`](/management-ui/)。 |
| `--allow-insecure-no-auth` | _（仅标志）_ | 危险：在非环回 bind 上放行未认证的明文 HTTP。偏好 `AI_MEMORY_AUTH_TOKEN` 或环回 bind。见[无认证运行](#无认证运行)。 |
| `--allow-insecure-human-auth` | `AI_MEMORY_ALLOW_INSECURE_HUMAN_AUTH=true` | 危险：在非环回 bind 上放行明文 HTTP 的人类登录，路径上的密码、Bearer 与 API 凭据、会话 cookie 与记忆数据都可被截获。见[人类密码引导与恢复](#人类密码引导与恢复)。 |
| _（仅配置）_ | `AI_MEMORY_HOOK_RATE_PER_SEC`、`AI_MEMORY_HOOK_RATE_BURST` | 可选的逐行为者/会话钩子摄取令牌桶。未设/`0` 率禁用；突发默认等于率（启用时最少一令牌）。 |

macOS 见 [macOS 支持](/macos/)；用匹配你架构的归档：Apple Silicon 用 `aarch64`、Intel 用 `x86_64`。[菜单栏应用](#macos-菜单栏应用)是自包含的 GUI 路径（捆绑二进制、启动 LaunchAgent、打开 `/web` 与状态）。Windows 见 [Windows 支持](/windows/)。
短版：从启动智能体的同一环境跑安装命令。WSL2 启动的智能体需要 WSL 路径与 POSIX `.sh` 钩子。原生 Windows 智能体可用带标签的 `ai-memory-windows-x86_64.zip`、Docker Desktop 包装器、或源码构建。原生 Claude Code 默认用带真实 `ai-memory.exe` 的 Claude exec 形式；Windows Docker 包装器经编码的 PowerShell `.ps1` 回退命令渲染其他原生 Windows 脚本钩子智能体。

从源码运行时，`install-hooks` 自动在仓库的 `hooks/` 里找捆绑脚本。解压的发布归档也自动发现 `ai-memory` 二进制旁的同级 `hooks/` 包：

```bash
./target/release/ai-memory install-hooks --agent claude-code --apply
```

钩子从数据目录读 token；只有 token 在别处的服务器才传 `--auth-token`。

（这种情况下不需要 `setup-agent`——脚本已在正确的宿主路径上。）

---

## LLM 提供方层级

ai-memory 以三档强度工作：

| 档 | 得到什么 | 环境变量 | 成本 |
|---|---|---|---|
| **零 LLM**（默认） | FTS5 + 手动声明实体 + 图检索、基于规则的会话摘要、从提示词 + 工具调用历史来的自动交接 | （无） | $0 |
| **+ LLM 整编** | LLM 把会话页重写为连贯叙事；PreCompact 检查点；LLM 驱动的矛盾 lint | `AI_MEMORY_LLM_PROVIDER=anthropic` + `ANTHROPIC_API_KEY` | ~$0.01–0.05 / 会话 |
| **+ 订阅式 Anthropic** | 同样的 LLM 功能，用 Claude Pro/Max 订阅而非 API key | `AI_MEMORY_LLM_PROVIDER=anthropic-oauth` + `ANTHROPIC_OAUTH_TOKEN` | 用你的 Claude 订阅 |
| **+ ChatGPT/Codex OAuth** | 同样的 LLM 功能，用 ChatGPT Pro/Plus 登录而非 OpenAI Platform key | `AI_MEMORY_LLM_PROVIDER=openai-oauth` + `ai-memory auth login openai-oauth` | 用你的 ChatGPT 订阅 |
| **+ Codex 凭据复用** | 同样的 LLM 功能，用 Codex CLI 拥有的登录，不复制也不拥有其 refresh token | `AI_MEMORY_LLM_PROVIDER=codex` + 一个已认证的 Codex CLI | 用你的 ChatGPT 订阅 |
| **+ GitHub Copilot** | 同样的 LLM 功能，用 GitHub Copilot 订阅 | `AI_MEMORY_LLM_PROVIDER=copilot` + `ai-memory auth login copilot` 或 `COPILOT_GITHUB_TOKEN` | 用你的 Copilot 订阅 |
| **+ Cursor 订阅** | 同样的 LLM 功能，用已登录的 Cursor Agent CLI。只读 `--mode ask`；不传 `--yolo` | `AI_MEMORY_LLM_PROVIDER=cursor` + `PATH` 上的 `agent`（或 `AI_MEMORY_CURSOR_AGENT`） | 用你的 Cursor 订阅 |
| **+ Google Cloud 额度** | 同样的 LLM 功能，Gemini 经 Vertex AI，计入一个 Google Cloud 项目、由 Cloud 额度支付 | `AI_MEMORY_LLM_PROVIDER=vertex` + `gcloud auth application-default login`（或 `GOOGLE_APPLICATION_CREDENTIALS`）+ `GOOGLE_CLOUD_PROJECT` | 计入你的 Google Cloud 项目 |
| **+ AWS 额度** | 同样的 LLM 功能，任意 Bedrock 聊天模型（Claude、Nova、Llama、Mistral……），计入一个 AWS 账号、由 AWS 额度支付 | `AI_MEMORY_LLM_PROVIDER=bedrock` + `AWS_BEARER_TOKEN_BEDROCK`（Bedrock API key）+ `AWS_REGION` | 计入你的 AWS 账号 |
| **+ LLM 重排** | 对至多 30 个有界项目/scopes 检索候选至多一次相关度重排；无效、失败、超时或并发饱和的响应保持正常顺序 | `AI_MEMORY_RERANKER=llm` + 任意已配置 LLM 提供方，或 `AI_MEMORY_RERANKER=decisions-choice` + `OPENAI_API_KEY` + `llm_model`（直连 OpenAI Decisions，或 `[rerank_endpoint]` 网关），或 `AI_MEMORY_RERANKER=gemini-decisions` + `GEMINI_API_KEY`/`GOOGLE_API_KEY`（直连 Gemini Decisions `gemini-decision-1`，或 `[rerank_endpoint]` 网关），或 `AI_MEMORY_RERANKER=rerank-api` + `[rerank_endpoint]`（Cohere 风格 `/rerank`） | 每个合格查询一次提供方调用，并发至多四 |
| **+ 混合检索** | 在 FTS5 + 实体 + 图 RRF 之外加向量余弦相似度。改述查询召回更好 | `AI_MEMORY_EMBEDDING_PROVIDER=openai` + `OPENAI_API_KEY`（或 `EMBEDDING_API_KEY`） | 回填 ~$0.0001 / 页 |

### 推荐模型（作为默认选择）

只设提供方时，ai-memory 选一个合理默认：

| 设置 | 默认 | 为什么 |
|---|---|---|
| `AI_MEMORY_LLM_PROVIDER=anthropic` | `claude-haiku-4-5` | **推荐默认**。速度、克制与分类质量的最佳平衡。不是推理模型。稳定把持久项目规则分类为 `kind: rule`。 |
| `AI_MEMORY_LLM_PROVIDER=anthropic-oauth` | `claude-sonnet-4-6` | 经 Claude 订阅的 Anthropic。跑一次 `claude setup-token`，把打印的 token 导出为 `ANTHROPIC_OAUTH_TOKEN`（或 `CLAUDE_CODE_OAUTH_TOKEN`）。不需要 `ANTHROPIC_API_KEY`。同一 `/v1/messages` 端点、Bearer token 认证。Anthropic 目前从第三方应用拒绝这些 token，通常表现为每个请求都 `429`。 |
| `AI_MEMORY_LLM_PROVIDER=openai` | `gpt-5.4-mini` | 更便宜 + 更快的替代。同样解析可靠性；薄会话上轻度过度分类。 |
| `AI_MEMORY_LLM_PROVIDER=openai-oauth` | `gpt-5.5` | ChatGPT/Codex 后端。跑一次 `ai-memory auth login openai-oauth`；ai-memory 把 refresh token 存进 `<data_dir>/auth.json` 并自动刷新 access token。可选 `AI_MEMORY_LLM_REASONING_EFFORT`（`none`/`minimal`/`low`/`medium`/`high`/`xhigh`/`max`/`ultra`/`persistent`）映射到各提供方原生的 reasoning 字段；省略则保持模型默认。 |
| `AI_MEMORY_LLM_PROVIDER=codex` | `gpt-5.6-luna` | 只从 Codex 的 `auth.json` 复用 `access_token` 与 `account_id`；token 续期委托给 `codex app-server --stdio`。 |
| `AI_MEMORY_LLM_PROVIDER=copilot` | `gpt-5.5` | GitHub Copilot Chat 后端。ai-memory 在 `<data_dir>/auth.json` 存 GitHub 用户令牌、换成短期 Copilot API 令牌、到期前刷新。 |
| `AI_MEMORY_LLM_PROVIDER=cursor` | `cursor-grok-4.6-high` | 经 `agent --print --mode ask --trust` 的 Cursor 订阅。无 API key、无 `--yolo`。该 id 在 `agent --list-models` 里叫 "Grok 4.6"。用 `AI_MEMORY_CURSOR_AGENT` 覆盖二进制。该列表里任何其他 id 都可作 `AI_MEMORY_LLM_MODEL`。 |
| `AI_MEMORY_LLM_PROVIDER=gemini` | `gemini-3.5-flash` | Google 托管、免费额度大方的选项。ai-memory 关掉 Gemini 3.5 Flash 默认的动态思考，让隐藏思考 token 不截断严格 JSON。设 `GEMINI_API_KEY`（或 `GOOGLE_API_KEY`）。 |
| `AI_MEMORY_LLM_PROVIDER=vertex` | `gemini-3.5-flash` | 同样的 Gemini 模型经 Vertex AI，计入一个 Google Cloud 项目（Cloud 额度适用；不覆盖 AI Studio）。用 `gcloud auth application-default login` 或 `GOOGLE_APPLICATION_CREDENTIALS` 里的服务账号密钥认证。`GOOGLE_CLOUD_PROJECT` 选项目、`GOOGLE_CLOUD_LOCATION` 选区域（默认 `global`）。见 [LLM 提供方](/llm-providers/)。 |
| `AI_MEMORY_LLM_PROVIDER=bedrock` | `global.openai.gpt-6-luna` | Amazon Bedrock 经 Converse API，计入一个 AWS 账号。经其全局推理 profile 的 GPT-6 Luna 是低成本默认；任何 Converse 模型或推理 profile 都可作 `AI_MEMORY_LLM_MODEL`，如 `global.anthropic.claude-haiku-5-5`。用 `AWS_BEARER_TOKEN_BEDROCK` 里的 Bedrock API key 认证；`AWS_REGION` 选区域。见 [LLM 提供方](/llm-providers/)。 |
| `AI_MEMORY_LLM_PROVIDER=opencode` | `mimo-v2.6-flash` | [OpenCode](https://opencode.ai) 云 API。默认 **Go** 端点 `opencode.ai/zen/go/v1`，一个成本优化的模型子集。已发布的 Responses 模型（含 GPT-5.6 Luna 与 GPT-6 Luna）走 `/responses`；受支持的 Claude 与 Qwen Messages 模型走 `/messages`。MiniMax M3/M2.7 与 Qwen3.8 Max 在 Go 上用 Messages、在 Zen 上用 Chat Completions；Go 的 Muse Contributor 模型用 Responses。改 base URL 会重选传输并保留请求设置。见 [Go](https://opencode.ai/docs/go/#endpoints) 与 [Zen](https://opencode.ai/docs/zen/#endpoints) 端点表。要 **Zen** 的完整目录，设 `AI_MEMORY_LLM_BASE_URL=https://opencode.ai/zen/v1` 加一个来自它的 `AI_MEMORY_LLM_MODEL`（如 `claude-sonnet-5-5`）；默认模型 id 是 Go 的。请求按版本标识 ai-memory、跨相关尝试复用一个会话标头。两个端点都收 `OPENCODE_API_KEY`（key 来自 `opencode.ai/auth`）。别名：`opencode-zen`（历史遗留）；与其他别名一样它选 Go，端点由 base URL 决定、不由别名决定，不会自动切换计费产品。 |
| `AI_MEMORY_EMBEDDING_PROVIDER=openai` | `text-embedding-3-small`（1536 维） | 比 `-3-large` 便宜 5 倍、召回损失边际。 |
| `AI_MEMORY_EMBEDDING_PROVIDER=openai` + `AI_MEMORY_EMBEDDING_BASE_URL=https://openrouter.ai/api/v1` | 经 [OpenRouter](https://openrouter.ai) 的 `openai/text-embedding-3-small` | 用 `EMBEDDING_API_KEY`，否则复用 `LLM_API_KEY` 或 `OPENAI_API_KEY`，配 OpenAI 兼容嵌入客户端。 |
| `AI_MEMORY_EMBEDDING_PROVIDER=voyage` | `voyage-3`（1024 维） | Voyage 当前的通用推荐。 |
| `AI_MEMORY_EMBEDDING_PROVIDER=google` / `gemini` | `gemini-embedding-001`（768 维） | 经 `embedContent` 的 Google 托管嵌入。设 `GEMINI_API_KEY`（或 `GOOGLE_API_KEY`）。 |
| `AI_MEMORY_EMBEDDING_PROVIDER=openai-compat` | 无默认——显式设模型、维度与 base URL | 自托管引擎（Ollama、LM Studio、vLLM）。默认免密钥；`EMBEDDING_API_KEY`、否则 `LLM_API_KEY` 存在时作为 bearer token 发送（网关）。例：`AI_MEMORY_EMBEDDING_BASE_URL=http://localhost:11434/v1`、`AI_MEMORY_EMBEDDING_MODEL=nomic-embed-text`、`AI_MEMORY_EMBEDDING_DIM=768`。把既有 `openai`+base-URL 设置切到 `openai-compat` 会改存储的 `{provider, model, dim}` 三元组——跑 `ai-memory embed --force` 重嵌。非对称模型需要 `AI_MEMORY_EMBEDDING_QUERY_PREFIX` / `AI_MEMORY_EMBEDDING_DOCUMENT_PREFIX`，如 `nvidia/Nemotron-3-Embed-1B-BF16` 要 `query: ` / `passage: `。这个以及 Qwen3-Embedding/指令微调 E5（需要另一种仅查询格式）见 [`docs/llm-providers.md`](/llm-providers/)。 |
| `AI_MEMORY_EMBEDDING_PROVIDER=copilot` | `text-embedding-3-small`（1536 维） | 复用 `copilot` LLM 提供方的 OAuth 登录（`ai-memory auth login copilot`、`COPILOT_GITHUB_TOKEN` 或 `GITHUB_COPILOT_API_TOKEN`），无需单独 API key。调 Copilot 的 `/embeddings` 端点，遵循 Copilot 为 chat 文档化的 OpenAI 兼容契约；该端点的确切形状未经针对 Copilot 的实测覆盖，请当作需要真机 Copilot 冒烟测试。 |

> **不推荐**：推理模式模型（开 extended thinking 的 Claude、GPT-o3、Gemini "thinking" 变体）——它们把 token 预算烧在内部推理上，遇到严格 JSON 的整编提示词会挂起或输出空响应。非用不可就关推理。

#### 嵌入凭据（`EMBEDDING_API_KEY`）

`EMBEDDING_API_KEY` 可选，只为嵌入角色发凭据。嵌入器要对不同于 LLM 的提供方认证时设它。否则 `openai` 与 `openai-compat` 嵌入器借聊天模型的 `OPENAI_API_KEY` 或 `LLM_API_KEY`——那随后被发到 `AI_MEMORY_EMBEDDING_BASE_URL` 指向的任何地方、并以 401 被拒。

`AI_MEMORY_EMBEDDING_PROVIDER=openai` 的优先级：

1. `EMBEDDING_API_KEY`
2. `OPENAI_API_KEY`
3. `LLM_API_KEY`，仅当设了 `AI_MEMORY_EMBEDDING_BASE_URL`

`openai-compat` 检查 `EMBEDDING_API_KEY`，然后 `LLM_API_KEY`，两者都没设时保持免密钥。`voyage` 与 `google`/`gemini` 不受影响：它们读自己的 `VOYAGE_API_KEY` 与 `GEMINI_API_KEY`/`GOOGLE_API_KEY`，从不借别的角色的 key。`EMBEDDING_API_KEY` 未设时，密钥解析与该变量存在之前完全一致。

```bash
# 聊天在 api.openai.com —— `openai` 是发送 `max_completion_tokens` 的提供方
# （gpt-5 / o 系模型要求它，`openai-compat` 从不发它）——嵌入在另一端点。
export AI_MEMORY_LLM_PROVIDER=openai
export OPENAI_API_KEY=sk-...
export AI_MEMORY_EMBEDDING_PROVIDER=openai
export AI_MEMORY_EMBEDDING_BASE_URL=https://openrouter.ai/api/v1
export EMBEDDING_API_KEY=sk-or-v1-...
```

### 经 Claude 订阅接入 Anthropic（OAuth）

> [!WARNING]
> **非官方且违背 Anthropic 使用政策——风险自负。**
> Anthropic 不为 Claude Pro/Max 订阅提供公开 OAuth API；这里复用 `claude setup-token` 凭据对接 `/v1/messages`，这**不是受支持或认可的集成**。Anthropic 的条款把订阅（Claude Code）访问保留给交互使用，把它当自动化 API 后端可能违反条款并**可能导致账号被限流、标记或封禁**。头部配方也无文档、可能随时变化。想要受支持的路径，用带真正 Platform API key 的 `anthropic` 提供方。我们发布它纯粹是作为选择启用的便利、对其不作任何保证。

> [!IMPORTANT]
> **Anthropic 目前从第三方应用拒绝这些 token**。其[法律与合规页面](https://code.claude.com/docs/en/legal-and-compliance)不允许第三方开发者经 Free、Pro 或 Max 套餐凭据路由请求，API 在服务端拒绝它们。在 ai-memory 里这通常表现为每个请求都 `provider error 429: {"type":"error","error":{"type":"rate_limit_error",...}}`，包括 `ai-memory llm-test`——即便同一 token 在 `claude` CLI 里能用。那是政策拒绝，不是真限流，重试或换标头都解决不了。用带 Anthropic Console API key（`ANTHROPIC_API_KEY`）的 `anthropic` 提供方，或上表里的其他提供方。

`anthropic-oauth` 面向想用既有订阅而非 Anthropic Platform API key 的 Claude Pro/Max 订阅者。它打与 `anthropic` 提供方**同一**的 `/v1/messages` 端点——只有认证头不同（Bearer token + `anthropic-beta: oauth-2025-04-20`）。

```bash
# 用 Claude Code CLI 一次性获取 token。它会打印 token、不保存到任何地方，所以要复制：
claude setup-token

# 然后自己导出（也接受 CLAUDE_CODE_OAUTH_TOKEN）：
export ANTHROPIC_OAUTH_TOKEN=<paste token here>
export AI_MEMORY_LLM_PROVIDER=anthropic-oauth
ai-memory serve
```

Docker 用环境变量传 token：

```bash
docker run -d --name ai-memory \
    -p 127.0.0.1:49374:49374 \
    -v ai-memory-data:/data \
    -e AI_MEMORY_LLM_PROVIDER=anthropic-oauth \
    -e ANTHROPIC_OAUTH_TOKEN=<token> \
    akitaonrails/ai-memory:latest
```

接受 `ANTHROPIC_OAUTH_TOKEN` 与 `CLAUDE_CODE_OAUTH_TOKEN`；ai-memory 先查 `ANTHROPIC_OAUTH_TOKEN`。任一变量在宿主上导出时，POSIX 与 PowerShell Docker 包装器按名字把它转发给 `llm-test` 这类短命辅助命令；token 值由 Docker 继承而非放进包装器命令行。长驻服务器容器仍需要自己的环境里有提供方与 token 变量，如上例。

两个 Anthropic 提供方，ai-memory 对 Claude 4.7 及之后的模型与 Claude Mythos Preview 省略 `temperature`，因为那些模型拒绝非默认采样参数。`llm-test` 刻意以与 bootstrap 和整编相同的代表性 0.2 值起步，然后在发请求之前走一遍提供方的兼容归一化。

> [!TIP]
> **选小而快的模型。** ai-memory 的 LLM 工作——会话整编、lint、explore——是摘要/提取、不是硬推理，Haiku 级模型绰绰有余：更快、更便宜、对订阅限速远比 Sonnet/Opus 友好。设如 `AI_MEMORY_LLM_MODEL=claude-haiku-4-5`。把高投入思考模型留给你的编码智能体。

### OpenAI OAuth / Codex

`openai-oauth` 面向 ChatGPT Pro/Plus/Codex 账号。它**不**用 `OPENAI_API_KEY`**不122508**调 `api.openai.com`；请求带可刷新 OAuth token 去往 ChatGPT/Codex Responses 后端。

Docker 快速开始包装器下，它写进服务器挂在 `/data` 的同一具名卷：

```bash
ai-memory auth login openai-oauth
docker run -d --name ai-memory \
    -p 127.0.0.1:49374:49374 \
    -v ai-memory-data:/data \
    -e AI_MEMORY_LLM_PROVIDER=openai-oauth \
    akitaonrails/ai-memory:latest
```

远程 Docker 宿主上，在该宿主上对同一容器或数据卷跑登录：

```bash
docker exec -it ai-memory ai-memory auth login openai-oauth
```

用 `ai-memory auth status` 查 token 是否存在、`ai-memory auth logout openai-oauth` 移除它。

> [!TIP]
> **把模型留在提供方默认**（`gpt-5.5`）。`openai-oauth` 背后的 Codex/ChatGPT 后端只接受一小撮服务器定义的模型 id、以确定性 400 拒绝其他（包括 `gpt-5-mini`），所以这个后端不要设 `AI_MEMORY_LLM_MODEL`。整编 / lint / explore 是摘要任务，默认推理太重的话改设 `AI_MEMORY_LLM_REASONING_EFFORT=none` 或 `low`，让隐藏思考 token 不吃掉 JSON 预算。把高投入推理留给你的编码智能体。

### Codex 凭据复用

独立的 `codex` 提供方读 `$CODEX_HOME/auth.json`，回退到平台家目录的 `.codex/auth.json`。它只物化 `tokens.access_token` 与 `tokens.account_id`，每次调用前重载，从不复制或写该文件。首个 401 时，它请 `codex app-server --stdio` 刷新 Codex 拥有的凭据，并把 Responses 请求重试一次。

```bash
export AI_MEMORY_LLM_PROVIDER=codex
export AI_MEMORY_LLM_MODEL=gpt-5.6-luna
export AI_MEMORY_LLM_REASONING_EFFORT=medium
ai-memory llm-test --provider codex --model gpt-5.6-luna --prompt "Reply with OK"
ai-memory llm-test --provider codex --model gpt-5.6-luna --structured --prompt "Return a short answer"
```

`AI_MEMORY_CODEX_EXECUTABLE` 可选地选另一个 Codex 二进制。文件存储受支持；`auto` 解析到同一 `auth.json` 时受支持。仅 keyring 与临时存储不受支持。Docker 在自动安装路径之外：可执行文件与凭据都必须在同一个容器/环境内可用。

### GitHub Copilot

`copilot` 用一个 GitHub 用户令牌，然后经 `https://api.github.com/copilot_internal/v2/token` 换短期 Copilot API 令牌。原始 GitHub 令牌绝不发给 `api.githubcopilot.com`。

Docker 快速开始包装器：

```bash
ai-memory auth login copilot
docker run -d --name ai-memory \
    -p 127.0.0.1:49374:49374 \
    -v ai-memory-data:/data \
    -e AI_MEMORY_LLM_PROVIDER=copilot \
    akitaonrails/ai-memory:latest
```

远程 Docker 宿主上，对同一数据卷跑登录：

```bash
docker exec -it ai-memory ai-memory auth login copilot
```

非交互部署可改设 `COPILOT_GITHUB_TOKEN`。原生运行时 ai-memory 还接受 `GH_TOKEN` 与 `GITHUB_TOKEN`；Docker 里偏好显式 `COPILOT_GITHUB_TOKEN`，免得意外传宽令牌。有预铸造 Copilot API 令牌的高级用户可设 `GITHUB_COPILOT_API_TOKEN` 与可选 `COPILOT_API_URL`。

`auth login copilot` 默认用 GitHub Copilot 的公共设备流 client id。运营自己的 OAuth 应用时传 `--client-id` 或设 `AI_MEMORY_COPILOT_CLIENT_ID`。

### OpenAI 兼容提供方（Ollama / vLLM / LM Studio / 托管 API）

```bash
docker run -d --name ai-memory \
    -p 49374:49374 \
    -v ai-memory-data:/data \
    -e AI_MEMORY_AUTH_TOKEN="$TOKEN" \
    -e AI_MEMORY_LLM_PROVIDER=openai-compat \
    -e AI_MEMORY_LLM_BASE_URL=http://host.docker.internal:11434/v1 \
    -e AI_MEMORY_LLM_MODEL=qwen2.5-coder:14b \
    akitaonrails/ai-memory:latest
```

`openai-compat` 没有安全的默认模型；该环境变量必需。OpenRouter（Kimi、DeepSeek 等）：

```bash
-e AI_MEMORY_LLM_PROVIDER=openai-compat
-e AI_MEMORY_LLM_BASE_URL=https://openrouter.ai/api/v1
-e AI_MEMORY_LLM_MODEL=moonshotai/kimi-k2.6
-e LLM_API_KEY=sk-or-v1-...
```

这条路径尊重 `AI_MEMORY_LLM_REASONING_EFFORT`：OpenRouter 宿主发 `reasoning: { effort, exclude: true }`；`https://api.x.ai`（Grok）发 Chat Completions 的 `reasoning_effort`（钳制到 `low`/`medium`/`high`/`xhigh`，因为 Grok 关不掉推理）；其他兼容端点发 OpenAI 式 `reasoning_effort`。Anthropic 与 Anthropic-OAuth 把同一键映射为 `output_config.effort` 与接受这些字段的模型上的自适应/关闭思考（Haiku 4.5 因拒绝而省略它们，Haiku 5.5 则接收；Fable 5 / Mythos 5 / Mythos Preview / Opus 5.5 因拒绝而省略 `thinking: disabled`，同样拒绝它的 Sonnet 5.5 对 `none` 接收 `thinking: between_tools`）。`ultra` 与 `persistent` 在 OpenAI 式宿主上钳制到 `max`。Gemini 与 Vertex 把键映射为 `generationConfig.thinkingConfig`：Gemini 3 与 Gemini 4 模型上 `thinkingLevel`（钳制到各模型公布的级别，如 `gemini-4-hydrogen` 与 `gemini-4-neon` 的 `LOW`/`MEDIUM`/`HIGH`/`XHIGH`，不支持处省略 `MINIMAL`），Gemini 2.5 模型上 `thinkingBudget`（Flash/Flash-Lite 的 `none` 为 `0`，其余 `1024`/`8192`/`24576`）；不设它会在 2.5/3.5/3.8 Flash 非 lite 上保留 `thinkingBudget: 0`、在其他地方省略 `thinkingConfig`。Copilot 与 Cursor 忽略该键。

其他任何 OpenAI 兼容服务、托管或自建，都用同样四个设置：提供方、其 base URL、其目录里的模型 id、以及 `LLM_API_KEY` 里的 key。base URL 以 `/v1` 这类版本段结尾时 ai-memory 追加 `/chat/completions`，其他情况追加 `/v1/chat/completions`。服务用不同路径时，设以 `/chat/completions` 结尾的完整 URL，它被按原样使用。你选的提供方会收到 ai-memory 要整编的会话内容，所以选一个你信任它见这些内容的。

OpenAI 兼容结构化调用默认用操作的 JSON Schema：

```bash
-e AI_MEMORY_LLM_COMPAT_STRICT=true
```

现代 Ollama、vLLM、LM Studio、llama.cpp 与网关端点尊重这个 OpenAI 式 `response_format=json_schema` 请求。端点显式拒绝结构化输出字段或返回畸形响应形状时，ai-memory 用宽容解析器重试。不兼容端点退出：

```bash
-e AI_MEMORY_LLM_COMPAT_STRICT=false
```

把长补全流过默认 300 秒逐请求上限的托管网关以 `http: error sending request` 失败；调高上限匹配网关最坏生成时间：

```bash
-e AI_MEMORY_LLM_TIMEOUT_SECS=900
```

#### 给要求身份标头的网关发送调用方标头

每个聊天请求已带 `User-Agent: ai-memory/<version>`，网关能分辨谁在调它。有些还要求自己的标头做请求关联，没有就拒绝或限流。一次性声明它们；无论哪个提供方，每个聊天请求都发送：

```bash
-e AI_MEMORY_LLM_HEADERS=x-opencode-session=prod-01,x-opencode-client=ai-memory
```

条目是 `Name=Value` 或 `Name: Value`，逗号分隔。标头*值*经环境变量无法含逗号；必须含时用 `config.toml` 里的 `llm_headers = [...]`（且 `[[llm_fallbacks]]`、`[llm.<task>]` 或 `[[llm.<task>.fallbacks]]` 下可选的逐 profile `headers` 映射以大小写不敏感方式层叠在 `llm_headers` 之上；NixOS 上，带秘密的标头经 `environmentFile` 提供、不放 `services.ai-memory.settings`）。ai-memory 自己设的标头（`authorization`、`content-type`、`x-api-key`、`x-goog-api-key`、`anthropic-version`、`anthropic-beta`、`openai-beta`、`host`、`content-length`）在启动时被拒绝而非重复到请求上。`user-agent` 条目覆盖默认值。值绝不记日志。

`opencode` 提供方无需为此配置：OpenCode 向调用方要 `x-opencode-session`，该提供方已为每个逻辑操作发一个 id。该 id 跨重试与结构化输出回退保持稳定，所以一次整编在 OpenCode 的度量里读作一个操作。想覆盖它（比如在同一账号下区分多个 ai-memory 实例）就经 `AI_MEMORY_LLM_HEADERS` 给标头。

#### 让整编预算匹配本地模型的上下文窗口

整编默认约 100k token 输入目标加 32k 输出上限，为 200k 上下文的提供方定尺。窗口较小的本地模型可能拒绝整个请求（llama.cpp 的 `exceed_context_size_error`、多数网关的 HTTP 400）。调低两个限额让它们的和塞进真实上下文窗口、并给分词器差异留余量：

```bash
# 例如以 12k 上下文窗口加载的模型
-e AI_MEMORY_CONSOLIDATION__MAX_INPUT_TOKENS=10000
-e AI_MEMORY_CONSOLIDATION__MAX_OUTPUT_TOKENS=1000
```

8k 窗口装不下默认地板（0.8 余量下 8,350 输入 token）。用 `AI_MEMORY_CONSOLIDATION__INPUT_TOKEN_SAFETY_MARGIN=1.0` 加约 6,700 输入 token、1,000 输出装得下，代价是余量原本为葡语或代码这类稠密文本保留的空间（#884）。

双下划线分隔 `[consolidation]` 节与各键。输入目标计入渲染观察、当前页正文、系统提示词、页面约定、有界槽位快照、结构化输出 schema 与提供方信封预留。分词器各异，所以这是保守估计而非精确提供方 token 计数。自动检查点提供方失败降级为规则页而不丢检查点，但尺寸合适的限额才让 LLM 整编成功。启动拒绝固定提示词与结构化输出 schema 之后给观察留的空间太少的预算——默认 `input_token_safety_margin` 0.8 下是 8,350 输入 token——并拒绝低于 1,000 的输出上限，因为批量 schema 与有用响应在那些地板之下放不下。调低安全余量会缩字符预算，所以更小的余量需要相应更大的 `max_input_tokens`。

长会话可能在请求到达模型之前省略观察或截断单个正文。要从那段缺失文本补一组有界的字面错误行、路径、URL、状态码与版本，选择启用：

```toml
[consolidation]
verbatim_residue = true
```

或 `AI_MEMORY_CONSOLIDATION__VERBATIM_RESIDUE=true`。默认 false。启用它会扩大发给所配置 LLM 提供方的已净化捕获文本子集；它不把任何东西直接追加到 wiki 页。该块有上限、标记为不受信观察数据，提供方的回复仍走既有的结构化输出与 wiki 写入边界。

---

## 常用子命令

这是操作短清单。权威完整命令树跑 `ai-memory --help`。

对 docker 部署调用子命令的两种方式：

```bash
# A) 对运行中容器（有状态：status、search、backup、
#    checkpoints、restore-page、audit-contamination、forget-sweep、lint、check-diff、embed）。
docker exec ai-memory ai-memory status --json
docker exec ai-memory ai-memory search "karpathy"
docker exec ai-memory ai-memory backup --to /data/snapshot.tar.gz

# B) 一次性，纯 stdout 辅助命令无需运行中容器
#    （generate-auth-token、completions、install-mcp、install-hooks、setup-agent、
#    llm-test）。
#    auth login 有状态：用 docker exec 对运行中容器或包装器，
#    让它写进服务器同一数据卷。
docker run --rm akitaonrails/ai-memory:latest generate-auth-token
docker run --rm akitaonrails/ai-memory:latest completions zsh
docker run --rm akitaonrails/ai-memory:latest install-mcp --client cursor
docker run --rm akitaonrails/ai-memory:latest --help     # 完整子命令树
```

| 子命令 | 模式 | 作用 |
|---|---|---|
| `serve` | `docker compose up -d`（已完成） | 跑 HTTP MCP 服务器 |
| `setup [--yes] [--agent <name>]... [--no-service]` | 原生二进制（`install.sh` 之后） | `init` 全新数据目录（含其 root bearer token）、安装并启动逐用户服务、为每个点名或探测到的智能体接好 MCP、钩子与智能体技能，然后跑只读自检。先展示计划并询问；重跑什么都不改。 |
| `auth enable [--no-mcp]` | 原生二进制或宿主包装器 | 给无认证的既有安装发一个 `auth-tokens/default` 里的 root bearer token，并重渲染钩子与 MCP 接线去读它；`--no-mcp` 不动 MCP 注册。幂等。 |
| `project init` | 原生二进制，检出内 | 询问 `workspace` 与 `project` 并写进 worktree 根的新 `.ai-memory.toml` 标记；默认保留该检出已解析的作用域，既有标记绝不覆盖。需要终端。 |
| `recover [--json]` | 宿主包装器或原生二进制 | 服务器中断后：排放本地钩子暂存、把退化运行的转录经回填路径重放、并收尾转录导入失败的托管运行。可安全重跑；`--json` 以 JSON 打印报告。 |
| `run [harness] [args...]` | 宿主包装器或原生二进制 | 选择启用一条托管跨外壳工作流；省略外壳恢复最新可用本地会话，或显式点名 Claude Code、Codex、OpenCode、Pi、Crush、Kimi Code、Command Code、Kiro CLI v2/v3、OMP、Grok Build CLI、Antigravity CLI、GitHub Copilot CLI、Gemini CLI、Qwen Code；确切的 `--yolo` 与 `--fresh` 归包装器所有、其余原生参数透传 |
| `show [--json]` | 宿主包装器或原生二进制 | 选一个客户端本地检出与已安装托管外壳，或不启动地返回结构化发现数据；远程服务器绝不提供检出路径 |
| `continue [--workspace NAME]` | 宿主包装器或原生二进制 | 从任意目录重新校验并恢复最新的客户端本地托管检出；接受 `--yolo` 与 `--fresh` 但不接受外壳原生参数 |
| `resume [--all] [--workspace NAME] [--search TERM] [--limit N]` | 宿主包装器或原生二进制 | 从当前检出的所有工作流（无默认截断）、或 `--all` 时从每个有效的客户端本地关联检出中交互选择；输入搜索名字、上下键选择、左右键在 `auto` 加已装外壳间循环、回车启动、Escape 清空搜索或取消；显式 limit 限制初始搜索结果数；接受 `--yolo` 与 `--fresh` |
| `workstreams [--workspace NAME] [--project NAME] [--limit N] [--json]` | 宿主包装器或原生二进制 | 列出可从当前检出选择的近期工作流，含当前选择与关联外壳，不暴露路径或原生会话 id |
| `rename-workstream (--from NAME \| --workstream-id ID) --to NAME [--workspace NAME] [--project NAME] [--json]` | 宿主包装器或原生二进制 | 给可从当前检出选择的一个工作流改名；只动元数据，稳定 id、台账、列出顺序与当前选择不受影响 |
| `workstream-search [query]` | 托管子进程或瘦 HTTP 客户端 | 检索完整可见的托管工作流台账；托管子进程自动收到其工作流 id |
| `call [tool] [json-arguments]` | 瘦 HTTP 客户端或原生二进制 | 从 shell 调配置服务器的任意 MCP 工具（`call memory_query '{"query":"wal mode"}'`），不点名工具时列出工具及其输入 schema |
| `status` | `docker exec` | 计数、路径、派生索引诊断与被动 LLM/嵌入提供方健康 |
| `search "<query>"` | `docker exec` | wiki FTS5 检索 + 有界来源权威度；实体/图/向量 RRF 用 MCP `memory_query` |
| `write-page` | `docker exec` | 手工页面写入（原子 + 索引） |
| `backup --to` / `restore --from` | `docker exec` | 快照或恢复数据目录 |
| `checkpoints` / `restore-page` | `docker exec` | 列 wiki git 检查点或恢复一页 markdown 并重建索引 |
| `audit-contamination` | `docker exec` | 只读结构审计，找可能的跨项目污染 |
| `check-diff [--base REF]` | 宿主包装器或原生二进制 | 对照 `GET /api/v1/source-files` 快速本地 git diff 检查，列出被引仓库文件已变化的页面（不调 LLM） |
| `forget-sweep` / `lint` / `embed` | `docker exec` | 手工维护；清扫 + lint 默认也在服务器计划上跑 |
| `healthcheck` | `docker exec`（容器 `HEALTHCHECK`） | 无需外部 `curl` 的内建 `/healthz` HTTP 探针 |
| `commit -m "…"` | `docker exec` | 暂存 + 提交 wiki 树 |
| `reset --confirm` | `docker exec` | 擦数据（兄弟进程活着时拒绝） |
| `generate-auth-token` | `docker run --rm` | 打印随机十六进制 bearer token |
| `user add-human` / `list` / `reset-password` / `disable` / `enable` / `patch` | `docker exec` 或原生二进制 | 人类身份与临时密码；从不下发 API key |
| `api-key add` / `list` / `rotate` / `revoke` | `docker exec` 或原生二进制 | 原生 `aim_` 机器凭据，外加 1.x `user add`（3.0 已移除）留下的 `legacy-user-token` 键 |
| `auth login openai-oauth` | 与服务器同一数据卷 | 为可选 `openai-oauth` LLM 提供方存 ChatGPT/Codex OAuth refresh token |
| `auth login copilot` | 与服务器同一数据卷 | 为可选 `copilot` LLM 提供方存 GitHub 令牌 |
| `auth login oidc-device` | 与原生钩子及瘦客户端 CLI 同一开发者数据目录 | 为原生钩子认证与 HTTP CLI 回退认证存逐开发者 OIDC 设备令牌 |
| `install-mcp --client` | `docker run --rm` | 逐客户端 MCP 配置片段 |
| `install-hooks --agent [--scope project]` | `docker run --rm` | 面向既有钩子目录的钩子配置片段；`--scope project` 面向检出的 `.claude/settings.local.json`（仅 Claude Code） |
| `setup-agent --agent --to --host-prefix` | `docker run --rm -v` | 提取捆绑脚本 + 打印配置（一次性） |
| `install-instructions [--target] [--print] [--no-skills]` | 智能体提示词文件所在的宿主环境 | 安装或更新轻量 CLAUDE.md / AGENTS.md 路由块，默认连带托管 ai-memory 智能体技能 |
| `install-skills [--scope] [--agent]` | 智能体技能目录所在的宿主环境 | 只安装或更新托管 ai-memory 智能体技能 |
| `uninstall --apply` | 与安装相同的宿主环境 | 内容/标记校验后只移除 ai-memory 拥有的钩子、MCP 条目、指令块、托管技能文件与生成的插件文件；自上次以来无人编辑过的话，连 `setup` 装的用户服务一并移除。移除钩子或 MCP 还会删除 `<data_dir>/autowire-state/` 下的 `ai-memory run` 自动接线哨兵，下次托管启动会重新接线。自定义 MCP 端点用 `--mcp-url`；只需收窄移除时用 `--mcp-name`。 |
| `llm-test --provider …` | `docker run --rm -e …` | 冒烟测试 LLM 提供方 |
| `completions <shell>` | `docker run --rm` 或原生二进制 | 打印 bash/zsh/fish/PowerShell/elvish 补全脚本；见 [Shell 补全](/shell-completions/) |

### 托管路由片段与智能体技能

ai-memory 的路由安装是面向智能体的提示词包装。它不加运行时技能路由器，`SKILL.md` 文件不是持久记忆页。wiki 保持为持久事实源。

`ai-memory install-instructions` 现在默认写两个托管提示词工件：

1. `CLAUDE.md`、`AGENTS.md`、或 `--target` 传入文件里的轻量指令块。块由独占一行的 `<!-- ai-memory:start -->` 与 `<!-- ai-memory:end -->` 分隔符界定。
2. 含详细工具路由指引的托管 ai-memory 智能体技能。

重跑安全。项目仍有行锚定标记之间的旧长 ai-memory 块时，刷新就地替换该块为轻量片段、前后无关指令不动、并在改既有文件前写带时间戳的 `.bak-*` 备份。同一秒内的多次更新加数字后缀保留每个先前版本。托管技能文件含 ai-memory 所有权标记；无标记的同名用户技能保留——除非你显式强制替换。它们的内嵌 payload 在每个发布平台都用 LF 行尾，所以 Windows、Linux 与 macOS 上的 CLI 安装与 `memory_install_self_routing` 返回相同字节。这不改写用户自写文件的行尾。`install-instructions --print` 只预览指令片段；想预览托管技能 payload 跑 `install-skills --print`。

`install-instructions` 的技能标志：

| 标志 | 含义 |
|---|---|
| `--no-skills` | 只刷新带标记的指令块。 |
| `--skills-scope <scope>` | 选项目本地或用户全局技能根。值：`project`、`global`。默认 `project`。 |
| `--skills-agent <agent>` | 选 `.claude/skills`、`.agents/skills`、`.devin/skills`、`.grok/skills`、`.hermes/skills`、GitHub Copilot CLI 的 `.github/skills`、Google Antigravity 的根、或 Claude/Agents 双根。值：`claude-code`、`agents`、`devin`、`grok`、`copilot-cli`、`hermes`、`antigravity`、`both`。默认：`CLAUDE.md` 目标隐含 `claude-code`、`AGENTS.md` 目标隐含 `agents`、两个指令文件都在时隐含 `both`。 |
| `--skills-target-dir <dir>` | 把托管技能目录写在显式根之下，而非从作用域与智能体推断。 |
| `--skills-force` | `install-instructions` 期间替换未托管同名技能；不带它时那些不动、命令以可操作的错误退出。 |

指令块已正确、只需刷新智能体技能文件时用 `install-skills`：

```bash
ai-memory install-skills
ai-memory install-skills --scope global --agent agents
ai-memory install-skills --scope global --agent devin
ai-memory install-skills --scope global --agent grok
ai-memory install-skills --scope global --agent copilot-cli
ai-memory install-skills --scope global --agent hermes
ai-memory install-skills --scope global --agent antigravity
ai-memory install-skills --agent both --print
ai-memory install-skills --target-dir .custom/skills --force
```

`install-skills` 标志：

| 标志 | 含义 |
|---|---|
| `--scope <scope>` | 装进此项目或当前用户的全局技能根。值：`project`、`global`。默认 `project`。 |
| `--agent <agent>` | 装进 Claude Code、跨智能体、Devin、Grok、Hermes Agent、GitHub Copilot CLI、Google Antigravity 的技能根或 Claude/Agents 双根。值：`claude-code`、`agents`、`devin`、`grok`、`copilot-cli`、`hermes`、`antigravity`（别名 `antigravity-cli`、`agy`）、`both`。默认 `claude-code`。 |
| `--target-dir <dir>` | 把托管技能目录写在显式根之下；忽略 `--scope` 与 `--agent`。 |
| `--print` | 打印目标路径与 `SKILL.md` 内容而不写文件。全局 Grok 计划还会打印 `$GROK_HOME/rules/ai-memory-handoff.md`。 |
| `--force` | 替换未托管同名技能（全局 Grok 还包括未托管的首回合规则）；不带它时保留用户自写同名文件。 |

默认技能目标根：

| 作用域 | `--agent claude-code` | `--agent agents` | `--agent devin` | `--agent grok` | `--agent copilot-cli` | `--agent hermes` | `--agent antigravity` |
|---|---|---|---|---|---|---|---|
| `project` | `.claude/skills` | `.agents/skills` | `.devin/skills` | `.grok/skills` | `.github/skills` | `.hermes/skills` | `.agents/skills` |
| `global` | `~/.claude/skills` | `~/.agents/skills` | Windows：`%APPDATA%\devin\skills`；非 Windows：`~/.config/devin/skills` | `$GROK_HOME/skills`（默认 `~/.grok/skills`），外加首回合规则 `$GROK_HOME/rules/ai-memory-handoff.md` | `$COPILOT_HOME/skills`（默认 `~/.copilot/skills`） | `$HERMES_HOME/skills`（默认 `~/.hermes/skills`；Windows `%LOCALAPPDATA%\hermes\skills`） | `~/.gemini/config/skills`（Antigravity App 与 IDE）与 `~/.gemini/antigravity-cli/skills`（Antigravity CLI）两者 |

每个托管技能写成 `<root>/<skill-name>/SKILL.md`。

`ai-memory uninstall --only skills --apply` 在校验 ai-memory 所有权标记后，只从上面默认项目/全局根移除托管技能文件。用 `--target-dir` 或 `--skills-target-dir` 安装的自定义根手工清理。

容器内数据目录是 `/data`（经 compose 卷挂载）。docker 外用 `AI_MEMORY_DATA_DIR=/path` 覆盖。

计划性维护在 `config.toml` 的 `[maintenance]` 配置。默认基于规则的 lint 与遗忘清扫每日在钩子延迟之外跨每个既有 workspace/项目运行。嵌入回填受支持但默认关闭，因为它可能调用付费提供方；配置嵌入器后启用 `embedding_backfill_interval_secs` 的话，每个计划节拍回填每个既有 workspace/项目、提供方用量相应增加。

遗忘清扫与基于规则的 lint 持久化其最后成功完成。重启时，未到期的任务只等剩余间隔；从未跑或过期的任务在有界启动延迟后跑一次。失败运行不记为成功、在有界延迟后重试。嵌入回填保持选择启用、保持仅间隔行为（无启动补跑）。

`reconcile_tombstones_deleted_pages`（默认 `false`，同样在 `[maintenance]` 下）是另一个实验性选择启用：它允许 watcher 自己的 300 秒 reconcile 轮次（不是上面的计划任务）给一个文件已从磁盘消失的 OKF 导入内容页（会话摘要页除外；见 `docs/okf.md`）立墓碑，前提是它在连续两轮缺失、且挺过了一个熔断器——某作用域的候选页看起来同时缺失超过 `max(3, 50%)`、或遍历一无所获时拒绝行动。墓碑是软的（`is_latest = 0` + `superseded_at`，与衰减驱逐同形），由同一个老墓碑硬删除清扫收走；不豁免。真正保护它的是：reconcile 墓碑在其链没有后继时自身绝不被销毁；文件回来了，新版本重新链接到被立墓碑的链而不是另起炉灶，所以没有任何东西被孤立给那个清扫去销毁。它从不跑阻塞式准入门（没有任何东西能拒绝它），但会对任何非阻塞的观察者/镜像 webhook 发即忘通知。关着它（默认）时 reconcile 行为不变：删除的文件仍需要 `ai-memory delete-page`。完整设计见 `docs/okf.md`。

---

## 项目中途 bootstrap

把 ai-memory 采用进一个已有历史的项目时，wiki 从空开始。`ai-memory bootstrap` 摄取项目既有历史成种子页，让第一个会话有温热上下文。

```bash
cd /path/to/project
ai-memory bootstrap
```

装了快速开始的 Docker 包装器且服务器在 `127.0.0.1:49374` 上时，包装器自动从其短命辅助容器够到宿主环回服务器。只在服务器远程或用自定义主机/端口时设 `AI_MEMORY_SERVER_URL=http://<server>:49374`。

**默认摄取什么：**

| 来源 | 优先级（超预算时先丢） |
|---|---|
| `CLAUDE.md` / `AGENTS.md`（项目规则） | 永不丢 |
| 仓库根的 `README.md` | 非常晚 |
| `docs/**/*.md` | 晚 |
| 有实质内容的 git 提交（正文 >120 字符或有约定式提交前缀） | 中 |
| `**/*.rs` 里的模块级 `//!` 文档注释 | 最先丢 |

**标志：**

```
--repo-path <PATH>         （默认：git rev-parse --show-toplevel）
--workspace <NAME>         （默认：最近的 .ai-memory.toml 标记的
                            workspace，否则 "default"）
--project <NAME>           （默认：标记钉住时的 project，否则从 cwd 派生——
                            经 git rev-parse --show-toplevel 取主仓库根的
                            basename，无仓库时 basename(cwd)。
                            "scratch" 只是钩子事件无可用 cwd 时的
                            防御性回退。）
--max-input-tokens N       （默认：150000；修剪后的总源预算）
--chunk-input-tokens N     （默认：24000；每次 LLM 调用，每次至多要
                            16K 输出 token；0 = 单次调用至多要 64K，
                            所以输入 + 64K 必须塞进上下文）
--since "30 days ago"      （git log 过滤；"N days/weeks/months/years ago" 或 YYYY-MM-DD，
                            其他值被拒绝）
--exclude-git              （跳过提交历史）
--exclude-readme           （跳过 README）
--exclude-docs             （跳过 docs/**/*.md）
--exclude-code             （跳过 Rust 模块头）
--dry-run                  （收集 + 估计但不调 LLM 不写）
--force                    （重新 bootstrap，覆盖先前 manifest）
```

**预算与估计**。bootstrap 以字节 ÷ 4 估计 token，对非英文文本与代码会低估，所以按该估计只填 `--max-input-tokens` 与每个 `--chunk-input-tokens` 的 80%。dry-run 仍按同一估计报告 token；它保留的源与计划的块反映这一余量。

**成本**。经 OpenRouter 用 Kimi 2.6（$0.73/$3.49 每百万）：
- 5 万输入 token 上限 → 输入最坏约 $0.04
- 1-2k 生成 token → 输出约 $0.007
- 合计：每次远低于 $0.20。

**幂等性**。首次运行产出逐项目的 `bootstrap.md` manifest（在 `<wiki>/<workspace>/<project>/bootstrap.md`），列出每个生成的页面 + 一段理由。不带 `--force` 重跑报错。想要干净的重新 bootstrap 就删 manifest（及生成的页面）。规范化作用域解析提升了一个遗留项目但其 `_meta.md` 刷新/检查点失败时，结果含 `manifest_warning`、CLI 会打印它；改名已提交，启动回填可以修复作用域 manifest。

**先 dry-run**。真实调用之前总值得做——看哪些源真的会发 + 代表多少 token。输出为 stdout 的 JSON。

```bash
ai-memory bootstrap --dry-run
{
  "sources_collected": 117,
  "sources_sent": 22,
  "sources_dropped": 95,
  "estimated_input_tokens": 48760,
  "pages_written": [],
  "rationale": "(dry-run; LLM not invoked)",
  "dry_run": true,
  "llm_chunks": 1
}
```

大仓库（如数年 git 历史）在 POST 之前客户端修剪，然后按顺序 LLM 分块处理，不超提供方上下文限制。CLI 在 dry-run 与最终结果里记录 `llm_chunks`。

**告诫：LLM 编造细节**。bootstrap 运行可能产出貌似合理却错误的页面（LLM 不了解你的项目，它在从 git 历史推断）。wiki 正是为此做了 git 版本化、可恢复：审阅落了什么，`docker exec ai-memory git -C /data/wiki diff HEAD~1`，不对就回退。

## 日志与只读沙箱

CLI 与服务器把按日滚动的日志写进 `<data_dir>/logs/`（默认 `~/.local/share/ai-memory/logs/`）。该位置不可写时——像 [ai-jail](https://github.com/akitaonrails/ai-jail) 这类沙箱把 `$HOME` 挂只读或当一次性 tmpfs——ai-memory 降级而非失败：先回退 OS 临时目录、再回退仅 stderr 日志，每步打印失败的确切路径。命令无论如何继续工作。想在沙箱里保留持久文件日志（与持久钩子暂存），把数据目录读写映射进来，如 `ai-jail --rw-map ~/.local/share/ai-memory …`。

## 人类密码引导与恢复

人类控制台登录是用户名/密码，不是粘进浏览器的 Bearer。机器 API 继续用 `Authorization: Bearer`（`AI_MEMORY_AUTH_TOKEN` 或原生 `aim_` key）。人类认证激活之前，已弃用的仅 GET 浏览器兼容路径可能经 HTTP Basic 接受 root bearer（不设 cookie；旧构建设的 `ai_memory_auth` cookie 仍被接受）；激活立即禁用该路径。活跃的类目保持隔离：密码只发会话；会话永不为 `/mcp`/钩子/工作流认证；恢复从不发会话；API key 永不登录 `/auth/login`。

### 首次 root（全新安装）

设一次性密码，然后启动 `serve`。引擎创建配置的 `root_username`（默认 `root`）、带 `must_change_password=true`、并标记 bootstrap 完成。之后的重启即使它还在环境里也忽略该值，所以把它 unset 掉、别让明文留在进程环境里。

```bash
# 至少 12 个字符。不得等于 root bearer、actor-proxy bearer 或恢复 token，
# 且不得用 `ams_`/`aim_`/`amk_` 前缀。
export AI_MEMORY_AUTH__INITIAL_ROOT_PASSWORD='choose-a-long-password'
docker compose up -d   # 或：ai-memory serve
unset AI_MEMORY_AUTH__INITIAL_ROOT_PASSWORD
```

首次登录必须改那个密码（带 CSRF 的 `POST /auth/password`）。密码与既有原生 API 凭据哈希冲突时，启动失败关闭、bootstrap 不标记完成。

### 破窗恢复

最后一个人 root 丢了时，设一个高熵恢复秘密（至少 32 字符）并用新密码 `POST /auth/recovery`。成功返回 204、让遗留的 `ai_memory_auth` cookie 过期、吊销该用户的会话、并**不**设 `ai_memory_session`。用新密码重新登录。

```bash
export AI_MEMORY_AUTH__RECOVERY_TOKEN='at-least-32-characters-of-entropy-here'
# 重启 serve 让进程拿到新值
curl -sS -D - -o /dev/null -X POST http://127.0.0.1:49374/auth/recovery \
  -H 'content-type: application/json' \
  -d '{"recovery_token":"'"$AI_MEMORY_AUTH__RECOVERY_TOKEN"'","new_password":"brand-new-pass!!","new_password_confirmation":"brand-new-pass!!"}'
```

轮换就改环境变量再重启；旧 token 立即失效。公开的失败（token 错、恢复未设、密码策略）共享一个 401 响应体。恢复 token 不是 Bearer、不是 cookie、也不是登录密码。

人类模式开启时（bootstrap 完成、有任何密码哈希、或配了初始/恢复秘密），`serve` 拒绝启动，除非存在可恢复的 root（`role=root`、有密码、未禁用）或配了恢复。带 `AI_MEMORY_AUTH_TOKEN`、无人类秘密的显式纯机器远程部署仍有效。既无 Bearer 也无人类认证的环回保持匿名。

`AI_MEMORY_AUTH__TRUSTED_PROXY_CIDRS` 里的 CIDR 可以为登录限速提供 `X-Forwarded-For`；不受信对端的 XFF 被忽略。HTTPS 之后按上文设 `AI_MEMORY_AUTH__SECURE_COOKIE=true`。

刻意接受私有局域网上未加密人类认证的操作者可以改传 `serve --allow-insecure-human-auth`（或设 `AI_MEMORY_ALLOW_INSECURE_HUMAN_AUTH=true`，Docker 里也是）。该选项默认关、也不让明文传输变安全：密码、Bearer 与 API 凭据、会话 cookie、记忆数据都可被截获或篡改。它只绕过非环回人类 cookie 姿态检查；无认证的服务器仍需要单独的 `--allow-insecure-no-auth` 覆盖。

## 无认证运行

仅本地/单机部署可以跳过 bearer token：

```bash
docker run -d --name ai-memory \
    -p 127.0.0.1:49374:49374 \
    -v ai-memory-data:/data \
    akitaonrails/ai-memory:latest
```

注意绑定：`127.0.0.1:49374`、不是 `0.0.0.0:49374`。这是关键的配对——**无 bearer token 且仅环回**是唯一安全的组合。服务器在接受请求之前拒绝无认证的局域网绑定。`--allow-insecure-no-auth` 只为刻意的危险明文 HTTP 部署覆盖那个拒绝；偏好 `AI_MEMORY_AUTH_TOKEN` 或环回。

在*容器*里那个拒绝变成警告，因为容器为了 `-p` 生效必须在内部绑 `0.0.0.0`、也看不见你发布到了宿主的哪个地址。上面的 `-p` 因此在做真正的工作：它保持该容器仅环回。改成发布到局域网地址的话，同时设 `AI_MEMORY_AUTH_TOKEN`。

这样起的容器没有 token，因为它从没跑过 `init`。想要一个：经包装器跑 `ai-memory auth enable`（它把 token 写进卷）、`docker restart ai-memory`，然后重跑 `ai-memory install-hooks --agent <agent> --apply` 让宿主钩子拿到它。`install-hooks` 把卷里的 token 复制到 `~/.local/share/ai-memory/native-runner/` 下的仅属主文件，包装器原生运行的命令（`install-hooks`、`mcp-bridge`、`run`）从那里读、绝不从命令行。卷里再也找不到 token 时（认证被关、或 token 文件没了），`install-hooks` 删除那份副本；够不到的容器引擎不动它。经包装器的完整 `ai-memory uninstall --apply` 在卸载成功后删除它；dry run 或 `--only` 子集保留。

然后接智能体 CLI。两条命令默认 `http://127.0.0.1:49374`——本地场景无需额外标志：

```bash
ai-memory install-mcp   --client claude-code --apply
ai-memory install-hooks --agent  claude-code --apply
```

安装的 Docker 包装器对服务器/存储操作在短命辅助容器里跑 CLI 命令，但让 `install-hooks`、`mcp-bridge` 与生命周期 `hook` 命令走 `~/.local/share/ai-memory/native-runner/` 下稳定的校验和验证原生客户端。这让钩子命令路径在宿主上有效、并在暂存前强制捕获排除。因此调包装器的钩子命令（`ai-memory hook --event …`）原生地、几毫秒内运行并 POST 到宿主的 `127.0.0.1:49374`；它从不启动容器。钩子只复用已装的客户端：`install-hooks` 与 `mcp-bridge` 安装并刷新它，钩子路径从不检查更新或下载。还没有客户端时，包装器提示跑一次 `ai-memory install-hooks`、丢弃该事件、以 0 退出，不阻塞智能体。本地环回服务器下，包装器自动把辅助容器桥接回宿主的 `127.0.0.1:49374`，所以 `ai-memory status`、`ai-memory search`、`ai-memory recent`、`ai-memory bootstrap` 用与生成的智能体配置相同的默认 URL 工作。

#### SELinux enforcing 宿主

Fedora、RHEL、openSUSE 这类 SELinux enforcing 的 Linux 系统上，正常的家目录标签可能在 UID 与 GID 都匹配宿主用户时仍阻止辅助容器够到智能体配置。包装器同时检查宿主 enforcing 模式与引擎宣传的安全选项。对触碰宿主文件的短命辅助命令（`install-*`、`setup-agent`、`uninstall`、`backup`、`restore`、`backup-agents`、`restore-agents`、`bootstrap`、`doctor`），它加 `--security-opt label=disable`；用具名数据卷与隐式配置的瘦客户端命令保持受限。显式 `--config` 路径或有效的宿主背书 `AI_MEMORY_DATA_DIR` 也激活宿主文件待遇。这只为那次受信辅助调用放宽 SELinux 标签限制。它不改用引擎管理的具名卷的长驻 ai-memory 服务器。

`bootstrap` 在那个清单里，即便它只*读*宿主文件：未映射的 UID 与受限标签同样堵死读，而且失败有误导性——它静默降级到 `no .git found at /work; bootstrapping from README/docs/rules only` 再以 `Permission denied (os error 13)` 死掉。

`doctor` 也读宿主文件：家目录标记与本地外壳会话存储。没有宿主文件待遇时，被拒的家目录标记读会报 `invalid home route map`——哪怕标记并不存在。

两个引擎在不同键下报告这些事实。Docker 答 `docker info --format '{{.SecurityOptions}}'`；podman 没有该字段、模板失败，所以 Docker 探测为空时包装器回退 podman 的 `{{.Host.Security.Rootless}}` 与 `{{.Host.Security.SELinuxEnabled}}`。Rootless 引擎额外需要 `-u 0:0`，因为只有容器 UID 0 映射回调用的宿主用户。Rootless podman 加 SELinux enforcing 下两个调整都需要、单独任何一个都不够写落。

不要给包装器的整个 `$HOME` 绑定加 `:z` 或 `:Z`。Docker 的[绑定挂载文档](https://docs.docker.com/engine/storage/bind-mounts/#configure-the-selinux-label)警告重打 `/home` 这类系统目录的标签可能让宿主不可用。Docker 在 [`docker run` 安全选项](https://docs.docker.com/reference/cli/docker/container/run/#security-opt)里文档化了 `label=disable`。

`ai-memory run`、`ai-memory show`、`ai-memory continue`、`ai-memory resume`、`ai-memory workstreams`、`ai-memory rename-workstream` 也是例外：当前包装器拦截它们并在宿主上启动缓存的校验和验证过的原生客户端——本地检出、外壳可执行文件与会话存储都在那里。它保留显式远程 `AI_MEMORY_SERVER_URL`。这些命令中若日志出现 `data_dir=/data`、找不到检出、或找不到 `codex`、`claude` 等宿主可执行文件，就在那台客户机上跑 `ai-memory upgrade` 刷新过期包装器。

### Docker compose 替代

偏好 compose 的话，克隆仓库并跑：

```bash
docker compose -f docker/docker-compose.yml up -d
```

捆绑的 compose 文件已有 `restart: unless-stopped`、健康检查（`ai-memory healthcheck`）与接好的具名卷。智能体设置与常规 Docker 路径相同。

---

## 保持 ai-memory 最新

### Docker 包装器

包装器至多每 24 小时查一次 Docker Hub、有更新镜像时打一行警告。升级用：

```bash
ai-memory upgrade
```

该命令从最新 GitHub Release 下载包装器及其 SHA-256 校验和、拒绝未验证的更新、拉最新 Docker 镜像、刷新校验和验证的原生宿主客户端、在受支持处把先前暂存的钩子注册改写到那条原生命令、并打印如何重启服务器容器以使用新二进制。装原生宿主客户端失败时，升级在刷新钩子之前报错。下一个检查更新的宿主命令可以重试客户端安装。
重跑 `install-hooks --apply` 保持幂等：ai-memory 只替换它拥有的钩子条目、不动无关钩子。发现 Compose 文件时，包装器先验证其项目确实拥有在跑的 `ai-memory` 容器。独立容器不会只因其文件占了惯例路径就被移交给无关的 Compose 项目；包装器转而写出检视过的独立重建脚本供审查，保留既有 `/data` 挂载与其他运行时选项。

macOS 菜单栏应用不在 `ai-memory upgrade` 覆盖范围内。用 `./companions/ai-memory-macos/build.sh` 重建（或用更新的暂存 bundle 替换 `/Applications/AI Memory.app`）。wiki、SQLite、配置与模型都在 `~/Library/Application Support/ai-memory`。

设 `AI_MEMORY_NO_VERSION_CHECK=1` 静音每日检查。想把包装器自升级钉到 fork 或带标签发布，设 `AI_MEMORY_WRAPPER_URL=<url>`；除非同时设了 `AI_MEMORY_WRAPPER_SHA256_URL=<checksum-url>`，包装器要求 `<url>.sha256`。

### 原生发布二进制（Linux / macOS / Windows x86_64）

`PATH` 指向可写用户前缀下的 GitHub 发布 `ai-memory` 二进制（如 `~/.local/bin`，Windows 上 `%LOCALAPPDATA%\ai-memory`）时，同一命令升级二进制本身：

```bash
ai-memory upgrade
# 可选：钉一个标签，或强制重新下载当前标签
ai-memory upgrade --version v2.3.2
ai-memory upgrade --force
```

原生路径从 GitHub Releases 下载匹配的发布归档（Unix 上 `ai-memory-<os>-<arch>.tar.gz`，Windows 上 `ai-memory-windows-x86_64.zip`）及其 `.sha256` 边车、验证校验和、替换磁盘上的二进制（有同级 `hooks/` 目录时一并替换），然后为已在数据目录 hooks 树下的智能体重新暂存钩子。归档的打包服务文件、默认配置与文档会对照发布工作流的精确布局检查，但自升级期间不解压。归档上限 4,096 条目、解压后 512 MiB，另有 128 MiB 响应体上限。Windows 用改名让位（`.exe` → `.old`，再提升 `.new`），因为运行中的镜像无法就地覆盖。它拒绝 Homebrew/AUR/Scoop/`/usr` 安装（用包管理器）、不可写前缀（如 Program Files；手工下载 zip）与容器内二进制（升级宿主包装器/镜像）。Windows aarch64 暂无发布资产。镜像或封闭测试设 `AI_MEMORY_RELEASE_BASE_URL`（或 config.toml 里的 `release_base_url`）为提供 `{base}/latest/tag` 与 `{base}/download/<tag>/<asset>`（+ `.sha256`）的 Releases 兼容基址。`https://github.com/<owner>/<repo>/releases` 形式的基址（比如 fork 的）改从那个仓库的 GitHub API 读最新标签而非 `{base}/latest/tag`；其他任何 `github.com` URL 被拒绝。该覆盖是一条信任边界：归档与校验和取自同一基址，`.sha256` 只证明基址 served 了一对一致的文件，不证明二进制是真的。只指向你控制的源。偏好 `https://` 基址；明文 `http://` 基址没有传输保护，路径上的攻击者可以同时替换归档与其配套校验和。每个响应体上限 128 MiB。

没设 `server_url` 或 `AI_MEMORY_SERVER_URL` 时，刷新复用智能体已装原生钩子共享的端点、并不动钩子凭据文件。覆盖 Claude Code、Codex、Copilot CLI、Cursor、Gemini CLI、Kimi Code 及其他 `install-hooks --apply` 写钩子文件的智能体；生成的集成（OpenCode、OMP、Pi、OpenClaw）保持其文件名里的端点。Claude Code 的钩子命令用不同 URL、含内联凭据、或无法安全重渲染为原生钩子时，升级刷新暂存脚本并保留既有设置。更新那些钩子，带原连接选项重跑 `ai-memory install-hooks --apply --agent claude-code`。处于该状态的其他智能体钩子照旧按配置的连接刷新，指向远程服务器的话带原 `--server-url` 与 `--auth-token` 重跑 `ai-memory install-hooks --apply --agent <agent>`。

### 更新后的钩子文件

`ai-memory upgrade` 在发布变更时重写它暂存的钩子脚本与生成的集成；它是唯一会这么做的更新路径。其他一切更新方式都让已装文件停在旧版本：

- 包管理器安装（Homebrew、AUR、Scoop、Nix、`/usr`），`upgrade` 拒绝并交给包管理器；
- 手工复制就位的二进制，从不碰 hooks 树；
- 项目作用域钩子安装，住在每个检出而非数据目录 hooks 树。

任何一种之后，为你用到钩子的每个智能体跑安装器：

```bash
ai-memory install-hooks --agent <agent> --apply
# 项目作用域安装，在每个检出里：
ai-memory install-hooks --agent <agent> --apply --scope project
```

项目的 `.ai-memory.toml` 设了 `[handoff] deliver_on_session_start = true` 或 `[recovery] deliver_on_session_start = true` 去覆盖服务器级 `false` 时（见 [marker-file.md](/marker-file/)）这点很重要：当前客户端转发声明的值（`handoff=1` / `recovery=1`），而旧钩子文件只发 `0` 选择退出、项目覆盖没有效果。标记设为 `false` 则不刷新也照常工作，因为旧文件本来就发 `0`。

### 自己运行的服务器容器、宿主上的原生客户端

有些安装手工拆开两半：服务器跑在你用自己 `docker run` 或 Compose 文件（官方镜像或其派生）启动的容器里，宿主有 `install.sh` 的原生二进制供钩子、MCP 与 CLI，指向 `http://127.0.0.1:49374`。[Docker 包装器](#docker-包装器)就是这同一布局的托管版：其 `upgrade` 拉新镜像、刷新宿主客户端、打印如何重启容器。没有它不覆盖的运行时选项就用它。

没有包装器时，宿主上的 `ai-memory upgrade` 走上面的原生路径：替换宿主二进制、重暂存其钩子、不碰容器。服务器 URL 是环回，它也不打印远程服务器提示，所以成功行不代表服务器升级了。服务器自己升级：

1. 先备份（`docker exec ai-memory ai-memory backup --to /data/pre-upgrade.tar.gz`）；迁移只向前。
2. `docker pull akitaonrails/ai-memory:<tag>`，并从该标签重建任何派生镜像。
3. 用同一 `/data` 卷、端口映射与环境重建容器。

两个版本保持同步：`ai-memory status` 打印服务器版本、`ai-memory --version` 打印宿主客户端版本。

这个布局下，随 `-e` 传的提供方密钥与其他服务器设置只存在于容器内。宿主上自己构建提供方客户端的命令看不见它们，所以服务器提供方明明正常、宿主的 `ai-memory llm-test` 却失败：构建提供方时报缺 key 错误；`openai-compat` 则是提供方拒绝没有 key 的请求。改在容器里跑：

```bash
docker exec ai-memory ai-memory llm-test --provider <provider> --model <model> --prompt "Reply with OK"
```

同样的边界适用于服务器读的文件。配置路径、或[评测评分器](/auto-improve-eval-gates/)命令，必须点名容器内的路径（比如 `/data` 卷下），而不是宿主路径。

### 共享说明

升级后的服务器启动时自动应用 SQLite schema 迁移与待处理的 wiki 结构迁移。正常升级无需手工数据库重置或 wiki 重写。迁移只向前：更新的版本应用过 schema 后，更旧的二进制会拒绝打开那个数据目录（失败关闭而非冒险损坏），所以可能需要回退到上一版本的话，升级前先 `ai-memory backup`。

启动反而报告**迁移历史有缺口**时，说明记录了更晚的迁移却缺更早的一个。开发构建的迁移序列与发布序列不同时会出现。保留备份、报告缺失的迁移与创建该存储所用的构建供审阅；启动不会自动修复历史或补应用跳过的迁移。

### 升级到 3.0

3.0 移除 1.x 的 `user add`、`user expire`、`user revive` 与 `user rotate-token` 命令；它们签发的 token 继续作为 API key 工作。[`upgrading-to-3.0.md`](/upgrading-to-3.0/) 覆盖变化内容、升级步骤与如何回退。

### 升级到 2.3.0

2.3.0 是正常的前向升级（唯一的新迁移 `V64` 只是加跨项目 `agent_messages` 表；不改动也不移除任何既有东西）。两个捕获/体验便利**默认开启**；都是增量且非破坏性，但升级后的第一个会话值得知道：

- **首次 `ai-memory run <harness>` 自动安装该外壳的钩子 + MCP**（若尚未接线）（幂等、每外壳一次；保留你既有的钩子配置，含 `--capture-assistant` 选择启用）。用 `ai-memory run --no-autowire` 或 `AI_MEMORY_RUN_AUTOWIRE=false` 关闭。
- **全新（空）项目的第一个会话一次性导入该项目既有的本地外壳历史**，所以项目中途装 ai-memory 不会失忆。它只在空项目上运行（绝不碰已有捕获记忆的项目）且有硬上限。用 `AI_MEMORY_BACKFILL_ON_START=false` 关闭；手工跑用 `ai-memory backfill`。

服务器跑在另一台宿主上时，`ai-memory upgrade` 只刷新本地客户端（包装器/镜像或原生二进制）与本地钩子脚本。在那台部署目录用 `bin/deploy` 或 `docker compose pull && docker compose up -d` 单独重新部署远程服务器。

在 ai-jail 或其他 bwrap 沙箱内，包装器可从沙箱使用，但 `install-*` 命令在沙箱外跑——它们写 `~/.local/share/ai-memory/hooks/`。

---

## 另见

- [`docs/macos.md`](/macos/)——macOS 安装路径：菜单栏应用、原生发布 tarball、源码构建、Docker 包装器与 launchd
- [部署到家庭实验室](/deploy/)——家庭实验室部署走查
  （`bin/deploy`、cloudflared TLS、env 文件管理）
- [日常使用](/usage/)——交接、主动查询、Web UI、轻量路由片段 + 托管智能体技能、从其他记忆工具迁移、裸 wiki 检视
- [MCP 安装](/mcp-install/)——[README 支持矩阵](/#支持矩阵)里每个客户端的逐客户端 MCP 配置参考
- [架构](/architecture/)——ai-memory 里面实际在跑什么

## 断开一个已迁移的 Claude profile

macOS 与 Linux 上，`disconnect-profile` 从一个独占、迁移过的 `CLAUDE_CONFIG_DIR` 移除独立接线。它不调 `uninstall`、不加载服务器配置、不停服务、不吊销凭据、不删记忆数据。先关闭所选 profile 的会话、暂停其他配置写入者。结果描述为未来会话持久化的接线；已在跑的钩子与 MCP 连接不被吊销。共享同一配置目录的账号与组织无法用此命令各自断开。

```sh
ai-memory disconnect-profile --agent claude-code --config-dir /absolute/profile --json
ai-memory disconnect-profile --agent claude-code --config-dir /absolute/profile --json \
  --apply --yes --expected-plan-digest <plan_digest>
```

预览不写任何东西。必需的 digest 绑定 root 身份、所选路径、文件身份与内容、以及 MCP 端点。计划变了 Apply 拒绝。`--mcp-url` 指定最初装进该 profile 的端点；默认 `http://127.0.0.1:49374/mcp`。作用域化的识别器只接受生成的 POSIX 命令形式（含带引号路径与可移植 `$HOME` 路径），拒绝回显签名、注释与 shell 复合命令且不改 profile。它移除 `settings.json` 里的原生与遗留钩子、profile `.claude.json` 里匹配的 MCP 条目、`CLAUDE.md` 里的托管块、以及 frontmatter 点名技能且其后紧跟所有权标记的托管 `skills/*/SKILL.md` 文件。正文或代码围栏里引用的标记不建立所有权，Markdown 代码或 HTML 示例内的指令标记同样被拒。该元数据布局也支持 v3.5.1 技能资产。无关条目与文件保留，空的技能目录也是。项目本地接线在此范围之外。

首个实现拒绝：插件布局、默认 `.claude` 目录（它可能用其根之外的 MCP 配置）、任何名为 `.claude` 的所选根、符号链接的根或祖先、符号链接的托管路径、硬链接的托管文件、未标记的技能文件、不受支持的平台。路径必须绝对；用真实路径，不用 macOS `/tmp` 这类符号链接别名。目录是隔离单位，不是账号、登录、租户或云权限。同一物理目录的多个名字不构成独立 profile。

JSON 报告含 `schema_version: 1`、`action: "disconnect-profile"`、`agent: "claude-code"`、`scope.config_dir`（你提供的拼写）、`plan_digest`、`operations`（相对 `path` 与 `kind`）、`completed`、`reason`、`recovery_dir`。预览返回 `planned` 或 `noop`。Apply 只对 `applied` 或 `noop` 退出零；`rejected` 与 `partial` 退出非零。所有状态都走 `status` 字段。完成的断开后再预览返回 `noop` 与新 digest。重用旧 digest 被拒绝，即便那些改动来自更早的一次 apply。缺命令支持或预览被拒不是改用全局 uninstall 当 fallback 的许可。

### 并发与恢复

一把持久的私有锁串行化参与的 disconnect 命令。它不把忽略该锁的 Claude、安装器或编辑器锁在外面。每个操作都用目录相对描述符、检查观察到的漂移、并保留被原子操作移位的版本。重写用原子交换；移除改名进私有恢复目录、不替换别的文件。交换后检测到的并发编辑产出 `partial`；被移位的版本保留，绝不盲目换回压过第二个写入者。上次检查之后被改名的目录仍可经其钉住的描述符收到操作。这些检查不承诺跨文件的原子事务，也不承诺防住拥有相同文件系统权限的对手。

改接线之前，apply 创建 `.ai-memory-disconnect-<id>/`（模式 `0700`）、一份私有 manifest、以及逐文件恢复条目。manifest 把每个相对路径映射到其恢复文件名与原始及替换 SHA-256。重写的恢复条目在交换前装暂存的替换版、交换后装被移位的原版：恢复任何东西之前先对 manifest 比对其哈希。认不出的哈希意味着并发内容被保留了。移除的条目装被移位的文件。绝不盲目恢复盖过更新的配置。报告不含配置内容；恢复文件可能含敏感设置、必须保持私密。

中断或部分操作之后，检查报告与私有 manifest。手工解决并发编辑，然后跑一次新预览、确认其新 digest 以完成剩余接线。已完成的逐文件改动无需撤销即可重试。恢复目录与协调锁保留；只在核实结果并留住任何你需要的版本之后才移除恢复目录。
