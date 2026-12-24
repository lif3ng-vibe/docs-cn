---
title: "推送与拉取更改"
description: "把工作发送到 Git，以及把 Git 上的工作拉取到你的实例。"
---


把工作发送到 Git，以及把 Git 上的工作拉取到你的实例。

使用推送（push）与拉取（pull），把你的工作发送到 Git，并把 Git 上的更改取回到你的 n8n 实例。

:::note
**功能可用性**

环境（经典版）可用于：

* **n8n Cloud**：企业版
* **自托管**：Business、企业版

环境（经典版）自 n8n 1.1.0 起可用。
:::

:::note
**新版本已推出**

这些页面介绍的是环境（经典版）。新版本参见 [环境](/administer/environments/)。环境自 n8n 2.47.0 起在 n8n Cloud 企业版和自托管企业版上可用。环境目前处于 Preview 阶段，未来版本可能变化。要对比两个版本并升级实例，参见 [从环境（经典版）升级](/administer/environments/upgrade-from-environments-classic/)。
:::

本文假定你对 Git 的概念和术语有一定了解。n8n 如何与 Git 协作的入门介绍参见 [Git 与 n8n](/administer/use-source-control-and-environments/use-git-in-n8n/)。

:::note
**建议：不要向同一个 n8n 实例既推送又拉取**

你可以把工作从实例推送到分支，再拉取到同一个实例。n8n 不建议这样做。为了降低合并冲突和覆盖工作的风险，请尽量建立工作单向流动的流程：要么只流向 Git，要么只来自 Git，不要两者兼有。
:::

## 获取他人的工作 <a id="fetch-other-peoples-work"></a>

:::note
**n8n 角色决定哪些用户可以拉取（fetch）更改**

你必须拥有实例所有者或实例管理员身份才能从 Git 拉取更改。
:::

要从 Git 拉取工作，在主菜单中选择 **Pull** <img src="/img/ljb24ucG5n-pull-icon.png" alt="拉取图标" data-size="line">。

<details>

<summary>查看截图</summary>

<figure><img src="/img/9zZWQucG5n-pull-push-menu-closed.png" alt=""><figcaption><p>菜单收起时的拉取与推送按钮</p></figcaption></figure>

<figure><img src="/img/cGVuLnBuZw-pull-push-menu-open.png" alt=""><figcaption><p>菜单展开时的拉取与推送按钮</p></figcaption></figure>

</details>

n8n 可能会显示一条关于覆盖本地更改的警告。选择 **Pull and override**，用 Git 中的内容覆盖你的本地工作。

当更改中包含新的变量或凭据存根（credential stub）时，n8n 会提醒你：在使用它们之前需要先填好这些条目的值。

:::note
**已删除资源的处理方式**

当工作流、凭据、变量、标签和数据表从仓库中删除时，你本地这些资源的版本不会被自动删除。相反，在你拉取仓库更改时，n8n 会提示你哪些资源已过时，并询问你是否要删除它们。
:::

### 拉取时工作流与凭据的属主可能变化 <a id="workflow-and-credential-owner-may-change-on-pull"></a>

当你从 Git 拉取到 n8n 实例时，n8n 会尝试把工作流和凭据分配给匹配的用户或项目。

如果原属主是用户：

如果两个实例上存在同一个属主（邮箱匹配），属主保持不变。如果原属主不在新实例上，n8n 会把执行拉取的用户设为工作流属主。

如果原属主是[项目](/administer/manage-users-and-access/set-permissions-and-roles-rbac/)：

n8n 按项目 ID 匹配。如果新实例上没有该 ID 的项目，n8n 会以相同的 ID 和名称创建一个项目，执行拉取的用户成为其项目管理员，随后 n8n 把工作流和凭据导入该项目。

### 拉取时自动发布工作流 <a id="auto-publish-workflows-on-pull"></a>

拉取时，你可以使用拉取弹窗中的 **Auto-publish pulled version** 下拉框选择自动发布工作流。共有三种模式：

