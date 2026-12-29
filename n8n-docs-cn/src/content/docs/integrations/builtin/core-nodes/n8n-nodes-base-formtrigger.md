---
title: "n8n Form"
---


了解如何在 n8n 中使用 n8n Form Trigger 节点。参考技术文档，把 n8n Form Trigger 节点集成到你的工作流中。

用 n8n Form 触发器在用户提交表单时启动工作流，并从表单获取输入数据。该节点会为你生成表单网页。

你可以用 [n8n Form](/integrations/builtin/core-nodes/n8n-nodes-base-form/) 节点添加更多页面来延续表单。

## 构建与测试工作流 <a id="build-and-test-workflows"></a>

在构建或测试工作流时，请使用 **Test URL**。测试 URL 能保证你在编辑器 UI 中看到传入的数据，这对调试很有用。

有两种测试方式：

* 选择 **Execute Step**。n8n 会打开表单。提交表单后，n8n 只运行该节点，不运行工作流的其余部分。
* 选择 **Execute Workflow**。n8n 会打开表单。提交表单后，n8n 会运行整个工作流。

## 生产工作流 <a id="production-workflows"></a>

工作流就绪后，切换为使用 **Production URL**。之后你可以发布工作流，用户提交表单时 n8n 会自动运行它。

使用生产 URL 时，请确保已保存并发布工作流。使用生产 URL 时，流经 Form 触发器的数据不会显示在编辑器 UI 中。

## 用查询参数设置默认选中值 <a id="set-default-selections-with-query-parameters"></a>

