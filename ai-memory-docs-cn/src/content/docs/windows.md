---
title: "Windows 支持"
description: "Windows 支持有两种模式。选与你智能体 CLI 实际运行位置匹配的那种。"
source: "https://github.com/akitaonrails/ai-memory/blob/main/docs/windows.md"
---


Windows 支持有两种模式。选与你智能体 CLI 实际运行位置匹配的那种。

## 经验法则

从启动 Claude Code、Codex、Command Code、Devin CLI、Cursor、Gemini CLI、Kimi Code、Kiro CLI、Antigravity CLI 或其他智能体的同一环境运行 `install-mcp` 与 `install-hooks`。

- 智能体跑在 WSL2 里时，把 ai-memory 装进 WSL2。
- 智能体作为原生 Windows 进程运行时，从 Windows 上的 PowerShell 安装 ai-memory。
- 除非刻意覆盖每个配置与钩子路径，不要把 Windows 包装器与 WSL2 启动的智能体混用。
- 想让服务器在原生 Windows 上跨注销与重启持续运行时，用服务包装器（service wrapper，见[场景 E](#场景-e让服务器常驻原生-windows-服务)）。不要经计划任务里的 `Start-Process` 启动它：服务器看似启动了，却在下次重启时被悄悄杀掉。

差别之所以要紧，是因为钩子配置里含可执行文件路径。WSL2 智能体需要 Linux 路径与 POSIX `.sh` 钩子。原生 Windows 智能体需要 Windows 路径，但钩子运行器按智能体而异：本地受支持的配置默认宿主原生命令。Claude Code 可用其受支持的直接 exec 形式（`command: "…ai-memory.exe"`、`args: ["hook", "--event", …]`）无 shell 运行——见[原生命令钩子（Windows 上的 Claude Code）](#原生命令钩子windows-上的-claude-code)。其他智能体用符合各自钩子 schema 的原生单命令字符串。PowerShell/Git Bash 脚本包是兼容性回退，不强制执行 capture-policy v1。

## 场景 A：全部在 WSL2 里

这是最像 Linux 的 Windows 设置。智能体 CLI 安装并启动在 WSL2 发行版里时用它。

```bash
# 在 WSL2 内。
mkdir -p ~/.local/bin
wrapper_base=https://github.com/akitaonrails/ai-memory/releases/latest/download/ai-memory-wrapper
wrapper_tmp="$(mktemp -d)"
trap 'rm -rf "$wrapper_tmp"' EXIT
curl -fsSL "$wrapper_base" -o "$wrapper_tmp/ai-memory-wrapper"
curl -fsSL "$wrapper_base.sha256" -o "$wrapper_tmp/ai-memory-wrapper.sha256"
(cd "$wrapper_tmp" && sha256sum -c ai-memory-wrapper.sha256)
install -m 0755 "$wrapper_tmp/ai-memory-wrapper" ~/.local/bin/ai-memory
rm -rf "$wrapper_tmp"
trap - EXIT
export PATH="$HOME/.local/bin:$PATH"

docker run -d --name ai-memory \
    --restart unless-stopped \
    -p 127.0.0.1:49374:49374 \
    -v ai-memory-data:/data \
    akitaonrails/ai-memory:latest

ai-memory install-mcp --client claude-code --apply
ai-memory install-hooks --agent claude-code --apply
```

此模式下 ai-memory 的行为与 Linux 一致：

- 配置文件写在你的 WSL2 家目录下。
- 钩子脚本暂存在 `~/.local/share/ai-memory/hooks/` 下。
- 钩子命令指向 `.sh` 脚本。
- 智能体也应从 WSL2 启动，这样它才能执行那些 WSL 路径。

若 Docker Desktop 向 WSL2 提供 Docker 引擎，先为该发行版启用 WSL 集成。若你在 WSL2 里跑原生 Docker 引擎，则不涉及 Windows 包装器。

## 场景 B：带 Docker Desktop 的原生 Windows

智能体 CLI 作为原生 Windows 进程运行、且你想让 ai-memory 服务器跑在 Docker 镜像里时用它。包装器给宿主侧的智能体配置渲染 `http://127.0.0.1:49374`，但它自己的瘦客户端命令是从一个辅助容器里经 Docker Desktop 的 `host.docker.internal` 别名连到服务器的，因为 Docker Desktop 在 Windows 上不给 Linux 容器宿主网络。只有当服务器住在别处（家庭实验室或远程主机）时才设 `AI_MEMORY_SERVER_URL`；包装器会尊重它并跳过该别名。

```powershell
# 安装 Windows Docker 包装器。
$UserBin = "$HOME\bin"
New-Item -ItemType Directory -Force $UserBin | Out-Null
$ReleaseBase = "https://github.com/akitaonrails/ai-memory/releases/latest/download"
$WrapperAssets = @{
    "ai-memory.ps1" = "ai-memory-wrapper.ps1"
    "ai-memory.cmd" = "ai-memory-wrapper.cmd"
}
foreach ($Entry in $WrapperAssets.GetEnumerator()) {
    $File = $Entry.Key
    $Asset = $Entry.Value
    Invoke-WebRequest `
        -Uri "$ReleaseBase/$Asset" `
        -OutFile "$UserBin\$File"
    Invoke-WebRequest `
        -Uri "$ReleaseBase/$Asset.sha256" `
        -OutFile "$UserBin\$File.sha256"
    $Expected = ((Get-Content "$UserBin\$File.sha256" -Raw) -split '\s+')[0]
    $Actual = (Get-FileHash "$UserBin\$File" -Algorithm SHA256).Hash.ToLower()
    if ($Actual -ne $Expected.ToLower()) {
        throw "Checksum mismatch for $Asset"
    }
    Remove-Item "$UserBin\$File.sha256"
}
Get-ChildItem "$UserBin\ai-memory.*" | Unblock-File

# 把包装器目录放进你的用户 PATH，供以后的终端使用。按原样读写注册表值：
# [Environment]::GetEnvironmentVariable 会展开其中的 %VAR% 条目，而
# SetEnvironmentVariable 会把它们展开后存成 REG_SZ。
$EnvKey = [Microsoft.Win32.Registry]::CurrentUser.CreateSubKey("Environment")
$UserPath = $EnvKey.GetValue("Path", "", "DoNotExpandEnvironmentNames")
if (($UserPath -split ';' | ForEach-Object { [Environment]::ExpandEnvironmentVariables($_) }) -notcontains $UserBin) {
    $NewUserPath = (($UserPath, $UserBin) | Where-Object { $_ }) -join ";"
    $EnvKey.SetValue("Path", $NewUserPath, "ExpandString")
    # 删除一个不存在的变量会把更改广播给资源管理器。
    [Environment]::SetEnvironmentVariable("ai-memory-path-notify", [NullString]::Value, "User")
    $env:Path = "$env:Path;$UserBin"
}
$EnvKey.Dispose()

# 用 Docker Desktop 起服务器。镜像默认允许清单含 host.docker.internal，
# 这样包装器的瘦客户端命令（status、search……）不会被 403 拒绝。
docker run -d --name ai-memory `
    --restart unless-stopped `
    -p 127.0.0.1:49374:49374 `
    -v ai-memory-data:/data `
    akitaonrails/ai-memory:latest

# 不要再跑 `ai-memory serve`；上面的长驻容器就是服务器。

# 验证包装器连得上服务器。
ai-memory status

# 为原生 Windows 智能体接好 MCP 与生命周期钩子。
ai-memory install-mcp --client claude-code --apply
ai-memory install-hooks --agent claude-code --apply
```

此模式下，PowerShell 包装器运行 Linux 容器，但告诉 CLI 为原生 Windows 智能体渲染钩子命令：

- 配置文件经挂载的 Windows 家目录写入。
- 包装器把你家目录下的工作目录与智能体路径映射到 `/host-home`，即使 Windows 给出的是 8.3 短文件名。智能体目录（例如 `CODEX_HOME`）仍可能缺失。
- 钩子脚本暂存在 `$HOME\.local\share\ai-memory\hooks\` 下。
- 本地受支持的配置默认宿主原生命令。Claude Code 可用其 exec 形式（`command` 可执行文件 + `args` argv 数组），其他智能体用符合各自钩子 schema 的原生单命令字符串。包装器用 PowerShell `-EncodedCommand` 渲染那些 `.ps1` 回退命令，让钩子运行器无法在内层 PowerShell 进程收到之前展开其中的 `$env:` 设置。那些命令强制文本输出并抑制进度记录，让嵌套 PowerShell 运行器不向钩子 stderr 吐 `CLIXML`。PowerShell/Git Bash 脚本包是兼容性回退，不强制执行 capture-policy v1。

升级包装器/镜像后，为每个原生 Windows 智能体重跑 `install-hooks --agent <agent> --apply`，让既有钩子条目拿到当前命令形式。

### 托管启动（`run`、`continue`、`show`……）用原生客户端

`ai-memory run <harness>`、`continue`、`resume`、`show`、`workstreams` 与 `rename-workstream` 在宿主上执行：辅助容器看不到你的检出、你的 `claude` 或 `codex` CLI，也看不到它们的原生会话存储。包装器截获这些子命令，改跑原生 Windows 客户端而不是容器（与 Linux/macOS 包装器做的截获相同），所以服务器留在 Docker 里时托管启动（managed launch）也能工作。

Docker 镜像与包装器都不装那个客户端。从发布 zip 装一次（[场景 C](#场景-c预构建发布二进制无需工具链)）：

```powershell
irm https://github.com/akitaonrails/ai-memory/releases/latest/download/install.ps1 | iex
```

`install.ps1` 把 `ai-memory.exe` 解包到 `%LOCALAPPDATA%\Programs\ai-memory` 并把该目录加进你的 `PATH`；包装器在那里找它，或在 `AI_MEMORY_NATIVE_BIN` 指向的任何地方找。没有它时，被截获的命令会停在那条点名该安装器的报错上。它们绝不回退进容器——容器里没有宿主 CLI。

- 原生客户端继承 `AI_MEMORY_SERVER_URL`。不设时它连 `http://127.0.0.1:49374`——容器发布到宿主上的那个端口；远程服务器 URL 优先，与其他所有包装器命令一样。
- 容器服务器启用了认证时（全新安装会向卷里铸入一个根 bearer），先跑一次 `install-hooks --agent <agent> --apply`。包装器会把一份宿主副本刷新到 `%LOCALAPPDATA%\ai-memory\server-token`；之后的托管启动直接复用它，不再起辅助容器。显式的 `AI_MEMORY_AUTH_TOKEN`、`AI_MEMORY_AUTH__BEARER_TOKEN_FILE` 或绑定挂载的 `AI_MEMORY_DATA_DIR` 仍然优先。轮换卷里的 token 之后重跑 `install-hooks`。
- 托管启动不重接钩子或 MCP：`install-hooks` 与 `install-mcp` 经容器渲染的东西保持原样（除非你自己设了那个变量，否则包装器为被截获的命令设 `AI_MEMORY_RUN_AUTOWIRE=false`）。导出 `AI_MEMORY_RUN_AUTOWIRE=true` 则让 `run` 改为围绕原生客户端重接智能体外壳（harness）。
- 这个场景下的升级：`ai-memory upgrade` 只拉镜像，即便 `--config` 或 `--data-dir` 排在 `upgrade` 之前也一样。它不刷新包装器、也不安装原生客户端。重跑本场景开头的安装代码块来刷新包装器脚本，原生客户端用它自己的 `ai-memory.exe upgrade`（[场景 C](#场景-c预构建发布二进制无需工具链)）。然后按上文所述重跑 `install-hooks --agent <agent> --apply`。

其他客户端用匹配的 `--client` / `--agent` 值，例如 `codex`、`command-code`、`devin`、`kimi-code`、`kiro-cli`、`cursor`、`gemini-cli`。

Devin：`install-mcp --client devin --apply` 把 MCP 配置写进 `%APPDATA%\devin\mcp_config.json`。`install-hooks --agent devin --apply` 默认把生命周期钩子写进 `%APPDATA%\devin\config.json` 的 `hooks` 键下；项目级平铺钩子传 `--config-file ".devin\hooks.v1.json"`。

Kiro CLI：`install-mcp --client kiro-cli --apply` 写 `%USERPROFILE%\.kiro\settings\mcp.json`，除非 `$env:KIRO_HOME` 覆盖根。`install-hooks --agent kiro-cli --apply` 更新 `.kiro\agents` 下既有的 v2 智能体文件；项目本地智能体用 `--config-file`。Kiro v3 钩子捕获仍不支持，等待为其文档化的独立 schema 提供净化后的真实生命周期与内置工具 payload 夹具。从启动 Kiro 的同一原生 Windows 环境运行这些命令，让生成的可执行路径保持有效。

## 场景 C：预构建发布二进制（无需工具链）

智能体 CLI 作为原生 Windows 进程运行、且你想要**不**装 Rust 工具链或 Docker 的快速原生钩子路径时用它。每个带标签的发布提供 `ai-memory-windows-x86_64.zip`（见仓库 Releases 页）。

最快的路径是 PowerShell 里的两条命令，都不需要管理员权限：

```powershell
irm https://github.com/akitaonrails/ai-memory/releases/latest/download/install.ps1 | iex
ai-memory setup
```

`install.ps1` 从发布下载 zip 及其 `.sha256`，校验和缺失或不匹配时、以及归档条目为绝对路径或含 `..` 时拒绝解压，把发布解包到 `%LOCALAPPDATA%\Programs\ai-memory` 并把该目录加进你的用户 `PATH`（设 `AI_MEMORY_NO_MODIFY_PATH=1` 可跳过）。目标位置必须不存在——哪怕是空目录或一个链接。空的或安装失败留下的残留就删掉它，既有安装则改用 `ai-memory upgrade`。复制/发布失败时目标不会被碰，报错会指出遗留的暂存目录供检查；详见[原生安装器细节](/install/#一键原生安装installsh--ai-memory-setup)。`ai-memory setup` 随后初始化数据目录（`%LOCALAPPDATA%\ai-memory`），把服务器注册成登录时启动（见[场景 E](#场景-e让服务器常驻原生-windows-服务)），接好它发现的智能体，并检查结果。在 WSL2 里，Linux 的 `install.sh` 与 `setup` 路径照常工作。

### 通过 Scoop 安装

3.4.0 起的发布也会发布到维护者的 [Scoop](https://scoop.sh) bucket：

```powershell
scoop bucket add akitaonrails https://github.com/akitaonrails/scoop-bucket
scoop install ai-memory
ai-memory setup
```

Scoop 对照发布公布的 SHA-256 检查 zip，解压到 `<scoop>\apps\ai-memory\<version>`，并把 `<scoop>\apps\ai-memory\current` 这个 junction（目录联接）指向它。`PATH` 上的 `ai-memory` 垫片（shim）经 `current` 运行二进制。`ai-memory setup` 把 `current` 路径记录进登录项、钩子命令与 MCP 条目，从不记录版本目录，所以 `scoop update ai-memory` 装上下一个版本、`scoop cleanup` 删掉旧版本之后它们仍然有效。更新用 `scoop update ai-memory`：`ai-memory upgrade` 会拒绝 Scoop 安装，因为版本归 bucket 管。

要手工做同样的事：

```powershell
# 首次安装：下载 + 解压进一个稳定的每用户目录
# （任何稳定路径都行；原生钩子 exec 形式命令从 ai-memory.exe 所在处渲染）。
$Dest = "$env:LOCALAPPDATA\Programs\ai-memory"
New-Item -ItemType Directory -Force $Dest | Out-Null
Invoke-WebRequest `
    -Uri "https://github.com/akitaonrails/ai-memory/releases/latest/download/ai-memory-windows-x86_64.zip" `
    -OutFile "$env:TEMP\ai-memory.zip"
Expand-Archive "$env:TEMP\ai-memory.zip" -DestinationPath $Dest -Force
Get-ChildItem "$Dest\ai-memory.exe" | Unblock-File

# 放进 PATH 供以后的终端用（可选但方便）。注册表值按原样读写，
# 其 %VAR% 条目保持不展开。
$EnvKey = [Microsoft.Win32.Registry]::CurrentUser.CreateSubKey("Environment")
$UserPath = $EnvKey.GetValue("Path", "", "DoNotExpandEnvironmentNames")
if (($UserPath -split ';' | ForEach-Object { [Environment]::ExpandEnvironmentVariables($_) }) -notcontains $Dest) {
    $EnvKey.SetValue("Path", "$UserPath;$Dest", "ExpandString")
    # 删除一个不存在的变量会把更改广播给资源管理器。
    [Environment]::SetEnvironmentVariable("ai-memory-path-notify", [NullString]::Value, "User")
    $env:Path = "$env:Path;$Dest"
}
$EnvKey.Dispose()

# 对着你的服务器接好 MCP + 生命周期钩子。
& "$Dest\ai-memory.exe" install-mcp --client claude-code --apply
& "$Dest\ai-memory.exe" install-hooks --agent claude-code --apply `
    --server-url "https://memory.example.com" --auth-token "<token>"
```

这种安装（Scoop 安装除外——它用 `scoop update ai-memory` 更新）的后续更新，用与 Linux/macOS 发布二进制相同的命令。从一个可写前缀（例如 `%LOCALAPPDATA%\ai-memory`）运行：

```powershell
ai-memory upgrade
# 可选：钉住一个标签，或强制重新下载当前标签
ai-memory upgrade --version v2.3.2
ai-memory upgrade --force
```

它下载 `ai-memory-windows-x86_64.zip` + `.sha256`，验证校验和，用改名让位（rename-aside）替换 `ai-memory.exe`（Windows 无法覆盖运行中的镜像），有同级 `hooks/` 树时一并刷新，然后为已在数据目录 hooks 树下的智能体重新暂存钩子。它还会用新装二进制的模板，在各自默认或活跃 profile 路径上重渲染既有的、归 ai-memory 所有的 OpenCode、OpenCode 2、OMP、Pi 与 OpenClaw TypeScript 集成；缺失的与用户自有的文件不动。安装目录不可写（例如在 Program Files 下）时，保留上面的手工 zip 下载作为回退。

zip 镜像 Linux 发布压缩包、减去仅 Linux 的服务资产：含 `ai-memory.exe`、完整 `hooks/` 包（`.ps1` + `.sh`）、`crates/ai-memory-cli/templates/config.default.toml`、`README.md`、`LICENSE` 与 `docs/{install,windows}.md`。因为 `install-hooks` 从运行中的二进制读 `ai-memory.exe` 路径，把解压出的 `.exe` 放稳定位置（移动后重跑 `install-hooks`）。

不跑 `ai-memory setup` 时，服务器只在终端开着的时候运行。想让它常驻，就跑 `setup`，或继续看[场景 E](#场景-e让服务器常驻原生-windows-服务)。

### 当 Smart App Control 拦截 `ai-memory.exe` 时

发布流水线可以发布经 Authenticode 签名的 `ai-memory.exe`，发布者为 SignPath Foundation（见[退出标准](#支持层级experimental--supported-退出标准)下的代码签名一项）；基金会签发证书之后，签名版即可启动。到 3.8.5（含）为止的发布未签名。Smart App Control 依据微软云端对那个文件的信誉裁决未签名可执行文件，所以它可能开始拦截前一天还能运行的二进制。拦截表现为 `Microsoft-Windows-CodeIntegrity/Operational` 下状态为 `0xC0E90002` 的代码完整性（Code Integrity）事件 3033 与 3077。已在运行的服务器继续服务；每个新起的 `ai-memory.exe` 进程（CLI、原生钩子、计划的 `backup`）都无法启动。

签名文件在 `Get-AuthenticodeSignature` 里能看到发布者；未签名的没有。对任何发布，你都可以核对 zip 是否就是该发布公布的那一份：

```powershell
$Zip = "$env:TEMP\ai-memory.zip"   # 你安装所用的 ai-memory-windows-x86_64.zip
Invoke-WebRequest `
    -Uri "https://github.com/akitaonrails/ai-memory/releases/download/<tag>/ai-memory-windows-x86_64.zip.sha256" `
    -OutFile "$Zip.sha256"
$Expected = ((Get-Content "$Zip.sha256" -Raw) -split '\s+')[0]
(Get-FileHash $Zip -Algorithm SHA256).Hash -eq $Expected
```

Smart App Control 没有按应用放行的例外。除了把它关掉，就是在 WSL2 里跑 ai-memory（[场景 A](#场景-a全部在-wsl2-里)），那里的 Linux 二进制不经 Windows 代码完整性评估。

Windows 发布将经 SignPath Foundation 签名，从其证书签发后的第一个发布开始。[代码签名政策](/code-signing-policy/)有细节，[#2772](https://github.com/akitaonrails/ai-memory/issues/2772) 跟踪此事。微软表示，当签名证书由[其 Trusted Root Program 中的证书颁发机构](https://learn.microsoft.com/en-us/windows/apps/develop/smart-app-control/overview)签发时，Smart App Control 会放行一个它没有裁决的应用。SmartScreen 在信誉积累起来之前仍可能[对刚签名的文件发出警告](https://learn.microsoft.com/en-us/windows/apps/package-and-deploy/smartscreen-reputation)。从源码构建时 Cargo 生成的 `build.rs` 辅助可执行文件保持未签名（见场景 D）。

## 场景 D：原生 Windows 源码构建

在 Windows 上开发 ai-memory 本身、或 CLI 命令不想用 Docker 包装器时用它。

```powershell
git clone https://github.com/akitaonrails/ai-memory .\ai-memory
Set-Location .\ai-memory
cargo build --workspace
cargo test --workspace

target\debug\ai-memory.exe init
target\debug\ai-memory.exe serve --transport http --bind 127.0.0.1:49374
```

最后那条命令会占住终端。要持久运行的服务器，见[场景 E](#场景-e让服务器常驻原生-windows-服务)。

### 构建报 `os error 4551` 时

在强制 **Smart App Control** 或 **App Control for Business** 的机器上，`cargo build` 可能在编译我们的任何东西之前就失败：

```
error: failed to run custom build command for `proc-macro2`
  An Application Control policy has blocked this file. (os error 4551)
```

这不是工具链问题，重装 Rust 修不了它。Cargo 把每个 crate 的 `build.rs` 编译成 `target\debug\build\` 下的未签名可执行文件，而那些策略阻止未签名二进制从用户可写目录运行。`proc-macro2` 与 `icu_properties_data` 通常最先撞上，因为它们构建得早。

给检出的 `target` 目录加路径排除（或在你策略已信任的位置构建）。由 @CaioCoelhoChaves 在跑 #478 的测量时报告。

在原生 Windows 上从 Git Bash 做发布验证时，用同一检出并激活 Rust MSVC 工具链：

```bash
cargo test --workspace
cargo build --locked --release -p ai-memory-cli
./target/release/ai-memory.exe --version
```

版本输出应与该检出的包版本一致。

正常构建使用仓库内附（vendored）的样式表，什么都不下载。要重新生成它（`TAILWIND_BUILD=1 cargo build -p ai-memory-web`）时，支持钉住的 `tailwindcss-windows-x64.exe` 二进制，并在 `curl`/`wget` 不可用时回退到 PowerShell `Invoke-WebRequest`。

原生构建与钩子运行要保持 Git for Windows 的 `git.exe` 在 `PATH` 上。libgit2 打开新初始化的 wiki 仓库时若撞上 Windows 路径解析错误，ai-memory 回退到 Git CLI，而不把那个特定条件当致命。

从仓库的另一个 PowerShell 窗口：

```powershell
target\debug\ai-memory.exe install-mcp --client claude-code --apply
target\debug\ai-memory.exe install-hooks --agent claude-code --apply
```

原生 Windows 构建渲染智能体专属的宿主原生生命周期命令。Claude Code 可用其受支持的二进制 exec 形式（见下）；其他智能体用符合各自钩子 schema 的原生单命令字符串。捆绑的 `.sh` 与 `.ps1` 事件脚本是兼容性回退，不强制执行 capture-policy v1；测试强制它们之间事件/智能体一一对应。

### 捕获策略支持

原生 `ai-memory.exe hook` 命令在暂存或网络投递之前强制执行就近标记的 `[capture] ignore_paths` 策略。遗留的 `.ps1` 与 `.sh` 路径不执行。升级后重跑 `install-hooks --agent <agent> --apply` 刷新原生钩子条目；所选安装的能力输出会说明强制是否激活。见[捕获排除](/marker-file/#捕获排除capture-exclusions)。

## 场景 E：让服务器常驻（原生 Windows 服务）

场景 C 与场景 D 都止步于前台终端里的 `ai-memory serve`。试用可以，日常不行：你一关窗口、一注销、一重启，服务器就停了。

### `ai-memory setup` 安装的登录项

`ai-memory setup` 让服务器在你登录期间一直运行，不需要管理员权限，也不在任何地方存密码：

1. 它在 `HKCU\Software\Microsoft\Windows\CurrentVersion\Run`——Windows 每次登录都会运行的用户级键——下写一个 `ai-memory` 值：`"<path>\ai-memory.exe" --data-dir "<data dir>" --config "<config>" service-host`。
2. 它立刻把那条命令起一次，让你下次登录之前服务器就已经应答。
3. `service-host` 启动一个脱离任何控制台的自拷贝然后退出，登录用的控制台随即关闭。这份拷贝带着隐藏控制台运行 `serve --transport http --enable-web`，Git CLI 回退与服务器启动的任何提供方 CLI 都继承这个隐藏控制台，而不是各自开窗口。
4. 服务器带错退出时，宿主五秒后把它再起一次，与 Linux 单元的 `Restart=on-failure` 一样。启动后十秒内失败五次（端口已被别的服务器占用、配置损坏）就放弃尝试；在终端里跑 `ai-memory serve --transport http` 看报错。

宿主把它自己的进程 id 与服务器的进程 id 记进 `<data dir>\service-host.json`。第二次 `setup` 遇到条目仍然最新、宿主还在运行时不动它；条目变了就重写并重启宿主。`ai-memory uninstall --apply` 会停掉宿主并删除那个值，但只在该值仍是 `setup` 写的形状（以 `service-host` 结尾、带引号的 `ai-memory.exe`）且其 `--data-dir` 正是这次要卸载的数据目录时才动；别人放在同一个名字下的值、或其他安装的条目，原样保留。

`setup` 与 `uninstall` 经注册表 API 读写该值；它们不运行 `reg.exe`。更早的构建会在 `Run` 键上跑 `reg.exe add`，随后 Bitdefender 的 Advanced Threat Control（高级威胁控制）把未签名的 `ai-memory.exe` 隔离了（#1280）。

要停宿主，`setup` 与 `uninstall` 写一个 `<data dir>\service-host.stop`；宿主每秒检查它四次，用它已握有的进程句柄杀掉服务器然后退出，所以正常情况下根本不用跑 `taskkill`。只有当宿主十秒后还没退出（宿主由更旧的二进制启动，或已挂死），或服务器比宿主活得久时，才回退到对记录在案的进程 id 跑 `taskkill /T /F`，且先核对每个 id 仍属于同一个 ai-memory 进程。协作式停止（`Child::kill`）只终止服务器进程本身、不终止其进程树，所以服务器起的子进程（比如一个正在整编中的基于 CLI 的 LLM 提供方）可以自己跑完再退出。

登录项只在你登录期间运行，这对应没启用 lingering 的 systemd 用户单元与 macOS 的 LaunchAgent。要一个在任何人登录之前就运行的服务器，或给这台机器的其他用户用，就用下文的 WinSW 起真正的 Windows 服务，并给 `setup` 传 `--no-service`。

### 杀毒软件 / EDR

基于行为的终端防护盯着那些让自己在登录时启动的程序，而 `ai-memory.exe` 到 3.8.5 为止的发布未签名。Bitdefender 的 Advanced Threat Control（高级威胁控制）在 `setup` 写好登录项后隔离过它（[#1280](https://github.com/akitaonrails/ai-memory/issues/1280)）。如果你或你的管理员正在决定要不要放行它，下面是 `setup` 为让服务器保持运行所做的事：

- 它经注册表 API 只写、只读一个 `Run` 值：`ai-memory`。它不在 `Run` 键上跑 `reg.exe add`。
- 该值存的是普通路径，不带规范化路径会带的 `\\?\` 前缀。它写明你运行的那个 `ai-memory.exe`、数据目录与配置文件。
- 要停宿主时，它在数据目录里写一个请求文件，如上所述（#1300）。只有宿主不响应时才回退跑 `taskkill`。

安全产品仍可能标记这个程序——它让自己在登录时启动（而且发布未签名期间，它就是未签名的），而每个产品各有自己的规则。不想要登录项就给 `setup` 传 `--no-service`。

**怎么判断**：隔离会把 `ai-memory.exe` 删掉、把 `Run` 值留下。服务器此后再也不会在登录时启动，钩子则一直调用一个已经不存在的路径。`ai-memory doctor` 与 `ai-memory status`（从任何还存在的二进制副本运行）会检查 `setup` 为各自数据目录写的条目，当它指名的 `ai-memory.exe` 不在那里时以 `logon_binary_missing` 告警。告警也在它们的 `--json` 输出里；`status` 即使连不上服务器也会打印它——二进制没了之后通常正是这种状态。你的杀毒软件控制台或隔离列表里能看到那次检出本身。

**怎么办**：把二进制从隔离区恢复出来，或重装一遍放回去，再请管杀毒软件的人放行它（托管机器上这是管理员才能做的更改）。然后重跑 `ai-memory setup`——它把条目指向你这次运行的二进制并把宿主启动起来。想改成不再用登录项，就把它删掉：`ai-memory uninstall --apply` 会随 ai-memory 的其余接线一起删掉它；也可以只删那个值：

```powershell
Remove-ItemProperty -Path HKCU:\Software\Microsoft\Windows\CurrentVersion\Run -Name ai-memory
```

`setup --no-service` 跳过写条目，但不会移除已经存在的条目。没有条目时，在终端里跑 `ai-memory serve --transport http`，或用下面的 WinSW 服务。

#### 改写 AI 工具流量的安全套件

一些消费级安全套件会拦截它们归类为 AI 工具的程序的网络流量，以及那些工具启动的进程的流量。普通 `http://` 流量也涵盖，不只是 HTTPS。产品在回程把服务器的响应重新分帧（re-frame）时，客户端拿到的就是畸形响应体——服务器本身健康，桥接与钩子却失败。Norton 360 Deluxe 26.10 的 Safe AI 功能出现过这种情况，发生在 Antigravity 启动的进程对着 `http://` 服务器 URL 通信时。Avast 与 AVG 出自同一厂商，可能同样表现。

受影响的只有产品认识的那些应用。在上面那台机器上，Safe AI 列出了 Claude、Claude Code、Google Antigravity IDE 与 Visual Studio Code；DeepSeek Harness 与 Hermes Agent 不在名单上，它们对同一台服务器的桥接与钩子一直正常。名单随产品更新增长，所以今天正常的智能体可能在某次更新后开始失败。同一台机器上一个智能体失败、另一个正常，指向的就是这个原因而不是服务器。

**症状**：`ai-memory mcp-bridge`、`ai-memory call`、`ai-memory setup` 或 `ai-memory hook` 因 HTTP 解码错误失败，例如 `Invalid chunk size line: missing size digit`。响应带着 `Transfer-Encoding: chunked` 而不是 `Content-Length`，但响应体并没有分块编码。小响应或空响应——例如 `GET /healthz` 或 `POST /hook` 返回的空 `202 Accepted`——可以在 `POST /mcp` 失败的同时继续正常，所以即使 MCP 初始化已经坏掉，健康检查与即发即忘（fire-and-forget）的钩子捕获看起来仍健康。同一个请求换你自己开的终端发出就能成功。

**怎么判断**：在产品的受保护 AI 工具名单里找那个智能体（Norton 里是 **Safe AI** 标签页，列出你的 AI 工具）。把该功能关掉、重启智能体之后报错消失，原因就是这个产品。

**怎么办**：把该功能关掉（Norton 里关掉 **Safe AI**），然后重启智能体让桥接重连。给杀毒软件加 `ai-memory.exe` 的文件或文件夹排除**不会**关闭 **Safe AI**——过滤器拦截的是父 AI 应用的网络流量，而不是扫描磁盘上的 `ai-memory.exe`。这与 [HTTPS 反向代理](/https-via-proxy/)里「不受信任的拦截根证书」是两个不同的问题：明文 HTTP 上同样发生，装产品的根证书也修不好。

### 真正的 Windows 服务

与登录项不同，Windows 服务不需要任何人登录就能运行。它需要一个**服务包装器**（service wrapper），因为 ai-memory 没有实现 Windows Service 控制码分发器，直接把 `sc create` 或 `New-Service` 指到 `ai-memory.exe` 是行不通的：服务控制管理器（SCM）启动进程、等它报到、等不到、然后杀掉它。

### ⚠️ 不要用 `Start-Process` 从计划任务启动服务器

**症状**：`LastTaskResult = 0` 永远报成功，服务器每次重启之后都不见了，没有崩溃对话框、没有应用程序错误（Application Error）事件，服务器日志在启动那一行之后再无下文。这个警告之所以存在，是因为唯一可见的状态是个绿色的。

出问题的形状是一个动作为 `powershell.exe -File start-server.ps1` 的任务，脚本里用 `Start-Process` 启动 `ai-memory.exe`：

1. 任务触发，`powershell.exe` 运行脚本。
2. `Start-Process` 启动 `ai-memory.exe` 后**立即**返回；它不等子进程。
3. 脚本再没事可做，`powershell.exe` 退出。任务计划程序（Task Scheduler）把该实例记为完成、返回码 0（操作日志事件 201/102）。
4. 任务计划程序把每个任务实例都放进一个**作业对象**（job object）里运行。动作进程一退出，作业就被拆除，所有仍挂在它下面的进程都被终止。`ai-memory.exe` 是作为任务 PowerShell 的子进程启动的，从未脱离这个作业，所以与它同死——就在启动的同一秒。

所以服务器日志里恰好只有一行——它自己的启动行——再无后文。

**如果你就是要用任务计划程序**，那就去掉包装：把任务动作直接指向 `ai-memory.exe`，参数里带上 `serve`，让任务计划程序监视的进程*就是*服务器，运行多久就在作业里待多久。然后还要：

- 把任务设成**不管用户是否登录都运行**，这样它熬得过注销，也能在没有交互会话时启动；
- 清掉默认的 **3 天执行时间限制**（`-ExecutionTimeLimit ([TimeSpan]::Zero)`），否则它会停掉一个健康的长驻服务器；
- 显式设置失败时重启（`-RestartCount`、`-RestartInterval`）。任务不主动要就没有 `Restart=on-failure`。

即便都改了，它仍然是一个冒充服务的任务，所以更推荐下面的包装器。

### WinSW

[WinSW](https://github.com/winsw/winsw) 把任意控制台二进制包装成真正的 Windows 服务。它的配置是放在可执行文件旁边的一个 XML 文件，也不需要另装服务管理器。

WinSW 用它自己的文件名推导配置文件名，所以要**把下载来的可执行文件改名，并让 XML 用同样的基名**：

```powershell
$Dest = "$env:LOCALAPPDATA\ai-memory"
# 从 https://github.com/winsw/winsw/releases 下载与你运行时匹配的 WinSW 发布
# （.NET Framework 4.6.1+ 或自包含 .NET 构建）。
# 钉住一个具体发布标签而不是 "latest"，并记下你装的是哪一个——
# 它是一个以服务身份运行的第三方二进制。
Move-Item .\WinSW-x64.exe "$Dest\ai-memory-service.exe"
```

旁边放 `ai-memory-service.xml`。把 `C:\Users\you\AppData\Local\ai-memory` 换成你自己展开后的 `$Dest`，并在文件里写明全路径，不要留变量：

```xml
<service>
  <id>ai-memory</id>
  <name>ai-memory MCP server</name>
  <description>Long-term memory server for AI coding agents.</description>
  <executable>C:\Users\you\AppData\Local\ai-memory\ai-memory.exe</executable>
  <arguments>--data-dir "C:\Users\you\AppData\Local\ai-memory" serve --transport http --bind 127.0.0.1:49374</arguments>
  <startmode>Automatic</startmode>
  <onfailure action="restart" delay="5 sec"/>
  <log mode="roll"/>
</service>
```

`<onfailure action="restart" delay="5 sec"/>` 是 SCM 恢复动作，对应各单元的 `Restart=on-failure` + `RestartSec=5s`。

**这里用绝对路径，不要用 `%LOCALAPPDATA%`**。除非你另行指定，Windows 服务以 `LocalSystem` 运行，而 `%LOCALAPPDATA%` 会按*那个*账户展开（`C:\Windows\System32\config\systemprofile\AppData\Local`），于是服务会在你从不去看的地方提供同一个空数据目录，你真正的 wiki 却原封不动躺在你的 profile 里。要么像上面那样把路径写全，要么加一个 `<serviceaccount>` 块让服务以你的用户运行。

安装并启动它：

```powershell
& "$Dest\ai-memory-service.exe" install
& "$Dest\ai-memory-service.exe" start
& "$Dest\ai-memory-service.exe" status

# 核实服务器真的在应答，而不只是 "Running"。
Get-Service ai-memory
ai-memory status
```

剩下的命令是 `stop`、`restart` 与 `uninstall`。绑定是回环地址，所以服务账户不影响可达性：以你的用户运行的智能体照样连得上 `127.0.0.1:49374`。

### ⚠️ 数据目录在用户 profile 里时，把服务跑成属主用户

上面的绝对 `--data-dir` 挡住了*空目录*陷阱，但它**不能**让一个 `LocalSystem` 服务安全地管一个住在你用户 profile（`C:\Users\you\AppData\Local\ai-memory`）下的数据目录。数据目录对账户敏感，它里面的 **wiki git 仓库**同样敏感。libgit2 强制与 Git 本身相同的可疑属主（dubious ownership）防护（CVE-2022-24765）：当进程账户不是仓库属主时，每次提交都以 `code=Owner (-36)` 失败。服务器照常启动、捕获照常工作、检索照常应答，但 wiki git 历史悄悄停止前进，因为 wiki 提交失败不是致命错误。ai-memory 2.4.x 起，服务器在启动时以 **ERROR** 记录此事，并给出与下文相同的补救办法；更旧的构建里它是一条容易漏看的 WARN。

**只要数据目录住在用户 profile 下，就让服务以那个用户运行**，而不是以 `LocalSystem`。在 WinSW XML 里加一个 `<serviceaccount>` 块：

```xml
  <serviceaccount>
    <domain>.</domain>
    <user>you</user>
    <password>your-account-password</password>
    <allowservicelogon>true</allowservicelogon>
  </serviceaccount>
```

（或在安装后从 `services.msc` 里服务的 **Log On** 标签页设置，然后 `restart`）。这是本指南采用的 WinSW v2.12.0 XML 形状。本地账户保持 `<domain>.</domain>`；域账户把域放进 `<domain>`、账户名放进 `<user>`。WinSW v3 改用合并的 `<username>DOMAIN\you</username>` 形式，所以按你钉住的那个发布的 schema 来。

块要加在第一次 `install` 之前。服务已经装了的话，先 stop 再 uninstall，更新 XML，然后重新 install 并 start。别只看包装器的运行状态，要核实服务控制管理器记录的账户：

```powershell
Get-CimInstance Win32_Service -Filter "Name='ai-memory'" |
  Select-Object Name, StartName, State
```

`StartName` 必须指名你想要的那个账户，而不是 `LocalSystem`。只有当数据目录在一个该账户完全拥有的位置（例如由服务账户创建并拥有的专用 `C:\ProgramData\ai-memory`）时，`LocalSystem` 才合适。

> **WinSW 报错 1069 / 密码失效**：如果 `start` 失败并报「服务由于登录失败而无法启动」（错误 1069），就是 `<serviceaccount>` 凭据错了或过期了**微22884软账户、PIN 与 Windows Hello** 用户尤其容易中招：WinSW 的 `<password>` 必须是你的*账户密码*——微软账户的话就是你微软在线密码（不是 PIN，也不是 Hello 手势），而且那个密码一改就得更新服务配置里的它，因为 Windows 不会替你滚动。无人值守的服务可以考虑本地账户，或者带不过期密码的专用服务账户。

`install-mcp` 与 `install-hooks` 要继续**以你自己的用户**运行，不要以服务身份。它们写的是每用户的智能体配置，本页顶部的规则依然适用。

> 本节经 WinSW 项目文档与 ai-memory CLI 界面核对，再由 [#530](https://github.com/akitaonrails/ai-memory/issues/530) 的报告者在真实硬件上端到端跑通；上文作业对象失败模式的根因也是他从任务计划程序事件 ID 里定位的。
>
> **验证环境**：Windows 11 25H2（build 26200.9168）、WinSW v2.12.0（`WinSW-x64.exe`）与 ai-memory v1.38.0，从提权的 PowerShell 会话出发，对着一次性的服务 id、端口与数据目录。确认过的内容：`install`；`start`；服务以 `LocalSystem` 身份 `Running` 且 `StartType` 为 `Automatic`；MCP `initialize` 在绑定的端口上得到应答；绝对 `--data-dir` 被尊重，没有生成 `systemprofile\AppData\Local\ai-memory`；崩溃恢复（被包装的 `ai-memory.exe` 被强杀后 8 秒内有新进程应答），与 5 秒的 `<onfailure>` 延迟加启动时间相符；以及干净的 `stop` + `uninstall`。服务配置为 `StartType Automatic`；开机时的实际启动未经独立验证。截至本次验证（2026-08-31），v2.12.0 是最新的稳定版 WinSW；已发布的 3.x 都是预发布。欢迎用其他 Windows 或 WinSW 版本的人更正。

## 原生命令钩子（Windows 上的 Claude Code）

原生 Windows 上默认用 Claude 的 exec 形式渲染 Claude Code 钩子：`command` 是真实的 `ai-memory.exe` 路径、`args` 是 argv 数组。这直接孵化二进制，而不是给 shell 发一条带引号的字符串、或用 `bash -c` 包着 `.sh` 脚本：

```json
{
  "type": "command",
  "command": "C:\\Users\\you\\.cargo\\bin\\ai-memory.exe",
  "args": ["hook", "--event", "pre-tool-use", "--agent", "claude-code", "--server-url", "http://host:49374", "--auth-token", "..."]
}
```

这避免了每次工具调用孵化 Git Bash 加 `cat`/`sed`/`curl` 子进程。进程孵化在 Windows 上昂贵，所以原生路径每次钩子约快 3-5 倍（在 i7-6700HQ 上实测约 735 ms shell → 约 150-205 ms 原生）。注意：

- 二进制路径来自运行 `install-hooks` 的那个 `ai-memory`，所以 `cargo install --locked --path crates/ai-memory-cli` 会把它放到稳定的 `~/.cargo/bin` 路径。
- exec 形式要求真实可执行路径（`.exe`）。它不经 shell 跑 `.cmd` 或 `.bat` 垫片。`install-hooks` 用运行中 `ai-memory.exe` 的路径，所以发布二进制与 Cargo 构建二进制直接可用。
- `.sh`/`.ps1` 脚本保留为回退：Docker / `setup-agent` 流程（无本地二进制）继续发 shell 命令。为了与原生钩子同等的故障期表现，两个脚本包都把无法投递的事件（连接失败、超时、5xx）暂存到 `ai-memory hook-drain` 读取的同一个 `<data_dir>/hook-spool/` 契约里，并在下一次投递成功后排空积压；终态 4xx 不重试。
- `AI_MEMORY_HOOK_PLATFORM` 接受五个值：
  - `windows-native`——Claude exec 形式直接调二进制（原生 Windows 默认）。
  - `windows`——PowerShell `-EncodedCommand` + 暂存的 `.ps1` 脚本。原生 Windows Docker 包装器的默认，因为辅助容器无法把它的 Linux 二进制装进宿主钩子条目。
  - `windows-bash`——经 Git Bash 的 `bash -c` + `.sh`（以前的默认；设它选回，或作为不支持 exec 形式的旧 Claude Code 构建的回退）。
  - `posix`——POSIX `.sh`。显式的 Linux/macOS Docker 包装器兼容回退；设它让原生安装退回脚本。
  - `posix-native`——macOS / Linux 上的直接二进制调用（`<exe> hook --event …`）而非 `.sh` 脚本，让钩子用本地事件暂存 + OIDC 令牌回退。**原生 macOS / Linux Claude Code 安装的默认**（cargo / 发布二进制），对应 `windows-native`。Linux/macOS Docker 包装器默认用其校验和验证的原生宿主客户端；显式设 `posix` 才保留 `.sh` 脚本。

  运行 `install-hooks` 之前设该环境变量，让所选平台固化进渲染的钩子命令。

项目 auto-scope 比较钩子 `cwd`、已存 `repo_path` 与家目录兜底守卫时，把 Windows 反斜杠与 POSIX 斜杠当同一路径分隔符。需要宿主 home 不同于进程 `HOME` 的包装器或测试可设 `AI_MEMORY_HOME`；它经同一路径边界归一化后再做启动治愈或 cwd 前缀匹配。

### 调整暂存时序（高延迟实例）

原生钩子在本地暂存事件。会话启动在取交接前做短的有界清理排放；会话结束启动分离的 `hook-drain` 辅助进程，让 Claude Code 与其他智能体不被大积压拖住不退。内置时序在面向智能体的路径上保持短，但高延迟或大积压实例可用整分钟覆盖调高。与 `AI_MEMORY_HOOK_PLATFORM` 不同，这些由钩子**在运行时**读取，所以作用于智能体的环境（无需重跑 `install-hooks`）：

原生钩子接受带或不带一个前导 UTF-8 BOM 的良构 JSON——有些 PowerShell 管道写原生进程时会加那个标记。服务器的 `/hook` 入口同样会跳过那个标记，所以原样转发它的脚本包钩子也仍会被存下。其他畸形 stdin 不暂存也不发送；钩子向 stderr 打固定警告、stdout 返回 `{}`、并成功退出，这样它不会搞坏宿主智能体。警告绝不包含 payload 内容。

| 环境变量 | 内置默认 | 最大覆盖 | 钳制什么 |
|---|---:|---:|---|
| `AI_MEMORY_HOOK_DRAIN_TIMEOUT_MINUTES` | 3 秒 | 60 分钟 | 排放期间每个事件 POST |
| `AI_MEMORY_HOOK_HANDOFF_TIMEOUT_MINUTES` | 3 秒 | 60 分钟 | 同步的 `session-start` 交接 GET |
| `AI_MEMORY_HOOK_START_BUDGET_MINUTES` | 3 秒 | 60 分钟 | `session-start` 等待排放锁与清理排放的总时长 |
| `AI_MEMORY_HOOK_BACKGROUND_DRAIN_BUDGET_MINUTES` | 5 分钟 | 60 分钟 | 分离的 `hook-drain` 辅助在 `session-end` 之后可花的总时长 |
| `AI_MEMORY_HOOK_INCREMENTAL_THRESHOLD` | 32 条事件 | 正整数 | 触发一次 250 ms `post-tool-use` 追赶排放的暂存积压量 |
| `AI_MEMORY_HOOK_SPOOL_MAX_ATTEMPTS` | 8 轮失败 | 非负整数 | 丢弃事件前允许的失败排放轮数；`0` 只关闭按次数丢弃 |

重试设置也可以写在 `<data_dir>/config.toml` 的 `[hook_spool]` 节下，名为 `max_attempts`；两处都设时运行时环境优先。零值仍保留 7 天时限与 10,000 文件的暂存上限。

时序值必须是正整分钟。缺失、空、非数字或零值回退内置默认；超过 60 被钳制。增量阈值是正的事件计数；无效值回退 32。会话启动预算钳制钩子在交接取数前可阻塞多久；后台预算钳制 session-end 之后的分离清理、不让智能体等待。

Windows 上，竞争中的排放锁可能报成原生 `ERROR_LOCK_VIOLATION` 码而非 Rust 的 `WouldBlock` 错误类。ai-memory 把两者都当正常的锁忙状态，所以并发排放按同一套暂存时序规则等待、跳过或过期，而不是让钩子失败。

<!-- BEGIN: windows-tier-exit-criteria -->
## 支持层级：Experimental → Supported 退出标准

原生 Windows 目前是 **Experimental** 层级。这是维护者用来判断能否把它提升为 **Supported** 的清单。它只记录状态；层级没有变。每一项都按仓库今天实际发布的东西标记为 **done**（完成）**i27359n-progress**（进行中）或 **deferred-pending-policy**（延后待定政策）。

- **CI 触发覆盖：done**。`.github/workflows/windows.yml` 在每夜 `schedule`、`workflow_dispatch` 与拉取请求上运行。触及平台敏感代码（路径处理、文件锁、git 底层、钩子包：`crates/ai-memory-{wiki,store,hooks}/**`、`crates/ai-memory-cli/src/commands/install_hooks.rs`、`hooks/**`、`tests/hooks/**`，以及工作流本身）的拉取请求，现在经工作流开头的 `changes` 作业（`dorny/paths-filter`，SHA 钉住）自动选入；`windows` 标签仍是这些路径之外的 PR 的手动开关，所以覆盖不再依赖谁记得打标签。

- **钩子包 Windows 作业：done**。`windows.yml` 里的 `hooks` 作业在 `windows-latest` 上跑 `tests/hooks/test_lib.sh`。这套测试驱动 `hooks/lib/ai-memory-hook.ps1`——其 PowerShell 分支只在 Windows 上原生执行——所以 CI 现在在它针对的平台上锻炼这段 PowerShell 代码，而不是留给贡献者的机器。

- **`#[cfg(windows)]` 回归覆盖：in-progress**。只有这里能编译的 Windows 独有回归测试都在此运行：排放锁 `ERROR_LOCK_VIOLATION` 忙态处理、libgit2 打开新初始化 wiki 仓库撞路径解析错误时回退 Git CLI、以及逐字（`\\?\`）路径处理（见 `windows.yml` 的文件头与上文场景 D）。这份覆盖针对的是已踩过有记录 bug 的平台代码。现有测试已存在；该项保持 **in-progress**，因为每个新的触及 Windows 路径、锁或 git 的改动，提升之前都应带上自己的 `#[cfg(windows)]` 回归。

- **`.exe` 代码签名：就绪，等证书**。发布流水线经 SignPath Foundation 签 `ai-memory.exe`，私钥留在 SignPath 的硬件模块里，所以 CI 只持有 API token。基金会签发证书后签名版即可启动；到 3.8.5（含）为止的发布未签名。从源码构建时 Cargo 生成的 `build.rs` 辅助可执行文件保持未签名。强制 **App Control for Business** 或 **Smart App Control** 的机器上，从用户可写目录运行的未签名二进制会被拦截；这就是场景 D 记录的 `os error 4551` 构建失败。在信誉积累起来之前，SmartScreen 仍可能对刚签名的文件发警告。[代码签名政策](/code-signing-policy/)与 [CI 设计](/design-windows-code-signing/)描述了这套设置。

- **原生 `ai-memory upgrade` 路径：done**。`ai-memory upgrade` 就地升级可写的原生安装（#801、#802）：验证 `ai-memory-windows-x86_64.zip` 校验和、以改名让位替换 `ai-memory.exe`、刷新同级 `hooks/` 树，并为已装的钩子重新暂存（见场景 C）。不可写前缀（例如 Program Files 下）仍走手工下载/解压序列升级。

进行中项都关掉之后，是否提升为 Supported 由维护者决定。
<!-- END: windows-tier-exit-criteria -->

## 当前的外壳注意事项

Windows 钩子支持较新，需要在真实 Windows 智能体构建上做实测。

- `ai-memory.exe` 里没有 Windows Service 分发器；持久性来自包装器（见[场景 E](#场景-e让服务器常驻原生-windows-服务)），与 Linux 上来自 systemd 一个道理。

- Claude Code 可以原生跑在 Windows 上、也可以在 WSL2 里。原生 Claude Code 默认把钩子作为直接二进制调用（无 shell）唤起；`AI_MEMORY_HOOK_PLATFORM=windows-bash` 恢复 Git Bash 的 `bash -c` 路径。WSL2 Claude Code 用正常 WSL 的 `.sh` 路径。
- Codex、Command Code、Devin CLI、OpenCode、Cursor、Gemini CLI、Antigravity CLI、Grok Build CLI、Zero、Kimi Code 与 OpenClaw 各自可能选择不同的 Windows 配置位置或 shell 执行行为。ai-memory 用当前最知名的默认，但需要在真实安装上验证。
- HTTP 上的 MCP 应当对路径不如钩子敏感，但 `install-mcp --apply` 仍写进客户端专属的配置文件；确认智能体真的加载它。
- OpenClaw、OpenCode（V1 `ai-memory.ts` 或 V2 `ai-memory-opencode2.ts`，按解析出的可执行文件主版本选择）、OMP / Oh My Pi 与 Pi 用生成的 TypeScript 集成而非 shell 钩子包，所以它们的 Windows 行为取决于宿主运行时正确加载那些文件。Pi 的生成扩展还桥接 MCP 工具，因为 Pi 没有原生 `mcp.json` 安装面。

## 建议的测试清单

WSL2：

1. 全部安装命令在 WSL2 里跑。
2. 确认生成的钩子命令引用 WSL 路径下的 `.sh` 文件。
3. 从 WSL2 启动智能体。
4. 从智能体调 `memory_status`。
5. 记录 `ai-memory status`，发一条提示词，然后确认其 `sessions` 或 `observations` 计数增加。

原生 Windows：

1. 全部安装命令从 PowerShell 或 `cmd.exe` 用 `ai-memory` / `ai-memory.ps1` 跑。
2. 确认生成的钩子命令与智能体匹配：Claude Code 应该用原生 `"…ai-memory.exe" hook --event …` 命令（或 `AI_MEMORY_HOOK_PLATFORM=windows-bash` 时的 `bash -c` + `.sh`）；其他脚本钩子智能体应该用 `powershell.exe ... -EncodedCommand <payload>` 条目跑你 Windows 家目录下生成的 `.ps1` 钩子。
3. 启动原生 Windows 智能体。
4. 从智能体调 `memory_status`。
5. 记录 `ai-memory status`，发一条提示词，然后确认其 `sessions` 或 `observations` 计数增加。

反馈时说明你测的模式、用的智能体与版本、以及钩子命令是执行成功还是以路径/shell 错误失败。内置 `/web` 浏览器列出编译 wiki 页面；那里零页面不意味着裸钩子观察被漏掉。
