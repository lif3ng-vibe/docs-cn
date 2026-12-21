---
title: 为 GPUI 做贡献
description: 报告问题并预览对 GPUI 文档的更改。
---

# 为 GPUI 做贡献

在 [GPUI issue 跟踪器](https://github.com/zed-industries/gpui/issues)中报告 bug，
在 issue 中附上复现步骤、你的预期结果和实际发生的情况。要提议框架变更，请遵循
[贡献指南](https://github.com/zed-industries/gpui/blob/main/CONTRIBUTING.md)。

## 修改文档 {#change-the-book}

在编辑 `docs/src/` 中的章节之前，请先阅读
[写作指南](https://github.com/zed-industries/gpui/blob/main/docs/AGENTS.md)。
章节内容取自 `crates/gpui/examples/` 中的框架示例。快速上手的两个独立程序直接在
`docs/src/quick-start.md` 中编辑。

遵循[文档搭建说明](https://github.com/zed-industries/gpui/blob/main/docs/README.md)，
然后在仓库根目录预览你的更改：

```sh
cd website
pnpm install --frozen-lockfile
pnpm dev
```

在 Astro 打印出的 URL 下打开 `/docs/`。如果你编辑了某个 Rust 示例，请重启开发服务器
以刷新示例摘录。

在预览中检查章节内容，并逐个点开其中的链接。在仓库根目录检查 Markdown 格式：

```sh
cd docs
npx prettier --check src/
```
