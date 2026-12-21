---
title: 故障排查
description: 最常见 CodeGraph 问题的修复方法。
---

## "CodeGraph not initialized"（CodeGraph 未初始化）

请先在项目目录中运行 `codegraph init`。

## 索引很慢

检查 `node_modules` 等大型目录是否已被排除（凡被 gitignore 的目录都会被排除）。用 `--quiet` 减少输出开销。

## MCP 遇到 `database is locked`

当前版本不应再出现此问题：CodeGraph 自带 Node 运行时，并使用 Node 内置的 `node:sqlite` 以 WAL 模式运行，并发读取永远不会被写入方阻塞。如果你仍然遇到：

- **你的安装版本太旧（0.9 之前）。** 请重新安装以获得自带运行时——`curl -fsSL https://raw.githubusercontent.com/colbymchenry/codegraph/main/install.sh | sh`（macOS/Linux）、`irm https://raw.githubusercontent.com/colbymchenry/codegraph/main/install.ps1 | iex`（Windows），或 `npm i -g @colbymchenry/codegraph@latest`。
- **`codegraph status` 显示的 `Journal:` 不是 `wal`**——该文件系统无法启用 WAL（网络共享与 WSL2 的 `/mnt` 下很常见），读取就可能被写入阻塞。请把项目（连同 `.codegraph/` 目录）移到本地磁盘。

## MCP 服务器连不上

服务器由你的智能体自行启动，因此无需手动运行。确认项目已初始化并建立索引（`codegraph status`），且 MCP 配置中的路径正确无误。如果仍然连不上，重新运行 `codegraph install` 重写配置。

## 符号缺失

MCP 服务器会在保存时自动同步（稍等几秒）。必要时可手动运行 `codegraph sync`。检查该文件的语言是否属于[受支持的语言](/reference/languages/)，并且不在被 `.gitignore` 忽略或默认排除的目录里（如 `node_modules`、`dist`）。`codegraph status` 会点名符号缺失的已索引文件，并附上该运行什么；`codegraph files --json` 会展示无法解析文件的具体错误。升级之后，旧版本引擎构建的索引可能缺少新引擎才能发现的内容：请运行 `codegraph index`（见[升级之后](/guides/indexing/#升级之后)）。

## 在 Windows 与 WSL 之间共享同一份检出

不要让两边指向同一个 `.codegraph/`：后台服务器的锁和 SQLite 索引都与写入它们的操作系统绑定，而 SQLite 锁在跨越 WSL2/Windows 文件系统边界时并不可靠（WSL 会把它报成 `disk I/O error`）。对于位于 Windows 盘上的项目（`/mnt/c/…` 路径），WSL 会自动保留自己的一份索引：凡是从 WSL 侧首次构建的索引都放进 `.codegraph-wsl/`，把 `.codegraph/` 留给 Windows。已存在于 `.codegraph/` 的索引留在原地不动——如果那份是 Windows 构建的，请在 WSL 侧设置 `CODEGRAPH_DIR=.codegraph-wsl` 并在该处运行 `codegraph init`，给 WSL 一份自己的索引。只要设置了 `CODEGRAPH_DIR`，无论哪一侧都以它命名的目录为准。CodeGraph 在索引和监听时会跳过所有同级的 `.codegraph-*` 目录，两边因此互不干扰。
