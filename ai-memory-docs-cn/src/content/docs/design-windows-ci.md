---
title: "设计：与 `windows-latest` 并行的快速本地 Windows 测试/构建回路（marvin 上的 dockur）"
description: "为补充（而非盲目替换）GitHub `windows-latest` CI 的快速、可靠、以本地为主的 Windows 测试/构建回路的可行性研究：Phase 0 交叉编译门已交付，Phase 1 dockur 虚拟机已在 marvin 上实测并据此修订建议。"
source: "https://github.com/akitaonrails/ai-memory/blob/main/docs/design-windows-ci.md"
---


**状态：Phase 0 已交付；Phase 1 已在 marvin 上度量（见文末结果节）**。这始于一份对「快速、可靠、以本地为主的 Windows 测试/构建回路」各选项的可行性与设计研究，用以补充（而非盲目替换）现行的 GitHub `windows-latest` CI。Phase 0（交叉编译构建门）此后已实现，Phase 1（dockur 虚拟机）也已搭起并完成基准测试。文末的「Phase 1 结果」一节记录了实测数字与针对该宿主的特殊处理，并据此修订了建议。下文正文保留原始研究，作为依据。

这是一份*成文的研究*。每条建议都基于仓库的真实设置（`.github/workflows/windows.yml`、被枚举的 `#[cfg(windows)]` 表面、近期的 flake 历史）与有出处的外部来源。抓取的网页内容按不可信数据处理；只提取事实。

## 问题

Windows 是一个真实的、已交付的目标。它在支持矩阵（`docs/support-matrix.md`）里是「Experimental」，但带标签的发行会发布带 `ai-memory.exe` 的 `ai-memory-windows-x86_64.zip`，而 PowerShell 钩子/包装表面*只*存在于 Windows。`#[cfg(windows)]` 回归测试是若干 Windows 专属代码路径唯一会执行的地方：`ci.yml` 的 Linux/macOS 矩阵从不编译它们。所以我们需要这份覆盖度，但我们获得它的方式很昂贵。

**量化的代价（出自 `windows.yml` 头部注释）。**

- 一次 Windows 运行耗时 **约 1000 秒**，同样的测试在 Linux 上只要 **约 250 秒**，原因是更慢的链接与一次**慢约 10 倍**的、跨大量小文件的缓存恢复。
- `ci.yml` 里每个门控作业在 **约 8 分钟**内结束。让 Windows *留在*那个工作流里，使每个 pull request 都要等 **约 17 分钟**，其中最后约 8 分钟花在一个 `continue-on-error`、因此什么都不阻塞的作业上。
- 应对是把 Windows 挪进自己的工作流，三重门控：夜间 cron（`23 4 * * *`）、`workflow_dispatch`，以及对触碰平台敏感代码的 PR 打 `windows` 标签。该作业去掉了 `continue-on-error`，因此这些运行现在是红或绿，而不是仅供参考。

**原始慢速之外的实测痛点（出自 git 历史 + CHANGELOG）。**

- **冷启动抖动（flake）**。`powershell_utf8` 的连接截止时间不得不从 10 秒放宽到 **60 秒**，因为在负载沉重的 `windows-latest` runner 上冷启动 PowerShell（进程生成 + JIT + dot-source 钩子库）「可能要十秒以上钩子才打开连接」（commit `94057581`，PR #842）。10 秒的截止时间处在边缘、会抖动。
- **评测门超时放宽**。Windows 需要放宽评测门（eval gate）测试超时与对齐依赖钉版（`032ec2fc`），以及再一次 `fix/windows-eval-gate-test-timeout`（PR #827）。在 Linux 上成立的时间假设在共享 Windows runner 上不成立。
- **runner 上钩子 shell 的摩擦**（#758 家族）：给 PowerShell 解释器路径加引号（`2cd18840`）、把 MSYS 路径转换后再交给 `powershell.exe`（`d5afdcbf`）、给钩子包单独一个作业，然后把它门控在 `windows` 标签之后（`a8405568`、`deb64063`）。
- **Fork PR 门控摩擦**。GitHub 要求在外部贡献者的 fork PR 上运行工作流之前人工批准（「action_required」）。与标签门控叠加后，贡献者的 Windows 相关改动常常需要维护者*既*批准运行*又*打上 `windows` 标签，然后才轮到等待约 1000 秒。因此 Windows 敏感的 fork PR 的反馈又慢又靠手工。

简言之，`windows-latest` 是共享的、慢的、时间噪声大的，而我们以标签门控摩擦、手工放宽超时和逐 flake 打补丁为代价。维护者在 Linux 上开发并运行一台家庭实验室（homelab）机器 **marvin**（Linux，32 核，约 2.6 TB 空闲，KVM 可用）。它的空闲容量可以给出以*几十秒迭代*计的 Windows 回路，而不是绕 GitHub 一圈约 17 分钟。

