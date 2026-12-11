---
title: 示例画廊
description: 查找关于窗口、输入、布局与自定义绘制的 GPUI 示例。
---

# 示例画廊

要打开一个窗口并试用交互式计数器，请在 GPUI 仓库根目录运行 `hello_world` 和
`testing`。启动第二个应用之前，先关闭第一个应用。

```sh
cargo run --manifest-path crates/gpui/Cargo.toml --example hello_world
cargo run --manifest-path crates/gpui/Cargo.toml --example testing
```

[快速上手](./quick-start.md)将这些示例改编为一个新的桌面应用。

## 查找框架示例 {#framework-examples}

从下面选择一个示例。在 GPUI crate 文件夹（`crates/gpui`）中按名称运行它，或在
该 crate 的 `examples/` 文件夹中打开它的源码：

```sh
cargo run --example uniform_list
```

### 布局与文本 {#layout-and-text}

- `hello_world`：为一段问候语设置样式，并排布一排彩色方块。
- `grid_layout`：用网格布局（grid layout）把元素（Element）排成行与列。
- `text`：为文本应用样式。
- `text_layout`：比较文本的对齐、字重与装饰。
- `text_wrapper`：查看文本随容器宽度变化的换行位置。
- `uniform_list`：渲染长列表中可见的行。
- `data_table`：把虚拟化行与列以及自定义滚动条组合在一起。
- `list_example`：在内容变化时让列表保持底部对齐。
- `tree`：渲染一棵嵌套很深的元素树。

### 输入与焦点 {#input-and-focus}

- `input`：实现文本编辑、选择与剪贴板操作。
- `focus_visible`：为键盘导航绘制焦点指示器。
- `tab_stop`：用 `Tab` 在控件之间移动焦点（focus）。
- `drag_drop`：把一个条目从拖拽源移动到放置目标。
- `mouse_pressure`：在支持上报压感的设备上读取压感。
- `scrollable`：在有限区域内滚动内容。
- `anchor`：相对一个锚点定位元素。
- `popover`：在其他内容上方放置一个浮动层。
- `a11y`：向辅助技术（assistive technology）暴露控件及其动作（Action）。
- `testing`：在窗口测试中演练焦点与动作。
- `view_example`：在一个窗口中组合文本输入与编辑器视图（View）。
- `active_state_bug`：隔离按钮的悬停与按下样式。

### 绘制、图像与动画 {#drawing}

- `painting`：在画布上绘制路径。
- `paths_bench`：测量路径渲染的性能。
- `gradient`：比较不同色彩空间中的渐变。
- `pattern`：用重复图案填充背景。
- `opacity`：改变内容透过元素的显示程度。
- `shadow`：比较元素上的盒阴影。
- `image`：加载本地与远程图像并设置尺寸。
- `image_gallery`：在画廊中共享缓存的图像。
- `image_loading`：在图像可用之前显示加载状态。
- `gif_viewer`：显示动画 GIF。
- `svg`：渲染一个矢量资源。
- `animation`：随时间推移为元素制作动画并应用变换。
- `svg_animation`：比较让 SVG 动起来的不同方式，并观察渲染计数。

### 窗口与应用行为 {#windows}

- `window`：打开普通、对话框、弹出与浮动窗口。
- `window_positioning`：改变窗口打开的位置。
- `window_movable`：比较有无可拖动标题栏的窗口。
- `window_shadow`：自定义窗口的阴影。
- `on_window_close_quit`：在窗口关闭时退出应用。
- `move_entity_between_windows`：在另一个窗口中显示同一个视图。
- `set_menus`：把应用菜单连接到动作。
- `system_notifications`：发送、替换与关闭操作系统通知。
- `layer_shell`：在兼容的 Linux 合成器上打开 layer-shell 表面。
- `toggle_headless`：连接与断开 Linux 显示器，而不丢弃应用状态。
- `native_view`：在 macOS 窗口中嵌入原生 Web 视图。
- `native_view_appkit_field`：在 GPUI 与原生 macOS 控件之间传递键盘输入。
- `ownership_post`：追踪实体（Entity）如何共享状态。

## 在浏览器中试用示例 {#browser-gallery}

[启动浏览器画廊](./platforms/web.md#run-the-gallery)，无需构建桌面应用即可试用
其中一部分示例。选择 **Input** 来编辑和选择文本，或选择 **Prime sieve** 来观察
后台工作。
