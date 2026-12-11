---
title: 无障碍
description: 让 GPUI 控件可以被屏幕阅读器和其他工具使用。
---

# 无障碍

让你的控件可以被屏幕阅读器和其他辅助工具使用。为每个控件提供角色、名称，以及该工具所需的状态和动作。GPUI 通过 [AccessKit] 把这些信息暴露给操作系统。

这些 API 覆盖程序化无障碍。此外还要提供可读的对比度、可调节的文字大小、减弱动效，以及键盘导航。

从仓库根目录运行[无障碍示例][a11y-example]：

```sh
cargo run --manifest-path crates/gpui/Cargo.toml --example a11y
```

用 Tab 和 Shift-Tab 在控件之间移动。配合屏幕阅读器，找到计数器，修改它的值，并激活 **Reset counter**。

## 描述你的界面 {#describe-your-interface}

用无障碍树（accessibility tree）描述你的控件，与具体的绘制方式分开。屏幕阅读器可以播报获得焦点的按钮，语音控制可以让同一个按钮执行激活。

### 给元素设置稳定的 ID {#give-elements-stable-ids}

通过 `.id("reset")` 这样的调用设置局部 [`ElementId`]。GPUI 会把这个 ID 与祖先的 ID 组合起来，生成 [`GlobalElementId`]。在示例中，重置按钮和微调按钮（spin button）有相同的 "root" 祖先。没有 ID 的包装元素不会加入这条路径。

让每个全局 ID 在一帧内唯一，并且对同一个控件在帧与帧之间保持稳定。如果你在标签或值变化时也改了 ID，辅助技术（assistive technology）看到的将是一次移除加一次新增，而不是一次更新。在可重排列表中，使用来自条目数据的 ID，而不是条目的位置。

### 设置角色、名称和状态 {#set-roles-names-and-state}

对于表示控件的 `div`，调用 `.id()` 并用 `.role()` 设置它的角色。给 `div` 设置 ID 本身并不会把它暴露在无障碍树中。例如按钮用 `Role::Button`，开关用 `Role::Switch`。

用 `.aria_label()` 给控件设置无障碍名称。示例中可见标签为 "Reset" 的按钮使用了 "Reset counter"。

```rust
{{#include ../../../crates/gpui/examples/a11y.rs:139:154}}
```

尽量保持名称稳定，把变化的状态单独暴露。例如开关的名称是 "Enable feature"，并用 `.aria_toggled()` 暴露它的状态。微调按钮用 `.aria_numeric_value()` 和 `.aria_min_numeric_value()` 暴露当前值和下限。

### 给重复的文本设置唯一的 ID {#give-repeated-text-unique-ids}

在循环中调用 `text!` 时，用 `text!(id = item_id, label)` 传入显式 ID，或者给每个文本元素一个带有稳定条目 ID 的父元素。这个宏构建的 `Text` 元素，其默认 ID 来自调用位置，而不是文本内容。来自同一调用位置的条目，在祖先 ID 相同时会冲突。在示例的固定任务列表中，每个父元素上的 `.id(("task", i))` 让重复的 `text!` 调用互不冲突。

如果父控件已经提供了无障碍名称，用 `Text::new_inaccessible` 绘制标签，而不向树中添加单独的文本条目。

## 处理来自辅助技术的动作 {#handle-accessible-actions}

辅助技术会向特定元素发送 `AccessibleAction`。这与通过按键绑定派发的 GPUI [`Action`][gpui-action] 不是一回事。

对于暴露出来的、既响应指针点击又响应无障碍点击的控件，使用 [`.on_click()`][click]。其他动作则注册 `.on_a11y_action()` 处理器。示例中的微调按钮注册了 `AccessibleAction::Increment` 和 `AccessibleAction::Decrement`。Increment 加一，行为与指针点击相同。Decrement 减一，并保证计数不低于零。

```rust
{{#include ../../../crates/gpui/examples/a11y.rs:106:129}}
```

视图变化时调用 `cx.notify()`，让下一帧报告新的值。

角色不会替你添加键盘行为，也不会替你管理焦点。要让交互控件可以通过键盘到达，提供可见的焦点指示，并确保键盘输入和辅助技术输入执行与指针输入相同的操作。示例在控件上使用 `.tab_stop(true)`，并在根元素处理 Tab 和 Shift-Tab 来移动焦点。

## 暴露合成子节点 {#synthetic-children}

当一个自定义 `Element` 需要暴露多个无障碍节点时，实现 `Element::a11y_synthetic_children`。例如把文本输入框的文本 run（text run）暴露为子节点，让辅助工具能够描述文本及其选区。

在 prepaint 之后、布局信息可用时添加这些节点。用 `A11ySubtreeBuilder` 分配稳定的合成 ID、添加子节点，并在它们的父节点上设置属性，例如文本选区。

## 平台支持 {#platform-support}

GPUI 为 macOS 原生无障碍、Windows UI Automation 和 Linux AT-SPI 提供了 AccessKit 适配器。Linux 适配器同时接入 Wayland 和 X11 两种后端。用户能访问哪些角色、状态和动作，取决于平台和辅助工具。

在你发布的每个桌面平台上都进行测试。用 VoiceOver、Narrator 或 Orca 这样的屏幕阅读器导航到你的控件。检查阅读器是否播报它们的名称和状态、你能否激活它们，以及 UI 变化时焦点是否保持可预期。

[AccessKit]: https://accesskit.dev/
[a11y-example]: https://github.com/zed-industries/gpui/blob/main/crates/gpui/examples/a11y.rs
[`ElementId`]: https://docs.rs/gpui/latest/gpui/enum.ElementId.html
[`GlobalElementId`]: https://docs.rs/gpui/latest/gpui/struct.GlobalElementId.html
[gpui-action]: https://docs.rs/gpui/latest/gpui/trait.Action.html
[click]: https://docs.rs/gpui/latest/gpui/trait.StatefulInteractiveElement.html#method.on_click