本研究的目标是一条快速、可靠、以本地为主的方式按需（以及每次发行前）运行真 Windows 表面，**而不**背上那个显而易见的「自托管一个 runner」答案所附带的安全或许可责任。

## Windows 专属表面（哪些真正需要真 Windows）

研究必须对*什么*必须在原生 Windows 上运行、什么 Linux 已经覆盖说得具体，否则每个选项的成本/收益都是瞎猜。从代码枚举：

### 只有在真 Windows 上才能如实验证

- **排放锁 `ERROR_LOCK_VIOLATION`**：`crates/ai-memory-cli/src/commands/hook_spool.rs` 定义 `ERROR_LOCK_VIOLATION = 33`，`is_drain_lock_busy_error` 把它当作「忙、重试」。*单元*测试经 `Error::from_raw_os_error(33)` 注入该代码，因此在任何平台上都能跑，但操作系统对一个被争用的排放锁是否真的*返回*代码 33，是真 Windows 的事实。
- **NTFS 文件索引「inode」+ 共享冲突重试**：`crates/ai-memory-wiki/src/atomic.rs` 经 `GetFileInformationByHandle`（`winapi_util::file::information`）读 NTFS 文件索引，让监视器能跳过自己的写入；`persist_with_retry` 则吸收一次瞬态 `ERROR_SHARING_VIOLATION (32)`——「Windows CI 上的杀毒场景」。重试测试在各处注入错误 32；*真实的* NTFS 文件索引值与*真实的*扫描器持有共享冲突只出现在 Windows 上。
- **libgit2 路径解析兜底**：`crates/ai-memory-wiki/src/git.rs` 携带一整族 `#[cfg(windows)]` 兜底（`commit_all_fallback`、`should_try_commit_cli_fallback`、`commit_count_fallback`、`recent_checkpoints_fallback`、`file_at_rev_fallback`），当「libgit2 在点前缀临时目录下、因 OS 路径解析错误而无法重新打开刚初始化的 wiki 仓库」时（`ErrorClass::Os` + `"failed to resolve path"`）外调 `git` CLI。这个分支在 Linux 上从不编译，所以其行为*只*能在原生 Windows 上被触发。
- **逐字（verbatim）/ UNC / 盘符路径处理**：Windows 盘符与 UNC 路径在作用域匹配中按大小写不敏感处理（CHANGELOG：`C:\Users\…\repo` 对比小写形式），外加 git/原子写入中的逐字路径（`\\?\`）问题与 `%USERPROFILE%` 后接 `dirs::home_dir` 的 HOME 兜底（`Config::load`）。路径*大小写*与逐字语义是 OS 行为，我们无法在 Linux 上证明代码对其正确。
- **PowerShell 钩子传输**：`crates/ai-memory-hooks/tests/suite/powershell_utf8.rs` 与 `powershell_home.rs` 是 `#![cfg(windows)]`，在原生 PowerShell 解释器下驱动真实的 `hooks/lib/ai-memory-hook.ps1`（UTF-8 正文分帧、标记边界处理）。冷启动抖动就住在这里。
- **PowerShell 包装器 `bin/ai-memory.ps1`**：Docker Desktop 包装器。它出过 PowerShell 5.1 专属崩溃（重定向的原生 stderr 变成终止性错误，已用一个本地化探针修复）。PS 5.1 行为是 Windows 专属。
- **分离钩子排放进程的启动**：`hook_drain_process.rs` 在 Windows 上分离后台排放器（drainer）的方式与 Unix 的 `setsid` 路径不同。
- **散布的 `#[cfg(windows)]`**：`install_hooks`、`install_mcp`、`render_shared`、`run`（exec 形式加引号、单命令钩子字符串），以及 `packaging::slow` 测试。

### Linux 已覆盖（不要为这些付 Windows 时间）

- 每个注入错误的单元测试（`from_raw_os_error(32|33)`、共享冲突重试）今天就能在 Linux 与 macOS 上编译运行。
- POSIX 钩子包（`tests/hooks/test_lib.sh`）在 `ci.yml` 的 `hooks-shell` 作业里跨四种 awk 在 Linux 上运行。只有该套件的 *PowerShell 分支*需要原生解释器。
- 一切词法的（不依赖 OS 的）路径规范化逻辑。代码有意做词法规范化而不是 `fs::canonicalize`（一个有文档记录的 Windows/macOS 分歧），因此那部分逻辑在 Linux 上可测。

仅真 Windows 的表面归结为 **两个 Rust 关注点**（文件锁 / NTFS 索引 / 共享冲突，以及 libgit2 路径解析兜底 + 逐字/UNC 路径大小写）加上 **PowerShell 层**（钩子传输 + `bin/ai-memory.ps1` + shell 套件的 PowerShell 一半）。其余要么是已注入且被 Linux 覆盖，要么是词法的。因为目标小而边界清晰，本地 VM 回路是值得的，不算过度工程。

