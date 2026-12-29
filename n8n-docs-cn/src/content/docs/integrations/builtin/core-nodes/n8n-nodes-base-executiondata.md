---
title: "Execution Data"
---


本文档介绍 n8n（一个工作流自动化平台）中的 Execution Data 节点，包含使用指引与示例链接。

用此节点为工作流执行保存元数据。之后你可以在 **Executions** 列表中按这些数据搜索。

你可以在工作流执行期间用 Code 节点取回自定义执行数据。更多信息参见[自定义执行数据](/build/understand-workflows/understand-executions/customize-executions-data/)。

:::note
**功能可用性**

自定义执行数据在以下环境可用：

* **n8n Cloud**：Pro、Enterprise
* **自托管**：注册社区版、企业版
  :::

## 操作 <a id="operations"></a>

* Save Execution Data for Search

## 要保存的数据 <a id="data-to-save"></a>

为要保存的每一对键值元数据各添加一个 **Saved Field**。

## 限制 <a id="limitations"></a>

Execution Data 节点在存储执行元数据时有以下限制：

* `key`：最多 50 个字符
* `value`：最多 512 个字符

如果 `key` 或 `value` 超出上述限制，n8n 会将其截断到最大长度，并输出一条日志。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Execution Data 集成模板](https://n8n.io/integrations/execution-data)或[搜索全部模板](https://n8n.io/workflows/)