* **Off**（默认）：不尝试发布任何工作流。工作流保持当前的本地发布状态；唯一的例外是 Git 中已归档的工作流：n8n 会将其取消发布。
* **If workflow already published**：只尝试发布已在此实例上发布的工作流。新工作流不会被发布。
* **On**：尝试发布所有被拉取的工作流，包括新工作流。

拉取弹窗每次都会把 **Auto-publish pulled version** 重置为 **Off**。n8n 不会记住你的选择，也不允许你设置不同的默认值，所以每次拉取时都要重新选择模式。如果想每次都以相同模式拉取，可以调用 [API 的拉取端点](/administer/use-source-control-and-environments/use-environments-via-api/)并设置 `autoPublish`。

无论自动发布设置如何，n8n 都不会自动发布已归档的工作流。

在启用自动发布的拉取完成后，n8n 会显示一个结果弹窗，列出哪些工作流发布成功、哪些失败。如果工作流存在校验错误或缺少凭据，发布可能会失败。

自动发布也可以通过 [API](/connect/n8n-api/api-reference/) 使用：在拉取端点上设置 `autoPublish` 参数，取值为 `none`、`published` 或 `all`。

### 拉取可能导致短暂的服务中断 <a id="pulling-may-cause-brief-service-interruption"></a>

如果 **Auto-publish pulled version** 发布的工作流本来就处于已发布状态，n8n 会在拉取期间先取消发布，再用拉取到的更改重新发布。这可能导致该工作流有几秒钟的停机。

在 **Auto-publish pulled version** 设为 **Off** 时，n8n 不会这样做。已发布的工作流继续运行当前已发布的版本，拉取到的更改要等你发布后才会生效。例外是 Git 中已归档的工作流：n8n 会将其取消发布，让它停止运行。

## 把你的工作发送到 Git <a id="send-your-work-to-git"></a>

:::note
**n8n 角色决定哪些用户可以推送更改**

你必须拥有实例所有者、实例管理员或项目管理员身份才能向 Git 推送更改。
:::

要把工作推送到 Git：

1. 在主菜单中选择 **Push** <img src="/img/ljb24ucG5n-push-icon.png" alt="推送图标" data-size="line">。
2. 在 **Commit and push changes** 弹窗中，选择要推送的工作流和数据表。你可以按状态（新增、修改、删除）过滤，也可以搜索条目。n8n 会自动推送标签、变量存根和凭据存根。

   n8n 推送的是工作流当前保存的版本，而不是已发布的版本。之后你需要在远程服务器上单独发布版本。
3. 输入提交信息。它应当是一句话，描述你正在做的更改。
4. 选择 **Commit and Push**。n8n 会把工作发送到 Git，完成后显示成功消息。

## 什么会被提交 <a id="what-gets-committed"></a>

n8n 会把以下内容提交到 Git：

