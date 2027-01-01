---
title: "桌面伴随项目的安装器与 CLI 共存"
description: "RFC #878 的调研：交付一个非开发者也能安装的 ai-memory 托盘应用需要什么，它又如何与既有 ai-memory CLI 安装共存而不破坏后者；含 Tauri v2/egui/Swift 三条实现路线、逐 OS 打包矩阵与单写入器检测流程。"
source: "https://github.com/akitaonrails/ai-memory/blob/main/docs/desktop/installer-and-coexistence.md"
---


> RFC #878 的调研。要交付一个非开发者也能安装的 `ai-memory` 托盘应用（tray app）需要什么，以及它如何与既有的 `ai-memory` CLI 安装共存而不破坏后者。已核实的来源：Tauri v2 文档（2026-10 抓取）、既有的 Swift 伴随项目（`companions/ai-memory-macos/README.md`）、ai-memory 仓库布局（`packaging/`、`crates/ai-memory-cli/src/server_profiles*`、本地观察到的钩子运行器布局），以及 Docker Desktop / Tailscale 的众所周知行为（模式参照；深入文档未抓取，只能当作方向性参考）。

## 1. 托盘应用的实现选项

### 选项 A——Tauri v2（推荐的基线）

- **托盘**：一等 `tray-icon` feature（`TrayIconBuilder`、菜单、事件）。Linux 注意：托盘的 mouse-move/enter 事件不受支持，但图标 + 上下文菜单可用（<https://v2.tauri.app/learn/system-tray/>）。
- **捆绑 Rust 二进制**：sidecar/external-binary 支持（<https://v2.tauri.app/develop/sidecar/>），因此托盘应用可以内嵌确切钉住的 `ai-memory` release 二进制。
- **桌面应用的基本盘以插件形式提供**：`single-instance`（避免出现两个托盘）、`autostart`（登录启动）、`updater`（签名更新）、deep link（`ai-memory://`）（<https://v2.tauri.app/plugin/>）。
- **用一套工具链产出打包矩阵**，官方分发目标：Linux 的 deb / rpm / AppImage / AUR / Flathub / Snap、macOS 的 DMG + app bundle（+ pkg）、Windows 安装器（NSIS/MSI）+ Microsoft Store；每个 OS 都有签名指南（<https://v2.tauri.app/distribute/>）。
- 代价：基于 webview 的 UI（体量小），Rust 核心没问题；成熟度与我们 Rust 优先的技术栈匹配。

### 选项 B——纯 Rust GUI：egui + `tray-icon`

- `tray-icon`（tauri-apps 组织，<https://docs.rs/tray-icon>）+ `muda` 菜单；egui 做设置窗口。最轻的技术栈，没有 webview，单个二进制。
- 代价：Tauri 免费提供的一切都得自己实现：single-instance、updater、签名/打包流水线、deep link。只有当 UI 保持极简（菜单 + 一个设置面板）时才值得——Swift 伴随项目的范围提示它可能正是如此。

### 选项 C——保留 Swift 伴随项目 + 加一个 Linux 对应物

- macOS：`companions/ai-memory-macos` 已经可用（随附运行时、治理 LaunchAgent、数据目录在应用替换后存活，哲学是「包装器，而不是第二个操作者控制台」）。
- Linux：一个对应物会用 GTK/libadw 或 Tauri 菜单复制同样的服务治理（systemd 用户单元；模板已在 `packaging/systemd/`）。一个产品两套代码库；既有伴随项目明确推迟公证（notarization）/Homebrew cask，所以它同样还没达到非开发者门槛。

**建议（调研层面）：** 跨平台托盘伴随项目用 Tauri v2，让它随时间*吞并* Swift 伴随项目的角色，同时保留 Swift 应用作为 macOS 优先路径直到对等；若我们承诺只做最小化的纯菜单面，则选 B。这是 RFC 后续的决策点，此处不定论。

## 2. 各 OS 的打包（面向最终用户的安装器）

| OS | 格式 | 说明 |
| --- | --- | --- |
| macOS | `.dmg`（拖拽安装）、`.pkg`、Homebrew cask | Gatekeeper：Developer ID + 加固运行时（hardened runtime）+ 公证并装订（notarize/staple）（RFC #878 的成本分析仍然成立）；Swift 伴随项目目前以未公证的构建发布 |
| Windows | 经 Tauri 用 NSIS 或 MSI（WiX）；winget | MSIX 可选；Claude Desktop 配置的 AppContainer 路径怪癖已由 `install-mcp` 处理；Authenticode 签名（RFC #878：SignPath Foundation 对 OSS 免费；[CI 设计](/design-windows-code-signing/)先覆盖 release exe） |
| Linux | `.deb`、`.rpm`、AppImage；AUR（我们已在 `packaging/aur/` 随附 AUR 资产）；Flatpak **有问题**（沙箱与环回服务器 + 向任意智能体配置写钩子的执行相冲突；需要 portal 方面的工作，因此推迟） | systemd 用户单元出自 `packaging/systemd/`；sysusers/tmpfiles 资产已存在 |

## 3. 与既有 CLI 的共存（硬约束）

