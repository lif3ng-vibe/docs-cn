---
title: "Wait"
---


本文介绍 n8n（一个工作流自动化平台）中的 Wait 节点，包含使用指引和示例链接。

用 Wait 节点暂停工作流的执行。工作流暂停时，执行数据会被转存到数据库。当恢复条件满足时，工作流会重新加载数据并继续执行。

## 节点版本

本页介绍**节点版本 1.2**，即新建 **Wait** 节点的默认版本。

| 节点版本                 | 状态       | 起始版本                     | 变更类型                                    | 摘要                                                                        |
| ------------------------ | --------- | ------------------------ | ------------------------------------------ | --------------------------------------------------------------------------- |
| [1.2](#node-version-1.2) | Default   | n8n 2.50.0 和 n8n 3.4.0  | Behavior changed                           | **Custom HTML** 表单元素按原样显示表达式值。                             |
| [1.1](#node-version-1.1) | Supported | n8n 1.32.0               | Behavior changed, Default changed, Removed | 默认等待 5 秒。webhook 恢复时自动接收文件。                                  |
| [1](#node-version-1)     | Supported | n8n 0.135.0              | Initial                                    | 首个节点版本。                                                        |

各状态的含义以及如何迁移到更新的节点版本，参见 [节点版本](/integrations/builtin/node-versions/)。

### 选择节点版本

* **新建工作流**：使用节点版本 1.2。
* **节点版本 1.1 的现有工作流**：如果某个 **Custom HTML** 表单元素使用了取值可能包含 `$` 的表达式，请在节点版本 1.2 上添加新的 **Wait** 节点。没有 **Security** 或 **Breaking** 条目。
* **节点版本 1 的现有工作流**：要使用节点版本 1.2，添加新的 **Wait** 节点并重新配置。没有 **Security** 或 **Breaking** 条目。如果旧节点等待的是默认的 1 小时，请在新节点中设置 **Wait Amount** 和 **Wait Unit**，因为新版本的默认值是 5 秒。

## 操作 <a id="operations"></a>

这些参数适用于节点版本 1.2。

Wait 节点可以在以下条件下恢复执行（**Resume**）：

* [**After Time Interval**](#after-time-interval)：节点等待一段时间。
* [**At Specified Time**](#at-specified-time)：节点等待到特定时间。
* [**On Webhook Call**](#on-webhook-call)：节点等待直到收到 HTTP 调用。
* [**On Form Submitted**](#on-form-submitted)：节点等待直到收到表单提交。

更详细的说明见下方各节。

### After Time Interval <a id="after-time-interval"></a>

等待一段时间。

此参数还包含两个字段：

* **Wait Amount**：输入要等待的时间量。默认为 5。
* **Wait Unit**：选择 **Wait Amount** 的计量单位。默认为 **Seconds**。可选：
  * **Seconds**
  * **Minutes**
  * **Hours**
  * **Days**

从节点版本 1.1 起，新建节点默认等待 5 秒。节点版本 1 默认为 1 小时。

关于这些时间间隔的工作方式及所用时区的更多细节，参见[基于时间的操作](#time-based-operations)。

### At Specified Time <a id="at-specified-time"></a>

等待到特定日期和时间再继续。用日期时间选择器设置 **Date and Time**。

所用时区的更多细节参见[基于时间的操作](#time-based-operations)。

### On Webhook Call <a id="on-webhook-call"></a>

此参数让工作流可以在 Wait 节点收到 HTTP 调用时恢复执行。

被调用后恢复执行的 webhook URL 在运行时生成。Wait 节点提供 `$execution.resumeUrl` 变量，让你在 URL 尚未生成时就能引用并发送到需要的地方，例如第三方服务或邮件中。

工作流执行时，Wait 节点会用 `$execution.resumeUrl` 生成恢复 URL 以及工作流中的 webhook。生成的 URL 对每次执行都是唯一的，因此工作流可以包含多个 Wait 节点——webhook URL 被调用时，会按顺序恢复每个 Wait 节点。

对于这种 **Resume** 方式，还需设置以下参数。

#### Authentication <a id="authentication"></a>

选择是否验证、以及如何验证发往 `$execution.resumeUrl` 的恢复 webhook 请求。可选值包括：

* **Basic Auth**：使用基本身份验证。选择或新建要使用的 **Credential for Basic Auth**。
* **Header Auth**：使用 header 身份验证。选择或新建要使用的 **Credential for Header Auth**。
* **JWT Auth**：使用 JWT 身份验证。选择或新建要使用的 **Credential for JWT Auth**。
* **None**：不使用身份验证。

:::note
**身份验证参考**

各身份验证类型的更多信息，参见 [Webhook 节点 | 身份验证文档](/integrations/builtin/core-nodes/n8n-nodes-base-webhook/#supported-authentication-methods)。
:::

#### HTTP Method <a id="http-method"></a>

选择 webhook 要使用的 HTTP 方法。更多信息参见 [Webhook 节点 | HTTP Method 文档](/integrations/builtin/core-nodes/n8n-nodes-base-webhook/#http-method)。

#### Response Code <a id="response-code"></a>

输入 webhook 要返回的响应代码（Response Code）。可以使用常见代码，也可以输入自定义代码。

#### Respond <a id="respond"></a>

从以下选项中选择响应 webhook 的时机和方式：

* **Immediately**：节点执行后立即响应。
* **When Last Node Finishes**：返回响应代码，以及工作流中最后执行的节点输出的数据。选择此选项后还需设置：
  * **Response Data**：选择要返回的数据及使用的格式。可选值包括：
    * **All Entries**：以数组形式返回最后一个节点的全部条目。
    * **First Entry JSON**：以 JSON 对象形式返回最后一个节点第一条条目的 JSON 数据。
    * **First Entry Binary**：以二进制文件形式返回最后一个节点第一条条目的二进制数据。
    * **No Response Body**：不返回响应体。
* **Using 'Respond to Webhook' Node**：按 [Respond to Webhook](/integrations/builtin/core-nodes/n8n-nodes-base-respondtowebhook/) 节点中的定义响应。

#### Limit Wait Time <a id="limit-wait-time"></a>

设置是否在达到特定限制类型后自动恢复工作流执行（开关打开则启用，关闭则不启用）。开启后还需设置：

* **Limit Type**：从以下选项中选择要采用的限制类型：
  * **After Time Interval**：等待一段时间。
    * 输入限制的时长 **Amount**。
    * 选择限制的时间单位 **Unit**。
  * **At Specified Time**：等待到特定日期和时间再恢复。
    * **Max Date and Time**：用日期时间选择器设置节点应恢复的指定时间。

#### On Webhook Call 选项 <a id="on-webhook-call-options"></a>

* **Field Name for Binary Data**：输入用于写入所收到文件数据的二进制属性名。此选项只在收到二进制数据时才有意义。从节点版本 1.1 起，节点无需额外设置即可接收文件。
* **Ignore Bots**：设置是否忽略来自链接预览器、网页爬虫等机器人的请求（开关打开则忽略，关闭则不忽略）。
* **IP(s) Allowlist**：在此输入 IP 地址，限制谁（或什么）可以调用 webhook URL。输入以逗号分隔的允许 IP 列表。白名单之外的 IP 访问会抛出 403 错误。留空则所有 IP 地址都可以调用该 webhook URL。
* **No Response Body**：设置是让 n8n 在响应中包含响应体（开关关闭），还是阻止 n8n 发送响应体（开关打开）。
* **Raw Body**：设置是否以 JSON 或 XML 等原始格式返回响应体（开关打开则返回，关闭则不返回）。
* **Response Data**：输入要在响应中发送的任意自定义数据。
* **Response Headers**：在 webhook 响应中发送更多 header。响应 header 的更多信息参见 [MDN Web Docs | Response header](https://developer.mozilla.org/en-US/docs/Glossary/Response_header)。
* **Webhook Suffix**：输入要追加到恢复 URL 末尾的后缀。当工作流包含多个 Wait 节点时，这有助于为每个 Wait 节点创建唯一的 webhook URL。注意生成的 `$resumeWebhookUrl` 不会自动包含该后缀，必须在对外提供之前手动把它追加到 webhook URL 上。

#### On Webhook Call 的限制 <a id="on-webhook-call-limitations"></a>

使用 On Webhook Call 时需要注意以下限制：

* 工作流的部分执行（partial execution）会改变 `$resumeWebhookUrl`，因此请确保把这个 URL 发送到目标第三方服务的节点与 Wait 节点在同一次执行中运行。

### On Form Submitted <a id="on-form-submitted"></a>

等待表单提交后再继续。需设置以下参数：

#### Form Title <a id="form-title"></a>

输入显示在表单顶部的标题。

#### Form Description <a id="form-description"></a>

输入显示在标题下方的表单描述。这段描述可以提示用户如何填写表单。

#### Form Fields <a id="form-fields"></a>

用以下参数配置表单中要显示的每个字段：

* **Field Label**：输入要显示在表单中的字段标签。
* **Field Type**：选择要在表单中显示的字段类型。可选：
  * **Date**
  * **Dropdown List**：在 **Field Options** 中输入每个下拉选项。
    * **Multiple Choice**：设置用户是只能选择单个下拉选项（开关关闭）还是可以选择多个下拉选项（开关打开）
  * **Number**
  * **Password**
  * **Text**
  * **Textarea**
* **Required Field**：设置用户是否必须填写此字段才能提交表单（开关打开则必须填写，关闭则可不填写直接提交）。

#### Respond When <a id="respond-when"></a>

设置何时响应表单提交。可选：

* **Form Is Submitted**：此节点收到表单提交后立即响应。
* **Workflow Finishes**：工作流最后一个节点结束后响应。
* **Using 'Respond to Webhook' Node**：[Respond to Webhook](/integrations/builtin/core-nodes/n8n-nodes-base-respondtowebhook/) 节点执行时响应。

#### Limit Wait Time <a id="limit-wait-time"></a>

设置是否在达到特定限制类型后自动恢复工作流执行（开关打开则启用，关闭则不启用）。

开启后还需设置：

* **Limit Type**：从以下选项中选择要采用的限制类型：
  * **After Time Interval**：等待一段时间。
    * 输入限制的时长 **Amount**。
    * 选择限制的时间单位 **Unit**。
  * **At Specified Time**：等待到特定日期和时间再恢复。
    * **Max Date and Time**：用日期时间选择器设置节点应恢复的指定时间。

#### On Form Response 选项 <a id="on-form-response-options"></a>

* **Form Response**：从以下选项中选择表单 **Respond With** 的方式和内容：
  * **Form Submitted Text**：用户填写表单后，表单会显示 **Text to Show** 中输入的文本。想显示确认消息时使用此选项。
  * **Redirect URL**：用户填写表单后，表单会把用户重定向到 **URL to Redirect to**。必须是有效 URL。
* **Webhook Suffix**：输入要追加到恢复 URL 末尾的后缀。当工作流包含多个 Wait 节点时，这有助于为每个 Wait 节点创建唯一的 webhook URL。注意生成的 `$resumeWebhookUrl` 不会自动包含该后缀，必须在对外提供之前手动把它追加到 webhook URL 上。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Wait 节点的集成模板](https://n8n.io/integrations/wait)或[搜索全部模板](https://n8n.io/workflows/)。

## 基于时间的操作 <a id="time-based-operations"></a>

对于基于时间的恢复操作，请注意：

* 等待时间少于 65 秒时，工作流不会把执行数据转存到数据库，而是进程继续运行，指定的时间间隔过后执行即恢复。
* 无论时区设置如何，都始终使用 n8n 服务器时间。工作流时区设置及其后续变更不影响 Wait 节点的时间间隔或指定时间。

## 版本历史

按节点版本从新到旧排列。每个条目只列出相对上一个节点版本的变化。每条 **Upgrade from** 说明指出[迁移到更新的节点版本](/integrations/builtin/node-versions/#move-to-a-newer-node-version)时需要在新节点中检查的内容。

### 节点版本 1.2 <a id="node-version-1.2"></a>

从 n8n 2.50.0 和 n8n 3.4.0 起可用。新建节点的默认版本。

* **Behavior changed**：**Resume** 设为 **On Form Submitted** 时，**Custom HTML** 表单元素会按原样显示每个 `{{ }}` 表达式的值。在更早的节点版本中，值里的 `$&`、`$$`、`$'` 和 `` $` `` 会改变文本。例如 `$$` 显示为 `$`，`$&` 显示表达式本身。

**从节点版本 1.1 升级**：如果你曾为了绕过此问题而在表达式值里把 `$` 写成两个，请删除多余的 `$`。

### 节点版本 1.1 <a id="node-version-1.1"></a>

从 n8n 1.32.0 起可用。

* **Default changed**：**Wait Amount** 默认为 5，**Wait Unit** 默认为 **Seconds**。节点版本 1 默认为 1 小时。
* **Behavior changed**：**Resume** 设为 **On Webhook Call** 时，如果 n8n 无法解析请求体（例如图片或 PDF），节点会把它存为二进制数据。节点版本 1 需要借助 **Binary File** 选项才能做到。
* **Behavior changed**：**Resume** 设为 **On Webhook Call** 时，节点会把文本请求体读取为数据。开启 **Binary File** 的节点版本 1 会把它存为二进制数据。
* **Removed**：移除了 **Binary File** 选项。
* **Renamed**：所有 HTTP 方法下，**Put Output File in Field** 更名为 **Field Name for Binary Data**。

**从节点版本 1 升级**：如果旧节点等待的是默认的 1 小时，请在新节点中把 **Wait Amount** 设为 1、**Wait Unit** 设为 **Hours**。如果你曾在 **Custom HTML** 表达式值里把 `$` 写成两个来绕过节点版本 1.2 修复的行为，请删除多余的 `$`。如果旧节点在 **Resume** 设为 **On Webhook Call** 时使用了 **Binary File**，请检查新节点中的 **Field Name for Binary Data**。

### 节点版本 1 <a id="node-version-1"></a>

从 n8n 0.135.0 起可用。

* **Initial**：首个节点版本。