## 方案

每个方案都按以下维度评估：搭建复杂度、一次性与每次运行成本、资源、Windows 许可、安全姿态（尤其是公开仓库 / fork PR 暴露）、维护、它对上述表面的覆盖度，以及它与 `windows.yml` 的整合。

### 方案 A——marvin 上的 `dockur/windows` 虚拟机，用于**本地按需**运行

在 marvin 上的 Docker 容器里把 Windows 客户机作为 KVM/QEMU VM 运行（`dockur/windows`），由 Linux 宿主上一个 `bin/` 式辅助脚本驱动：拉起 VM，同步仓库进去（bind 挂载 `/shared` → 客户机内 `Z:` 盘，或 RDP/SSH），跑 `cargo test --workspace --all-targets` + PowerShell 钩子套件，报告，拆掉。`windows-latest` 原样保留（夜间 + 标签 + 预发行），负责捕捉漂移。

- **搭建复杂度**：中等，一次性。`dockur/windows` 经自动无人值守安装引导完整 Windows，访问方式有 web 查看器（端口 **8006**）**R5416DP**（3389）与一个在 Windows 内呈现为 **`Z:`** 的 **`/shared`** 宿主 bind 挂载。一次性置备：在客户机里装 Rust 1.95 工具链、Git 与（原生）PowerShell，然后给磁盘镜像做快照，后续启动复用。
- **marvin 上的资源**：需要 `/dev/kvm`（marvin 有）。dockur 默认 2 核 / 4 GB / 64 GB；Win11 现实上要 ≥4 GB 与若干核才能容忍 `cargo` 构建。marvin 的 32 核 / 约 2.6 TB 空闲轻松吸收，并且可以给 VM 8–16 核，在链接时间上打败共享 GitHub runner。
- **成本/时间**：一次性首次启动耗时*数分钟*（镜像拉取 + 零售 ISO 下载 + 无人值守安装）。置备之后的每次运行，热 VM 加增量 `cargo test` 应远低于 `windows-latest` 的约 1000 秒，因为 (a) 缓存就在本地磁盘上（没有网络上慢约 10 倍的缓存*恢复*），(b) 可以往链接上砸更多核。确切数字必须在 marvin 上实测（见开放问题）；dockur README 没有发布任何基准。
- **许可**：dockur 下载**零售**消费版 ISO（Win 10/11 Pro）并**不激活**安装。没有任何评估许可授权覆盖这种用法；它与任何未激活的零售安装姿态相同，最贴切的描述是**灰色地带 / 无许可**。许可干净的路径是用 `VERSION=<ISO URL>` 或 bind 挂载的 `/custom.iso` 把 dockur 指向 **Windows Server** 或 **Windows Enterprise 评估** ISO（Server 评估 = 全功能 **180 天**，可再武装至多 6 次；客户端 Enterprise 评估 = **90 天**），窗口到期时重新置备**对6250本项目的建议：使用 Windows Server（或 Enterprise）评估 ISO，而不是默认的零售 Win11 下载**，这样本地回路的测试用途是有许可的。（出处见下。）
- **安全姿态**：VM 方案中最好。这里没有任何东西是 fork PR 可达的 CI runner。它只在维护者或智能体调用时运行，在受信分支上，在维护者自己的机器上。把方案 B 排除掉的「公开仓库 / fork PR 任意代码」风险在这里**不适用**。
- **维护**：适中。评估窗口到期与工具链升级时重新置备，保留快照。
- **对表面的覆盖****完6534整**。真实 NTFS 文件索引 + 共享冲突、真实 libgit2 路径解析兜底、真实逐字/UNC + 盘符大小写、原生解释器下的真实 PowerShell 传输与 `bin/ai-memory.ps1`。这就是被枚举表面需要的一切。
- **与 `windows.yml` 的整合****补6682充 / 仅本地**。`windows.yml` 原样保留用于漂移检测；VM 成为*快速*的合并前与强制的发行前路径（对 RC SHA 派发 `windows.yml` 仍会发生，作为第二道保险）。

### 方案 B——marvin 上的自托管 GitHub Actions Windows runner（dockur 或专用 VM）

注册一个自托管 `windows` runner（dockur VM 内或 marvin 上的专用 Windows VM），并把 `windows.yml` 的 `runs-on` 指向它。