你可以在 n8n Form Trigger 提供的初始 URL 上使用[查询参数](https://en.wikipedia.org/wiki/Query_string#Web_forms)来设置字段的初始值。发送到 n8n Form Trigger URL 的同一组查询参数，会被[表单中的每个页面](/integrations/builtin/core-nodes/n8n-nodes-base-form/)收到。

:::note
**仅限生产环境**

查询参数只在使用生产模式的表单时可用。在测试模式下，n8n 不会用查询参数填充字段值。
:::

使用查询参数时，请对包含特殊字符的字段名或值进行[百分号编码](https://en.wikipedia.org/wiki/Percent-encoding)。这能保证 n8n 对这些字段使用设定的初始值。你可以用 [URL Encode/Decode](https://www.url-encode-decode.com/) 这类工具，以百分号编码格式化查询参数。

举个例子，假设你有一个表单，属性如下：

* Production URL：`https://my-account.n8n.cloud/form/my-form`
* 字段：
  * `name`：`Jane Doe`
  * `email`：`jane.doe@example.com`

配合查询参数和百分号编码，你可以用下面的 URL 把字段的初始值设为上述数据：

```
https://my-account.n8n.cloud/form/my-form?email=jane.doe%40example.com&name=Jane%20Doe
```

这里，百分号编码把 @ 符号（`@`）替换为字符串 `%40`，把空格字符替换为字符串 `%20`。无论这些字段出现在表单的哪一页，这都会设置它们的初始值。

## 节点参数 <a id="node-parameters"></a>

以下是主要的节点配置字段：

### Authentication <a id="authentication"></a>

* **Basic Auth**
* **n8n User Auth**
* **None**

#### 使用 basic auth <a id="using-basic-auth"></a>

配置此凭据需要：

* 你访问 HTTP Request 所指向的应用或服务时使用的 **Username**。
* 与该用户名对应的 **Password**。

#### 使用 n8n User Auth <a id="using-n8n-user-auth"></a>

只有登录此 n8n 实例的用户才能查看或提交表单。

* 未通过身份验证的访客在加载表单时会被重定向到 n8n 登录页。
* 未通过身份验证的表单提交会收到 401 响应。
* 默认情况下，n8n 会把提交者的用户 ID、邮箱、名字和姓氏加入输出数据。在[节点选项](#node-options)中关闭 **Include User in Output** 即可排除。

选择 **n8n User Auth** 后，会出现 **Require Workflow Execute Permission** 开关。开启它可要求触发用户还必须拥有该工作流所属项目中的执行权限。已登录但缺少工作流执行权限的用户无法提交表单。这与[终端用户凭据](/administer/manage-credentials/end-user-credentials/)搭配使用很有用，因为每个用户都用自己连接的账号运行工作流。

### Form URLs <a id="form-urls"></a>

Form Trigger 节点有两个 URL：**Test URL** 和 **Production URL**。n8n 会把 URL 显示在节点面板顶部。选择 **Test URL** 或 **Production URL** 可以切换 n8n 显示哪一个。

![Form Trigger 节点面板，显示 Test URL 和 Production URL 字段以及两者之间的切换开关](/img/VybHMucG5n-form-urls.png)

* **Test URL**：如果工作流未激活，当你选择 **Execute Step** 或 **Execute Workflow** 时，n8n 会注册一个测试 webhook。调用该 URL 后，n8n 会在工作流中显示数据。
* **Production URL**：当你发布工作流时，n8n 会注册一个生产 webhook。使用生产 URL 时，n8n 不在工作流中显示数据。你仍可以查看生产执行的工作流数据：在工作流中选择 **Executions** 标签页，然后选择你想查看的工作流执行。

### Form Path <a id="form-path"></a>

为表单设置自定义 slug。

:::note
**功能可用性**

**Form Path** 在节点版本 2.1 及更早版本中是主参数。从节点版本 2.2 起，它变为可选，并在[节点选项](#node-options)中设置。

如果你通过 API 或编辑 JSON 创建或更新工作流，请在 `parameters.options.path` 中设置 slug。在节点版本 2.2 及更高版本上，n8n 加载工作流时会忽略顶层的 `parameters.path`。此时表单 URL 会以 webhook ID 结尾。
:::

### Form Title <a id="form-title"></a>

输入表单的标题。n8n 会把 **Form Title** 显示为网页标题，以及表单上的主 `h1` 标题。

### Form Description <a id="form-description"></a>

输入表单的描述。n8n 会把 **Form Description** 显示为表单上主 `h1` 标题下方的副标题。用 `\n` 或 `<br>` 添加换行。

允许和受限的 HTML 标签信息参见 [HTML 安全与允许的标签](#html-security-and-allowed-tags)。

### Form Elements <a id="form-elements"></a>

创建表单的问题字段。选择 **Add Form Element** 添加新字段。

每个字段都有以下设置：

* **Field Label**：输入显示在渲染后的表单中输入框上方的标签。
* **Field Name**：此名称用于 Form Trigger 节点的输出。在下游节点中用它引用表单字段。
* **Element Type**：可选 **Checkboxes**、**Custom HTML**、**Date**、**Dropdown**、**Email**、**File**、**Hidden Field**、**Number**、**Password**、**Radio Buttons**、**Text** 或 **Textarea**。
  * 选择 **Checkboxes** 可在表单中加入复选框元素。默认情况下，不限制表单用户可选的复选框数量。你可以通过为 **Limit Selection** 选项指定 **Exact Number**、**Range** 或 **Unlimited** 来设置限制。
  * 选择 **Custom HTML** 可插入任意 HTML。
    * 可以包含链接、图片、视频等元素。不能包含 `<script>`、`<style>` 或 `<input>` 元素。更多信息参见 [HTML 安全与允许的标签](#html-security-and-allowed-tags)。
    * 默认情况下，Custom HTML 字段不会包含在节点输出中。要把 Custom HTML 内容包含在输出中，请填写对应的 **Element Name** 字段。
  * 选择 **Date** 可在表单中加入日期选择器。日期格式化的更多信息参见 [Date and time with Luxon](/build/work-with-data/handle-special-data-types/work-with-dates-and-times/)。
  * 选择 **Dropdown List** > **Add Field Option** 可添加多个选项。默认情况下，下拉框为单选。要改为多选，请开启 **Multiple Choice**。
  * 选择 **Radio Buttons** 可在表单中加入单选按钮元素。
  * 选择 **Hidden Field** 可加入不在表单上显示的表单元素。你可以用 **Field Value** 参数设置默认值，或用[查询参数](#set-default-selections-with-query-parameters)为该字段传值。
* **Placeholder**：定义在兼容的表单元素内部显示的示例文本。**Email**、**Number**、**Password**、**Text** 和 **Textarea** 支持 placeholder。
* **Default value**：定义在兼容的表单元素中预填或预选的默认值。除 **Custom HTML**、**File**、**Hidden Field** 和 **Password** 外，所有表单元素都支持默认值。
* **Required Field**：开启后，要求用户必须在表单中完成此字段。

### Respond When <a id="respond-when"></a>

选择 n8n 何时对表单提交发送响应。你可以在以下时机响应：

* **Form Is Submitted**：用户一提交表单就向用户发送响应。
* **Workflow Finishes**：如果你希望工作流先完成执行再向用户发送响应，就用这个。如果工作流出错，它会向用户发送一条告知表单提交出现问题的响应。

## 节点选项 <a id="node-options"></a>

选择 **Add Option** 查看更多配置选项：

* **Append n8n Attribution**：关闭后可隐藏表单底部的 **Form automated with n8n** 属性。
* **Button Label**：表单提交按钮使用的标签。n8n 会把 **Button Label** 显示为提交按钮的名称。
* **Form Path**：表单 URL 的最后一段，测试和生产环境都适用。它会替换自动生成的 UUID，成为 URL 的最后一个组成部分。从节点版本 2.2 起可用。在更早版本中，**Form Path** 是主参数（参见 [Form Path](#form-path)）。
* **Ignore Bots**：开启后忽略来自链接预览器、网页爬虫等机器人的请求。
* **Include User in Output**：仅在 **Authentication** 设为 **n8n User Auth** 时相关。关闭后，节点的输出会排除提交者的用户 ID、邮箱、名字和姓氏（默认开启）。
* **Use Workflow Timezone**：开启后使用[工作流设置](/build/manage-workflows/configure-workflow-settings/)中的时区，而不是 UTC（默认）。这会影响节点输出中 `submittedAt` 时间戳的值。
* **Custom Form Styling**：用 CSS 覆盖公开表单界面的默认样式。该字段会预填默认样式，你只需修改需要的部分。

## 自定义 Form Trigger 节点行为 <a id="customizing-form-trigger-node-behavior"></a>

### 用换行符格式化响应文本 <a id="format-response-text-with-line-breaks"></a>

你可以用以下方法之一在表单响应文本中加入换行：

• 在 formSubmittedText 字段中使用 HTML 格式而非纯文本 • 在发送响应前，把换行符（`\n`）替换为 HTML 换行标签（`<br>`）• 如果需要更强的格式控制，考虑使用自定义 HTML 响应页面

### 用身份验证限制表单访问 <a id="restrict-form-access-with-authentication"></a>

你可以用以下选项之一为表单添加身份验证：

• 使用 OTP（一次性密码）字段配合 TOTP 节点校验，实现基于令牌的身份验证 • 添加带表单身份验证的 Wait 节点，作为下一级表单页面 • 在数据库中存储哈希后的密码，并与表单提交内容比对校验 • 如果需要高级身份验证，使用 Google Forms 等外部身份验证提供方

## HTML 安全与允许的标签 <a id="html-security-and-allowed-tags"></a>

n8n Form Trigger 会自动清理 **Form Description** 字段和 **Custom HTML** 表单元素中的 HTML 内容，以防范安全漏洞。虽然支持用 HTML 做格式化，但某些标签和属性受到限制。

n8n 还会在浏览器沙箱中提供表单页面，因此浏览器在有人提交表单时不会发送 cookie。如果你自托管 n8n，并把表单放在使用会话 cookie 的身份验证代理后面，参见[在认证代理后从独立主机名提供表单](/deploy/host-n8n/configure-n8n/basic-configuration/configuration-examples/configure-webhook-urls-with-reverse-proxy/#在认证代理后从独立主机名提供表单)。

### 允许的 HTML 标签 <a id="allowed-html-tags"></a>

你可以使用以下标签做格式化：`<a>`、`<b>`、`<br>`、`<code>`、`<div>`、`<em>`、`<h1>` 到 `<h6>`、`<i>`、`<iframe>`、`<img>`、`<li>`、`<ol>`、`<p>`、`<pre>`、`<span>`、`<strong>`、`<sub>`、`<sup>`、`<table>`、`<tbody>`、`<td>`、`<tfoot>`、`<th>`、`<thead>`、`<tr>`、`<u>`、`<ul>`、`<video>` 和 `<source>`。

### 受限标签 <a id="restricted-tags"></a>

出于安全考虑，以下标签会被自动移除：`<script>`、`<style>`、`<input>`、`<form>`、`<button>`，以及其他可能造成 XSS 攻击或干扰表单功能的危险元素。

### 属性限制 <a id="attribute-restrictions"></a>

只有特定属性允许用于特定标签：

* 链接（`<a>`）：`href`、`target`、`rel`
* 图片（`<img>`）：`src`、`alt`、`width`、`height`
* 视频（`<video>`）：`controls`、`autoplay`、`loop`、`muted`、`poster`、`width`、`height`
* iframe（`<iframe>`）：`src`、`width`、`height`、`frameborder`、`allow`、`allowfullscreen`、`referrerpolicy`（自动加沙箱）
* 表格单元格（`<td>`、`<th>`）：`colspan`、`rowspan`、`scope`、`headers`

清理过程中会移除所有其他属性。只允许 `http://` 和 `https://` URL 方案。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 n8n Form Trigger 节点文档集成模板](https://n8n.io/integrations/n8n-form-trigger)或[搜索全部模板](https://n8n.io/workflows/)
