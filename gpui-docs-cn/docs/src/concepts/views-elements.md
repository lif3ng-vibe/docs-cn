---
title: "视图与元素"
description: "在 GPUI 元素树中构建、设置样式并处理输入。"
---

# 视图与元素

使用视图（view）根据帧与帧之间保留的状态绘制 UI。在 `render` 中，根据当前状态构建一棵元素树。GPUI 对这棵树进行布局和绘制，并把输入路由到对应的处理器。

## 用 `Render` 渲染视图 {#render-a-view}

[input 示例][input]绘制一个 `TextInput` 视图。它的 `render` 方法为输入框、它的输入处理器，以及绘制文本的自定义元素构建元素树。

```rust
{{#include ../../../crates/gpui/examples/input.rs:639:675}}
```

视图是一个类型实现了 `Render` 的 `Entity<T>`。它的 `render` 方法接收 `&mut self`、GPUI 正在绘制的窗口，以及该实体的 `Context<T>`。`TextInput` 把内容和选区保存在视图上。`TextElement` 通过 `cx.entity()` 获取句柄，以便在布局和绘制期间访问同一份状态。

## 用 `RenderOnce` 构建组件 {#render-once}

[data table 示例][data-table]为它渲染的每一行构建一个 `TableRow` 组件。每行接收一个索引和一段共享的引文。

```rust
{{#include ../../../crates/gpui/examples/data_table.rs:143:147}}
```

```rust
{{#include ../../../crates/gpui/examples/data_table.rs:239:256}}
```

在构建元素树的过程中构造的组件请使用 `RenderOnce`。它的 `render` 方法按值消费 `self`，接收的是 `&mut App` 而不是实体专属的上下文。请派生 `IntoElement`，这样你就能把组件直接传给 `.child(...)`，或者像这个表格那样从 `uniform_list` 的条目构建器中返回行。必须在渲染之后仍然保留的状态请存放在视图或其他实体中，并把组件需要的值作为字段传入。

## 为 `div` 设置样式并添加子元素 {#style-a-div}

`div()` 是一个通用容器。链式调用 `.flex()`、`.flex_row()`、`.px_2()` 这类 Tailwind 风格的方法来设置布局和间距。单个子元素用 `.child(...)`，例如 `TextInput` 对 `TextElement` 的用法；多个子元素用 `.children(...)`，例如 `TableRow` 对其单元格的用法。

要在条件为真时应用某项构建器改动，请使用 `.when(condition, ...)`；当改动需要一个可选值时，请使用 `.when_some(option, ...)`。

## 用 `cx.listener` 处理输入 {#handle-input}

输入处理器通常接收事件、`&mut Window` 和 `&mut App`。把它用 `cx.listener(...)` 包装起来，即可改为接收视图的 `&mut T` 和 `&mut Context<T>`，`TextInput` 的鼠标与动作处理器就是这样做的。要附加 `.on_click(...)` 处理器，先给 `div` 设置一个 `.id(...)`。当某次更新会影响 UI 时，请调用 `cx.notify()`。

## 何时编写自定义 `Element` {#custom-element}

先从内置元素和 `RenderOnce` 组件入手。当你需要以这些构建器不支持的方式控制布局、prepaint 或绘制时，再实现 [`Element`](https://docs.rs/gpui/latest/gpui/trait.Element.html)。`TextElement` 对输入框的文本进行整形（shape）和绘制，并绘制选区和光标。

[input]: https://github.com/zed-industries/gpui/blob/main/crates/gpui/examples/input.rs
[data-table]: https://github.com/zed-industries/gpui/blob/main/crates/gpui/examples/data_table.rs
