---
title: "测试"
description: "测试 GPUI 实体、模拟输入并复现失败。"
---

# 测试

无需打开桌面窗口，就能测试你的实体（Entity）和窗口行为。使用 GPUI 的测试套件（test harness）模拟输入、驱动异步工作，而不用等待真实时间。

## 编写 GPUI 测试 {#write-a-gpui-test}

在 `gpui` dev-dependency 上启用 `test-support` feature，并使用与应用相同的 GPUI 版本。然后用 [`#[gpui::test]`][test-macro] 标注一个测试。该宏为 `fn` 或 `async fn` 提供测试上下文（context），并注册一个可以用 `cargo test` 运行的标准 Rust 测试。

在仓库根目录运行 [testing 示例][testing-example]：

```sh
cargo test --manifest-path crates/gpui/Cargo.toml --example testing --features test-support
```

```rust
{{#include ../../../crates/gpui/examples/testing.rs:233:255}}
```

## 选择测试上下文 {#choose-a-test-context}

用 `TestAppContext` 测试不需要窗口的代码。在 `basic_testing` 中，`cx.new` 创建一个实体，`update` 修改它的状态，`read_with` 读取结果。该测试在第二次 update 中发出 `CounterEvent`。`Counter::new` 注册的订阅者会在 update 闭包返回之后、下一条断言之前，把计数改为 `999`。

用 `VisualTestContext` 测试窗口行为或渲染出的元素（Element）。在测试中打开窗口后，调用 `VisualTestContext::from_window(window.into(), cx)`。视觉上下文的 `update` 方法会同时给你 `&mut Window` 和 `&mut App`。

## 模拟输入 {#simulate-input}

`test_counter_in_window` 通过计数器渲染出的焦点句柄（focus handle）分发 `Increment`，并检查计数是否变为 `1`。这测试的是元素树中的动作（action）路由，不依赖按键绑定或指针坐标。

```rust
{{#include ../../../crates/gpui/examples/testing.rs:260:282}}
```

- 用 `simulate_click` 同时检验命中测试和点击处理器。
- 用 `simulate_keystrokes` 输入以空格分隔的按键，例如 `"enter escape"`，以此检验按键绑定和焦点。
- 用 `simulate_input` 向获得焦点的元素输入文本。

这些辅助方法在 GPUI 内部模拟输入。它们不会测试原生输入或屏幕阅读器集成。

## 运行排队的工作 {#run-queued-work}

在 `test_async_operations` 中，await `load` 会把计数设为 `100`。在 update 之后立即读取计数时，被 detach 的 `reload` 还没有运行。`cx.run_until_parked()` 会驱动就绪的工作，此后计数为 `150`。

```rust
{{#include ../../../crates/gpui/examples/testing.rs:287:308}}
```

如果测试因 `Parking forbidden` 失败，请检查是否有 future 在等待调度器无法驱动的工作，例如真实的网络 I/O。优先考虑用测试替身（test double）替换外部系统。用 `PENDING_TRACES=1` 重新运行，可以看到每个待处理任务的创建位置。

对于有意等待 GPUI 无法控制的工作的测试，请调用 `cx.executor().allow_parking()`。在 `test_allow_parking` 中，这让测试能够等待从 OS 线程发送过来的值。

## 使用执行器定时器 {#use-executor-timers}

用 `TestAppContext` 时调用 `cx.executor().timer(duration)`，用 `App` 时调用 `cx.background_executor().timer(duration)`，以此调度一个 GPUI 测试时钟可以驱动的定时器。在 `TestAppContext` 上调用 `cx.run_until_parked()` 启动就绪的任务而不推进时间，然后用 `cx.executor().advance_clock(duration)` 把时钟向前拨。

> **注意**：在可运行的工作耗尽后，`VisualTestContext::run_until_parked()` 可以推进到下一个 GPUI 定时器。在检查定时器边界时，请用 `TestAppContext` 把运行就绪工作与推进时间分开。

## 按种子复现失败 {#reproduce-a-failure-by-seed}

