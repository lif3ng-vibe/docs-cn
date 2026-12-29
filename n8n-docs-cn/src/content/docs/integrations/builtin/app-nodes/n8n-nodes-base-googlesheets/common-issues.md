---
title: "常见问题"
---


自动化工作流平台 n8n 中 Google Sheets 节点的常见疑问与解决方法文档。包含问题详情和建议的解决方案。

以下是 [Google Sheets 节点](/integrations/builtin/app-nodes/n8n-nodes-base-googlesheets/)的一些常见错误与问题，以及解决或排查它们的步骤。

## 追加数组 <a id="append-an-array"></a>

要把数组数据插入 Google Sheets，你必须把数组转换成合法的 JSON（键、值）格式。

为此，可以考虑使用：

1. [Split Out](/integrations/builtin/core-nodes/n8n-nodes-base-splitout/) 节点。
2. [AI Transform](/integrations/builtin/core-nodes/n8n-nodes-base-aitransform/) 节点。例如，可以尝试输入类似下面的内容：

   ```
   Convert 'languages' array to JSON (key, value) pairs.
   ```
3. [Code 节点](/integrations/builtin/core-nodes/n8n-nodes-base-code/)。

## 列名在配置节点之后发生了变化 <a id="column-names-were-updated-after-the-nodes-setup"></a>

如果你配置节点之后 Google Sheet 的列名发生了变化，就会收到这个错误。

要刷新列名，请重新选择 **Mapping Column Mode**。这会让节点重新获取列名。

列名刷新后，更新节点参数。
