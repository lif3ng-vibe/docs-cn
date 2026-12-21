---
title: 快速上手
description: 打开一个 GPUI 窗口，并将其改造成一个可交互的计数器。
---

# 快速上手

打开一个显示 “Hello, World!”（你好，世界！）的窗口，然后把这句问候语替换成一个可以点击按钮来修改的计数器。

## 1. 创建项目 {#create-a-project}

安装[你的操作系统所需的系统依赖](./installation.md#system-dependencies)，然后创建一个 Rust 项目：

```sh
cargo new my-app
cd my-app
```

## 2. 添加 GPUI {#add-gpui}

### 从 crates.io 安装 {#from-crates-io}

把这两个 crate 添加到 `my-app`：

```sh
cargo add gpui gpui_platform --features gpui_platform/font-kit,gpui_platform/wayland,gpui_platform/x11
```

`gpui` 提供 UI 类型。`gpui_platform` 把它们接入你的操作系统。`font-kit` 在 macOS 上渲染文本；`wayland` 和 `x11` 让应用能够在 Linux 上打开窗口。在 Windows 上，你可以让这三个 feature 全部保持启用。

### 从源码检出使用 {#from-source}

如果要改用本地的 GPUI 副本，把 `gpui` 的检出放在 `my-app` 旁边，并在 `my-app/Cargo.toml` 中使用路径依赖：

```toml
[dependencies]
gpui = { path = "../gpui/crates/gpui" }
gpui_platform = { path = "../gpui/crates/gpui_platform", features = ["font-kit", "wayland", "x11"] }
```

## 3. 编写 `main.rs` {#write-main}

把 `src/main.rs` 替换为下面的程序：

```rust
use gpui::{
    App, AppContext, Bounds, Context, IntoElement, ParentElement, QuitMode, Render, SharedString,
    Styled, TaskExt, Window, WindowBounds, WindowOptions, div, px, rgb, size,
};
use gpui_platform::application;

struct HelloWorld {
    text: SharedString,
}

impl Render for HelloWorld {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        div()
            .size_full()
            .flex()
            .justify_center()
            .items_center()
            .bg(rgb(0x505050))
            .border_1()
            .border_color(rgb(0x0000ff))
            .text_xl()
            .text_color(rgb(0xffffff))
            .child(format!("Hello, {}!", self.text))
    }
}

fn main() {
    application()
        .with_quit_mode(QuitMode::LastWindowClosed)
        .run(|cx: &mut App| {
            let bounds = Bounds::centered(None, size(px(500.0), px(500.0)), cx);
            cx.open_window(
                WindowOptions {
                    window_bounds: Some(WindowBounds::Windowed(bounds)),
                    ..Default::default()
                },
                |_, cx| {
                    cx.new(|_| HelloWorld {
                        text: "World".into(),
                    })
                },
            )
            .detach_and_log_err(cx);
            cx.activate(true);
        });
}
```

- `application()` 为你的平台创建一个 GPUI 应用。`run` 启动事件循环，并把一个 `App` 上下文交给你的启动闭包。
- `open_window` 开始打开窗口并返回一个任务。它的回调使用 `cx.new` 创建 `HelloWorld` 实体（Entity），作为根视图。`detach_and_log_err` 让任务自行完成，并在窗口无法打开时记录错误。
- `Render` 描述视图显示的内容。这里，`div()` 启动一个元素（Element），它会填满窗口，并把一个带样式的文本子元素居中放置。

此程序改编自 GPUI 的
[`hello_world.rs`](https://github.com/zed-industries/gpui/blob/main/crates/gpui/examples/hello_world.rs)
示例，用于独立的桌面应用。

## 4. 运行 {#run-it}

```sh
cargo run
```

窗口打开后，灰色背景上居中显示 “Hello, World!”。关闭窗口即可停止应用。如果窗口没有打开，请参阅[故障排除](./troubleshooting.md)。

![示例窗口在灰色背景上居中显示 “Hello, World!”。](./assets/quick-start.png)

## 5. 让它可交互 {#make-it-interactive}

把 `src/main.rs` 的全部内容替换为下面的程序，然后再次运行 `cargo run`：

```rust
use gpui::{
    App, AppContext, Bounds, Context, InteractiveElement, IntoElement, ParentElement, QuitMode,
    Render, StatefulInteractiveElement, Styled, TaskExt, Window, WindowBounds, WindowOptions, div,
    px, rgb, size,
};
use gpui_platform::application;

struct Counter {
    count: i32,
}

impl Render for Counter {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        div()
            .flex()
            .flex_col()
            .gap_4()
            .bg(rgb(0x1e1e2e))
            .size_full()
            .justify_center()
            .items_center()
            .child(
                div()
                    .text_3xl()
                    .text_color(rgb(0xcdd6f4))
                    .child(self.count.to_string()),
            )
            .child(
                div()
                    .flex()
                    .gap_2()
                    .child(
                        div()
                            .id("decrement")
                            .px_4()
                            .py_2()
                            .bg(rgb(0x313244))
                            .hover(|style| style.bg(rgb(0x45475a)))
                            .rounded_md()
                            .cursor_pointer()
                            .text_color(rgb(0xcdd6f4))
                            .on_click(cx.listener(|counter, _, _, cx| {
                                counter.count -= 1;
                                cx.notify();
                            }))
                            .child("−"),
                    )
                    .child(
                        div()
                            .id("increment")
                            .px_4()
                            .py_2()
                            .bg(rgb(0x313244))
                            .hover(|style| style.bg(rgb(0x45475a)))
                            .rounded_md()
                            .cursor_pointer()
                            .text_color(rgb(0xcdd6f4))
                            .on_click(cx.listener(|counter, _, _, cx| {
                                counter.count += 1;
                                cx.notify();
                            }))
                            .child("+"),
                    ),
            )
    }
}

fn main() {
    application()
        .with_quit_mode(QuitMode::LastWindowClosed)
        .run(|cx: &mut App| {
            let bounds = Bounds::centered(None, size(px(300.0), px(200.0)), cx);
            cx.open_window(
                WindowOptions {
                    window_bounds: Some(WindowBounds::Windowed(bounds)),
                    ..Default::default()
                },
                |_, cx| cx.new(|_| Counter { count: 0 }),
            )
            .detach_and_log_err(cx);
            cx.activate(true);
        });
}
```

点击 **+** 把计数从 `0` 改成 `1`，再点击 **−** 把它改回 `0`。

这个值在多次渲染之间得以保留，因为 `count` 属于 `Counter` 实体。每个按钮都有一个 ID，因此能够处理点击。`cx.listener` 让处理函数访问计数器，从而修改 `count` 并调用 `cx.notify()` 重绘视图。

此程序改编自
[`testing.rs`](https://github.com/zed-industries/gpui/blob/main/crates/gpui/examples/testing.rs)
中的点击计数器，去掉了其中的键盘快捷键、异步加载和测试设置。
