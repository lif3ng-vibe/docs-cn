---
title: "Respond to Webhook"
---


这里是 n8n（工作流自动化平台）Respond to Webhook 节点的文档，包含使用指引和示例链接。

使用 Respond to Webhook 节点控制对传入 Webhook 的响应。此节点与 [Webhook](/integrations/builtin/core-nodes/n8n-nodes-base-webhook/) 节点配合使用。

:::note
**只对第一个数据条目运行一次**

Respond to Webhook 节点只运行一次，使用第一个传入的数据条目。更多信息参见 [返回多个数据条目](#return-more-than-one-data-item-deprecated)。
:::

## 节点版本

本页描述的是**节点版本 1.5**，自 n8n 1.123.0 起它是新建 **Respond to Webhook** 节点的默认版本。

| 节点版本                 | 状态      | 可用版本起 | 变更类型                            | 摘要                                                                   |
| ------------------------ | --------- | ---------- | ----------------------------------- | ---------------------------------------------------------------------- |
| [1.5](#node-version-1.5) | Default   | n8n 1.103.0 | Added                               | 当触发器使用流式传输时，以流式返回响应。                               |
| [1.4](#node-version-1.4) | Supported | n8n 1.96.0  | Added, Connections changed          | **Response** 输出变为可选，且默认关闭。                                |
| [1.3](#node-version-1.3) | Supported | n8n 1.94.0  | Output changed, Connections changed | 新增第二个输出，包含发送给 webhook 的响应。                            |
| [1.2](#node-version-1.2) | Supported | n8n 1.90.0  | Behavior changed                    | **Respond With** 不能再使用表达式。                                    |
| [1.1](#node-version-1.1) | Supported | n8n 1.36.0  | Behavior changed                    | 如果工作流中在它之前没有 **Webhook** 节点，则报错停止。                |
| [1](#node-version-1)     | Supported | n8n 0.148.0 | Initial                             | 首个节点版本。                                                         |

各状态的含义以及如何升级到更新的节点版本，参见[节点版本](/integrations/builtin/node-versions/)。

### 选择节点版本

* **新工作流**：使用节点版本 1.5。
* **使用节点版本 1 到 1.4 的现有工作流**：要使用节点版本 1.5，请添加一个新的 **Respond to Webhook** 节点并重新配置。在新节点中检查以下内容：
  * 如果旧节点是版本 1 或 1.1 且 **Respond With** 使用了表达式，请改为固定值。从节点版本 1.2 起，**Respond With** 不再接受表达式。
  * 如果旧节点是版本 1.3 且你使用了它的 **Response** 输出，请开启 **Enable Response Output Branch** 来恢复该输出。

## 如何使用 Respond to Webhook <a id="how-to-use-respond-to-webhook"></a>

使用 Respond to Webhook 节点：

1. 添加一个 [Webhook](/integrations/builtin/core-nodes/n8n-nodes-base-webhook/) 节点作为工作流的触发器节点。
2. 在 Webhook 节点中，把 **Respond** 设置为 **Using 'Respond to Webhook' node**。
3. 把 Respond to Webhook 节点添加到工作流中的任意位置。如果希望它返回其他节点的数据，请把它放在这些节点之后。

从节点版本 1.1 起，如果它之前没有 **Webhook**、**Form Trigger**、**Chat Trigger** 或 **Wait** 节点，节点会报错 `No Webhook node found in the workflow` 并停止。

## 节点参数 <a id="node-parameters"></a>

这些参数适用于节点版本 1.5。使用这些参数配置节点行为。

### Respond With <a id="respond-with"></a>

选择要在 webhook 响应中发送的数据。

* **All Incoming Items**：以输入中的所有 JSON 条目响应。
* **Binary File**：以 **Response Data Source** 中定义的二进制文件响应。
* **First Incoming Item**：以第一个传入条目的 JSON 响应。
* **JSON**：以 **Response Body** 中定义的 JSON 对象响应。
* **JWT Token**：以 JSON Web Token（JWT）响应。
* **No Data**：没有响应负载。
* **Redirect**：重定向到 **Redirect URL** 中设置的 URL。
* **Text**：以 **Response Body** 中设置的文本响应。默认发送 HTML（`Content-Type: text/html`）。

从节点版本 1.2 起，不能通过表达式设置 **Respond With**。

## 节点选项 <a id="node-options"></a>

选择 **Add Option** 查看并设置选项。

* **Response Code**：设置要使用的[响应代码](https://developer.mozilla.org/en-US/docs/Web/HTTP/Status)。
* **Response Headers**：定义要发送的响应头。
* **Put Response in Field**：在以 **All Incoming Items** 或 **First Incoming Item** 响应时可用。设置包含响应数据的字段名称。
* **Enable Streaming**：启用后，使用流式传输把数据返回给用户。需要触发器配置了 **Response mode** 为 **Streaming**。默认开启。自节点版本 1.5 起。

## n8n 如何保护 HTML 响应 <a id="how-n8n-secures-html-responses"></a>

:::note
**功能可用性**

自 n8n 1.103.0 起，n8n 会自动把发给 webhook 的 HTML 响应用 `<iframe>` 标签包裹。
:::

从 n8n 1.103.0 开始，n8n 会自动把发给 webhook 的 HTML 响应用 `<iframe>` 标签包裹。这是一种保护实例用户的安全机制。

这带来以下影响：

* HTML 在沙箱化的 iframe 中渲染，而不是直接在父文档中渲染。
* 试图访问顶层窗口或本地存储的 JavaScript 代码会失败。
* 沙箱化的 iframe 中无法使用身份验证头（例如 basic auth）。你需要改用其他方式，例如在 HTML 中内嵌短时效的访问令牌。
* 相对 URL（例如 `<form action="/">`）无法使用。请改用绝对 URL。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Respond to Webhook 的集成模板](https://n8n.io/integrations/respond-to-webhook)或[搜索全部模板](https://n8n.io/workflows/)。

## 工作流行为 <a id="workflow-behavior"></a>

使用 Respond to Webhook 节点时，工作流的行为如下：

* 工作流执行结束但没有执行 Respond to Webhook 节点：返回带 200 状态的标准消息。
* 在第一个 Respond to Webhook 节点执行之前工作流出错：工作流返回带 500 状态的错误消息。
* 第二个 Respond to Webhook 节点在第一个之后执行：工作流会忽略它。
* Respond to Webhook 节点执行了但并不存在 webhook：工作流会忽略该 Respond to Webhook 节点。

## 输出发送给 webhook 的响应 <a id="output-the-response-sent-to-the-webhook"></a>

默认情况下，Respond to Webhook 节点只有一个输出分支，包含节点的输入数据。

你也可以选择启用第二个输出分支，包含发送给 webhook 的响应。要启用此二级输出，请在画布上打开 **Respond to Webhook** 节点并选择 **Settings** 标签页，激活 **Enable Response Output Branch** 选项。此选项自节点版本 1.4 起可用。节点版本 1.3 始终有两个输出。

此时节点将有两个输出：

* **Input Data**：原始输出，传递节点的输入。
* **Response**：发送给 webhook 的响应对象。

## 返回多个数据条目（已弃用） <a id="return-more-than-one-data-item-deprecated"></a>

:::caution
**功能可用性**

自 n8n 1.22.0 起，通过本节中的变通方法返回多个数据条目已被弃用。在后续版本中，n8n 增加了使用 **All Incoming Items** 选项返回全部数据条目的支持。
:::

Respond to Webhook 节点只运行一次，使用第一个传入的数据条目。使用[表达式](/build/work-with-data/expressions-versus-data-nodes/)时也是如此。你无法用 Loop 节点强制循环：工作流会运行，但 webhook 响应仍只包含第一次执行的结果。

如果需要返回多个数据条目，可以从以下选项中选择：

* 不使用 Respond to Webhook 节点，而是使用 Webhook 节点 **Respond** 中的 **When Last Node Finishes** 选项。当你想返回工作流最终输出的数据时使用此方式。
* 使用 [Aggregate](/integrations/builtin/core-nodes/n8n-nodes-base-aggregate/) 节点把多个条目合并为单个条目，再把数据传给 Respond to Webhook 节点。把 **Aggregate** 设置为 **All Item Data (Into a Single List)**。

## 版本历史

最新的节点版本在前。每个条目只列出与上一个节点版本相比的变更。每条 **Upgrade from** 说明列出了[升级到更新的节点版本](/integrations/builtin/node-versions/#move-to-a-newer-node-version)时需要在新节点中检查的内容。

### 节点版本 1.5 <a id="node-version-1.5"></a>

自 n8n 1.103.0 起可用。自 n8n 1.123.0 起为新建节点的默认版本。

* **Added**：新增 **Enable Streaming** 选项，默认开启。当触发器使用 **Streaming** 作为响应模式时，节点会以流式方式把响应传给调用方。更早的节点版本不支持流式。

### 节点版本 1.4 <a id="node-version-1.4"></a>

自 n8n 1.96.0 起可用。

* **Added**：在 **Settings** 标签页新增 **Enable Response Output Branch**，默认关闭。
* **Connections changed**：除非开启 **Enable Response Output Branch**，否则节点只有一个输出。节点版本 1.3 始终有两个。

**Upgrade from node version 1.3**：如果有节点连线到 **Response** 输出，请开启 **Enable Response Output Branch** 以保留该输出。

### 节点版本 1.3 <a id="node-version-1.3"></a>

自 n8n 1.94.0 起可用。

* **Output changed**：新增第二个输出 **Response**，包含节点发送给 webhook 的响应。
* **Connections changed**：节点始终有两个输出 **Input Data** 和 **Response**。

### 节点版本 1.2 <a id="node-version-1.2"></a>

自 n8n 1.90.0 起可用。

* **Behavior changed**：**Respond With** 只接受固定值。更早的节点版本接受表达式。

**Upgrade from node version 1.1**：如果 **Respond With** 使用了表达式，请改为固定值。

### 节点版本 1.1 <a id="node-version-1.1"></a>

自 n8n 1.36.0 起可用。

* **Behavior changed**：如果它之前没有 **Webhook**、**Form Trigger**、**Chat Trigger** 或 **Wait** 节点，节点会报错 `No Webhook node found in the workflow` 并停止。节点版本 1 无响应也能运行。

**Form Trigger** 节点从 n8n 1.39.0 起计入，**Chat Trigger** 节点从 n8n 1.56.0 起计入，**Wait** 节点从 n8n 1.62.1 起计入。在更早的版本中，即使这些节点之一位于它之前，节点也会报此错误停止。

### 节点版本 1 <a id="node-version-1"></a>

自 n8n 0.148.0 起可用。

* **Initial**：首个节点版本。
