---
title: 焦点
description: 了解哪个元素接收键盘输入，以及如何移动焦点。
---

# 焦点

焦点（Focus）是 GPUI 跟踪用户正在与窗口哪一部分交互的方式。每个窗口至多有一个获得焦点的元素（element），GPUI 用它来决定在哪里处理平台输入：输入的文本、按键、按键绑定（key binding），以及由此产生的[动作](./actions.md)，都从获得焦点的元素开始。如果没有元素获得焦点，它们就从窗口的根元素开始。

正因如此，同一个按键绑定在不同位置可以有不同的含义。按下 Backspace 只会编辑你正在输入的那个文本框，而不是窗口里的每一个文本框，因为同一时刻只有一个文本框拥有焦点。

## 焦点句柄 {#focus-handles}

焦点句柄（focus handle）由 `FocusHandle` 表示，它描述一个焦点位置：一个稳定的标识，GPUI 用它作为焦点状态的参照。你在渲染元素时把句柄附加到元素上，聚焦句柄即可把焦点移过去，也可以向句柄询问它是否拥有焦点。克隆 `FocusHandle` 会得到指向同一焦点位置的另一个引用，因此父元素可以保留一个克隆，用来聚焦它的子元素。

构造需要焦点的类型时，用 `cx.focus_handle()` 创建一个句柄并保存在字段里。[input 示例][input]就为 `TextInput` 分配了自己的句柄：

```rust
let text_input = cx.new(|cx| TextInput {
    focus_handle: cx.focus_handle(),
    // ...other fields
});
```

然后在渲染时用 `.track_focus(&handle)` 把它附加到元素上。多个元素可以跟踪同一个句柄。点击其中任何一个都会聚焦该句柄，但动作只从其中一个元素开始：当前帧中最晚跟踪它的那个元素。

拥有焦点句柄的类型可以实现 `Focusable` trait，它会返回该句柄。当 `T` 实现了 `Focusable` 时，GPUI 也会为 `Entity<T>` 实现它，因此其他代码可以直接调用 `entity.focus_handle(cx)`，而无需了解该类型的字段。`cx.focus_view(&entity, window)` 和 `cx.focus_self(window)` 这类辅助方法都要求实现 `Focusable`：

```rust
{{#include ../../../crates/gpui/examples/input.rs:677:681}}
```

## 焦点路径 {#focus-path}

焦点路径（focus path）是从窗口根元素一路延伸到获得焦点的元素的元素链。GPUI 用它做两件事：

- **分派动作**。注册在路径中任何元素上的处理器都可以接收动作（action），如[动作与按键绑定](./actions.md#dispatch-order)所述。
- **匹配按键绑定**。带按键上下文（key context）的绑定，例如 `Some("Editor")`，只在路径中有元素用 `.key_context("Editor")` 设置了该上下文时才会生效。

不在焦点路径上的元素，例如获得焦点的元素的兄弟元素，不会接收从键盘分派来的动作。如果获得焦点的句柄没有附加到当前帧的任何元素上，例如视图（view）不再渲染它，分派就会从窗口的根元素开始。

## 移动焦点 {#move-focus}

焦点会在以下情况下改变：

- **你聚焦一个句柄**。调用 `window.focus(&handle, cx)` 或 `handle.focus(window, cx)`。[input 示例][input]在打开窗口后会聚焦文本输入框，因此你无需先点击就能直接输入。
- **用户点击可聚焦的元素**。点击跟踪了某个句柄的元素会聚焦该句柄。当多个可聚焦元素嵌套时，指针下最内层的那个元素获得焦点。
- **你移动到下一个或上一个 Tab 停靠点**（tab stop）。`window.focus_next(cx)` 和 `window.focus_prev(cx)` 在标记了 `.tab_stop(true)` 的句柄之间移动，顺序由 `.tab_index(...)` 决定。GPUI 不会替你绑定 Tab；请在你自己的 Tab 和 Shift-Tab 按键绑定中调用这些方法。
- **你让窗口失焦**。`window.blur(cx)` 会让窗口没有任何获得焦点的元素。

## 检查与观察焦点 {#check-focus}

在渲染或绘制期间，向句柄询问焦点状态，据此为元素设置样式：

- `handle.is_focused(window)`：该句柄的元素拥有焦点。
- `handle.contains_focused(window, cx)`：该元素或它的某个后代元素拥有焦点。
- `handle.within_focused(window, cx)`：该元素获得焦点，或位于获得焦点的元素内部。

[input 示例][input]只在 `focus_handle.is_focused(window)` 为真时才绘制它的光标。

要在焦点变化时作出响应，请在实体（Entity）的上下文上注册监听器。`cx.on_focus` 和 `cx.on_blur` 在这个句柄本身获得或失去焦点时触发。`cx.on_focus_in` 和 `cx.on_focus_out` 对它的后代元素也会触发。`cx.on_focus_lost` 在窗口中没有任何元素拥有焦点时触发，让你可以自行选择把焦点恢复到哪里。与其他监听器一样，每个方法都返回一个 [`Subscription`](./entities.md#observe-state-changes)。

[input]: https://github.com/zed-industries/gpui/blob/main/crates/gpui/examples/input.rs
