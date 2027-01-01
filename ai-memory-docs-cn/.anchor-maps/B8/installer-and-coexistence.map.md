# B8 锚点映射——installer-and-coexistence.md（B8 新增页翻译，无既有中文版）

行格式：`原英文标题 | 中文标题 | 新锚点`（新锚点 = 中文标题的 github-slugger slug：CJK 保留、拉丁小写、空格转 -、去全角标点；已用项目内 node_modules/github-slugger 实测）。
上游 docs/desktop/installer-and-coexistence.md（152 行英文）为新增页：H1 `Installer & CLI coexistence for a desktop companion (research)` 落进 frontmatter title「桌面伴随项目的安装器与 CLI 共存」，H1 不在正文重复。结构 = 引言 blockquote 1 段 + 6 个 ## 节（实现选项：3 个 ### 选项节 + 1 个建议段；逐 OS 打包：1 张 3 行表；CLI 共存硬约束：1 个引导段 + 5 项粗体列表，其中「一个写入器，一个服务器」项内嵌 3 步编号列表；Docker 约束：1 个引导段 + 3 项列表；可比工具：3 项列表 + 1 个括注段；开放问题：4 项编号列表），全部逐段翻译，无跳段、无删行。
本页自锚链接 0 处。站内出链 1 处：`../design-windows-code-signing.md` → `/design-windows-code-signing/`（design 系尚未落地页，页级链接）。行内代码指名页（`docs/install.md`）与源码路径按原文保留为行内代码、不做链接；URL（tauri.app 系列、docs.rs）保留原样。
术语：托盘应用（tray app）、伴随项目（companion）、暂存（spool）、管理控制台（management console）、公证（notarization）、加固运行时（hardened runtime）、环回（loopback）、单写入行为者（single-writer-actor）、符号链接（symlink）、幂等（idempotent）、版本偏差（version skew）、deep link、sidecar、webview、菜单栏应用（menu bar app）、示能（affordance）；Tauri、egui、GTK/libadw、systemd、LaunchAgent、plist、NSIS/MSI/WiX、winget、MSIX/AppContainer、Authenticode、AppImage、AUR、Flathub、Snap、Flatpak、Homebrew cask、Gatekeeper、Developer ID、launchd、Docker Desktop、Tailscale、Raycast、`tailscaled` 等不译；`single-instance`/`autostart`/`updater`、`server_profiles`、`/admin/status`、`/web`、`/api/v1`、`AI_MEMORY_AUTH_TOKEN`、`native-runner`、`--server-url`、`install-mcp`/`install-hooks`、`packaging/*` 路径与命令保留。
粗体闭合红线核对：全页粗体句读均在闭合 ** 之外（「**托盘应用不得移动或复制 native-runner 路径**；」「**Docker 本来就是可选的**（」等），无 `**……。**后文` 违规。

## 1. Tray-app implementation options | 1. 托盘应用的实现选项 | 1-托盘应用的实现选项
### Option A — Tauri v2 (recommended baseline) | 选项 A——Tauri v2（推荐的基线） | 选项-atauri-v2推荐的基线
### Option B — pure Rust GUI: egui + `tray-icon` | 选项 B——纯 Rust GUI：egui + `tray-icon` | 选项-b纯-rust-guiegui--tray-icon
### Option C — keep Swift companion + add a Linux counterpart | 选项 C——保留 Swift 伴随项目 + 加一个 Linux 对应物 | 选项-c保留-swift-伴随项目--加一个-linux-对应物
## 2. Packaging per OS (end-user installers) | 2. 各 OS 的打包（面向最终用户的安装器） | 2-各-os-的打包面向最终用户的安装器
## 3. Coexistence with the existing CLI (the hard constraints) | 3. 与既有 CLI 的共存（硬约束） | 3-与既有-cli-的共存硬约束
## 4. The "desktop users don't know Docker" constraint | 4. 「桌面用户不懂 Docker」的约束 | 4-桌面用户不懂-docker的约束
## 5. Comparable tools (pattern reference) | 5. 可比的工具（模式参照） | 5-可比的工具模式参照
## 6. Open questions | 6. 开放问题 | 6-开放问题
