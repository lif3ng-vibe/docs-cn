---
title: "发布与维护 ai-memory"
description: "`AGENTS.md` 背后的维护者规则：分支、发布门禁、发布后步骤、pull request 评审与竞品研究。"
source: "https://github.com/akitaonrails/ai-memory/blob/main/docs/releasing.md"
---

[`AGENTS.md`](https://github.com/akitaonrails/ai-memory/blob/main/AGENTS.md) 背后的维护者规则：分支、发布门禁（release gates）、发布后步骤、pull request 评审与竞品研究。在你发布一个版本、重定基线或正向合并一个分支、评审一个 pull request，或编辑一条竞品声明之前，先读这里。

版本号提升与发布 tag 永远需要用户的显式批准。

## 版本化与分支

- **语义化版本**：patch = 修复；minor = 增量（新 CLI 子命令、MCP 工具、配置键、新的智能体外壳（harness）或 LLM 提供方）；major = 破坏性变更（无迁移的磁盘格式、被移除的子命令、破坏性的 MCP schema 变更、大幅重写）。
- **发布节奏与顺序**。按 semver 影响把工单分批，尽快把修复作为 patch 发布出货——绝不让一个 bug 修复等待未发布的特性工作。`[Unreleased]` 节预示着提升级别：只有 `### Fixed` → patch；出现任何 `### Added` → minor；任何破坏性内容 → major。在分诊（triage）时用 `breaking-change` 标签与版本里程碑给新进工作归类。
- **分支模型**。`main` 是 patch 线：它只接受修复与文档（`[Unreleased]` 里只有 `### Fixed`），patch tag 从它切出。增量工作以常设的 `release/X.Y` 分支为目标，面向下一个 minor 或 major（当前是 `release/3.9`）。每次修复落地后把 `main` 正向合并（forward-merge）进该分支，保持 `main` 始终是它的祖先，绝不反向；patch 发布出货时，把该分支的 `[Unreleased]` 重建为只含它自己的条目，使已发布的各节与 `main` 保持一致。修复先落在 `main` 上。要出货 minor，就把 `release/X.Y` 合并进 `main`，在该 SHA 上运行发布门禁并从 `main` 打 tag；此后旧的 `release/X.Y` 进入休眠。只存在于 `release/X.Y` 上的代码的修复以该分支为目标。
- **CHANGELOG 轮转**。`CHANGELOG.md` 保存当前 major 线；新 major 出货时，`bin/release` 把前一个 major 的各节与比较链接移到 `docs/changelog/<major>.x.md`（`scripts/changelog_sections.py archive`）。归档后的各节保持冻结，frozen 检查两处都会读。

## 发布之前

- **CI 节奏：每次合并跑快速档，发布前跑全矩阵**。每一次实现合并都以快速 Linux job 作门禁（外加其路径过滤器触发的那些 Windows job；见 [CI 工作流](/development/#shell-检查与-ci-工作流)）。完整的 macOS/Windows 腿（legs）在 `full-ci` PR 标签、nightly（windows）或手动触发（dispatch）时运行。`ci.yml` 不在向 `release/*` 的推送上运行：直接推到那里之后，要在那个 SHA 上手动触发 `ci`（若平台路径有变更，再加 `windows`）。运行全矩阵是**发布前一刻的强制要求**：在确切的发布候选 SHA 上触发 `ci`（macOS 腿）与 `windows`，等它变绿之后才打 tag。Nix 遵循同一规则：Darwin nix 构建与提权的 NixOS 容器冒烟测试需要 `nix` / `full-ci`、排期或手动触发（不是每一次 `Cargo.lock` 提升都要跑）。绝不给一个缺少绿色全矩阵的 SHA 打发布 tag。
- **每次发布前核对最新的 ai-jail 发布**。`ai-memory run` 在 ai-jail 下重新执行（re-exec）各智能体外壳并传递其旗标，因此新版 ai-jail 可能新增、改名或改变某个旗标的行为。打 tag 之前，把最新发布（`gh release list -R akitaonrails/ai-jail`，以及从中取得的 `ai-jail --help`）与 ai-memory 建模的内容对比：`crates/ai-memory-workstream/src/jail.rs` 里的 `JAIL_TOGGLES`、`RESERVED_JAIL_FLAGS` 与 `build_ai_jail_invocation`；`jail_contract.rs` 里的包装器契约（`ai-jail capabilities --json`、`--harness` 名称、ai-jail 按外壳转发哪些提供方密钥，以及 `status --json` 的阻断码；`tests/suite/yolo_ai_jail.rs` 里的真实二进制测试针对已安装的那个运行）；清单笔记；以及 `docs/design-yolo-safety-ai-jail.md`。找出值得提供的新旗标、已变更的默认值或语义（2.15 的 `--github` 还共享 keyring token），以及 ai-memory 所传递、却已变更或被移除的旗标。在同一次发布里调整集成，或在发布说明里写明核对过的 ai-jail 版本、以及无需改动任何东西。
- **触及检索的发布要在最终发布候选上重跑一次检索基准，并与上一次发布比较**。空闲主机上一次完整运行约需半小时（FTS 约一分钟，本地嵌入 22–30 分钟，几乎全部是受 CPU 限制的嵌入摄取），与构建共享 CPU 时则要数小时，因此它单独运行，绝不试探性运行：
  - *仅当需要时*。先把范围与上一个 tag 做 diff，看检索代码是否有变（存储读取与排序、hook 捕获到观察（observation）的路径、页面由之构建的整编（consolidation）输出、嵌入、`evals/` 框架（harness））。若其中毫无变化，就沿用上一次已发布的数字，并在发布说明里说明，以该 diff 为证据。
  - *一次，代码冻结之后*。在最终发布候选树上运行一次，时机在包括审计修复在内的最后一次代码变更之后；此后的仅文档或仅版本号提交不会使其失效。绝不在中间分支或 pull request 头上运行。
  - *运行什么、比较什么*。LongMemEval-S 框架（harness）（`evals/`，见 `docs/benchmarks/README.md`）在全部 470 个问题上运行零 LLM FTS 与默认本地嵌入两档，旗标与上一次已发布运行相同。与上一次发布已发布的报告逐片（不只是总分）比较准确率（`hit@k`、`recall@k`）、延迟（query p50/p95）、上下文 token（原始与前五）与摄取吞吐，并为每个实质变化说明它是 CHANGELOG 声明的有意取舍还是可能的回归。运行间噪声约为总分 ±0.005、小片 ±0.02–0.03。
  - *已发布的本地数字来自冷运行*。用 `--no-embedding-cache` 运行发布候选的本地档。缓存运行复用的是某一次更早冷运行的文档向量，其摄取吞吐与查询延迟度量的是缓存，其键名指向的是模型而非嵌入代码。缓存运行用于迭代：重跑有移动的问题，或在没有冷运行方差的情况下比较两个构建（`docs/benchmarks/README.md`）。
  - *下降不阻塞发布*。在 `docs/benchmarks/` 里发布诚实的数字，让 `docs/comparison.md` 与 `docs/competitive-parity.md` 保持同步，并为下一次发布开一个 issue，附上切片差值、运行目录与可疑提交，在那里决定它是回归、噪声还是合理的取舍。触及检索的发布仍应力图改善这些数字。

## 发布之后

- **每次发布都要更新 Homebrew tap——不要忘记它**。`release.yml` 发布 GitHub release 及其逐目标 tarball 之后，更新 `~/Projects/homebrew-tap/Formula/ai-memory.rb`：提升 `version`，把每个平台的 `sha256` 设为该 release 已发布的 `ai-memory-<target>.tar.gz.sha256` 资产里的值（`macos-aarch64`、`macos-x86_64`、`linux-aarch64`、`linux-x86_64`），然后提交（`ai-memory X.Y.Z`）并推送 tap。推送之前核对每个 `sha256` 与已发布资产一致——错误的哈希会让所有人的 `brew install` 失败。这是一项强制的、周期性的发布后步骤（它已被反复遗忘过）；不要指望贡献者给 tap 提的 PR 会替你记起它。
- **每次发布后检查 Scoop bucket**。`release.yml` 的 `scoop` job 会把 `bucket/ai-memory.json` 推到 `akitaonrails/scoop-bucket`，但当 `SCOOP_BUCKET_TOKEN` 缺失或无法推送时，它只警告并跳过。发布之后，确认该 job 变绿，且 bucket 清单写明新版本与 `ai-memory-windows-x86_64.zip.sha256` 里的那个哈希。
- **每次发布后回收构建存储——运行 `cargo clean`**。多 worktree、多 target 目录的发布流程（集成 worktree、逐智能体 worktree、各自独立的 `CARGO_TARGET_DIR`）会留下许多过期的 100–180 MB 测试二进制，并曾把磁盘耗尽（见 [平台注意](/development/#平台注意) 下的 `target/` 膨胀笔记）。一旦发布打了 tag、其工件已发布，就运行 `cargo clean`（并在你创建的每个发布 worktree / 额外 target 目录里跑 `cargo clean`，然后移除已完工的 `git worktree`）。这是强制的发布后清理步骤，不是可有可无的家务——把它当作上面的 tap 提升一样对待。正常开发期间，[平台注意](/development/#平台注意)下描述的每周 `cargo clean` 与 `cargo clean-all --keep-days 7` 是更轻量的等价做法。

## pull request 评审

- **PR 评审**：审计每个 PR（优点、缺点、建议的修复），并亲自把已批准的工单推进到底：以维护者提交解决软阻塞（rebase 或基线重定、缺失的测试/文档/CHANGELOG、小修复与容易的决定）；只对无法解决的硬阻塞去问作者。维护者批准一批之后，每个变绿的任务一完成就推到其分支。版本号提升与 tag 永远需要显式批准。

## 竞品研究

- **竞品研究让对比文档保持同步——绝不让它们过期**。任何新的竞品研究轮次，或对既有研究的更正，都必须在*同一次*变更里把发现落进对比文档，而不只是落进一篇研究笔记：在发现适用的地方更新 `docs/comparison.md`（公开阵营表 + 定位 + 「从 …… 迁来」迁移注意）、`docs/research-2026-landscape.md`（§3 阵营条目 + §6 来源，按无独立文档惯例追加），以及 `docs/competitive-parity.md`（迁移判定 + 「我们是否抄了却没有改进？」审计）。竞品被重新归类或一条声明被更正时，要同时修正阵营表*与*重复该声明的每一条逐工具声明——一个基准数字、一句「不是 file-first」、一个阵营标签。这是一个反复出现的失败：2026 年 9 月的 parity 审计发现 Supermemory 被错标为事实抽取器、agentmemory 的 `0.967` 被归到错误的基准、basic-memory 已出货的重排/Teams 未被记录。把 `comparison.md`（这份承诺*公平*的文档）里的一条过期声明当作缺陷，而不是锦上添花之物。
