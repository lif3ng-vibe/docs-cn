---
title: "macOS 支持"
description: "macOS 是受支持的平台：workspace 测试套件在 macOS CI 上运行，带标签的发布提供原生 ai-memory-macos-aarch64.tar.gz（Apple Silicon）与 ai-memory-macos-x86_64.tar.gz（Intel）二进制。"
source: "https://github.com/akitaonrails/ai-memory/blob/main/docs/macos.md"
---


macOS 是受支持的平台：workspace 测试套件在 macOS CI 上运行，带标签的发布提供原生 `ai-memory-macos-aarch64.tar.gz`（Apple Silicon）与 `ai-memory-macos-x86_64.tar.gz`（Intel）二进制。

macOS 上运行 ai-memory 推荐用**原生二进制**。原生安装有三种：

- **[场景 D：菜单栏应用（menu bar app）](#场景-d菜单栏应用)**：一个自包含的 `.app`，捆绑二进制、启动 LaunchAgent，并打开 `/web`、状态与配置。从源码构建时，这是 GUI 路径。
- **[场景 A：预构建 tarball](#场景-a预构建发布二进制推荐无需工具链)**：无需 Rust 工具链；在终端里运行 `serve`，或手工安装 LaunchAgent。
- **[场景 B：源码构建](#场景-b源码构建)**：用于开发 ai-memory 本身。

它把服务器绑在 `127.0.0.1:49374`，MCP 端点与生命周期钩子都对接这个环回地址，原生智能体够得到，且该地址已在默认 Host 头允许列表里。偏好容器化服务器时，[场景 C](#场景-cdocker-包装器) 的 Docker 包装器同样受支持。

与 Windows 不同，macOS 只有一个「路径世界」：全程 POSIX 路径与 POSIX `.sh` 钩子，没有 WSL 与原生之分。

## 经验法则

从启动 Claude Code、Codex、Cursor、Gemini CLI 或其他智能体的同一个 shell 里运行 `install-mcp` / `install-hooks`。macOS 上那就是你平常的终端。

- 智能体以原生 macOS 进程运行，所以其配置必须指向**宿主可达**的服务器 URL。原生安装与 Docker 包装器的 `install-mcp` / `install-hooks` 命令渲染 `http://127.0.0.1:49374`，宿主智能体可达。
- 钩子按两种平台之一渲染：
  - `posix-native`：直接调 `ai-memory hook --event …`。是原生 macOS/Linux Claude Code 安装（cargo / 发布二进制）以及 Docker 包装器经校验和核验的宿主客户端的默认；使用本地事件暂存（spool）+ OIDC 令牌回退，并强制执行捕获策略 v1（capture policy v1）。
  - `posix`：`sh` 运行随附的 `.sh` 脚本。这是 Docker 包装器的显式兼容回退。

  接钩子之前设 `AI_MEMORY_HOOK_PLATFORM` 可覆盖默认。

- [菜单栏应用](#场景-d菜单栏应用)仍需要从 shell 里运行 `install-mcp` / `install-hooks`；使用 `.app` 内捆绑的二进制，让钩子发现能看到同级的 `hooks/` 树。

## 场景 A：预构建发布二进制（推荐，无需工具链）

最短路径只要两条命令：`install.sh` 下载并校验匹配你芯片的 tarball；`ai-memory setup` 替你初始化数据目录、安装并启动下文的 LaunchAgent，并接线你的智能体：

```bash
curl -fsSL https://github.com/akitaonrails/ai-memory/releases/latest/download/install.sh | sh
ai-memory setup
```

每一步做了什么见 [`docs/install.md`](/install/#一键原生安装installsh--ai-memory-setup)。手工步骤如下。

想要本地服务器加原生钩子、又不想装 Rust 工具链或 Docker 时用这条。每个带标签的发布按架构各出一个 macOS 压缩包。

```bash
# 1. 按你的芯片下载压缩包，解压到固定位置。
#    aarch64 = Apple Silicon（M 系列）；x86_64 = Intel。
mkdir -p ~/Applications/ai-memory && cd ~/Applications/ai-memory
curl -fsSL -O https://github.com/akitaonrails/ai-memory/releases/latest/download/ai-memory-macos-aarch64.tar.gz
tar -xzf ai-memory-macos-aarch64.tar.gz
# `curl` 下载不会触发 Gatekeeper 隔离，二进制可以直接跑。
# 若是经浏览器下载的，清一次隔离标志：
#   xattr -d com.apple.quarantine ./ai-memory

# 2. 初始化数据目录（默认 ~/Library/Application Support/ai-memory；
#    用 AI_MEMORY_DATA_DIR 覆盖）。
./ai-memory init

# 3. 启动服务器（仅环回）。
./ai-memory serve --transport http --bind 127.0.0.1:49374
```

> **第 3 步起的服务器必须一直运行，其余命令都依赖它**。`ai-memory init` 只创建数据目录**不2607会**启动服务器。`bootstrap`、`install-hooks`、`install-mcp` 与 `status` 都是经 HTTP 与运行中的服务器对话的客户端，所以在没有任何服务在跑时执行它们，会以 `Connection refused (os error 61)` / `could not reach http://localhost:49374` 失败。让 `serve` 在它自己的终端里继续运行（或按下文配置成登录服务），然后在第二个终端里执行其余命令。

在第二个终端里接好智能体：

```bash
cd ~/Applications/ai-memory
# `install-hooks` 自动探测二进制旁随附的 hooks/ 目录。
./ai-memory install-hooks --agent claude-code --apply
./ai-memory install-mcp --client claude-code --apply
```

可选：接好钩子之后，把二进制放上 `PATH`，这样后续命令（`ai-memory status`、新开的终端标签页、下文的清单）就不再需要 `cd` / `./`：

```bash
sudo ln -sf ~/Applications/ai-memory/ai-memory /usr/local/bin/ai-memory
```

从 v1.39.0 起，经符号链接运行 `install-hooks` 可以正常工作：钩子发现会先规范化运行中二进制的路径，再向上走到同级 `hooks/` 目录（[#546](https://github.com/akitaonrails/ai-memory/issues/546)，v1.39.0 修复）。**在 v1.38.x 或更早版本上**，向上查找不会穿透符号链接：经 `/usr/local/bin/ai-memory` 运行 `install-hooks` 会把发现逻辑带去错误的父目录，在干净的机器上直接失败：

```
Error: could not locate hooks directory. Tried: ["/…/hooks/claude-code",
"/usr/local/share/ai-memory/hooks/claude-code", "/usr/share/ai-memory/hooks/claude-code",
"…/Library/Application Support/ai-memory/hooks/claude-code"]
```

在装有旧版安装的机器上，它反而可能悄悄接上 `~/Library/Application Support/ai-memory` 里陈旧的钩子缓存，这更糟。如果你还在旧版本上，请经解压出的 `./ai-memory` 路径运行 `install-hooks`（或升级）。

注意：

- 全新数据目录上的 `init` 会把根 bearer token 写进 `<data_dir>/auth-tokens/default`。钩子、CLI 与 `install-mcp` 都从那里读取它，所以本地从来不用传 `--auth-token`。3.0 之前的安装会一直无 token 运行，直到执行 `ai-memory auth enable`。
- 解压出的 `ai-memory` 保持在固定路径；钩子命令（以及你建的符号链接，如果建了）引用它。移动后重跑 `install-hooks` 并重新指好符号链接。
- 后续更新：发布二进制放上 `PATH`（或以 `./ai-memory` 调用）后，运行 `ai-memory upgrade` 下载最新的匹配 macOS tarball、校验其 `.sha256`、替换二进制（存在时连同同级 `hooks/`），并刷新已暂存的智能体钩子。见 [`docs/install.md#keeping-ai-memory-up-to-date`](/install/#保持-ai-memory-最新)。

## 场景 B：源码构建

开发 ai-memory 本身时用这条。要求 Rust 1.95（`rust-toolchain.toml`）加 Xcode Command Line Tools（`xcode-select --install`）；SQLite 已捆绑、libgit2 已 vendored，无需额外系统库。

```bash
git clone https://github.com/akitaonrails/ai-memory
cd ai-memory
cargo build --release --workspace
./target/release/ai-memory init
./target/release/ai-memory serve --transport http --bind 127.0.0.1:49374
```

在仓库的另一个 shell 里，`install-hooks` 自动找到随附的 `hooks/`（仓库根下不需要 `--source`）：

```bash
./target/release/ai-memory install-hooks --agent claude-code --apply
./target/release/ai-memory install-mcp   --client claude-code --apply
```

如果为了方便把构建出的二进制符号链接到 `PATH` 上（例如 `ln -sf "$(pwd)/target/release/ai-memory" ~/.local/bin/ai-memory`），请在上面那次 `install-hooks` 调用*之后*做，不要在之前。见场景 A 中关于 `install-hooks` 符号链接的警示（[#546](https://github.com/akitaonrails/ai-memory/issues/546)）；这里同样适用，而且当初提交该 bug 时报告的正是这种确切布局。`install.sh` 会保留这类链接不动并停止，所以以后若改用发布安装，请先移除它。

## 场景 C：Docker 包装器

想要服务器数据放 Docker 卷、而智能体仍作为原生 macOS 进程运行时用这条。包装器为宿主侧智能体配置渲染 `http://127.0.0.1:49374`，但它自己的瘦客户端命令经 Docker Desktop 的 `host.docker.internal` 别名从辅助容器内访问服务器。

这里假设 `ai-memory` 瘦客户端包装器已在 `PATH` 上；如果 `ai-memory --version` 还解析不到，先经 [README 的 Docker 快速开始](https://github.com/akitaonrails/ai-memory/blob/main/README.md#docker)安装它（会把一个小 shell 脚本下载到 `~/.local/bin/ai-memory`）。原装 macOS 终端里 `~/.local/bin` 默认**不在** `PATH` 上；装好包装器后如果 `which ai-memory` 没有输出，把 `export PATH="$HOME/.local/bin:$PATH"` 加进 `~/.zshrc`。

```bash
# 起服务器。镜像默认允许列表含 host.docker.internal，
# 包装器瘦客户端命令（status、search……）不会被 403 拒绝。
docker run -d --name ai-memory --restart unless-stopped \
    -p 127.0.0.1:49374:49374 -v ai-memory-data:/data \
    akitaonrails/ai-memory:latest

# 接原生宿主智能体。包装器让这些渲染出的 URL 保持在环回。
ai-memory install-mcp   --client claude-code --apply
ai-memory install-hooks --agent  claude-code --apply
```

包装器是 shell 脚本而非原生二进制，所以上文 `install-hooks` 符号链接警示（#546）在这里不适用。

发布的 Docker 镜像含 `linux/amd64` 与 `linux/arm64` 两架构，Apple Silicon 无需 `--platform linux/amd64` 即可拉到原生 arm64 镜像。

## 场景 D：菜单栏应用

想要自包含的 macOS 安装时用这条：一个 `.app` 内含 `ai-memory` 二进制与 `hooks/`，启动既有的 LaunchAgent，并打开该工具已有的那些界面（`/web`、`ai-memory status`、`config.toml`、日志）。它不用第二块仪表盘取代这些工具。

从源码 checkout 构建（Rust 1.95 + Xcode / Swift 6）：

```bash
./companions/ai-memory-macos/build.sh
open "companions/ai-memory-macos/dist/AI Memory.app"
```

把 `AI Memory.app` 拖到 `/Applications`，让 LaunchAgent 路径在多次重建之间保持稳定。菜单栏附加项（menu extra）没有 Dock 图标。

1. **Install & Start Server** 会在 `~/Library/Application Support/ai-memory/config.toml` 缺失时运行捆绑的 `ai-memory init`，渲染 `packaging/launchd/com.github.akitaonrails.ai-memory.plist`，并引导（bootstrap）与下文手工安装的 LaunchAgent 相同的 `com.github.akitaonrails.ai-memory` label。不要跳过这次点击；应用首次启动时不会自己启动服务器。
2. `GET /admin/status` 成功时状态项为绿色；服务器在线但 LLM/嵌入角色报错或写入队列非空时为黄色；服务器不可达时为红色。应用只把 Settings 里保存的 token 发给保存时对应的那台服务器，所以更改 URL 不会把它带给另一台主机；没有保存 token 时，它会发送 `init` 写进其数据目录 `auth-tokens/default` 的那一个，但只发给环回服务器，因此由应用完成初始化的安装无需粘贴 token。为其他服务器保存的 token 不会被发送，Settings 会用 **Clear saved token** 按钮说明这一点。
3. **Open Web UI****S7364how Status…****O7381pen Config****O7397pen Data Directory** 与 **Open Logs** 调用既有的浏览器 UI、捆绑的 CLI 与 Finder。

在 Settings 里新增、更改或清除数据目录覆盖项之后，选择 **Restart Server**，以按该选择重载 LaunchAgent。已有文件留在原目录。

用**捆绑**的二进制接线智能体，让 `install-hooks` 找到同级 `hooks/` 树（#546）：

```bash
BIN="/Applications/AI Memory.app/Contents/Resources/runtime/ai-memory"
"$BIN" install-mcp --client claude-code --apply
"$BIN" install-hooks --agent claude-code --apply
```

记忆、配置、模型与日志都留在 bundle 之外（`~/Library/Application Support/ai-memory` 与 `~/Library/Logs/ai-memory`）。替换 `.app` 就是一次更新；它不会重写那棵树。细节见 [`companions/ai-memory-macos/README.md`](https://github.com/akitaonrails/ai-memory/blob/main/companions/ai-memory-macos/README.md)。

公证（notarization）与 Homebrew cask 尚不属于这个伴随项目。

## 以登录服务运行（launchd）

场景 A–C 把服务器留在前台：一关那个终端，捕获就停。场景 D 已在 **Install & Start Server** 里安装了这个 LaunchAgent。systemd 用户单元在 macOS 上的对应物是 **LaunchAgent**：`~/Library/LaunchAgents/` 下的一份 plist，由每用户的 launchd 域在登录时启动、失败时重启。仓库在 `packaging/launchd/com.github.akitaonrails.ai-memory.plist` 自带一份，macOS 发布 tarball 里也包含它。

launchd 不做任何展开。plist 没有主目录占位符，也没有 `EnvironmentFile`，所以其中每个路径都是字面值，模板带着两个安装时需要替换的占位符。从解压出的 tarball（场景 A）或仓库根（场景 B）运行：

```bash
# launchd 会创建日志文件，但不创建其父目录；缺了父目录就是一次无声的重定向失败。
mkdir -p ~/Library/Logs/ai-memory

# 二进制放哪都行：发布 tarball 用 ~/Applications/ai-memory/ai-memory，
# 源码构建用 ./target/release/ai-memory。
AI_MEMORY_BIN=~/Applications/ai-memory/ai-memory

sed -e "s|__AI_MEMORY_BIN__|$AI_MEMORY_BIN|" \
    -e "s|__HOME__|$HOME|" \
    packaging/launchd/com.github.akitaonrails.ai-memory.plist \
    > ~/Library/LaunchAgents/com.github.akitaonrails.ai-memory.plist

launchctl bootstrap gui/$(id -u) \
    ~/Library/LaunchAgents/com.github.akitaonrails.ai-memory.plist
```

该 LaunchAgent 运行 `ai-memory serve --transport http --enable-web`，既不传 `--data-dir` 也不传 `--config`：macOS 上二进制已默认使用 `~/Library/Application Support/ai-memory` 且配置文件就在其中，写明这两项只会多出两个要替换的路径。`bind` 来自那份配置，默认 `127.0.0.1:49374`。移动二进制后请重新渲染并重载 plist。

打包的 LaunchAgent 为服务器申请 65,536 的打开文件软限制。繁忙的服务器可能耗尽某些 Mac 上默认继承的 256 个描述符，并打出 `Too many open files (os error 24)` 日志（#2936）。这项设置不改动硬限制与其他作业。

只替换二进制会让旧 plist 原地留存。重跑 `ai-memory setup` 会改写与打包版不一致的 LaunchAgent 并重启它。对用上述命令安装的 LaunchAgent，先运行 `launchctl bootout gui/$(id -u)/com.github.akitaonrails.ai-memory`，再渲染并引导更新后的 plist。自定义设置请保留。

确认它已起来：

```bash
launchctl print gui/$(id -u)/com.github.akitaonrails.ai-memory | grep state
curl -s -o /dev/null -w '%{http_code}\n' http://127.0.0.1:49374/mcp   # 405
tail -f ~/Library/Logs/ai-memory/stderr.log
```

### 隐私控制与全盘访问（Full Disk Access）

服务器查看每个钩子事件的工作目录（git 发现）来决定该事件属于哪个项目。LaunchAgent 是 macOS 隐私控制（TCC）下的后台进程：读取 `~/Documents`、`~/Desktop`、`~/Downloads`、iCloud Drive 或外接/网络卷里面的内容，可能需要一项后台代理无从申请的权限，而且读取可能挂起而非失败。从终端或 SSH 会话启动的服务器会借用那个应用的权限，这正是同一个二进制在那里能跑、而在 launchd 下不能的原因。

这种情况发生时服务器仍会应答：它把这些读取放到请求线程之外执行，限时 2 秒。来自它读不了的目录的事件会被丢弃；被阻塞的读取会让 `stderr.log` 记下 `inspecting cwd "<path>" did not finish within 2s`；该目录的重复突发在 10 秒冷却期内快速失败。同时至多四个读取在跑，且同一外接卷或隐私保护文件夹——包括指向其内部的本地符号链接——上的所有 checkout 共享一个槽位，从而给普通仓库留出三个槽位。若四个槽位都被各自阻塞的挂载占满，无法启动的未缓存 checkout 会打出 `inspecting cwd "<path>" could not start within 2s (probes in flight: ...)`，列出卡住的路径；服务器已认识的项目继续工作。想按进程抑制原生钩子捕获、又不动全局钩子的自动化运行器，可以用 `AI_MEMORY_CAPTURE_OWNER=external` 启动智能体外壳（harness）（见 [`docs/external-lifecycle.md`](/external-lifecycle/)）。如果你的智能体在上述位置工作且应当被捕获，给 plist 运行的那个二进制授予全盘访问（Full Disk Access），然后重启该 LaunchAgent：

```bash
# LaunchAgent 运行的二进制：
plutil -extract ProgramArguments.0 raw \
    ~/Library/LaunchAgents/com.github.akitaonrails.ai-memory.plist
# 系统设置 > 隐私与安全性 > 全盘访问（Full Disk Access）：点 +，按
# Cmd+Shift+G 粘贴该路径。然后：
launchctl kickstart -k gui/$(id -u)/com.github.akitaonrails.ai-memory
```

授权绑定在那个文件路径上。如果 `setup` 之后把 plist 指向另一个二进制，也要给那个二进制授权。

### 来自 systemd

| systemd `--user` | launchd（每用户域） |
|---|---|
| `systemctl --user enable --now ai-memory` | `launchctl bootstrap gui/$(id -u) <plist>` |
| `systemctl --user disable --now ai-memory` | `launchctl bootout gui/$(id -u)/<label>` |
| `systemctl --user status ai-memory` | `launchctl print gui/$(id -u)/<label>` |
| `systemctl --user restart ai-memory` | `launchctl kickstart -k gui/$(id -u)/<label>` |
| `journalctl --user -u ai-memory -f` | `tail -f ~/Library/Logs/ai-memory/stderr.log` |
| `loginctl enable-linger $USER` | 无对应物；LaunchAgent 在注销时停止 |
| `EnvironmentFile=` | 无对应物；见下文 Bearer token 小节 |

`<label>` 即 `com.github.akitaonrails.ai-memory`。编辑 plist 之后，先 `bootout` 再重新 `bootstrap`；`kickstart -k` 只重启进程，不会重读定义。

### Bearer token

全新数据目录上的 `init` 会把根 bearer 写到 `<data_dir>/auth-tokens/default`，并在 `config.toml` 里记录 `[auth] bearer_token_file`，所以 LaunchAgent 的 plist 里不需要 token。要换成来自环境的 token，注意 launchd 没有 `EnvironmentFile`：把 `AI_MEMORY_AUTH_TOKEN` 加进你渲染出的 plist 并收紧该文件权限，因为 `~/Library/LaunchAgents` 并不私密：

```xml
  <key>EnvironmentVariables</key>
  <dict>
    <key>AI_MEMORY_AUTH_TOKEN</key>
    <string>…</string>
  </dict>
```

```bash
chmod 600 ~/Library/LaunchAgents/com.github.akitaonrails.ai-memory.plist
```

### 移除 LaunchAgent

```bash
launchctl bootout gui/$(id -u)/com.github.akitaonrails.ai-memory
rm ~/Library/LaunchAgents/com.github.akitaonrails.ai-memory.plist
```

没有东西会轮转这两个日志文件；它们无界增长。如果你在意，加一条 `newsyslog.d` 条目，或定期截断它们。

> **验证环境**：macOS 26.6.2（build 25G83，Apple Silicon），按场景 A 安装 ai-memory v1.38.0；另以 v1.21.0 单独验证，以确认该 LaunchAgent 不依赖近期新增的标志。已确认：`launchctl bootstrap`；作业处于 `running`、`last exit code = (never exited)`，而非崩溃循环；launchd 子进程（`PPID 1`）持有 `127.0.0.1:49374`，应答来自该 LaunchAgent 而非同端口上遗留的前台服务器；未传 `--data-dir` 时 `~/Library/Application Support/ai-memory` 被解析并作为数据目录记录日志；绑定端口上 `GET /mcp` 返回 `405`；`KeepAlive`（被服务的进程被 `SIGKILL` 后约一秒有替代进程在应答，`runs` 递增）；以及一次干净的 `launchctl bootout`。登录时启动已配置但未独立演练，因为那需要一次注销。`ThrottleInterval` 保持 10 秒默认值：启动后 10 秒内的崩溃会在该延迟后重生，而不是立即重生。欢迎使用其他 macOS 版本的人更正补充。

## macOS 上的钩子平台

`AI_MEMORY_HOOK_PLATFORM` 选择钩子命令的渲染方式。macOS 上相关的两个值是 `posix-native`（直接调二进制；原生默认）与 `posix`（随附 `.sh` 脚本；Docker 包装器默认）。运行 `install-hooks` 之前设置它，让选择固化进渲染出的命令。原生钩子在本地暂存事件、做短的会话启动清理、并启动分离的会话结束 `hook-drain` 辅助进程；整分钟级的暂存时序覆盖与 Windows 共享，见 [Windows 支持的「调整暂存时序」一节](/windows/#调整暂存时序高延迟实例)。

原生 `posix-native` 的 `ai-memory hook` 命令在暂存或网络投递之前强制执行就近标记的 `[capture] ignore_paths` 策略。Docker 包装器的 `posix` shell 脚本路径不执行。升级后重跑 `install-hooks --agent <agent> --apply` 刷新既有原生安装；见[捕获排除](/marker-file/#捕获排除capture-exclusions)。

## macOS 故障排查

- **来自 `~/Documents`、`~/Desktop` 或外接卷的捕获从不出现，且 `stderr.log` 说 `inspecting cwd ... did not finish`：** LaunchAgent 二进制缺少全盘访问（Full Disk Access）。见[隐私控制与全盘访问](#隐私控制与全盘访问full-disk-access)。3.1.2 及更早版本里，同样的状况会让整个服务器停止应答（#1514）。

- **Docker 包装器 CLI 命令报 `403 forbidden host`：** 更新 Docker 镜像与包装器脚本。当前镜像已把 `host.docker.internal` 加进环回发布的 Docker Desktop 服务器允许列表。
- **智能体配置指向 `host.docker.internal`：** 用当前包装器重跑 `ai-memory install-mcp --client <client> --apply` 与 `ai-memory install-hooks --agent <agent> --apply`。宿主侧智能体配置应该用 `http://127.0.0.1:49374`。
- **从发布压缩包找不到钩子包：** 确认解压了整个 tarball 而不只是二进制。当前 `install-hooks` 自动探测同级的 `hooks/` 目录。
- **Apple Silicon 上的平台不匹配警告：** 更新到当前的 Docker tag。带标签的发布提供含 `linux/arm64` 的多架构 manifest。
- **新开的终端标签页里 `ai-memory: command not found`：** 场景 A/B 的 `./ai-memory` / `./target/release/ai-memory` 是相对路径，只能在安装/构建目录内解析。要么每次先 `cd` 进去，要么接完钩子后把二进制符号链接到 `PATH` 上（见上文场景 A/B 的说明），让裸 `ai-memory` 到处可用。
- **tarball 明明完整解压了，`install-hooks` 却接上错误（或没有）的 `hooks/` 包：** 二进制是经符号链接到达的（例如在运行 `install-hooks` 之前就把它放上了 `PATH`）时，macOS 的发现逻辑不解析符号链接，会搜索错误的父目录；见 [#546](https://github.com/akitaonrails/ai-memory/issues/546)。在干净的机器上这会直接失败，报 `Error: could not locate hooks directory. Tried: [...]`；如果 `~/Library/Application Support/ai-memory` 下已有早前安装留下的钩子缓存，它可能悄悄复用那份陈旧拷贝并报告成功。在该问题修复前，请经真实的解压/构建路径运行 `install-hooks`，而不是经符号链接。
- **打开 AI Memory.app 后没有 Dock 图标：** 那是菜单栏附加项（menu extra）。去菜单栏里找（大脑/状态符号），不是 Dock。
- **菜单栏附加项显示 "Runtime not bundled"：** 从包里跑 `swift run` 不会暂存 `ai-memory` + `hooks/`。请用 `./companions/ai-memory-macos/build.sh`。
- **Install & Start 没让状态项变绿：** 检查 `~/Library/Logs/ai-memory/stderr.log` 与 `launchctl print gui/$(id -u)/com.github.akitaonrails.ai-memory`。应用从不写进自己的 bundle；缺失的 `config.toml` 由捆绑的 `ai-memory init` 在 `~/Library/Application Support/ai-memory` 下创建。
- **`Error: binding 127.0.0.1:49374` / `Address already in use`（服务器立即退出，菜单栏附加项保持红色）：** 已有别的进程占着该端口，例如 OpenCode v2 的后台服务（#1044 报告其默认也用 49374）。挪走一边：把 ai-memory 挪到别处（在 `~/Library/Application Support/ai-memory/config.toml` 里设 `bind = "127.0.0.1:<free-port>"`，再到 Settings 里把应用的服务器 URL 改成一致），或挪走另一个服务（`opencode service set port <free-port>`）。用 `lsof -nP -iTCP:49374 -sTCP:LISTEN` 找到当前占用者。菜单栏附加项现在会呈现这个错误，而不是只显示一个红色状态项。

## 建议的测试清单

1. `ai-memory serve --bind 127.0.0.1:49374` 启动并打出 `bind=127.0.0.1:49374` 日志（还没把二进制放上 `PATH` 时：场景 A 用 `./ai-memory serve …`，场景 B 用 `./target/release/ai-memory serve …`）。
2. `curl -s -o /dev/null -w '%{http_code}' http://127.0.0.1:49374/mcp` 返回 `405`（可达；GET 不允许），确认环回服务器在线。
3. `install-hooks --agent claude-code --apply` 写出的钩子命令引用 `http://127.0.0.1:49374` 与宿主侧路径。
4. `install-mcp --client claude-code` 渲染 `http://127.0.0.1:49374/mcp`。
5. 启动智能体，调 `memory_status`，发一条提示词，然后确认捕获（`ai-memory status` 显示非零观察数，或查 SQLite 的 `observations` 表）。
6. **场景 D：** 点过 **Install & Start Server** 之后，菜单栏附加项是绿色**O16395pen Web UI** 能加载 `http://127.0.0.1:49374/web`；`launchctl print gui/$(id -u)/com.github.akitaonrails.ai-memory` 显示 `state = running`；替换 `.app` 之后 `~/Library/Application Support/ai-memory` 原封不动。

反馈时说明你用的是哪个场景、芯片（Apple Silicon / Intel）、智能体及版本，以及钩子是执行成功还是以连接/解析错误失败。
