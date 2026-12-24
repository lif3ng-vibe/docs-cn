---
title: "Microsoft SharePoint Trigger"
---


了解如何在 n8n 中使用 Microsoft SharePoint Trigger 节点。当 Microsoft SharePoint 中的文件或列表项发生变更时启动工作流。

用 Microsoft SharePoint Trigger 节点在 [Microsoft SharePoint](https://www.microsoft.com/en-us/microsoft-365/sharepoint/collaboration) 中的文件或列表项发生变更时启动工作流。

该节点监控一个站点上的一个文档库或一个列表。它按你设定的时间表检查变更。每次检查最多启动一次工作流。如果自上次检查以来有多个条目发生了变更，它们会在同一次执行中一起到达，检查读取到的每个条目各对应一个条目（item）。如果没有任何变更，节点就不会启动执行。

本页介绍节点监控什么、它会产生哪些事件，以及基于它构建之前需要了解的常见问题。

:::note
**凭据**

该节点支持 [Microsoft OAuth2 凭据](/integrations/builtin/credentials/microsoft/)和 [Microsoft Entra Service Principal 凭据](/integrations/builtin/credentials/microsoftentraserviceprincipal/)，不支持 Microsoft SharePoint 凭据。

对于 OAuth2 凭据，在 **Scope** 字段中输入 `openid offline_access Sites.Read.All`。对于 Service Principal 凭据，请为应用注册授予 `Sites.Read.All` [应用程序权限](/integrations/builtin/credentials/microsoftentraserviceprincipal/#required-application-permissions-by-node)。如果你的组织按站点逐一授权，请改用 `Sites.Selected`，并且需要管理员[授予应用访问每个站点的权限](/integrations/builtin/credentials/microsoftentraserviceprincipal/#grant-access-per-site)。

即使没有用户登录，触发器也会持续检查，因此在生产环境中请使用 Service Principal 凭据。当用户的会话被撤销时，用户凭据就会失效。
:::

:::note
**政府云支持**

如果你使用的是政府云租户（US Government、US Government DOD 或 China），请在 Microsoft 凭据配置中选择合适的 **Microsoft Graph API Base URL**。
:::

## 节点监控什么

选择一个 **Site**，然后把 **Resource** 设为你要监控的内容：

* **Document Library**：监控一个文档库中的文件。在 **Document Library** 中选择该库。
* **List**：监控一个列表中的条目。在 **List** 中选择该列表。

每个字段都提供选择器和手动输入值两种方式。除非选择器无法找到你需要的内容（例如你的组织按站点逐一授权时），否则请使用选择器。**Site** 字段在 **By URL** 模式下也接受站点地址。

节点监控整个文档库或整个列表，无法缩小到某一个文件夹。Microsoft Graph 的变更流无法在服务端过滤，也不会报告被变更文件所在的文件夹路径，因此没有可靠的过滤依据。

## 事件

在 **Events** 中选择事件。两个事件默认都开启。

* **Changed**：文件或条目被添加、编辑、重命名或移动，或其元数据发生了变更。
* **Deleted**：文件或条目被删除。

无论监控哪种资源，文件夹都不会产生事件。

### 为什么没有单独的 Created 事件

Microsoft Graph 的变更流报告每个条目的最新状态，而不是每次变更。新建的条目和被编辑过的条目到达时看起来一样，因此节点把两者都报告为 **Changed**，而不去猜测。

如果你需要区分新建条目和被编辑的条目，可以在工作流中比较 `createdDateTime` 与 `lastModifiedDateTime`，并把结果当作提示而非事实。在两次检查之间先创建又被编辑的条目只会到达一次，且两个时间戳不同。

## 节点检查的频率

**Poll Times** 设定节点检查变更的频率，默认每分钟一次。

预设选项最密是每分钟一次。**Custom** cron 表达式可以更细，精确到秒，但远没到这个频率有用时，Microsoft 就已经对请求限流了。

变更会在下一次检查时被取到。默认设置下，一次检查大约读取 40 页变更，如果时间用完会提前停止。如果还有更多变更在等待，节点会保存自己的位置并在下次检查时继续。因此，大量变更会分多次执行到达，清完这些变更所需的时间可能超过一个轮询间隔。

## 输出

节点会按照 Microsoft Graph 返回的原样输出每个变更条目，不做任何重塑。字段取决于你监控的资源以及该条目上发生了什么。

带 `deleted` 属性的条目表示删除；不带该属性的条目表示变更。

监控列表时，条目会携带该列表项的身份信息。节点读取 Microsoft Graph 的默认负载（payload），不展开条目的 `fields`，因此不要指望条目里带列值。要读取某一列，请在触发器后接一个 Microsoft SharePoint 节点，用 `id` 获取该条目。

删除条目携带的信息远少于变更条目，因为 Microsoft Graph 会从中丢弃大多数字段。只能指望条目中有该条目的 `id` 和 `deleted` 属性，不要依赖其他任何字段存在。如果你的工作流需要被删除条目的名称，请自行记录见过的条目，以 `id` 为键。

监控文档库时，不要指望条目携带 `parentReference.path`。用 `webUrl` 来确定文件的位置。

## 常见问题

### 已有的文件和条目不会触发工作流

发布工作流时，节点从那一刻开始监控。已存在的文件和条目不会产生事件。要处理文档库中已有的内容，请改用 [Microsoft SharePoint 节点](/integrations/builtin/app-nodes/n8n-nodes-base-microsoftsharepoint/)。

### 编辑节点后变更丢失

更改 **Authentication** 方式、**Site**、**Resource**、**Document Library** 或 **List** 会重置已保存的位置。节点会从那一刻开始监控，不会报告更早的变更。更换同类型的另一个凭据则保留该位置。

### 工作流未激活期间变更丢失

如果节点长时间没有运行，其保存的位置可能在 Microsoft 侧过期。此时节点会从那一刻开始监控，并写入一条警告日志。位置过期期间发生的变更不会被报告。

### 同一条目到达多次

在同一次检查内，节点会合并对同一条目的重复变更。跨检查时，在处理大量变更的过程中，同一条目可能到达多次。请把工作流设计成同一条目重复到达也无害。

### 测试显示了条目，但没有我的变更

在编辑器中测试节点不会移动已保存的位置，因此测试绝不会消费真实事件。测试会列出文档库或列表中已存在的条目，最多一页。它不会等待变更发生，也永远不会显示删除。用它来查看条目的结构，而不是检查你的事件选择。

### 节点报告找不到文档库或列表

如果被监控的文档库或列表无法再访问（例如有人删除了它），节点会报告一个错误，指明该文档库或列表以及它查找的站点。节点会保留已保存的位置，因此目标恢复后它会继续。重命名不会破坏节点，因为它按 ID 监控。如果你在 **By ID or Title** 模式下输入的是列表标题，重命名就会破坏它。

### 权限错误不指明文档库或列表

如果凭据失去访问权限，Microsoft Graph 通常会返回权限错误。节点会原样报告该错误，因此不会指明是哪个文档库或列表。请检查凭据的作用域以及已登录账户对该站点的访问权限。

### 同一种错误并非每次检查都出现

检查失败时，节点会报告该失败。同一个失败持续出现时，节点最多每小时再次报告一次，其间会向日志写入一条警告，这样持续存在的问题就不会塞满你的执行列表。不同的失败会立即报告，一次成功的检查会清除记录。在编辑器中测试时则总是报告失败。

## 相关资源

n8n 为 Microsoft SharePoint 提供了一个应用节点。更多信息参见 [Microsoft SharePoint 节点文档](/integrations/builtin/app-nodes/n8n-nodes-base-microsoftsharepoint/)。

该节点读取的变更流的详细信息，参见 [Microsoft 的 driveItem delta 文档](https://learn.microsoft.com/en-us/graph/api/driveitem-delta)和 [listItem delta 文档](https://learn.microsoft.com/en-us/graph/api/listitem-delta)。

