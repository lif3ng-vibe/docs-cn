---
title: "Information Extractor"
---

了解如何在 n8n 中使用 Information Extractor 节点。参考技术文档，把 Information Extractor 节点集成到你的工作流中。

用 Information Extractor 节点从传入数据中提取结构化信息。

本页列出 Information Extractor 节点的节点参数，并提供更多资源的链接。

## 节点参数 <a id="node-parameters"></a>

* **Text**：定义要从中提取信息的输入文本。通常是一个引用输入条目某字段的表达式。例如，如果输入来自聊天触发器，可以用 `{{ $json.chatInput }}`；如果上一个节点是 Extract from PDF，则可以用 `{{ $json.text }}`。
* 用 **Schema Type** 选择描述目标输出数据格式的方式。可选：
  * **From Attribute Descriptions**：通过指定属性列表及其描述来定义 schema。
  * **Generate From JSON Example**：输入一个示例 JSON 对象来自动生成 schema。节点会使用该对象的属性类型和名称，忽略其实际值。从 JSON 示例生成 schema 时，n8n 会把每个字段都当作必填字段。
  * **Define using JSON Schema**：手动输入 JSON schema。创建有效的 JSON schema 时可阅读 JSON Schema [指南与示例](https://json-schema.org/learn/miscellaneous-examples)。

## 节点选项 <a id="node-options"></a>

* **System Prompt Template**：用此选项更改信息提取所用的系统提示词。n8n 会自动在提示词后附加格式规范说明。

## 相关资源 <a id="related-resources"></a>

查看 n8n 的 [Advanced AI](/build/integrate-ai/) 文档。
