---
title: Web
description: 在浏览器中运行 GPUI 示例，并托管多线程 WebAssembly 构建。
---

# Web

GPUI 应用以 WebAssembly 形式在浏览器中运行。请使用支持 WebGPU 或 WebGL2 的浏览器。

## 运行示例画廊 {#run-the-gallery}

安装 [rustup](https://rustup.rs/) 和 [Trunk](https://trunk-rs.github.io/trunk/)，然后在 GPUI 仓库根目录运行以下命令：

```sh
script/sync-lockfile crates/gpui_platform_web/examples/hello_web
cd crates/gpui_platform_web/examples/hello_web
trunk serve
```

示例画廊是一个独立的 Cargo 工作区。`script/sync-lockfile` 会把仓库 `Cargo.lock` 中锁定的依赖版本同步给它。

打开[本地画廊](http://localhost:8080/)并选择 **Hello world**。编辑示例源码后，Trunk 会重新构建该示例并刷新页面。

## 托管多线程构建 {#serve-a-multithreaded-build}

画廊的 worker 通过 `SharedArrayBuffer` 共享 WebAssembly 内存。为此，浏览器要求安全上下文（secure context）和跨源隔离（cross-origin isolation）。Trunk 在 localhost 上会自动设置所需的响应头。自行托管画廊时，请通过 HTTPS 提供服务，并配置服务器发送以下响应头：

```text
Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Embedder-Policy: require-corp
```

如果 worker 未能启动，请在浏览器控制台中检查 `window.crossOriginIsolated`，其值应为 `true`。如果不是，请先检查页面的响应头，再调试 Rust 代码。
