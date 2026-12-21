---
title: "动作与按键绑定"
description: "理解动作（action），将按键绑定到动作，并控制 GPUI 如何把动作路由到处理器。"
---

# 动作与按键绑定

动作（action）是一个有名字的命令，例如 `editor::Save` 或 `text_input::Backspace`，由一个 Rust 类型表示。动作把_用户想要什么_与_如何提出_以及_由谁处理_分离开来：

- **按键绑定**（key binding）把一次按键输入（keystroke）映射到一个动作。同一个动作也可以来自菜单、命令面板或你自己的代码。
- 元素上的**处理器**（handler）决定这个动作做什么。不同元素上的处理器可以用不同的方式响应同一个动作。
- **焦点**（focus）决定哪些处理器有资格响应。GPUI 沿[焦点路径](./focus.md#focus-path)路由动作，因此 Backspace 只编辑你正在输入的文本字段，而不是窗口里的所有文本字段。

由于动作有名字，还可以从 JSON 按键映射（keymap）加载按键绑定，而无需改动你的 Rust 代码。如果还没有读过，请先阅读[焦点](./focus.md)；本章内容以它为基础。

[input 示例][input]将 Backspace 和其他编辑按键绑定到由 `TextInput` 处理的动作。在仓库根目录下运行：

```sh
cargo run --manifest-path crates/gpui/Cargo.toml --example input
```

## 定义动作 {#define-actions}

```rust
{{#include ../../../crates/gpui/examples/input.rs:19:37}}
```

`actions!` 宏声明不携带数据的动作。它会为每个名字生成一个单元 struct（unit struct），例如 `Backspace`，并在你传入的命名空间下注册它，这里是 `text_input::Backspace`。命名空间让应用中不同部分里同名的动作互不混淆。

`actions!` 只创建单元 struct。如果动作需要携带数据，请自己定义这个 struct，并派生（derive）`Action`：

```rust
#[derive(Clone, PartialEq, serde::Deserialize, schemars::JsonSchema, Action)]
#[action(namespace = editor)]
pub struct SelectNext {
    pub replace_newest: bool,
}
```

派生 `Action` 需要 `Clone` 和 `PartialEq`。带字段的动作还需要 `serde::Deserialize` 和 `schemars::JsonSchema`，这样 JSON 按键映射才能提供它的数据，例如 `["editor::SelectNext", { "replace_newest": true }]`。如果这个动作只能从 Rust 使用才有意义，可以加上 `#[action(no_json)]` 来去掉这些要求；你仍然可以用 `KeyBinding::new` 为它绑定按键。

## 处理动作 {#handle-actions}

```rust
{{#include ../../../crates/gpui/examples/input.rs:639:675}}
```

用 `.on_action(...)` 在元素上注册处理器。闭包中动作参数的类型决定它处理哪个动作：`Self::backspace` 接收 `&Backspace`，因此它处理 `text_input::Backspace`。把处理器包在 `cx.listener(...)` 里，让它能可变地访问视图及其 `Context<T>`。

只有当元素位于焦点路径上时，处理器才会接收由按键触发的动作。这就是同一个元素还调用 `.track_focus(...)` 的原因：一旦文本输入框获得焦点，它的处理器就有资格响应。

无论焦点在哪里都要处理某个动作时，请在 `App` 上用 `cx.on_action(...)` 注册它。这些全局处理器只在焦点路径上没有任何元素处理该动作时才会运行，因此非常适合 Quit 这类作用于整个应用的命令。

## 绑定按键 {#bind-keys}

```rust
{{#include ../../../crates/gpui/examples/input.rs:757:771}}
```

在 `App` 上调用 `cx.bind_keys(...)` 来添加按键绑定。每个 `KeyBinding::new(...)` 接收：

1. 一个按键输入，例如 `"cmd-a"`；或以空格分隔的按键序列，例如 `"cmd-k cmd-s"`。
2. 要分发的动作值。
3. 可选的按键上下文判定条件。`None` 表示该绑定在焦点所在的任何位置都生效。

按键绑定只会产生动作。如果焦点路径上没有元素处理该动作，也没有全局处理器，那么按下这个按键不会有任何效果。

### 按键上下文 {#key-contexts}

按键上下文（key context）把绑定限制到 UI 的一部分。用 `.key_context("Counter")` 在元素上设置它，然后用 `Some("Counter")` 绑定。只有当带有该上下文的元素位于焦点路径上时，绑定才会匹配。[testing 示例][testing]对它的方向键就采用了这种做法。

按键上下文让同一次按键输入在不同地方有不同含义：Enter 可以在表单中提交，也可以在编辑器中插入换行。设置按键上下文不会让元素获得焦点，也不会注册处理器。

## 理解分发顺序 {#dispatch-order}

### 哪个绑定生效 {#binding-precedence}

当多个按键绑定匹配同一次按键输入时，GPUI 优先选择按键上下文在焦点路径上位置最深的那个。没有上下文的绑定视为在最深层匹配。在深度相同的绑定中，后添加的生效，用户按键映射正是以此覆盖默认值。

GPUI 分发胜出绑定的动作。如果没有处理器处理它，GPUI 会尝试下一个匹配的绑定。当一次按键输入可能是更长序列的开头时，GPUI 会短暂等待下一次按键输入再做决定。

### 捕获与冒泡 {#capture-and-bubble}

GPUI 沿焦点路径分两个阶段传递动作：

1. **捕获**（Capture）：从窗口根节点向下到获得焦点的元素。用 `.capture_action(...)` 注册这些处理器。当父元素需要先于子元素看到或拦截某个动作时，使用捕获阶段。
2. **冒泡**（Bubble）：从获得焦点的元素向上回到根节点。用 `.on_action(...)` 注册这些处理器。大多数处理器使用这一阶段，因此最具体的元素最先获得响应机会。

这两个阶段的默认行为相反：

| 阶段 | 注册方式 | 处理器运行后 | 改变默认行为 |
| ---- | ----------------- | ------------ | ---------------------------- |
| 捕获 | `.capture_action` | 继续分发 | 调用 `cx.stop_propagation()` |
| 冒泡 | `.on_action` | 停止分发 | 调用 `cx.propagate()` |

捕获处理器通常只观察动作而不认领它。冒泡处理器通常_就是_处理器本身，因此动作会在那里停止，除非它调用 `cx.propagate()`。用 `cx.on_action` 注册的全局处理器会在冒泡阶段到达根节点之后运行。

## 从代码分发动作 {#dispatch-from-code}

要像用户按下按键那样分发动作，请调用 `window.dispatch_action(Backspace.boxed_clone(), cx)`。GPUI 会记录调用时哪个元素拥有焦点，并在当前更新结束后从该元素分发动作。要把动作发给特定元素，请在该元素的 `FocusHandle` 上调用 `handle.dispatch_action(&action, window, cx)`。这会从该元素开始分发，而不会移动焦点。[窗口测试](./testing.md#simulate-input)就用它向计数器发送 `Increment`。

这两种方法都不会查找按键绑定，因此按键上下文不生效。

[input]: https://github.com/zed-industries/gpui/blob/main/crates/gpui/examples/input.rs
[testing]: https://github.com/zed-industries/gpui/blob/main/crates/gpui/examples/testing.rs
