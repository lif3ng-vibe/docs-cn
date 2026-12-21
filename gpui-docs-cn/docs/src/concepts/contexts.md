---
title: "上下文"
description: "选择访问 GPUI 状态与应用服务所需的上下文。"
---

# 上下文

在回调中使用 `cx` 参数访问实体（Entity）与应用服务。如果回调要用到窗口，通常还会连同 `cx` 一起收到 `window`。

## `App` {#app}

`App` 是根上下文（context），用它创建实体、打开窗口、注册按键绑定（key binding），或访问应用全局状态与服务。传给 `Application::run` 的回调接收 `&mut App`。

## `Context<T>` {#entity-context}

用 `Context<T>` 为实体通知观察者（observer）、发射事件（event）或注册监听器。当你构建或更新 `T` 类型的实体，或渲染该类型的视图（view）时，会收到 `&mut Context<T>`。

不需要实体专属上下文时，在函数签名中使用 `&App` 或 `&mut App`。`Context<T>` 可解引用为 `App`，因此配合相应的借用形式，你可以把它传给其中任意一种签名。

## `Window` {#window}

用 `Window` 访问窗口的焦点（focus）与输入状态。`Window` 不是上下文。如果函数还需要应用状态，请单独传入 `cx`，并把 `window` 放在前面，以匹配 GPUI 的回调签名。之后需要访问该窗口时，用 `cx` 调用 `WindowHandle::update`。

## `AsyncApp` 与 `AsyncWindowContext` {#async-contexts}

用 `cx.spawn` 在异步闭包中拿到 `&mut AsyncApp`。如果任务还需要当前窗口，请在 `Context<T>` 上调用 `cx.spawn_in(window, ...)`，拿到 `&mut AsyncWindowContext`。

两种异步上下文都可以跨 `.await` 点持有。需要 `App` 或 `Window` 时，在简短的同步回调里借用它们。请处理窗口操作的错误：你的任务等待期间，窗口可能关闭。

## 选择上下文 {#choose-a-context}

| 上下文或参数               | 获取位置                                          | 能做什么                   |
| -------------------- | --------------------------------------------- | ---------------------- |
| `App`                | 应用启动与应用级回调                                    | 打开窗口、读取并更新实体、访问应用全局状态  |
| `Context<T>`         | 实体的构建、更新与渲染                                   | 访问 `App`、通知观察者、发射事件    |
| `Window`             | 渲染、输入回调与窗口更新                                  | 访问窗口状态并管理焦点            |
| `AsyncApp`           | `cx.spawn`                                    | 在 `.await` 之后回到应用状态    |
| `AsyncWindowContext` | 在 `Context<T>` 上调用 `cx.spawn_in(window, ...)` | 在 `.await` 之后回到应用与窗口状态 |

## 使用内层的 `cx` {#use-the-inner-cx}

调用 `entity.update(cx, |state, cx| ...)` 或 `window_handle.update(cx, |view, window, cx| ...)` 时，请使用传入闭包的那个 `cx`。外层的 `cx` 已被该 update 调用借用。把两个参数都命名为 `cx`，Rust 的变量遮蔽（shadowing）会让方法调用指向当前上下文。

在[input 示例][input]中，`window` 起初是 `WindowHandle`。进入回调后，`window` 是被借用的 `Window`，而 `cx` 是根视图的 `Context<InputExample>`：

```rust
{{#include ../../../crates/gpui/examples/input.rs:817:820}}
```

[input]: https://github.com/zed-industries/gpui/blob/main/crates/gpui/examples/input.rs