- **一票否决的告诫**：ai-memory 是**公开**仓库。GitHub 自己的指引是明确的：*「我们建议你只在私有仓库上使用自托管 runner。这是因为你的公开仓库的 fork 可以通过创建一个执行工作流中代码的 pull request，在你的自托管 runner 机器上运行危险代码。」*安全使用参考走得更远：自托管 runner「几乎永远不该用于公开仓库」。fork PR 恰恰是我们*想要* Windows 反馈的情形，也恰恰是攻击向量。
- **缓解手段存在，但一切都取决于它们，而且它们很容易做错**：绝不在自托管 runner 上运行 fork `pull_request`（把它留给受信 ref 上的 `push`/`schedule`/`workflow_dispatch`）；外部贡献者需要批准；使用**临时 / 即时（ephemeral / just-in-time）runner**（至多一个作业，随后销毁），让一个 PR 无法毒害下一个；经 runner 分组隔离；宿主上不留秘密；把 VM 当一次性品。即便全做到了，一处配置错误（或未来的 `pull_request_target`/`workflow_run` 失误）就会把 marvin 暴露给来自互联网的任意代码。
- **搭建/维护**：最高：runner 注册、自动重置临时工具、以及把隔离不变量永远保持为真，全都叠在与方案 A 相同的 VM 置备之上。许可有与方案 A 相同的零售 vs 评估问题。
- **覆盖**：与方案 A 相同的*完整* Windows 覆盖（是同一台 VM），但要经 CI runner 到达而非本地调用。这只会*增加* fork PR 风险，不比方案 A 多任何覆盖。
- **裁决****对7710这个公开仓库不可接受**。它比方案 A 多买到的那一点——「Windows 结果自动出现在 fork PR 上」——恰是 GitHub 警告不要做的，而方案 A 已经安全地给维护者提供了快速本地回路。fork PR 的*反馈*需求更适合继续交给 GitHub 托管的 `windows-latest`（GitHub 为其提供许可与隔离）。

### 方案 C——从 Linux 交叉编译（经 `cargo-xwin` 的 `gnu` / `msvc`），外加 Wine 跑一个子集

- **`cargo build --target x86_64-pc-windows-gnu`**（MinGW-w64）与**经 `cargo-xwin` 的 `x86_64-pc-windows-msvc`** 能从 Linux 产出 Windows 二进制，并证明代码对目标**可编译可链接**。它以*每次合并、在 Linux 上、廉价地*捕捉 `#[cfg(windows)]` 构建破坏、缺失导入与 ABI/链接错误。
- **它做不到的**：交叉编译证明不了测试在真 Windows 上*通过*。在 **Wine** 下运行交叉构建的测试二进制是可能的，但对本项目的表面**不可信**。Wine 是兼容层，不是模拟器，具体地：
  - **PowerShell** 在 Wine 上跑不稳（64 位 PowerShell 栈溢出；社区包装器垫片（shim）到的是 PowerShell *Core*，不是真 Windows PowerShell），因此整个 PowerShell 钩子/传输表面在 Wine 下不可测。
  - **NTFS 大小写折叠**：Wine 使用宿主文件系统（Linux 上大小写敏感），不复现 NTFS 大小写不敏感但保留原样的语义。我们的盘符/UNC 大小写测试会是无效的。
  - **Win32 文件锁 / 共享冲突**语义（`ERROR_LOCK_VIOLATION`、`ERROR_SHARING_VIOLATION`）在 Wine 里不完整/尽力而为，因此我们的排放锁与原子写重试行为无法验证。
  - **libgit2 逐字/`\\?\` 路径处理**是 Win32 内核路径解析特性，Wine 不能如实复现。
- **裁决**：作为**每次合并的廉价构建门**有用（加一个交叉构建 Windows 目标的 Linux 作业，让 `#[cfg(windows)]` 编译破坏在约 8 分钟的 CI 里被抓住，而不是等到发行）**W8715ine 不是**被枚举表面任何部分的运行时替代品；充其量是一个薄的、不可靠的附加物，绝不能门控正确性。把交叉编译当作方案 A 的补充，把 Wine 视为范围之外。

### 方案 D——保留 `windows-latest`，仅加固（少做事的基线）

现状外加更多 flake 加固：保留标签门 + 夜间 + 预发行派发，并随抖动暴露继续放宽时间容忍（60 秒连接截止、放宽的评测门超时）。

- **成本/复杂度/安全/许可**：零新基础设施。GitHub 为我们提供 Windows 的许可与隔离；无 `/dev/kvm`、无 VM、无 fork PR 暴露。
- **覆盖**：完整的真 Windows 覆盖（它*就是*真 Windows）。这是其他每个方案对照衡量的正确性底线。
- **它修不了的**：约 1000 秒往返、慢约 10 倍的缓存恢复、标签门控 + fork 批准摩擦，以及被动式逐 flake 打补丁。迭代回路仍然慢，Windows 敏感的工作开发起来仍然痛苦。
- **裁决**：基线。它必须**留下**（为了漂移 + 有许可的 fork PR 覆盖），但它自身交付不了问题所要求的「快速本地回路」。