* 工作流，包括它们的标签和工作流属主的邮箱地址。你可以选择推送哪些工作流。
* 凭据存根——ID、名称和类型。其他字段只有在它们是[表达式](https://docs.n8n.io/data/expressions/)时才会包含。你可以选择推送哪些凭据。
* 变量存根：ID、名称和类型。n8n 从不推送变量值。拉取之后，请在目标实例上设置新变量的值。
* 数据表结构（表名与列定义，不含行数据）。你可以选择推送哪些数据表。
* 项目
* 文件夹

## 合并行为与冲突 <a id="merge-behaviors-and-conflicts"></a>

n8n 对源码管理的实现有自己的取舍：它会自动解决凭据和变量的合并冲突，但无法检测工作流上的冲突。

### 工作流 <a id="workflows"></a>

在推送或拉取时，你必须明确告诉 n8n 如何处理工作流。Git 仓库充当唯一可信来源（source of truth）。

拉取时，你可能会被警告本地的工作流副本与 Git 不同，一旦接受，本地副本就会被覆盖。拉取时请小心，不要弄丢重要的更改。

推送时，你的本地工作流会覆盖 Git 中的内容，所以请确保你手上是最新版本，否则可能会覆盖最近的更改。

要避免上述问题，你应当在完成某个工作流的修改后立即把更改推送到 Git，之后就可以安全地拉取了。

为避免丢失数据：

* 设计你的源码管理结构，让工作流单向流动。例如，在开发实例上修改，推送到 Git，再拉取到生产环境。不要在生产实例上修改并推送。
* 不要推送所有工作流，只选你需要的。
* 手动编辑 Git 仓库中的文件时要格外谨慎。

### 凭据、变量与工作流标签 <a id="credentials-variables-and-workflow-tags"></a>

凭据和变量不会出现合并问题，因为由 n8n 决定保留哪个版本。

拉取时：

* 如果标签、变量或凭据不存在，n8n 会创建它。
* 如果标签、变量或凭据已存在，n8n 不会更新它，除非：
  * 你通过 API 或外部方式设置了变量的值。新值会覆盖任何已有值。
  * 凭据的名称发生了变化。n8n 使用 Git 中的版本。
  * 标签的名称发生了变化。n8n 会更新标签名称。重命名标签时要小心，因为标签名是唯一的，拉取过程中的唯一性检查可能引发数据库问题。

推送时：

* n8n 会整体覆盖变量文件和标签文件。
* 如果凭据已存在，n8n 会用你的更改覆盖它，但拉取时不会把这些更改应用到既有凭据上。

### 数据表 <a id="data-tables"></a>

n8n 会在环境之间同步数据表结构（表结构与列定义）。行数据不会被同步。

推送时：

* 你可以选择包含哪些数据表。
* n8n 会导出表名、列名、列类型和列顺序。

拉取时：

* n8n 会创建本地不存在的数据表。
* n8n 会更新已有数据表以匹配 Git 中的结构：添加新列，并移除远程版本中已不存在的列。n8n 会保留其余列中的数据。
* n8n 按项目内的名称匹配数据表。如果你在源环境中删除并重建了同名数据表，或在两个环境中都手动创建了同名数据表，n8n 会把它们视为同一张表：它会把本地表的 ID 对齐到传入的那个，像其他更改一样更新结构，并保留本地行数据。
* 如果某张数据表在本地存在但 Git 中不存在，拉取会删除它，包括它的全部行数据。交互式拉取会在实际操作前的确认对话框中把该表列为 **Deleted**。使用 force 选项的拉取（例如通过 API 或自动化流程）会直接删除该表而不询问。要保留这样的表，请在拉取之前先推送它。

:::caution
**删除列会导致数据丢失**

如果被拉取的数据表相比你的本地版本删除了某些列，n8n 会删除这些列及其数据。此操作无法撤销。在这种情况将要发生时，n8n 会在拉取弹窗中显示警告。
:::

:::note
**用外部密钥保管库管理凭据**

如果你需要在不同的 n8n 环境中使用不同的凭据，请使用[外部密钥](/administer/manage-credentials/use-external-secret-stores/)。
:::

## 故障排查

### 无法推送到只读分支

当实例开启了 **Protected instance** 时，n8n 会显示这个错误。它并不来自 Git 分支上的规则。受保护实例可以拉取但不能推送，例如生产实例。请改为从你的开发实例推送，或在 **Instance settings** > **Environments** 下清除 **Protected instance** 并选择 **Save settings**。这也会允许人们在该实例上编辑工作流。

## 相关资源

* [使用源码管理与环境](/administer/use-source-control-and-environments/)
* [了解源码管理](/administer/use-source-control-and-environments/understand-source-control/)
* [使用环境](/administer/use-source-control-and-environments/work-with-environments/)
* [在 n8n 中使用 Git](/administer/use-source-control-and-environments/use-git-in-n8n/)
* [选择分支模式](/administer/use-source-control-and-environments/choose-branching-patterns/)
* [设置源码管理](/administer/use-source-control-and-environments/set-up-source-control/)
* [比较版本](/administer/use-source-control-and-environments/compare-versions/)
* [在环境之间迁移工作](/administer/use-source-control-and-environments/move-work-between-environments/)
* [通过 public API 以编程方式使用环境](/administer/use-source-control-and-environments/use-environments-via-api/)
* [教程：使用源码管理创建环境](/administer/use-source-control-and-environments/tutorial-create-environments-with-source-control/)