来自仓库/本地机器的实情：

- **数据目录**装着 wiki + SQLite + `config.toml` + 暂存（spool）+ 模型：`~/.local/share/ai-memory`（Linux）、`~/Library/Application Support/ai-memory`（macOS，Swift 伴随项目文档写明的默认值）、`%LOCALAPPDATA%`（Windows）。桌面应用必须检测并复用它，绝不静默另起一个。
- **一个写入器，一个服务器**：ai-memory 的 SQLite 按设计是单写入行为者（仓库不变量 #2、#9）。同一数据目录上跑两个服务器进程是被禁止的，所以托盘应用的第一份工作是检测而非拉起：
  1. 探测配置好的/默认服务器（按 `config.toml` 的端口 / 默认 `127.0.0.1:49374` 发 `GET /admin/status`）。
  2. 检查 **`server_profiles` 注册表**（CLI 侧：`crates/ai-memory-cli/src/server_profiles.rs`：带 url + 项目根 + token 的命名 profile，钩子经 `--server-url` 使用）。在这台机器上，钩子指向一台局域网服务器（`--server-url http://192.168.0.90:49374`），桌面应用必须尊重这一点，而不是假设 localhost。
  3. 只有在没有任何可达服务器时：提供 (a) 把随附服务器作为托管服务启动（LaunchAgent/systemd 用户单元/Startup 任务，复用 `packaging/` 模板），或 (b) 用 URL+token 连接远程。
- **钩子早已与应用包解耦**：ai-memory 安装的钩子调用 `~/.local/share/ai-memory/native-runner/ai-memory`（数据目录里的 native-runner 副本；已在本地 `~/.claude/settings.json` 与 `~/.codex/hooks.json` 核实）。因此替换桌面应用包永远不会重写钩子或打断捕获。保持这个不变量**托3499盘应用不得移动或复制 native-runner 路径**；至多在用户同意下刷新它。
- **版本独立**：随附二进制（在 .app/resources 里）与系统里的任何 CLI 可以版本不同。规则：*服务器*版本拥有 schema 事实（迁移在单写入服务器之下运行）；托盘 UI 只说 HTTP（`/admin/status`、`/web`、`/api/v1`），所以面对更老/更新的服务器都能优雅降级；`PATH` 上的 `ai-memory` CLI 绝不被应用覆盖（不踩坏符号链接）。
- **自动接线 MCP 配置**：对每个客户端复用 `install-mcp`（它已经认识 claude-desktop（含 MSIX 路径）、codex、antigravity-cli、zed、grok 等）。桌面应用应调用同一套库代码，展示一个已检测应用的清单，并幂等地写配置（保留无关服务器，正如它现在已经做的）。

## 4. 「桌面用户不懂 Docker」的约束

ai-memory 今天已经是一个自包含的 Rust 二进制（捆绑 SQLite、内嵌 libgit2），所以 **Docker 本来就是可选的**（`docs/install.md` 提供原生包 + systemd）。托盘应用把这个故事补完：

- 默认路径：随附二进制 + 本地数据目录 + 环回绑定 + 零认证（出自 `docs/install.md` 的单用户姿态）。
- 团队/远程路径：托盘设置里的 URL + bearer token（AI_MEMORY_AUTH_TOKEN）字段 → 写进 `server_profiles`，让钩子与 MCP 安装指向同一个远程。
- 反目标：托盘应用变成管理控制台。保持 Swift 伴随项目的规则：打开 `/web` 与配置文件；不做复制。

## 5. 可比的工具（模式参照）

- **Docker Desktop**：捆绑引擎 + CLI，管理 VM/服务，并从应用包把 `docker` CLI 暴露到 PATH 上；启动应用就是启动服务。可复制的模式：托盘 == 服务治理器，CLI 保持一等。要避免的模式：桌面应用落后于 CLI 时的版本锁定之痛。
- **Tailscale**：菜单栏应用 + `tailscaled` 系统服务 + `tailscale` CLI；macOS 上守护进程随附在 .app 内并带一个 launchd agent，CLI 是指向 bundle 的符号链接。可复制的模式：显式的「已连接/后端状态」托盘示能（affordance）；CLI/守护进程的版本偏差由协议容忍。
- **Raycast**：托盘优先的启动器，没有捆绑的后台服务。它主要作为 UI 范围参照（菜单 + 扩展）有用，对服务共存并无帮助。

（这些是众所周知的公开行为；本轮没有再对照文档核实，只能当作方向性参考。）

## 6. 开放问题

1. Tauri 还是 egui 的决策（UI 范围：纯菜单 vs 设置面板 vs 对话查看器）。
2. Flatpak 可行性（后台服务 + 宿主文件访问智能体配置的 portal），还是跳过 Flatpak 只发 deb/rpm/AppImage/AUR。
3. 随附服务器二进制相对 CLI 管理安装的自动更新渠道策略（Tauri updater 面向应用；内嵌的 `ai-memory` sidecar 需要自己的更新方案）。
4. 托盘应用是否也应为检测到的智能体负责 `install-hooks`（「启用捕获」开关的天然位置就在那里）。
