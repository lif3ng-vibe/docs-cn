---
title: Day 0 · 安装 Claude Code
description: 带你完成 Claude Code 在本机上的安装与登录认证，覆盖 Windows、Linux、macOS 三个系统的安装步骤，以及订阅和 API Key 两种登录方式。
---

本指南将带你在这台机器上安装 Claude Code 并完成登录认证，以便开始使用。

## 步骤 1：安装 Claude Code

选择你的操作系统：

| 操作系统 | 指南 |
|----|-------|
| Windows | [windows.md](/tutorial/day0/windows) |
| Linux | [linux.md](/tutorial/day0/linux) |
| macOS | [mac.md](/tutorial/day0/mac) |

按照你所用系统的指南操作，然后回到这里进行登录认证。

---

## 步骤 2：验证安装

按照你所用系统的专属指南操作完成后，确认一切正常：

```bash
node --version    # Should show v18.x or higher
claude --version  # Should show the installed Claude Code version
```

---

## 步骤 3：登录

<img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tutorial/day0/assets/login.png" alt="Claude Code 登录界面" width="50%">

在终端里运行 `claude`。首次启动时，它会让你选择一种登录方式。

### 方法 1：订阅（Claude Pro / Max）

- 选择 **Claude.ai account**
- 浏览器会打开——登录并完成授权
- 回到终端，此时你已经登录成功

### 方法 2a：API Key（团队邀请）

你的团队管理员会在 Anthropic 控制台里向你发出邀请。

- 你会收到一封**邀请邮件**——接受邀请并创建你的 Anthropic 账户
- 在终端里运行 `claude`
- 选择 **Anthropic API Key**
- 你的密钥会在控制台上**自动生成**——无需任何手动配置
- Claude Code 随即可正常使用

### 方法 2b：API Key（已有密钥）

如果有人把密钥分享给了你（通过 Slack、电子邮件等），或者密钥是你自己创建的：

- 在终端里运行 `claude`
- 选择 **Anthropic API Key**
- 粘贴你的密钥（以 `sk-ant-` 开头）
- 该密钥会被**永久保存**——之后不会再向你询问

---
