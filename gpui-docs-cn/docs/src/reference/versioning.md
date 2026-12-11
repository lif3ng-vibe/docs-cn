---
title: 版本管理与发布
description: 选择兼容的 GPUI crate，并检查破坏性变更。
---

# 版本管理与发布

在升级之前，请先查看发布说明（release notes），了解你的应用所用 API 有哪些变化。GPUI 尚处于 1.0 之前的阶段，因此每次发布（release）都可能引入破坏性变更（breaking change）。在 [docs.rs](https://docs.rs/gpui) 上查询某个 API 时，请选择你的 `Cargo.lock` 中锁定的版本。该链接默认打开最新发布的版本。

## 读懂版本号 {#version-numbers}

Cargo 版本号由三部分组成：主版本号（major）、次版本号（minor）与补丁版本号（patch）。在 1.0 之前，Cargo 会把不同的非零次版本号视为互不兼容。例如，`Cargo.toml` 中的 `0.2` 允许 `0.2.x` 补丁版本，但不允许 `0.3.0`。

## 升级桌面应用 {#upgrade}

`gpui` 定义了 `App` 和 `Window` 等类型；`gpui_platform` 则返回一个为你的操作系统构建的应用。请按照该发布指定的版本对，将这两个依赖一起升级。混用不兼容的 `gpui` 副本，可能会在同一个构建中得到两个名字都叫 `App` 的不同 Rust 类型。使用 `cargo tree -d` 检查是否存在重复版本。

## 查找发布版本 {#releases}

发布说明请查看 [GPUI 仓库的发布页面](https://github.com/zed-industries/gpui/releases)，已发布的版本请查看 [crates.io](https://crates.io/crates/gpui/versions)。想了解下一次发布将包含哪些内容，请阅读 [`RELEASE_NOTES.md`](https://github.com/zed-industries/gpui/blob/main/RELEASE_NOTES.md) 中的 **Unreleased** 部分。更新锁定文件（lockfile）之后，在你发布产品的每个平台上构建并运行你的应用。
