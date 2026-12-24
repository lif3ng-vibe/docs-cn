---
title: "使用虚拟浏览器"
description: "让 n8n Assistant 在云端虚拟浏览器中执行浏览器任务，无需安装任何东西，并可保存登录信息供后续任务使用。"
---


让 n8n Assistant 在云端虚拟浏览器中执行浏览器任务，无需安装任何东西，并可保存登录信息供后续任务使用。

虚拟浏览器（virtual browser）让 n8n Assistant 能在一个运行于云端的浏览器中工作。你不需要安装任何东西。n8n Assistant 可以访问网站、点击、输入、读取页面，并为你配置凭据。

虚拟浏览器在后台运行，因此你可以在 n8n Assistant 工作时继续对话。n8n Assistant 会为每个任务打开一个新浏览器，你可以观察它的操作，或在它需要你时接手。如果你想让 n8n Assistant 在你电脑上的 Chrome 中工作，请使用[本地浏览器](/build/ways-of-building-workflows/n8n-assistant/browser-use/)。

:::note
**功能可用性**

虚拟浏览器在以下版本可用：

* **n8n Cloud**：Starter、Pro

虚拟浏览器目前在 n8n Cloud 企业版（Enterprise）和自托管 n8n 上尚不可用。

虚拟浏览器自 n8n 3.8.0 起在 n8n Cloud 上逐步推出。如果**实例设置**（Instance settings）> **Assistant** 中没有出现**虚拟浏览器**（Virtual browser），说明你的实例还没有该功能。
:::

:::note
**预览状态**

