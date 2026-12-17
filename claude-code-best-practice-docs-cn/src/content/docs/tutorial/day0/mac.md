---
title: Day 0 · macOS 安装
description: 在 macOS 上安装 Claude Code 的最短路径：打开终端，用 Homebrew 一条命令完成安装，然后验证版本即可。
---

[返回 Day 0](/tutorial/day0)

---

**终端**
- 打开终端（按 `Cmd + Space`，输入 "Terminal"，回车）

**Homebrew**
- 先检查 Homebrew 是否已安装：
  ```bash
  brew --version
  ```
- 如果提示 "command not found"，请先安装 Homebrew：
  ```bash
  /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
  ```

**Claude Code**
- ```bash
  brew install --cask claude-code
  ```

**验证**
- ```bash
  claude --version
  ```

---

现在回到 [README.md](/tutorial/day0) 进行登录认证设置。
