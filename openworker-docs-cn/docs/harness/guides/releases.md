# 版本与安装

npm 会安装 SDK 及其所需的配套原生运行时。

## 已发布的包

以下版本核实于 2026 年 11 月 13 日：

| 包 | 版本 | 用途 |
| --- | --- | --- |
| `@openworkerai/harness-sdk` | **0.1.0-beta.4** | TypeScript/Node 客户端 |
| 配套的平台运行时 | **0.1.0-beta.3** | Rust harness 可执行文件；由 npm 自动选择 |
| `@openworkerai/openworker-harness-builder` | **0.1.0-beta.7** | 应用构建技能安装器 |

使用 `npm install @openworkerai/harness-sdk` 安装，或在命令后追加 `@0.1.0-beta.4` 来锁定该版本。保持 npm 可选依赖处于启用状态，并把 lockfile 提交到仓库。支持 Node.js 20+；完整的 Desktop/Web 示例要求 **22.12+**。原生包覆盖 ARM64 与 x64 架构上的 macOS、Windows 以及 glibc Linux。Alpine/musl 不在支持目标之列。

客户端 beta.4 只更新了文档；可执行代码与声明均与 beta.3 一致。它的原生依赖仍是 beta.3。不要仅凭客户端版本就替换该二进制文件。设置了 `OPENWORKER_EXECUTABLE` 的应用必须提供与其所装客户端匹配的运行时。

Builder beta.7 面向 SDK beta.4。安装器会把其测试过的 SDK 版本记录在 `references/installation.json` 中。技能版本独立于 SDK 演进。先前的 `build-with-sdk-skills` 包和 `openworker-apps` 技能名均属遗留产物。请使用[当前的安装器](../../../skills/README.md)。

## 本次发布包含的内容

当前运行时包含原生用户附件、独立子智能体、attempt 感知的流式处理、提供商用量/缓存支持以及可选的录制功能。各 API 详见[附件](attachments.md)、[委派](subagents.md)、[流式](streaming.md)与[可观测性](observability.md)。远程服务也必须声明相应的能力。

应用工具镜像与会话级审查者指引各有自己的能力检查。这些指南会标明相关限制；GitHub `main` 分支上的功能未必在所有较旧的包或自定义宿主中都可用。

## 从源码构建 Rust

npm 发布物并非 crates.io 发布。Rust 请使用锁定版本的 Git 依赖。本版文档使用以下源码修订：

```toml
[dependencies]
openworker-sdk = { git = "https://github.com/andrewyng/openworker.git", rev = "4af48474" }
tokio = { version = "1", features = ["macros", "rt-multi-thread"] }
futures-util = "0.3"
anyhow = "1"
```

纯文本的进程内智能体不需要单独的 helper。若你选定的工具或执行模式需要 helper，请从同一修订构建它：

```sh
cargo build --manifest-path harness/Cargo.toml --locked --release \
  -p openworker-sdk --bin openworker-harness
```

请在锁定的检出（checkout）目录中运行该命令。需要时，可通过 harness builder 提供该产物的绝对路径。仓库中的 Rust 示例使用本地路径依赖；请保持 SDK 与 helper 的源码修订一致。

## 示例与源码链接

网站的源码抽屉中包含按本指南构建的示例快照。完整的 TypeScript 示例锁定已发布的 npm 包，并自动解析其运行时。GitHub 链接通常展示当前的开发源码；复现已发布的示例时，请使用锁定版本的检出或打包好的技能。

TypeScript 桌面打包时，请把运行时放在 ASAR 之外的应用资源中。请在目标操作系统上构建并测试，包括其签名要求。可运行的路线参见 [Desktop](desktop.md) 或 [Web](server.md)。

## 升级应用

1. 备份持久化状态。
2. 更新 SDK 并使用其选定的运行时；显式/自定义的可执行文件也要一并更新。
3. 在打开既有状态之前，先遵循[存储升级](upgrades.md)。
4. 对于服务，请排空（drain）并协调 API/worker 的升级。
5. 恢复一份已保存的对话，并检查应用所用的提供商、工具与文件。

协议协商并不意味着任意 SDK/宿主版本都可互换。使用穷举事件匹配的 Rust 用户可能需要处理新增的变体；`RunEvent::TextDelta` 承载 assistant 输出。参见[流式](streaming.md)。
