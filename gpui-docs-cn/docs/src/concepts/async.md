---
title: 异步与后台工作
description: 在 UI 线程之外运行工作，用结果更新视图，并控制任务的生命周期。
---

# 异步与后台工作

把阻塞 I/O 或耗时的计算放到后台执行器（executor）上运行，GPUI 就能继续绘制和处理输入。在前台任务（foreground task）中等待结果，然后更新视图。

[testing 示例][testing]用前台任务来设置并重新加载一个计数器。在仓库根目录运行：

```sh
cargo run --manifest-path crates/gpui/Cargo.toml --example testing
```

点击 **Load** 把计数设为 `100`，再点击 **Reload** 加上 `50`。这些任务通过修改计数来模拟加载，并不执行 I/O。

```rust
{{#include ../../../crates/gpui/examples/testing.rs:56:77}}
```

## 在前台任务中等待后台工作 {#await-background-work}

用 `cx.spawn(...)` 在 GPUI 用于渲染和访问实体（Entity）的同一条前台线程上运行任务。任务在 `.await` 处挂起时，其他工作可以继续进行。同步计算和阻塞 I/O 仍会阻塞这条线程。

与普通的 Rust future 不同，GPUI 任务一旦 spawn 就会开始运行。你无需 `.await` 或轮询返回的 `Task` 才能推进工作；只有需要结果时才去 await 它。你对 `Task` 的处理方式决定了这项工作可以运行多久，[保留或取消任务](#task-lifetime)一节对此有说明。

从 `Context<T>` spawn 时，闭包会收到 `this: WeakEntity<T>` 和 `cx: &mut AsyncApp`。弱引用句柄不会让实体保持存活。跨 `.await` 点应持有 `AsyncApp`，而不是借用 `App` 或 `Context<T>`。从 `App` spawn 时，你只会收到 `cx`。如果之后需要访问窗口，可在 `Context<T>` 上改用 `cx.spawn_in(window, ...)` 来获得一个 `AsyncWindowContext`。

在引入 `gpui::AppContext` 后，用 `cx.background_spawn(...)` 把工作放到后台执行器上运行。future 及其结果都必须是 `Send + 'static`，因此要传入自己持有的值，而不是 UI 借用。同一文件中的模拟网络测试把一个 client 克隆进后台任务，在不访问 UI 状态的情况下发送一个增量：

```rust
{{#include ../../../crates/gpui/examples/testing.rs:455:465}}
```

该任务发送一条消息后便已 detach。如果你需要的是它的结果，就在前台闭包中 await 这个后台任务，然后调用 `this.update(...)` 应用结果，并调用 `cx.notify()` 安排一次重绘。如果实体已不存在，这次弱引用更新会返回错误。

## 保留或取消任务 {#task-lifetime}

这些 spawn 方法返回一个 `Task<T>`，它是指向执行器已在运行的工作的句柄。await 它会得到结果；丢弃它会取消这项工作，但取消只在 `.await` 点生效：已在运行的代码会继续执行到任务下一次让出（yield），此后任务不再恢复。请选择让它存活多久：

- 当调用方需要知道任务已经完成、或需要它的结果时，await 该任务。异步测试会先 await `load(cx)`，再检查计数。
- 当持有它的实体应当控制其生命周期时，把它存进字段。替换该字段或丢弃实体，都会丢弃存储的任务。
- 当这项工作应当在没有存储句柄的情况下继续、而你又不需要其结果时，调用 `.detach()`。`reload(cx)` 在返回前就 detach 了自己的任务。对于 `Task<Result<T, E>>`，如果记录失败日志就够了，可导入 `gpui::TaskExt` 并调用 `.detach_and_log_err(cx)`。要在 UI 中展示失败，就处理错误并更新视图。

> **注意**：由于取消要等待 `.await`，后台任务中一段较长的同步计算即使在你丢弃任务之后也会运行完毕。取消也不会撤销任务已经产生的副作用。

## 用定时器等待 {#timers}

用 `cx.background_executor().timer(duration).await` 来等待而不阻塞，即使在前台线程上也是如此。避免在前台线程上使用 `std::thread::sleep`：GPUI 在它等待期间无法处理输入或绘制。关于用测试时钟驱动同一个定时器，参见[测试中的执行器定时器](./testing.md#use-executor-timers)。

[testing]: https://github.com/zed-industries/gpui/blob/main/crates/gpui/examples/testing.rs
