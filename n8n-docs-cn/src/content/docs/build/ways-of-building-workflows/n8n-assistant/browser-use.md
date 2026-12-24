---
title: "使用 Browser Use"
description: "连接 n8n Browser Use 扩展，让 n8n Assistant 在你的浏览器中工作并为你配置凭据。"
---


连接 n8n Browser Use 扩展，让 n8n Assistant 在你的浏览器中工作并为你配置凭据。

Browser Use 让 n8n Assistant 能在你的浏览器中工作。安装 **n8n Browser Use** Chrome 扩展并完成连接后，n8n Assistant 就能打开标签页、访问网站、点击、输入、读取页面，并为你配置凭据。

Browser Use 运行在你真实的浏览器配置文件中，因此可以使用你已登录的网站。你无需安装其他软件。如果你希望在自己继续聊天的同时让 n8n Assistant 在浏览器之外工作，请使用[虚拟浏览器](/build/ways-of-building-workflows/n8n-assistant/virtual-browser/)。

:::note
**功能可用性**

Browser Use 在以下版本可用：

* **n8n Cloud**：Starter、Pro

自托管 n8n 不提供此功能。
:::

## Browser Use 能做什么

连接 Browser Use 后，你可以让 n8n Assistant：

* **配置凭据**：在服务的控制台中创建 API 密钥或应用，并保存为 n8n 凭据。参见[用 Browser Use 配置凭据](#用-browser-use-配置凭据)。
* **浏览与调研**：打开页面、跟踪链接、阅读页面内容。
* **填写表单**：输入文本、选择选项、上传文件并提交表单。
* **管理标签页**：打开、切换和关闭标签页。

## 系统要求

* Google Chrome 或其他基于 Chromium 的浏览器，例如 Microsoft Edge 或 Brave。Browser Use 不支持手机和平板。
* 实例管理员必须在**实例设置**（Instance settings）> **Assistant** 中开启 **Browser use**。在有[虚拟浏览器](/build/ways-of-building-workflows/n8n-assistant/virtual-browser/)的实例上，这个设置名为 **Local browser**。

## 连接 Browser Use

1. 在 n8n Assistant 中，选择对话输入框旁边的 **+**，然后选择**连接浏览器**（Connect browser）。
2. 如果你还没有该扩展，选择**安装 Chrome 扩展**（Install Chrome extension），并从 Chrome 应用商店添加 [n8n Browser Use](https://chromewebstore.google.com/detail/n8n-browser-use/cegmdpndekdfpnafgacidejijecomlhh)。然后回到 n8n。
3. 扩展会打开一个弹窗，请求你允许 n8n 访问你的浏览器。在弹窗中：
   1. 可选：选择**始终允许 `<your-instance-host>`**（Always allow），下次连接时不再弹出此提示。
   2. 可选：展开**允许访问现有标签页**（Allow access to existing tabs），选择你想要共享的标签页。
   3. 选择**允许连接**（Allow connection）。

连接成功后，n8n 会显示 **Browser Use is connected**。

如果弹窗关闭或没有出现，请在 n8n 中选择**重试**（Try again）。

## 用 Browser Use 配置凭据

要让 n8n Assistant 为你创建凭据，直接在对话中提出即可。例如：

```
Use my browser to create an OpenAI API key and save it as an n8n credential.
```

随后 n8n Assistant 会：

1. 打开该服务的网站，按照步骤创建密钥或应用。如果需要你做选择，例如项目名或应用名，它会在对话中询问。
2. 在你需要登录、完成双因素认证或输入验证码时暂停，并请你在浏览器中完成这些操作。完成后在对话中回复它。
3. 从页面中获取密钥，并请你批准创建凭据。

密钥会直接从页面写入 n8n 凭据。n8n Assistant 永远看不到它，你也无需把它粘贴到对话中。

## 控制 Browser Use 能访问什么

* **标签页**：n8n Assistant 只能使用它自己打开的标签页，以及你连接时共享的标签页。共享标签页只对当前连接生效。
* **网站**：n8n Assistant 在使用一个新网站前会请求许可。你可以选择**仅本次允许**（Allow once）只对当前回复生效，选择**本次会话内允许**（Allow for session）对对话余下部分生效，或选择**拒绝**（Deny）。
* **页面上的密钥**：n8n Assistant 读取页面时，n8n 会向它隐藏 API 密钥、密码和其他密钥信息。它同时会拦截显示密钥的页面截图。
* **管理员权限**：实例管理员可以在**实例设置**（Instance settings）> **Assistant** > **权限**（Permissions）中修改这些设置。每一项都可以设为**允许**（Allow）、**先询问**（Ask first，默认）或**阻止**（Block）：
  * **获取 URL**（Fetch URLs，位于 **Web** 下）：控制上述网站提示。设为**允许**会跳过提示，设为**阻止**则禁止 n8n Assistant 打开网站。这项设置同样适用于 Browser Use 之外 n8n Assistant 的网页访问。
  * **从浏览器会话创建凭据**（Create credentials from a browser session，位于 **Credentials** 下）：控制 n8n Assistant 在保存它在你的浏览器中配置的凭据前是否先询问。

:::caution
Browser Use 会以你已登录的会话执行操作。批准请求之前，请先确认 n8n Assistant 正在请求访问哪个网站、执行哪个操作。
:::

## 断开 Browser Use

要断开连接，请选择对话输入框旁边的 **+**，然后在 Browser Use 旁选择**断开**（Disconnect）。你也可以在扩展弹窗中选择**断开**。

断开只会结束当前连接。如果你在连接时选择了**始终允许 `<your-instance-host>`**，那么下次 n8n Assistant 发起浏览器连接时，扩展仍会不经询问直接连到该实例。要阻止这一点，请打开扩展并从**允许的实例**（Allowed instances）中移除该实例。

## 限制

* n8n Assistant 无法替你登录、完成双因素认证或输入验证码。它会请你完成这些步骤。
* 它无法读取你下载的文件，也无法打开浏览器内部页面，例如 `chrome://` 页面。
* Browser Use 只在你的浏览器处于打开且已连接状态时工作。它不能作为已发布工作流的一部分运行。
* 同一时间只能连接一个浏览器。

## 故障排查

### n8n 检测不到扩展

n8n 找不到 n8n Browser Use 扩展。请确认它已安装并在浏览器的扩展设置中启用，然后选择**重试**（Try again）。

### Browser Use 需要 Google Chrome 或其他基于 Chromium 的浏览器

你使用的浏览器不支持该扩展，例如 Safari 或 Firefox。请用 Google Chrome、Microsoft Edge 或 Brave 打开 n8n。

### Browser Use 设置失败

n8n 无法创建连接链接。请选择**重试**（Try again）。如果问题持续，请重新加载页面。

### 无法连接到你的实例

当实例不是 n8n Cloud 实例时，扩展会显示 **Can't connect to `<host>`**。自托管 n8n 不支持 Browser Use。

## 相关资源

* [使用 n8n Assistant](/build/ways-of-building-workflows/n8n-assistant/)
* [使用虚拟浏览器](/build/ways-of-building-workflows/n8n-assistant/virtual-browser/)
