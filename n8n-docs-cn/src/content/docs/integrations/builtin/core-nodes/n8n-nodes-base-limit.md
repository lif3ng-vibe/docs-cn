---
title: "Limit"
---


本文档介绍 n8n（一个工作流自动化平台）中的 Limit 节点，包含使用指引与示例链接。

用 Limit 节点移除超出设定上限的条目。你可以选择 n8n 从输入数据的开头还是结尾保留条目。

## 节点参数 <a id="node-parameters"></a>

使用以下参数配置此节点。

### Max Items <a id="max-items"></a>

输入 n8n 应保留的最大条目数。如果输入数据中的条目数超过此值，n8n 会移除多余的条目。

### Keep <a id="keep"></a>

如果节点需要移除条目，请选择从输入数据的哪个位置保留条目：

* **First Items**：保留输入数据开头的 **Max Items** 个条目。
* **Last Items**：保留输入数据结尾的 **Max Items** 个条目。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Limit 集成模板](https://n8n.io/integrations/limit)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

了解更多 n8n 工作流中的[数据结构与数据流](/build/work-with-data/)。
