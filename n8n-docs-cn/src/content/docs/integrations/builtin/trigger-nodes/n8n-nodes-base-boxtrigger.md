---
title: "Box Trigger"
---


了解如何在 n8n 中使用 Box Trigger 节点。参考技术文档，把 Box Trigger 节点集成到你的工作流中。

[Box](https://www.box.com/) 是一家云计算公司，提供文件共享、协作等工具，用于处理上传到其服务器的文件。

:::note
**凭据**

本节点的身份验证信息参见 [Box 凭据文档](/integrations/builtin/credentials/box/)。
:::

:::note
**示例与模板**

帮助你上手的用法示例和模板，参见 n8n 的 [Box Trigger 集成](https://n8n.io/integrations/box-trigger/) 页面。
:::

## 查找你的 Box Target ID <a id="find-your-box-target-id"></a>

获取你在 Box 中的 Target ID：

1. 打开你想要监控的文件/文件夹。
2. 复制 URL 中 `folder/` 后面的字符串，这就是 target ID。例如，如果 URL 是 `https://app.box.com/folder/12345`，那么 `12345` 就是 target ID。
3. 把它粘贴到 n8n 的 **Target ID** 字段中。
