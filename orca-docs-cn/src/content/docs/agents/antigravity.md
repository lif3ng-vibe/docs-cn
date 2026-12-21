---
title: "Antigravity CLI 配置"
description: "安装、找到并启动 Google 的 agy CLI，含自定义安装路径、WSL 与远程主机。"
source: "https://orca.dev/docs/agents/antigravity"
---

Orca 启动的是 Google 的 **Antigravity CLI**，其命令为 `agy`。只装 Antigravity 桌面应用不会把这个命令装到你的机器上；单独的 `gemini` 命令在 Orca 里是另一个智能体。要保存并在多个 `agy` 登录之间切换，见 [Antigravity 账号](/agents/antigravity-accounts)。

## 先检查 CLI

Orca 不会替你安装 `agy`。用 [Google 的安装器](https://antigravity.google/docs/getting-started?tab=cli)安装，然后打开一个新终端，让它拿到更新后的 `PATH`。

macOS 或 Linux（安装到 `~/.local/bin/agy`）：

```sh
curl -fsSL https://antigravity.google/cli/install.sh | bash
```

Windows 上在 PowerShell 里（安装到 `%LOCALAPPDATA%\agy\bin`）：

```powershell
irm https://antigravity.google/cli/install.ps1 | iex
```

在没有 `agy` 的主机上，Antigravity 聊天会提供 **Install**（安装），在相应终端里运行同一条命令，然后可以 **Check again**（再次检查）。

## 保持更新

Orca 会为它启动的聊天与终端关闭 `agy` 的后台自更新，这样 `agy` 不会在聊天中途替换自己。当有更新的 `agy` 发布，或你的版本低于聊天所需时，Orca 会提供 **Update**（更新）：在聊天里、在 **Settings → Agents**、在 **Settings → Accounts → Antigravity**。它运行 `agy update`。你也可以自己运行 `agy update`。

Windows（PowerShell）：

```powershell
Get-Command agy -All | Select-Object CommandType, Source, Definition
agy --version
```

macOS、Linux 或 WSL 发行版内：

```sh
command -v agy
agy --version
```

PowerShell 的别名或函数不是 Orca 能启动的可执行文件；请用真正的 CLI 可执行文件路径。

在项目目录里运行 `agy`，完成 Google 登录，然后发一个小 prompt。能找到二进制文件或用 `agy models` 列出模型，并不能证明该账号能生成回复。

## 在 Orca 里找到它

打开 **Settings → Agents**，点击 **Refresh**（刷新）。这会重新搜索已安装的智能体；它不会安装 CLI，也不会替你登录。

如果 `agy` 装在 Orca 不搜索的位置，展开 **Antigravity** 一行，在 **Command**（命令）里填入可执行文件的完整路径：

```text
/opt/agent-tools/agy
```

Windows 上不含空格的路径不用加引号（`C:\Tools\agy.exe`）；含空格的路径要加引号。PowerShell 是 Orca 在 Windows 上的默认终端 shell，引号路径前还需要 `&` 调用运算符；Command Prompt 则不需要：

```text
& "C:\Agent Tools\agy.exe"
```

不要把启动标志写进 **Command**。这个字段在你按 Enter 或移开焦点时保存，**Reset**（重置）会恢复 `agy`。一旦主机上该路径存在这个可执行文件，Orca 就把 Antigravity 列为已安装：它出现在 New Tab 菜单与新工作区的智能体选择器里，也可以设为默认智能体。Orca 找不到的路径会让 Antigravity 继续显示为未安装。

## WSL 与远程主机

在运行工作区的那台机器上安装并登录 `agy`：WSL 发行版、[SSH 主机](/ssh)或[远程 Orca 服务器](/remote-servers)。你笔记本上能用的 CLI 不等于那边能用。

Windows 上，**Command** 的值由 Windows 与 WSL 工作区共用。Windows 路径指不到 Linux 可执行文件，所以 WSL 工作区不会通过它找到 `agy`；而 WSL 工作区即使在自己的 `PATH` 里找到了 `agy`，仍会启动那个 Windows 路径。如果两边都跑 Antigravity，请把 Windows 安装加进 `PATH`，而不是设置 **Command**。对 SSH 主机或远程 Orca 服务器，编辑 **Command** 前先在 Settings 的主机菜单里选中那台主机；值会在那台主机上保存与校验。

## WSL 里的 API 密钥认证

Google 登录是 `agy` 常规的认证方式，不需要 API key。如果你有意改用 Gemini API key，运行它的机器上需要两样东西：

1. `GEMINI_API_KEY` 环境变量。
1. 在 `~/.gemini/antigravity-cli/settings.json` 里选中 API-key 提供方。把下面这段合并进现有 JSON，保留其他设置：

   ```json
   {
     "modelProvider": "gemini"
   }
   ```

   没有这项设置时，即使 key 在场，`agy` 仍可能要求 Google 登录。

在 WSL 里，两者都属于**发行版内的 Linux 用户**。Windows 环境变量不会自动变成 Linux 的，改 Windows 变量也不会更新已经在运行的 Orca 实例或终端。

最简单的做法是在该发行版的 shell 启动文件（如 `~/.bashrc`）里 export 这个 key，然后在该工作区新开一个 Orca 终端。如果你想转发一个保存在 Windows 环境变量里的 key，在 PowerShell 里运行下面的命令；系统级变量把 `'User'` 换成 `'Machine'`。它会保留你其他 `WSLENV` 条目：

```powershell
$env:GEMINI_API_KEY = [Environment]::GetEnvironmentVariable('GEMINI_API_KEY', 'User')
$entries = @($env:WSLENV -split ':' | Where-Object { $_ -and ($_ -split '/')[0] -ne 'GEMINI_API_KEY' })
$env:WSLENV = ($entries + 'GEMINI_API_KEY/u') -join ':'
```

这些赋值只影响当前 PowerShell 进程及其启动的程序，所以要退出 Orca 并从这个 PowerShell 窗口重新启动，key 才能到达 WSL。绝不要把 key 填进 **Command** 或 **Arguments** 字段。

在发行版里，先确认 key 已到位（不打印它本身），再请求一个简短回复：

```sh
if [ -n "${GEMINI_API_KEY:-}" ]; then echo 'API key present'; else echo 'API key missing'; fi
agy --print 'Reply exactly AGY_AUTH_OK. Do not use tools.' --output-format json --print-timeout 30s
```

key 在场只能证明转发成功；能成功回复才能证明 `agy` 能认证并生成。

## 故障排查

| 症状 | 下一步检查 |
| --- | --- |
| Antigravity 桌面应用能打开，但 Orca 不列出该智能体 | 确认 `agy --version` 能跑；Orca 需要的是 CLI 可执行文件。 |
| `agy` 在新终端里能用，但 Orca 不列出它 | 在 **Settings → Agents** 里点 **Refresh**，或在 **Command** 里填可执行文件完整路径。 |
| 含空格的自定义路径找不到 | 给路径加引号（PowerShell 前面加 `&`），指向可执行文件而不是 shell 别名，启动标志别放进 **Command**。 |
| Windows 工作区能用，WSL 里没有 | 在发行版内部安装 `agy`，并参考上文关于 **Command** 里 Windows 路径的说明。 |
| 请求返回 401 或 `UNAUTHENTICATED` | 在 Orca 外、同一台主机上运行 `agy` 并完成 Google 登录，或按上文配置 API key 认证。 |
| 模型名被拒绝 | 在该主机上运行 `agy models`，从它列出的模型里选。 |

报告配置问题时，请附上 Orca 版本、运行工作区的主机、`agy --version` 与错误文本。先移除账号标识、密钥与私有路径。
