---
title: "引言"
description: "找到你的第一个 GPUI 示例，并了解它支持哪些平台。"
---

# 引言

GPUI 是一个面向 Rust 的 GPU 加速 UI 框架，Zed 和 Delta 都是用它构建的。在[快速上手](./quick-start.md)中，你会构建一个显示计数器并响应点击的视图。你的 Rust 代码负责保存计数，并描述要绘制的元素；布局、绘制与输入分发则交给 GPUI 处理。

![由 GPUI 渲染的 Zed 命令面板悬浮在编辑器上方](https://zed.dev/img/features/command-palette.jpg)

|           | 状态                                              |
| --------- | ------------------------------------------------- |
| 平台      | macOS、Windows、Linux 和 Web。iOS 为实验性支持。 |
| 许可证    | Apache-2.0                                        |
| 版本      | Pre-1.0。各次发布可能包含破坏性变更。            |
| Rust      | 最新稳定版                                        |

## 从这里开始 {#start-here}

- [快速上手](./quick-start.md)：打开一个窗口、渲染文本，然后处理一次点击。
- [核心概念](./concepts/overview.md)：了解状态、视图与输入如何协同工作。
- [示例画廊](./examples.md)：查找文本输入、滚动、动画或其他功能的可用示例。

如果遇到问题，可以在 Discord 的 `#gpui` 频道提问。请附上你的操作系统、crate 版本，以及能复现该问题的最小程序。如需报告 bug 或帮助改进本书，参见[为 GPUI 做贡献](./contributing.md)。