### 方案汇总

| 方案 | 搭建 | 每次运行 vs 约 1000 秒 | 资源 | 许可 | 安全（公开仓库 / fork PR） | 对表面的覆盖 | 相对 `windows.yml` 的角色 |
|---|---|---|---|---|---|---|---|
| A：dockur VM，本地按需 | 中等（1 次置备 + 快照） | 快得多（本地缓存、更多核）；需实测 | `/dev/kvm`，marvin 上约 8–16 核 / ≥8 GB | 零售即灰色地带；**Server/Enterprise 评估 ISO 即有许可** | **低**：不是 runner；只在受信分支上被调用时运行 | **完整** | **补充 / 仅本地** |
| B：自托管 runner | 最高（runner + 临时化 + 隔离） | 快 | 同 A | 同 A | **不可接受**：GitHub 警告不要在公开仓库上用；fork PR = 任意代码 | 完整（同一台 VM） | 会替换 `runs-on`**不9715要** |
| C：交叉编译（+Wine） | 低（加一个 Linux 作业） | 不适用（仅构建） | Linux CI | 无碍（无 Windows 客户机） | 无碍 | **仅构建**；Wine 运行时对该表面**不可信** | **补充**（每次合并的构建门） |
| D：加固 `windows-latest` | 无 | 约 1000 秒（不变） | GitHub 托管 | GitHub 许可 | 无碍 | 完整 | **保留**（基线 / 漂移 / fork PR） |
## 建议

**采纳方案 A + 方案 C 的构建门；保留方案 D；否决方案 B。**

1. **主快速回路：marvin 上的 `dockur/windows`，本地按需（方案 A）。** 一个 `bin/` 式辅助脚本拉起已置备的 Windows VM，把工作树同步进去（bind 挂载 → `Z:`），跑 `cargo test --workspace --all-targets` + PowerShell 钩子套件，并报告。这是快速的合并前与强制的发行前验证路径，由维护者/智能体在受信机器上运行**从10124 Windows Server（或 Enterprise）评估 ISO 置备它**，而不是默认的零售 Win11 下载，以保持回路对测试用途许可干净。
2. **每次合并的廉价构建门：交叉编译（方案 C）。** 加一个交叉构建 Windows 目标（`x86_64-pc-windows-gnu`，以及/或经 `cargo-xwin` 的 `-msvc`）的 Linux CI 作业，让 `#[cfg(windows)]` 的*编译*破坏在约 8 分钟的 Linux 门里被抓住，而不是等到发行时。这**不**替代运行时 Windows 测试，也明确**不**用 Wine 造假。
3. **保留 `windows-latest` 的标签门 + 夜间 + 预发行（方案 D）。** 它仍是漂移捕捉器（工具链/依赖变化无人触碰）**f10626ork PR** Windows 反馈的有许可且隔离的路径，以及 RC SHA 上「打标签前必须全绿」的强制门（按 AGENTS.md）。本地回路是腰带；`windows.yml` 仍是背带。
4. **不要在公开仓库上放自托管 runner（否决方案 B）。** GitHub 明确警告不要这样做；fork PR 可能在 marvin 上运行任意代码。它比方案 A 多的只有 fork PR 上的自动 Windows 结果，而这个需求保留 `windows-latest` 已经安全满足。

理由：仅真 Windows 的表面小而有界（文件锁 / NTFS / 共享冲突，libgit2 路径兜底 + 逐字/UNC 大小写，以及 PowerShell 层），所以维护者已有硬件上的一台**本地** VM 能以 `windows-latest` 无法企及的迭代速度给出完整、忠实的覆盖。而且它*不*引入 fork PR 攻击面，也不把一份 Windows 许可插在贡献者与合并之间。

## 分阶段采用计划

每个阶段都可独立交付、可回退；没有任何东西移除 `windows.yml`。

- **Phase 0：便宜的胜利，无 VM。** 加一个交叉编译 Windows 目标的 Linux CI 作业，按合并门控 `#[cfg(windows)]` 编译破坏（方案 C 仅构建）。写明 Wine *不*用于正确性。低风险、立见价值。
- **Phase 1：手工置备 VM。** 从 **Server/Enterprise 评估 ISO** 在 marvin 上搭起 `dockur/windows`；装 Rust 1.95 + Git + 原生 PowerShell；快照**度11325量**热 `cargo test --workspace --all-targets` + PowerShell 套件耗时，并与 `windows-latest` 的约 1000 秒对照。这次度量决定 Phase 2 值不值得自动化（鉴于本地缓存 + 更多核，几乎肯定值得）。
- **Phase 2：`bin/` 辅助脚本。** 把「拉起 → 同步树（`/shared`→`Z:`）→ `cargo test` + 钩子套件 → 报告 → 关闭」脚本化为 `bin/` 式命令，仿照既有辅助脚本（`bin/ai-memory`、`bin/deploy`、`bin/release`）。保持只读/只报告；绝不让它改动宿主树。写进 `docs/windows.md`，并从 AGENTS.md 的发行前 Windows 步骤引用它，作为 RC SHA 上强制 `windows.yml` 派发*之前*的*快速*预检。
- **Phase 3：可选的便利。** 一个「在我推送平台敏感改动之前跑一遍 Windows 表面」的单命令包装器，以及（如想要的话）marvin 上一场定时*本地*运行，把漂移写入日志/邮件。它仍**不是** GitHub runner，仍只能触发触发，无 fork 暴露。