用多个种子运行测试，以检查不同的任务调度，以及宏提供的 `StdRng` 生成的不同值。测试套件默认用种子 `0` 运行一次。在示例中，`test_counter_random_operations` 在属性上设置 `iterations = 10`，并接收一个 `StdRng` 来决定递增还是递减。设置 `ITERATIONS` 即可在不修改测试的情况下扫过更多种子：

```sh
ITERATIONS=20 cargo test --manifest-path crates/gpui/Cargo.toml \
  --example testing --features test-support test_counter_random_operations
```

如果扫描报告 `failing seed: 7`，请用该种子和一次迭代重新运行同一个测试：

```sh
SEED=7 ITERATIONS=1 cargo test --manifest-path crates/gpui/Cargo.toml \
  --example testing --features test-support test_counter_random_operations -- --nocapture
```

在 PowerShell 中，先分别用 `$env:SEED = "7"` 和 `$env:ITERATIONS = "1"` 设置变量，再运行 Cargo 命令。

## 检查泄漏的实体 {#check-for-leaked-entities}

在要检查的工作之前，用 `App::leak_detector_snapshot` 拍一个快照，然后在其后调用 `App::assert_no_new_leaks`。从 `TestAppContext` 出发，通过 `cx.update` 访问它们：

```rust
let snapshot = cx.update(|cx| cx.leak_detector_snapshot());
// Open and close the view under test.
cx.update(|cx| cx.assert_no_new_leaks(&snapshot));
```

断言失败时会 panic，并列出快照之后创建的、仍持有强句柄的每个实体的类型。要检查单个实体，请在丢弃它的最后一个强句柄后调用 `weak_entity.assert_released()`。

泄漏跟踪会给每个实体句柄增加簿记开销，因此 `test-support` 没有把它编译进去。没有它时，`assert_no_new_leaks` 什么也不检查，`assert_released` 也无法列出存活句柄。请用 `leak-detection` feature 启用它，或在构建时设置 `GPUI_LEAK_DETECTION=1`：

```sh
GPUI_LEAK_DETECTION=1 cargo test -p your_app
```

再设置 `LEAK_BACKTRACE=1`，可以在 panic 消息中包含每个泄漏句柄创建时的回溯。

## 用生成的输入做属性测试 {#property-tests}

属性测试（property test）检查形如"对任意输入 X，Y 都成立"的断言。用 `#[gpui::property_test]` 代替 `#[gpui::test]`：GPUI 用 [proptest][proptest] 生成函数的参数，并用不同的值多次运行测试体。和 `#[gpui::test]` 一样，它在 `test-support` feature 下可用。

```rust
#[gpui::property_test]
fn take_respects_limit(#[strategy = 0..10usize] max: usize, text: String) {
    let truncated: String = text.chars().take(max).collect();
    assert!(truncated.chars().count() <= max);
}
```

每个参数使用其类型的 `Arbitrary` 实现，或你用 `#[strategy = ...]` 指定的策略。`&TestAppContext`、`&mut TestAppContext` 和 `BackgroundExecutor` 类型的参数与 `#[gpui::test]` 中的用法一致，因此属性测试也能驱动实体和窗口。

与接收一个 `StdRng` 相比，属性测试有两个优点：

- **收缩**（shrinking）。某个用例失败时，proptest 会搜索仍然失败的最简输入，并报告该输入。
- **测试更清晰**。输入在函数签名中声明，而不是在测试体内生成。

`#[gpui::property_test]` 会拒绝 `StdRng` 参数，因为在测试体内做出的随机选择无法收缩。如果所有输入都能预先给出生成方式，就用属性测试。当测试必须根据目前已构建的状态做出随机决策时，改用带 `StdRng` 的 `#[gpui::test]`。

GPUI 用 `SEED`（默认为 `0`）为 proptest 提供种子，并从同一来源取得任务调度器的种子。运行是可复现的：用相同的 `SEED` 重新运行会得到相同的输入和任务顺序，改变它则能探索不同的组合。其他 proptest 选项（例如 `config = ProptestConfig::with_cases(500)`）作为属性宏的参数传入。

[test-macro]: https://docs.rs/gpui/latest/gpui/attr.test.html
[testing-example]: https://github.com/zed-industries/gpui/blob/main/crates/gpui/examples/testing.rs
[proptest]: https://proptest-rs.github.io/proptest/intro.html
