---
title: Day 0 · Windows 安装
description: 在 Windows 上安装 Claude Code 的最短路径：从 nodejs.org 下载 LTS 安装包装好 Node.js，再用 npm 一条命令完成安装并验证版本。
---

[返回 Day 0](/tutorial/day0)

---

**Node.js**
- 访问 [nodejs.org](https://nodejs.org)
- 点击 **"Download Node.js (LTS)"** 按钮——这会下载 `.msi` 安装包
- 运行 `.msi` 文件，在安装向导中一路点击 **Next**
- 保持默认选项，点击 **Install**，等待安装完成

**验证 Node.js**
- 打开一个**新的**终端（PowerShell 或 Windows Terminal），运行：
  ```powershell
  node --version
  npm --version
  ```

**Claude Code**
- ```powershell
  npm install -g @anthropic-ai/claude-code
  ```
- 如果遇到权限报错，请以**管理员身份**运行终端（右键 > "Run as administrator"）

**验证**
- ```powershell
  claude --version
  ```

---

现在回到 [README.md](/tutorial/day0) 进行登录认证设置。
