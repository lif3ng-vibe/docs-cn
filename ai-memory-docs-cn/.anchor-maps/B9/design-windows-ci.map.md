# B9 锚点映射——design-windows-ci.md（B9 新增页翻译，无既有中文版）

行格式：`原英文标题 | 中文标题 | 新锚点`（新锚点 = 中文标题的 github-slugger slug：CJK 保留、拉丁小写、空格转 -、去全角标点；已用项目内 node_modules/github-slugger 按成品页实测提取，标题内行内代码反引号与 `**` 被去除、`/` 前后空格各转一个 `-`）。
上游 docs/design-windows-ci.md（487 行英文，段落硬换行）为新增页：H1 `Design: a fast local Windows test/build loop (dockur on marvin) alongside windows-latest` 落进 frontmatter title「设计：与 `windows-latest` 并行的快速本地 Windows 测试/构建回路（marvin 上的 dockur）」，H1 不在正文重复。结构 = 状态粗体段 1 段 + 引言 1 段 + 9 个 ## 节（问题含 2 组粗体引导的列表；Windows 专属表面含 2 个 ###；方案含 5 个 ### 与方案汇总 7 列 × 4 行表；建议 4 项编号；分阶段采用计划 4 项；开放问题与风险 7 项；来源 5 组外链 + 仓库内依据 1 段；Phase 1 结果含 4 个 ### 与实测表 4 列 × 4 行；Windows 瞬态文件错误含 4 列 × 5 行表），全部逐段完整翻译，无跳段、无删行；cron 表达式、commit/PR 号、耗时数字、`cargo` 命令原样保留。
本页自锚链接 0 处。站内出链 1 处：[ARCHITECTURE.md](ARCHITECTURE.md) → `/architecture/`（落地页，上游无锚）；`docs/support-matrix.md`、`docs/windows.md`、`.github/workflows/windows.yml` 等上游均以行内代码/裸路径指名，按原文保留为行内代码、不做链接；dockur/microsoft/GitHub docs/Wine/winehq/jake-shadle/logrocket/cross-rs 等外部 URL 全部保持原样；#842/#827/#758 PR 号与 commit 哈希保留原样。
术语：家庭实验室（homelab）、评测门（eval gate）、排放器（drainer）、坑点（gotcha）、抖动（flake，超出术语表新增译名）、写时复制（copy-on-write，超出术语表新增译名）；dockur/dockurr、KVM/QEMU、btrfs、SELinux、RDP、NAT、passt、MinGW-w64、MSVC/ABI、Wine、PowerShell 5.1、JIT、dot-source、`ERROR_LOCK_VIOLATION`/`ERROR_SHARING_VIOLATION`/`ERROR_DELETE_PENDING`/`ERROR_ACCESS_DENIED`/`CREATE_BREAKAWAY_FROM_JOB`、`WouldBlock`/`PermissionDenied`/`NotFound`、`from_raw_os_error`、`chattr +C`、nodatacow、`fsync`、`sendkey`/`screendump`、`Set-MpPreference`、`rustup target add`、`rust-toolchain.toml`、`x86_64-pc-windows-gnu`/`x86_64-pc-windows-msvc`、`#[cfg(windows)]`、`bin/ai-memory.ps1` 等路径与符号不译；marvin（机器名）不译；`windows.yml`/`ci.yml`/`runs-on`/`workflow_dispatch`/`continue-on-error`/`pull_request`/`pull_request_target`/`workflow_run`/`action_required` 等 GitHub 术语保留；Phase 0–3 保留英文 Phase。
粗体闭合红线核对：状态句「**状态：Phase 0 已交付；Phase 1 已在 marvin 上度量（见文末结果节）。** 这一研究……」按红线改写为「**状态：Phase 0 已交付；Phase 1 已在 marvin 上度量（见文末结果节）**。这一研究……」（句号移出粗体）；「**量化的代价（出自 `windows.yml` 头部注释）。**」「**原始慢速之外的实测痛点（出自 git 历史 + CHANGELOG）。**」括注与句号保留在粗体内、后接换行无紧跟正文，不触红线；列表粗体（「**冷启动抖动（flake）**。」「**一票否决的告诫**：」「**主快速回路**：」等）句读均在闭合 ** 之外或闭合后无紧跟正文，无 `**……。**后文` 违规。

## Problem | 问题 | 问题
## The Windows-specific surface (what actually needs real Windows) | Windows 专属表面（哪些真正需要真 Windows） | windows-专属表面哪些真正需要真-windows
### Only faithfully validated on real Windows | 只有在真 Windows 上才能如实验证 | 只有在真-windows-上才能如实验证
### Already covered on Linux (do not pay Windows time for these) | Linux 已覆盖（不要为这些付 Windows 时间） | linux-已覆盖不要为这些付-windows-时间
## Options | 方案 | 方案
### Option A — `dockur/windows` VM on marvin, for **local on-demand** runs | 方案 A——marvin 上的 `dockur/windows` 虚拟机，用于**本地按需**运行 | 方案-amarvin-上的-dockurwindows-虚拟机用于本地按需运行
### Option B — Self-hosted GitHub Actions Windows runner on marvin (dockur or dedicated VM) | 方案 B——marvin 上的自托管 GitHub Actions Windows runner（dockur 或专用 VM） | 方案-bmarvin-上的自托管-github-actions-windows-runnerdockur-或专用-vm
### Option C — Cross-compile from Linux (`gnu` / `msvc` via `cargo-xwin`), plus Wine for a subset | 方案 C——从 Linux 交叉编译（经 `cargo-xwin` 的 `gnu` / `msvc`），外加 Wine 跑一个子集 | 方案-c从-linux-交叉编译经-cargo-xwin-的-gnu--msvc外加-wine-跑一个子集
### Option D — Keep `windows-latest`, just harden (the do-less baseline) | 方案 D——保留 `windows-latest`，仅加固（少做事的基线） | 方案-d保留-windows-latest仅加固少做事的基线
### Options summary | 方案汇总 | 方案汇总
## Recommendation | 建议 | 建议
## Phased adoption plan | 分阶段采用计划 | 分阶段采用计划
## Open questions and risks | 开放问题与风险 | 开放问题与风险
## Sources | 来源 | 来源
## Phase 1 results — measured on marvin (2026-09-22) | Phase 1 结果——2026-09-22 在 marvin 上实测 | phase-1-结果2026-09-22-在-marvin-上实测
### Phase 0 (cross-compile gate): shipped, works | Phase 0（交叉编译门）：已交付、可用 | phase-0交叉编译门已交付可用
### Phase 1 (dockur VM): it runs the real suite green, but it is NOT a full-suite speed win | Phase 1（dockur VM）：真实套件跑绿，但在全套件提速上不赢 | phase-1dockur-vm真实套件跑绿但在全套件提速上不赢
### Host-specific accommodations dockur needs on marvin (none anticipated by the study) | dockur 在 marvin 上需要的宿主侧特殊处理（研究未预见任何一条） | dockur-在-marvin-上需要的宿主侧特殊处理研究未预见任何一条
### Revised recommendation | 修订后的建议 | 修订后的建议
## Windows transient file errors | Windows 瞬态文件错误 | windows-瞬态文件错误
