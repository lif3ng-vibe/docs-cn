---
title: "浏览器配置"
description: "浏览器配置——让 Orca 浏览器以特定登录身份或 Cookie 集合运行。"
source: "https://www.onorca.dev/docs/browser/profiles"
---

浏览器配置让你以特定身份运行 Orca 浏览器——某个已登录用户，或一套特定的 Cookie 集合。当智能体需要登录、复现特定会话下的 bug 或模拟多个用户时很有用。

## 创建配置

1. 打开 [Settings → Browser → Profiles](/settings)。
2. 点击 **Add profile**，起个名字。
3. 可选：预置 Cookie 与视口尺寸。

## 浏览器身份

浏览器的 user agent 是全应用级的选择，因为文档与 web worker 必须呈现一个一致的身份。打开 **Settings → Browser → Browser identity**，在清理过的身份与 Electron 原生身份之间选择。更改在重启 Orca 后生效。

**Native**（原生）是默认值。它保留 Electron 的身份但去掉 Orca 标记，Cloudflare 的安全检查、Google 登录与 WhatsApp Web 都接受。少数站点会拒绝 Electron，因此 Orca 做了例外：Microsoft Teams 收到不含 Electron 标记的 user agent，Chase、Coupang、Danawa 与 SSG 上的标签页收到清理过的身份（除非标签页用了移动设备预设）。

**Cleaned**（清理）从 user agent 里去掉 Orca 与 Electron 标记，留下 Chrome 形态的身份。它不会让内嵌浏览器与 Chrome 完全一致，此模式下 Cloudflare 的整页安全检查可能死循环。Google 登录主机仍会看到 Electron 本身的身份，因为 Google 拒绝自称 Chrome 或其他浏览器的登录。如果你之前选过模式，Orca 会保留你的选择。

## Cookie 导入与 Google 登录

从 Settings 或浏览器工具栏把 Chrome、Edge 或 Vivaldi（或 Cookie 文件）的 Cookie 导入某个配置。Orca 只替换导入清单内域名的既有 Cookie，因此同一配置里无关站点的登录不受影响。Google 的 Cookie 会被排除——导入菜单会显示 **Google logins aren't imported** 并提示 **Sign in to Google directly in Orca.** 跳过 Google Cookie 的导入完成后，导入通知会指出执行导入的主机：请在同一主机的 Orca 里用同一配置打开浏览器，然后登录。

如果 Google 登录卡在旧账号上，打开 **Settings → Browser → Session & Cookies**，选择主机与活动配置，选 **Clear Google cookies…**。确认即在该配置中登出 Google；其他站点的 Cookie 保留。较旧的远程主机可能不支持此操作。

Settings › Browser 里的 **Clear cookies…** 在你确认后清空所选主机活动配置中的所有 Cookie，并让你在该配置的所有站点上登出。对配对的 Orca 服务器，它会同时清空该配置的两个存储：本机为其页面使用的那个，以及服务器自己的（流式页面使用）。对 SSH 主机，它清空本机为该主机页面保存的存储。其他配置与主机不受影响。

在 Windows 上，Orca 用 Windows Hello 处理平台 passkey、安全密钥与手机二维码 passkey。在 macOS 与 Linux 上，操作系统 passkey（Touch ID 与 iCloud 钥匙串）不能直接在 Orca 浏览器中使用。当页面等待一个 passkey 时，Orca 显示横幅，你可以取消并改用其他登录方式，或在默认浏览器中打开该页。外接 USB FIDO 安全密钥可直接使用；当密钥提供多个可发现的账号时，Orca 会打开账号选择器，而不是静默取消登录。启用扩展后，也可以使用来自密码管理器扩展（如 1Password 或 Bitwarden）的 passkey。

## 使用配置

在浏览器工具栏选择配置。该窗格中的所有标签页都会使用它，直到你切换。智能体驱动的浏览器命令继承当前活动配置。

在项目设置里选择 **Browser profile**，可让该项目的新标签页使用某个配置。项目选择覆盖全应用的配置范围；显式的 `orca tab create --profile` 再覆盖两者。选 **Browser setting** 则恢复继承全应用范围。手机创建的标签页与无头 `orca serve` 标签页不应用这项项目选择。

## 隔离

每个配置有独立的存储分区——Cookie、localStorage、缓存。配置之间互不泄漏。