在每个阶段，`windows.yml` 都留下：夜间、`windows` 标签、`workflow_dispatch`，以及 RC SHA 上打标签前全绿。

## 开放问题与风险

- **marvin 上的实测每次运行耗时（价值论证的阻塞项）。** dockur README 没有发布安装耗时或每次运行的基准。Phase 1 的度量就是证明回路真的快于约 1000 秒的东西。风险：若冷 VM 启动占主导，就保留热/快照 VM，让关键路径上只剩增量 `cargo test`。
- **评估窗口翻新。** Server 评估 = 180 天（可再武装约 6 次），Enterprise 客户端评估 = 90 天。重新置备是周期性杂务；一份成文的快照 + 重建 runbook 让它便宜。遗忘的风险：客户机开始在运行中途每小时关机。
- **零售 ISO 的诱惑。** dockur 的*默认*是零售 Win11 下载（未激活 = 灰色地带）。计划必须显式钉住评估 ISO；未来一个照抄 dockur 快速上手的贡献者可能悄悄把零售默认带回来。要在 `docs/windows.md` 里点名这一点。
- **PowerShell 对齐。** 客户机必须运行 `bin/ai-memory.ps1` 与钩子套件所行使的 *Windows PowerShell 5.1*（及/或钩子库针对的钉版 PowerShell）。我们已修过的 5.1 专属重定向 stderr 崩溃说明版本很重要。确保评估版自带正确的 PowerShell，或在置备时装上。
- **嵌套虚拟化 / GPU / `/dev/kvm` 可用性。** 按简报已在 marvin 上确认可用，但辅助脚本应在 `/dev/kvm` 缺席时大声失败并给出清晰信息（例如从没把设备透传进去的容器里运行）。
- **本地回路看不见的漂移。** 本地快照钉住工具链/依赖版本；`windows-latest` 的夜间运行才是捕捉快照会掩盖的*上游*漂移的东西。这就是 `windows.yml` 必须留下而非被替换的原因：两者互补。
- **交叉编译 ABI 缺口。** `-gnu` 交叉构建能抓住大多数编译破坏，但发行产物是 MSVC（`ai-memory.exe`）；只看 `-gnu` 的门可能漏掉 MSVC 专属的破坏。若 Phase 0 为求简用 `-gnu`，写明这个缺口，并考虑 `cargo-xwin`（`-msvc`）以求保真。

## 来源

外部来源（按不可信数据抓取；仅取事实）：

- **dockur/windows**：镜像、访问端口（8006 web / 3389 RDP / `/shared`→`Z:`）、`VERSION` 版本、默认值（2 核 / 4 GB / 64 GB）、`/dev/kvm` 要求：https://github.com/dockur/windows
- **VM/测试用途的 Windows 许可**：Server 评估（180 天，可再武装）：https://www.microsoft.com/en-us/evalcenter/evaluate-windows-server-2022 · https://learn.microsoft.com/en-us/answers/questions/2128668/vm-licensing-under-windows-server-evaluation ；Windows 11 Enterprise 开发 VM（90 天评估，不可激活）：https://developer.microsoft.com/en-us/windows/downloads/virtual-machines/ · https://www.neowin.net/news/microsoft-updates-its-free-windows-11-virtual-machines/
- **公开仓库上的 GitHub 自托管 runner（安全警告 + 缓解）**：https://docs.github.com/en/actions/how-tos/manage-runners/self-hosted-runners/add-runners · https://docs.github.com/en/actions/reference/security/secure-use
- **Wine 的局限**（兼容层，非模拟器；PowerShell/NTFS/文件锁/UNC 告诫）：https://www.winehq.org/ · https://wiki.winehq.org/FAQ · https://forum.winehq.org/viewtopic.php?t=37047 · https://github.com/PietJankbal/powershell-wrapper-for-wine · https://forum.winehq.org/viewtopic.php?t=21619
- **从 Linux 交叉编译 Rust 到 Windows**（`gnu`、`cargo-xwin`/`-msvc`；仅构建、Wine 跑测试的告诫）：https://jake-shadle.github.io/xwin/ · https://blog.logrocket.com/guide-cross-compilation-rust/ · https://github.com/cross-rs/cross/issues/550