虚拟浏览器处于[预览（Preview）](/administer/understand-feature-availability/#feature-maturity-preview-ga-deprecated-and-removed)阶段，可能发生变化。请勿在生产工作中依赖它。
:::

## 虚拟浏览器与本地浏览器

n8n Assistant 可以使用两种浏览器：

| 特性             | 虚拟浏览器                               | [本地浏览器（Browser Use）](/build/ways-of-building-workflows/n8n-assistant/browser-use/) |
| ------------------- | --------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| 运行位置       | 云端                                  | 你电脑上的 Chrome                                                                                       |
| 配置               | 无需配置                                          | 安装并连接 n8n Browser Use 扩展                                                                |
| 运行时能否对话 | 可以。任务在后台运行。         | 不行。任务完成前无法对话。                                                                      |
| 已登录的网站     | 默认未登录，除非你保存了登录信息 | 使用你已登录的网站                                                                       |

本地浏览器未连接时，n8n Assistant 会使用虚拟浏览器。想改用本地浏览器，请选择对话输入框旁边的 **+**，然后选择**连接浏览器**（Connect browser）。

## 前提条件

**实例设置**（Instance settings）> **Assistant** 中的**虚拟浏览器**（Virtual browser）默认开启。实例所有者和管理员可以在那里关闭它。

## 运行浏览器任务

直接在对话中提出任务。例如：

```
Go to news.ycombinator.com and list the titles of the top five posts.
```

n8n Assistant 会启动任务，并在对话输入框上方的**浏览器**（Browsers）卡片中显示它。任务运行期间，你可以继续聊其他事情。任务完成后，n8n Assistant 会在对话中发送结果。

在**浏览器**（Browsers）卡片上，你可以：

* 选择**打开浏览器**（Open browser）观看浏览器的实时画面。
* 选择**停止浏览器任务**（Stop browser task）结束任务。

停止一次回复并不会停止它的浏览器任务。这些任务会在后台继续运行，对话输入框上方的栏会显示正在运行的任务数量。要停止它们，请展开该栏并选择**停止所有任务**（Stop all tasks）。这会停止对话中的所有后台任务，不只是浏览器任务。

## 接管虚拟浏览器

当 n8n Assistant 请求你的帮助时，或它在工作期间的任何时刻，你都可以接管虚拟浏览器。

### 当 n8n Assistant 请求帮助时

n8n Assistant 无法替你登录、完成双因素认证或输入验证码。当它需要你时，**浏览器**（Browsers）卡片中的任务会显示 **Needs you**，n8n 会把浏览器的控制权交给你。

1. 选择**打开浏览器**（Open browser）。浏览器会显示 **You have control of the browser** 以及 n8n Assistant 需要你做什么。
2. 在实时画面中完成这一步，例如登录该网站。
3. 选择**我完成了**（I'm done），把控制权交还给 n8n Assistant。

如果 n8n Assistant 请你登录，且已启用保存登录信息，n8n 随后会询问是否保存你的登录信息。请参考[保存登录信息以供后续任务使用](#保存登录信息以供后续任务使用)。

### 随时接管

你也可以在 n8n Assistant 工作期间接管控制，例如纠正页面上的某些内容。在你交还控制权之前，n8n Assistant 会一直等待。

1. 选择**打开浏览器**（Open browser），悬停在实时画面上，然后选择**接管**（Take over）。
2. 在实时画面中进行你的修改。
3. 选择**我完成了**（I'm done）。
4. 可选：在**告诉 n8n Assistant 你改了什么**（Let n8n Assistant know what you changed）中描述你的操作，以便它继续工作，然后选择**完成**（Done）。不想留言直接交还控制权时，选择**跳过**（Skip）。

## 保存登录信息以供后续任务使用

每个任务都在一个全新的浏览器中开始，没有任何已登录网站。启用保存登录信息后，n8n Assistant 可以保留你在某网站的登录状态，下次无需重新登录。

保存登录信息默认关闭。需要实例所有者或管理员先开启。请参考[控制哪些网站可以保存登录信息](#控制哪些网站可以保存登录信息)。

:::caution
保存的登录信息会让你保持登录状态，因此后续任务中 n8n Assistant 会以你的身份在该网站上工作。只为你放心让 n8n Assistant 这样做的网站保存登录信息，并删除不再需要的登录信息。
:::

当 n8n Assistant 请你登录某网站时，在你登录并选择**我完成了**（I'm done）之后，n8n 会询问 **Save your login?**。选择**保存登录信息**（Save login）或**暂不**（Not now）。n8n 会在任务停止使用该浏览器时保存登录信息。

下次 n8n Assistant 打开该网站时，它会询问是否使用你保存的登录信息。可选择**用我保存的登录信息打开**（Open with my saved login）、**不使用我保存的登录信息打开**（Open without my saved login）或**拒绝**（Deny）。n8n Assistant 每个任务都会询问，即使是你已经允许过的网站。浏览器使用你保存的登录信息时，会显示 **This session uses your saved login from `<date>`**。

保存的登录信息只属于你，其他用户无法使用。

### 管理你已保存的登录信息

要查看或删除已保存的登录信息，请前往**设置**（Settings）> **个人资料与偏好**（Profile & preferences），并在**保存的登录信息**（Saved logins）下选择**打开已保存的浏览器登录信息**（Open saved browser logins）。**保存的登录信息**（Saved logins）分区只在保存登录信息功能开启时显示，或在管理员关闭后你仍留有此前的登录信息时显示。

删除某个登录信息后，下次 n8n Assistant 打开该网站时你需要重新登录。

### 控制哪些网站可以保存登录信息

保存登录信息默认关闭。实例所有者或管理员在**实例设置**（Instance settings）> **Assistant** > **虚拟浏览器的保存登录信息**（Saved logins for virtual browser）中开启。选项包括：

* **禁用**（Disabled，默认）：n8n Assistant 不保存也不使用登录信息。
* **所有网站**（All sites）：用户可以为任意网站保存登录信息。
* **特定网站**（Specific sites）：用户只能为**允许的网站**（Allowed sites）中列出的网站保存登录信息。
* **除以下网站外的所有网站**（All sites except）：用户可以为**被阻止的网站**（Blocked sites）以外的任意网站保存登录信息。

每行添加一个网站，或用逗号分隔。n8n 会把每个网站保存为其主域名，并覆盖所有子域名。例如，n8n 会把 `mail.google.com` 保存为 `google.com`，覆盖所有 `google.com` 网站。

只想为团队需要的网站开放保存登录信息时，请使用**特定网站**（Specific sites）。如果你把设置改为**禁用**（Disabled），n8n Assistant 会停止使用保存的登录信息，但 n8n 不会删除它们。用户仍可在**设置**（Settings）> **个人资料与偏好**（Profile & preferences）中删除自己的登录信息。

## 控制虚拟浏览器能访问什么

* **网站**：n8n Assistant 打开一个新网站前会请求你的许可：**允许 n8n Assistant 在"`<task>`"浏览器中打开 `<host>` 吗？**（Allow n8n Assistant to open `<host>` in the "`<task>`" browser?）可选择**本次会话内始终允许 `<host>`**（Always allow `<host>` during this session）对对话余下部分生效，选择**仅本次允许**（Allow once）只对当前浏览器任务生效，或选择**拒绝**（Deny）。
* **凭据**：n8n Assistant 保存它在浏览器中配置的凭据前会请求你的许可：**允许 n8n Assistant 从"`<task>`"浏览器保存凭据吗？**（Allow n8n Assistant to save a credential from the "`<task>`" browser?）每个凭据都会单独询问。n8n Assistant 永远看不到密钥。n8n 会把密钥从页面直接移入凭据。你需要拥有在项目中创建凭据的权限。
* **管理员权限**：实例所有者和管理员可以在**实例设置**（Instance settings）> **Assistant** > **权限**（Permissions）中修改这两项提示。本地浏览器使用相同的设置：
  * **获取 URL**（Fetch URLs，位于 **Web** 下）：**允许**（Allow）会跳过网站提示。**阻止**（Block）则阻止浏览器任务启动。
  * **从浏览器会话创建凭据**（Create credentials from a browser session，位于 **Credentials** 下）：**阻止**（Block）会禁止 n8n Assistant 在两种浏览器中创建凭据。在虚拟浏览器中，即使设为**允许**（Allow），n8n Assistant 保存每个凭据前仍会询问，因为你正是通过这条提示核对凭据详情的。

## 虚拟浏览器的额度消耗

虚拟浏览器消耗 [Assistant 额度](/deploy/use-n8n-cloud/assistant-credits/)，这是在 n8n Assistant 为 AI 模型令牌消耗的额度之外的：

| 用途                                                           | Assistant 额度 |
| --------------------------------------------------------------- | ----------------- |
| 浏览器每开启一分钟，包括你接管控制期间 | 0.2               |
| 经位置代理传输的每 MB 数据                        | 1.2               |

n8n 从浏览器打开到关闭计时，向上取整到整分钟。只有当任务需要浏览器看起来位于某个特定国家时（例如查询当地价格），n8n Assistant 才会使用位置代理。

## 虚拟浏览器的限制

* 浏览器闲置 15 分钟后，n8n 会将其关闭。
* 如果你在 30 分钟内没有交还控制权，n8n 会关闭浏览器。
* 虚拟浏览器无法使用你在自己浏览器中已登录的网站。要使用这些网站，请改用[本地浏览器](/build/ways-of-building-workflows/n8n-assistant/browser-use/)，或保存登录信息。
* 虚拟浏览器不能作为已发布工作流的一部分运行。

## 相关资源

* [使用 n8n Assistant](/build/ways-of-building-workflows/n8n-assistant/)
* [使用 Browser Use](/build/ways-of-building-workflows/n8n-assistant/browser-use/)
