---
title: "应用限制与故障排查"
description: "适用于 n8n 应用的限制，例如连接数、版本数、智能体消息数和请求速率，以及常见应用错误的修复方法。"
---


适用于 n8n 应用的限制，例如连接数、版本数、智能体消息数和请求速率，以及常见应用错误的修复方法。

本页列出适用于 n8n 应用的各项限制，并说明如何修复你和应用的用户可能看到的常见错误。

:::note
**功能可用性**

应用在以下套餐上可用：

* **n8n Cloud**：Starter、Pro
* **自托管**：所有版本

应用在 n8n Cloud 企业版上不可用。应用自 n8n 3.7.0 起可用。在自托管 n8n 上，需要实例管理员[设置应用](/deploy/host-n8n/configure-n8n/set-up-apps/)。在 n8n Cloud 上，应用正在逐步推出，你的实例中可能还看不到。
:::

:::note
**预览状态**

应用目前处于预览（Preview）阶段，未来版本可能发生变化。请避免在生产环境中依赖它。预览阶段的含义请参见[了解功能可用性](/administer/understand-feature-availability/#feature-maturity-preview-ga-deprecated-and-removed)。
:::

:::note
**企业版能力支持有限**

应用对企业版能力的支持有限。它部分支持以下企业版能力：

* **SSO**
* **RBAC 与项目范围限定**
* **队列模式与多 main**

其他企业版能力要么不适用于应用，要么应用尚不支持。完整的企业版能力列表请参见[了解功能可用性](/administer/understand-feature-availability/#enterprise-capabilities)。
:::

## 应用限制

以下是默认限制。在自托管 n8n 上，实例管理员可以用[应用环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/apps/)修改其中大部分。

### 每个应用的限制

| 限制                | 取值                                                                                       |
| -------------------- | ------------------------------------------------------------------------------------------- |
| 连接数          | 50                                                                                          |
| n8n 保留的版本数   | 最近 20 个，外加已发布版本和最近一次构建成功的版本 |
| **应用标题**（App title）长度 | 128 个字符                                                                              |
| **应用 URL**（App URL）长度   | 54 个字符。在 n8n Cloud 上为 52 个字符减去你实例名称的长度           |
| 构建时长           | 10 分钟。超时的构建会失败。                                                |

### 使用应用的人的限制

| 限制                                                                 | 取值            |
| --------------------------------------------------------------------- | ---------------- |
| 单个请求插入数据表的行数                        | 100              |
| 应用发出的单个请求的大小，例如工作流输入或新增行 | 1 MB             |
| 发给智能体的单条消息长度                                     | 8,000 个字符 |
| 每个人在每个应用中发给智能体的消息数                     | 每小时 100 条      |
| 每个人在每个应用中同时进行中的智能体回复数        | 2                |
| 所有应用合计同时进行中的智能体回复数                    | 20               |
| 所有应用合计同时进行中的工作流运行数                    | 20               |

发给智能体的一条新消息，以及对智能体所提问题的一条回答，都计为消息。

在有多个 main 实例的自托管 n8n 上，n8n 会在每个 main 实例上分别计算这些限制。例如，有两个 main 实例时，应用可以同时运行最多 40 个工作流。

n8n 还会限制每个网络地址每分钟的请求数和登录次数。这些限制对正常使用来说足够宽松。从同一个办公网络使用应用的人共享同一个网络地址，也就共享同样的限额。

### 长时间运行的工作流

当应用运行一个工作流时，n8n 会最多等待 60 秒来获取结果。如果工作流耗时更长，它会继续运行，应用则持续检查结果，直到工作流完成。请把应用设计成能显示工作流仍在运行的样子，例如让 n8n Assistant 添加一条加载提示。

## 应用编辑器中的错误排查

### 应用构建失败

预览会显示 **App build failed**（应用构建失败）。n8n 无法构建应用的最新版本。请让 n8n Assistant 修复它，例如"构建失败了，请修复"。已发布的应用不受影响。如果 Assistant 尝试三次后仍无法修复构建，它会停下来并说明问题。请换一种方式描述你想要的修改，或在**查看版本**（View versions）中恢复较早的版本。

### 无法预览应用

**预览**（Preview）标签页显示 **You can't preview this app**（你无法预览这个应用）。只有能编辑应用的人才能预览它。请请项目管理员给你项目编辑者或管理员角色。你仍然可以打开已发布的应用。

### 某个连接需要你处理

当某个连接出现问题时，**配置**（Configure）标签页会显示一个徽标：

* `This workflow hasn't been published yet` 或 `This agent hasn't been published yet`：发布该工作流或智能体。在此之前，使用它的那部分应用会显示错误。
* `This resource is no longer in the project`：有人删除了该资源，或把它移动到了另一个项目。把它移回来，或让 n8n Assistant 修改应用以不再使用该资源，然后移除这个连接。

### 应用草稿已变更

n8n 会显示 `The app draft changed`，并请求你重新加载页面。在你处理应用期间，其他人修改了它。请重新加载页面获取最新版本，然后再重新做你的修改。

### 无法删除应用

应用正在构建时无法删除。等构建完成后再试。

## 使用应用时的错误排查

应用如何展示错误取决于 n8n Assistant 如何构建它。大多数应用会显示 n8n 发来的消息，所以下面这些就是人们最常看到的信息。

### 无权访问某个应用

应用显示 `You don't have access to this app. Contact your project administrator.`。这个人没有该应用所属项目的访问权，或其项目角色不允许查看应用，例如 Chat user（聊天用户）角色。请以 viewer（查看者）、editor（编辑者）或 admin（管理员）角色把他们加入项目。变更会在大约 30 秒内生效。参见[谁可以打开应用](/build/build-apps/publish-and-share-an-app/#谁可以打开应用)。

### 登录未完成

应用显示以下消息之一：

* `App sign-in expired or is invalid. Open the app again to restart sign-in.`
* `App sign-in was canceled. Open the app again to restart sign-in.`
* `Restart app sign-in in this browser.`

登录没有完成，或它开始于另一个浏览器或标签页，而那个页面已经关闭。请在你现在使用的浏览器中重新打开应用，以重新开始登录。

### 应用地址打不开

应用尚未发布，或有人修改了它的**应用 URL**。检查应用是否显示 **Published**（已发布），并从**发布**（Publish）旁边的分享图标复制当前链接。

### 工作流或智能体未发布

应用显示 `The bound workflow is not published. Publish it so the app can run it.` 或 `The bound agent is not published. Publish it so the app can chat with it.`。请发布该工作流或智能体，或再次发布应用，以一并发布尚未发布的所连接工作流和智能体。

### 工作流不允许应用调用它

应用显示 `The bound workflow does not allow this app to call it. Check its "This workflow can be called by" setting.`。请打开工作流的设置并修改 **This workflow can be called by**（此工作流可由哪些工作流调用），允许来自应用所属项目的工作流。参见[配置工作流设置](/build/manage-workflows/configure-workflow-settings/#this-workflow-can-be-called-by)。

### 工作流无法从应用运行

应用显示 `The bound workflow cannot run from an app. Check its trigger and nodes in n8n.`。该工作流不是以 **Execute Sub-workflow Trigger**（执行子工作流触发器）开头，或者它包含一个表单（Form）节点。相关要求参见[连接工作流](/build/build-apps/connect-workflows-data-tables-and-agents/#连接工作流)。

### 工作流失败

应用显示 `The workflow failed.`。工作流运行了，但因错误而停止。出于安全考虑，应用不会显示细节。如果该工作流保存失败的执行，可以打开工作流的执行记录查找错误。要在应用中显示一条特定的消息，请用 **Stop and Error**（停止并报错）节点结束出错的分支。

### 智能体错误

| 消息                                                                                        | 原因与修复                                                                                       |
| ---------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| `The agent is busy. Try again in a moment.`                                                    | n8n 已达到来自应用的 20 个进行中智能体回复的上限。请等待后重试。            |
| `Too many agent chats are in progress. Wait for one to finish, then try again.`                | 此人在这个应用中已经有两条与智能体进行中的回复。请等一条回复完成。 |
| `You sent too many messages to the agent. Try again later.`                                    | 此人达到了在这个应用中每小时 100 条消息的上限。请等待后重试。               |
| `The agent is waiting for an answer in this session. Resume it before you send a new message.` | 智能体提了一个问题。请先回答它，再发送新消息。                                |
| `The agent could not answer.`                                                                  | 智能体遇到了错误。请在 n8n 中查看该智能体的会话了解详情。                         |

### 资源已不在项目中

应用显示 `The bound workflow is no longer in the app project.`。数据表和智能体同理，把消息中的 `workflow` 换成 `data table` 或 `agent`。有人删除了该资源，或把它移动到了另一个项目。把它移回来，或让 n8n Assistant 修改应用。

## 相关资源

* [构建应用](/build/build-apps/)
* [创建和编辑应用](/build/build-apps/create-and-edit-an-app/)
* [连接工作流、数据表和智能体](/build/build-apps/connect-workflows-data-tables-and-agents/)
* [发布和共享应用](/build/build-apps/publish-and-share-an-app/)