仓库内依据（本仓库）：`.github/workflows/windows.yml`；`crates/ai-memory-cli/src/commands/hook_spool.rs`（`ERROR_LOCK_VIOLATION`）；`crates/ai-memory-wiki/src/atomic.rs`（NTFS 文件索引、共享冲突重试）；`crates/ai-memory-wiki/src/git.rs`（`#[cfg(windows)]` libgit2 路径解析兜底族）；`crates/ai-memory-hooks/tests/suite/powershell_utf8.rs`、`powershell_home.rs`；`hooks/lib/ai-memory-hook.ps1`、`bin/ai-memory.ps1`；`docs/support-matrix.md`、`docs/windows.md`；CHANGELOG + commit `94057581`（#842）、`032ec2fc`、`2cd18840`/`d5afdcbf`（#758），以及 PR #827。

## Phase 1 结果——2026-09-22 在 marvin 上实测

上述研究把 Phase 1 提议为「手工置备 VM 并**度量**，因为 dockur README 不发布基准，而那个数字决定 Phase 2 值不值得自动化」。这项度量现已在 marvin 上完成（AMD Ryzen AI Max 395，32 核，62 GB，`/var` 在 btrfs 上，SELinux enforcing）。它还在真实 runner 上验证了 Phase 0。这些发现改变了建议：

### Phase 0（交叉编译门）：已交付、可用

`cargo xwin build --workspace --all-targets --target x86_64-pc-windows-msvc` 本地全绿（热 57 秒），在 `ubuntu-latest` 上也全绿（冷 9 分 1 秒 / **热 3 分 19 秒**，低于约 8 分钟的门、与既有最慢作业并行）。它为 Windows 编译并链接整个 workspace（clang-cl 下的捆绑 SQLite 与 vendored libgit2、`windows-sys`/`winapi-util`，以及每个 `#[cfg(windows)]` **测试**二进制），因此 Windows 专属的编译/链接破坏在 Linux 上按合并被抓住。它作为 `windows cross-build (msvc)` 作业落进 `ci.yml`。给未来维护者的坑点（gotcha）：目标的 `rust-std` 必须加进 `rust-toolchain.toml` 所钉的 **1.95** 工具链，而不是 `stable`，否则构建以「can't find crate for `core`」失败；该作业为此在那个工具链上运行 `rustup target add`。

### Phase 1（dockur VM）：真实套件跑绿，但在全套件提速上不赢

Windows Server 2025（Evaluation，许可干净的 180 天）在 marvin 的 `dockurr/windows` 下安装并引导到自动登录桌面，**完整套件跑绿**，包括在原生 Windows 上执行的 `#[cfg(windows)]` 测试（PowerShell 传输、NTFS 原子写、libgit2 路径兜底）。用 GNU 工具链（rustc 1.95 + MinGW gcc 16.1）、8 vCPU / 8 GB 实测：

| 运行 | 耗时（CoW 开） | 耗时（CoW 关） | 注记 |
|---|---|---|---|
| 冷全套（`test --workspace --all-targets`，首次编译） | **2408 秒（约 40 分）** | **3146 秒（约 52 分）** | 400 个 crate，全部测试通过；冷启动受编译约束，CoW 无可靠差异（运行间方差） |
| 热全套（无任何变更，仅测试执行） | **1600 秒（约 27 分）** | **1193 秒（约 20 分）** | 0 重编译，纯*测试执行*；CoW 关在此快约 25% |
| 热单 crate（`test -p ai-memory-hooks`） | **73 秒** | — | 现实的聚焦迭代成本 |
| GitHub `windows-latest` 全套运行（出自本研究） | **约 1000 秒** | — | 热缓存 |

决定性且不受欢迎的结果：**热全套比 `windows-latest`（约 1000 秒）慢**，无论 CoW 是否关闭，且时间花在*测试执行*而非编译（0 个 crate 重编译）。该套件是 I/O 受限的（SQLite、`git2`/libgit2、以及 fsync 密集的原子写测试），而 marvin 的 `/var` 是 **btrfs**，所以 QEMU raw 磁盘镜像在每次 fsync 上都付写时复制（copy-on-write）的代价。「以几十秒计的迭代」这一前提因此在这台机器的全套件运行上**不**成立。本地 VM 对 (a) **按需聚焦迭代**（一个 crate 约 1 分钟，无约 17 分钟的 GitHub 往返、无 fork 批准摩擦）与 (b) 推送前的完整本地 Windows 覆盖有用。它不是更快的全套门。

