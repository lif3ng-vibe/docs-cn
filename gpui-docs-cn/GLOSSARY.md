# GLOSSARY — gpui-docs-cn 术语表

翻译规范：意译；术语首次出现附英文原词，形如「实体（Entity）」；产品名/API 名不译。
引号用 ""（不用「」）；破折号——不带空格；中英文/数字之间一个半角空格；中文全角标点。
代码块、命令、crate 名、trait/struct/宏名、配置键、feature 名、报错原文一律不译。

## 术语

| 英文 | 中文 | 备注 |
|---|---|---|
| GPUI | GPUI | 产品名，不译 |
| Zed / Delta | Zed / Delta | 产品名，不译 |
| entity / `Entity` | 实体（Entity） | API 名 `Entity` 不译；首次出现附英文 |
| context / `Context` | 上下文 | |
| view / `View` | 视图 | |
| element / `Element` | 元素 | |
| retained mode | 保留模式（retained mode） | |
| immediate mode | 即时模式（immediate mode） | |
| hybrid | 混合 | |
| GPU-accelerated | GPU 加速 | |
| state management | 状态管理 | |
| observer | 观察者 | gpui `.observe()` 机制 |
| event / event emitter | 事件 / 事件发射器 | |
| effect / `Effect` | 副作用（Effect） | 首现附英文 |
| action / `Action` | 动作 | |
| key binding / keymap | 按键绑定 / 按键映射 | |
| focus / focus handle | 焦点 / 焦点句柄 | |
| layout / paint | 布局 / 绘制 | |
| render | 渲染 | |
| renderer | 渲染器 | |
| backend | 后端 | Metal / DirectX 11 / wgpu 等不译 |
| crate | crate | Rust 术语，不译 |
| trait / struct / enum / macro | trait / struct / enum / 宏 | 前四者不译 |
| borrow checker | 借用检查器 | |
| reference cycle | 引用循环 | |
| weak reference / `WeakEntity` | 弱引用 | |
| smart pointer | 智能指针 | |
| async task / background task | 异步任务 / 后台任务 | |
| test-support feature | test-support feature | feature 名不译 |
| screenshot test | 截图测试 | |
| example | 示例 | crates/gpui/examples 下的示例程序 |
| example gallery | 示例画廊 | |
| accessibility (a11y) | 无障碍 | |
| versioning / release | 版本管理 / 发布 | |
| workspace | 工作区 | Cargo workspace 时上下文为「工作区」 |
| window / platform window | 窗口 / 平台窗口 | |
| contribution / pull request | 贡献 / PR | |
| channel（release channel） | 发布渠道 | |
| Cargo / rustup / wasm / WASM | 不译 | 工具名 |
| macOS / Linux / Windows / Web | 不译 | 平台名 |
| div / `div()` | div | API 名 |

## 不译名单

GPUI、Zed、Delta、Rust、Cargo、rustup、trunk、wasm、Metal、DirectX、wgpu、Blade、
Tailwind、Astro、GitHub、Discord、`Entity`/`Context`/`Window`/`div`/`Render`/`RenderOnce`
等代码标识符、环境变量、命令行、feature 名（如 `gpui_platform` 的 feature 组合）、
报错原文、文件路径、URL。

## 终检补充批次

终检（B4，2026-12-11）grep 全站核对结论：

- 实体/视图/元素/上下文/动作/按键绑定/焦点句柄/着色器/后端/故障排查/无障碍/版本管理：全站统一，无分歧译法
- 快捷键（keyboard shortcut）与按键绑定（key binding）两概念区分使用，与上游一致
- 「借用检查器」全书未出现该词，无需定稿
- 演示文案：运行演示 / 停止演示 / 在线预览未构建；搜索文案：搜索章节、小节与示例 / 搜索中… / 没有匹配的文档，换个关键词试试。
- 残留扫描 CLEAN；dist 字面 `**` 0 命中；tests 6/6 绿（base+中文断言门）
