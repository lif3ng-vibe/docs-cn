# GPUI 基础 {#gpui-basics}

GPUI 是一个用 GPU 自己绘制界面的 Rust UI 框架，而不是内嵌浏览器，也不是使用平台原生控件。
它在 macOS 上使用 Metal，在 Windows 上使用 DirectX 11，在 Linux 上使用 wgpu；Linux 的窗口管理由 X11 或 Wayland 处理。

## 视图与状态 {#views-and-state}

一个 GPUI 应用会打开一个窗口，并为它指定一个根视图（view）。
视图是由 GPUI 管理的 Rust struct，实现了 `Render`；它的 `render` 方法把 UI 构建成一棵元素（element）树。
如果你了解 React 或类 React 的 UI 框架，这种视图与状态模型会让你觉得似曾相识。

在下面的示例中，视图显示自己的计数，并在被点击时将其递增：

```rust
impl Render for Counter {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        div()
            .child(format!("Count: {}", self.count))
            .child(
                div()
                    .on_click(cx.listener(|this, _, _, cx| {
                        this.count += 1;
                        cx.notify();
                    }))
                    .child("Add"),
            )
    }
}
```

这个处理器先修改视图的状态，然后调用 `cx.notify()` 来请求重新渲染（render）；仅仅修改一个字段并不会触发渲染。
访问完整的[计数器与测试示例](https://github.com/zed-industries/zed/blob/main/crates/gpui/examples/testing.rs)来查看完整应用，包括键盘交互和测试。

## 布局与样式 {#layout-and-styling}

如果你熟悉 Tailwind，那么 GPUI 的样式 API 会让你倍感亲切。
它的语法是 Rust 方法调用，看起来与你在 HTML 元素上组合 CSS 工具类的方式十分相似。

例如，下面这段代码表示一个居中的、带间距的列：

```rust
div()
    .flex()
    .flex_col()
    .gap_3()
    .justify_center()
    .items_center()
```

等价于：

```css
.stack {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: 12px;
}
```

这些方法名是类比而来的，但可用的属性和行为都由 GPUI 定义。
目前还没有完全兼容 CSS；GPUI 实现的特性主要是构建 Zed 或 Delta 所需的那些，另外还有一些由社区驱动加入。
不过，已支持的类 CSS 特性已经足够多，足以让你像在 Web 上那样为真实应用编写样式。

例如，GPUI 提供网格布局：

```rust
div()
    .grid()
    .grid_cols(5)
    .child(header.col_span_full())
    .child(sidebar.col_span(1))
    .child(content.col_span(3))
```

这个[网格布局示例](https://github.com/zed-industries/zed/blob/main/crates/gpui/examples/grid_layout.rs)在宽布局下使用五列网格，并在容器变窄时切换为堆叠的 flex 布局。
这一切换是用 GPUI 的 `container_query` 写成的，它自然地借鉴了 CSS 中的对应机制。

## 事件与应用逻辑 {#events-and-application-logic}

鼠标处理器直接运行 Rust 代码，键盘快捷键则使用 GPUI 动作（action）。
不存在浏览器到 Rust 的 RPC 边界：处理器可以直接调用你应用的 Rust 代码。

一个键盘快捷键涉及一个动作、视图上的一个处理器，以及应用初始化时的一条按键绑定（key binding）：

```rust
actions!(counter, [Increment]);

struct Counter {
    count: i32,
}

impl Counter {
    fn increment(&mut self, _action: &Increment, _window: &mut Window, cx: &mut Context<Self>) {
        self.count += 1;
        cx.notify();
    }
}

impl Render for Counter {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        div()
            .key_context("Counter")
            .on_action(cx.listener(Self::increment))
    }
}

fn bind_keys(cx: &mut App) {
    cx.bind_keys([KeyBinding::new("up", Increment, Some("Counter"))]);
}
```

`key_context` 限定按键绑定的生效范围。
更多细节参见[按键分发指南](https://github.com/zed-industries/zed/blob/main/crates/gpui/docs/key_dispatch.md)。
请把耗时的工作（例如磁盘或网络 I/O）保持在 UI 线程之外。

## 无障碍 {#accessibility}

与 Web 类似，在 GPUI 中让自定义控件具备无障碍能力是你自己的责任。
GPUI 使用 AccessKit 来暴露无障碍树；参见[无障碍指南](https://github.com/zed-industries/zed/blob/main/crates/gpui/src/_accessibility.rs)。

## 动手试试 {#try-it-out}

GPUI 提供的是 UI 框架，而不是你应用架构的其余部分。
它不提供浏览器 DOM，也不会自动把控件变成平台原生控件。

试着构建一个项目仪表盘。
这让你有机会练习在可滚动列表中展示项目、用文本输入框过滤它们，以及打开或展示每一行的详情。
它把输入、状态、事件处理和列表渲染汇聚到一起，又不需要一个庞大的应用。

要找可运行的起点，参见 [hello world](https://github.com/zed-industries/zed/blob/main/crates/gpui/examples/hello_world.rs)、[input](https://github.com/zed-industries/zed/blob/main/crates/gpui/examples/input.rs)，以及完整的 [GPUI 示例目录](https://github.com/zed-industries/zed/tree/main/crates/gpui/examples)。
