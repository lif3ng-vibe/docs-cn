---
title: Day 0 · Linux 安装
description: 在 Linux 上安装 Node.js 与 Claude Code 的完整步骤，推荐通过 nodejs.org 下载页配合 fnm 安装，并覆盖发行版包管理器与 NodeSource 两种备选方式，最后完成安装验证。
---

[返回 Day 0](/tutorial/day0)

## 前提条件

你需要 **Node.js v18 或更高版本**以及 **npm**。

## 步骤 1：安装 Node.js

### 方式 A：通过 nodejs.org 下载页配合 fnm（推荐）

**fnm**（Fast Node Manager）是 Node.js 官方推荐的方式。它速度快、轻量，而且以后需要时还能方便地切换 Node 版本。

1. 打开浏览器，访问 [nodejs.org/en/download](https://nodejs.org/en/download)。

2. 你会看到一排下拉框，上面的文字是：**"Get Node.js® vXX.XX.X (LTS) for __ using __ with __"**。按下表设置各下拉框：

   | 下拉框 | 选择 |
   |----------|--------|
   | Version | **vXX.XX.X (LTS)** ——保持默认的 LTS 版本，不要改动 |
   | OS | **Linux** |
   | Package Manager | **fnm**（位于 "Recommended (Official)" 分类下） |
   | Package Format | **npm** ——保持默认 |

3. 页面会显示出你需要运行的确切命令。打开终端，复制粘贴执行即可。它们大致如下：

   ```bash
   # Step 1 — Install fnm
   curl -fsSL https://fnm.vercel.app/install | bash

   # 第二步——重启终端或重新加载 shell 配置
   source ~/.bashrc   # or: source ~/.zshrc (if you use zsh)

   # Step 3 — Install Node.js
   fnm install 24   # 页面会显示确切的版本号
   ```

   > 版本号可能与上面不同——请始终以网站显示的为准。

4. **关闭并重新打开终端**（或执行上面的 `source` 命令），使 `fnm`、`node` 和 `npm` 生效可用。

> **为什么选 fnm**？它位于 Node.js 下载页的 "Recommended (Official)" 分类中。与 nvm 一样，它会把 Node 安装到你的用户主目录，因此 npm 全局安装永远不需要 `sudo`——但 fnm 明显更快（用 Rust 编写），并且在 Windows、macOS 和 Linux 上表现一致。

### 方式 B：使用发行版自带的包管理器

这种方式更快，但可能安装到较旧版本的 Node.js。**安装后请检查版本**——如果低于 v18，请改用方式 A。

**Ubuntu / Debian：**

```bash
sudo apt update
sudo apt install -y nodejs npm

# Check the version
node --version   # Must be v18 or higher
```

**Fedora：**

```bash
sudo dnf install -y nodejs npm
```

**Arch Linux：**

```bash
sudo pacman -S nodejs npm
```

### 方式 C：NodeSource（通过 apt 安装最新 LTS，无需 nvm）

适合想在不用 nvm 的情况下获取最新 LTS 的 Ubuntu/Debian 用户：

```bash
curl -fsSL https://deb.nodesource.com/setup_lts.x | sudo -E bash -
sudo apt install -y nodejs
```

## 步骤 2：验证 Node.js

```bash
node --version
npm --version
```

两条命令都应打印出版本号。`node --version` 必须显示 v18.x 或更高版本。

## 步骤 3：安装 Claude Code

```bash
npm install -g @anthropic-ai/claude-code
```

> **遇到权限报错**？
> - 如果你用的是 **fnm** 或 **nvm**：不应出现这种情况。请确认其处于生效状态（`which node` 应指向你用户主目录内的路径，而不是 `/usr/...`）。
> - 如果你用的是系统级安装：要么改用 `sudo npm install -g @anthropic-ai/claude-code`，要么修复 npm 全局目录的权限：
>   ```bash
>   mkdir -p ~/.npm-global
>   npm config set prefix '~/.npm-global'
>   echo 'export PATH=~/.npm-global/bin:$PATH' >> ~/.bashrc
>   source ~/.bashrc
>   ```

## 步骤 4：验证 Claude Code

```bash
claude --version
```

你应该能看到 Claude Code 的版本号输出。现在回到 [README.md](/tutorial/day0) 进行登录认证设置。

---

## 备注

- **WSL（Windows Subsystem for Linux）**：本指南在 WSL 内同样适用。只需在你的 WSL 终端里按这些步骤操作即可。
- **PATH 问题**：如果安装后找不到 `claude` 命令，请确认 npm 的全局 bin 目录已在你的 PATH 中。运行 `npm config get prefix`——该路径下的 `bin/` 子目录需要包含在 PATH 里。