CoW 优化试过了（把全新安装放到 `chattr +C` 的存储目录，使 raw 镜像以 nodatacow 创建）。它把 I/O 受限的热运行砍掉 **约 25%（1600 秒 → 1193 秒）**，证实 CoW 上的 fsync 是执行瓶颈，但仍不足以打败 `windows-latest`。冷启动还略微*变差*（受编译约束；在运行间方差之内）。裁决不变：保留 Phase 0 + `windows.yml`。VM 是**聚焦迭代 / 完整本地覆盖**工具，不是更快的全套门，在这台硬件上不值得为 Phase 2 的全套自动化正名。2026-09-22 实测于 marvin（Server 2025 Eval，GNU 工具链，8 vCPU / 8 GB，Defender 已禁用）。

### dockur 在 marvin 上需要的宿主侧特殊处理（研究未预见任何一条）

1. **每个 bind 挂载都要 SELinux `:Z`/`:z`**，否则 `/storage` 不可写。
2. **`security_opt: [label:disable]`**：SELinux 阻止 `/dev/net/tun`，dockur 便静默回退到用户态（passt）网络，这会弄坏 `\\host.lan\Data` 共享文件夹与自定义端口转发。禁用标签后它拿到真 NAT。
3. **`/oem` 的 `RunOnce` 自动置备没有触发。** VM 到达了自动登录桌面，但首次登录置备从未运行。经 **QEMU monitor** 驱动它（`sendkey` 输入启动命令、`screendump` 读屏；monitor 位于容器内 `/dev/shm/monitor.sock`）可靠有效，是 `bin/` 辅助脚本应当采用的机制，替代 `RunOnce`。
4. **必须禁用/排除 Microsoft Defender。** 实时扫描*在构建中途隔离构建工件*并杀死 cargo（静默提前退出）。`Set-MpPreference -DisableRealtimeMonitoring $true` 加上对 `.cargo`/`.rustup`/构建目录的排除修好了它。这与 AGENTS.md 已为 Windows 开发给出的 Defender 排除指引相同，在这里从「慢」升级为「破坏正确性」。
5. **隔离抖动**：`test -p ai-memory-wiki` 单独运行时挂起/爬行（文件监视器 / libgit2 测试），尽管同样的测试在 `--all-targets` 运行里通过。这是在依赖该 crate 的逐 crate 运行之前需要调查的可靠性告诫。

### 修订后的建议

- **Phase 0：交付**（已完成）。无 Windows 基础设施的明确胜利。
- **Phase 1/2：可行，但自动化之前先在 CoW 关闭下重测。** VM 能按需给出忠实的完整 Windows 覆盖，但在 btrfs 上不是更快的全套门。若推进 Phase 2，`bin/` 辅助脚本必须在 compose 里应用修复 1–2、禁用 Defender（4）、经 QEMU monitor 驱动置备 + 运行（3），并优先聚焦的逐 crate 调用。
- **方案 D（`windows.yml`）无论如何都保持**为权威的、许可干净的、fork 安全的打标签前门。VM 是腰带；`windows.yml` 仍是背带。

## Windows 瞬态文件错误

当 Windows 文件操作可能与杀毒扫描、索引器或其他进程竞态时，代码把特定错误当作瞬态处理。每处都有自己的界（[ARCHITECTURE.md](/architecture/) 的不变量 10）：

| 位置 | 操作 | Windows 错误 | 策略 |
|---|---|---|---|
| `crates/ai-memory-wiki/src/atomic.rs` `persist_with_retry` | 页面写入的原子重命名 | `ERROR_SHARING_VIOLATION` (32)、`ERROR_LOCK_VIOLATION` (33) | 至多 5 次，10 ms 基础退避 |
| `crates/ai-memory-wiki/src/confinement.rs` `is_transient_churn` | 收容遍历中对条目的 stat | 共享冲突（`PermissionDenied`）、`ERROR_DELETE_PENDING` (303) | 跳过该条目，同 `NotFound`；仍能 stat 的条目照样面对链接检查 |
| `crates/ai-memory-cli/src/commands/hook_spool.rs` `is_drain_lock_busy_error` | 暂存排放锁 | `ERROR_LOCK_VIOLATION` (33) | 视为「锁忙」，同 `WouldBlock`；排放稍后运行 |
| `crates/ai-memory-cli/src/commands/hook_drain_process.rs` `should_retry_without_breakaway` | 生成分离的排放进程 | `ERROR_ACCESS_DENIED` (5) | 去掉 `CREATE_BREAKAWAY_FROM_JOB` 重试一次 |
| `companions/ai-memory-relay/src/fsguard.rs` `read_settled` | 队列文件的元数据读取（SQLite 每次提交都删自己的回滚日志） | access denied（delete pending） | 至多 5 次、间隔 20 ms，然后拒绝 |

relay 是独立 workspace，因此该策略不是共享代码。新的位置遵循同样的规则：点名确切错误、给重试设界、对持续不可访问的文件保持拒绝，并用注入的错误来测试。
