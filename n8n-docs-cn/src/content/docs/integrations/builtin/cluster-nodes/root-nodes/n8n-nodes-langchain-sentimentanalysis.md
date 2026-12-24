---
title: "Sentiment Analysis"
---

了解如何在 n8n 中使用 Sentiment Analysis 节点。参考技术文档，把 Sentiment Analysis 节点集成到你的工作流中。

用 Sentiment Analysis 节点分析传入文本数据的情感倾向。

语言模型使用节点选项中的 [**Sentiment Categories**](#node-options) 来判定每个条目的情感。

## 节点参数 <a id="node-parameters"></a>

* **Text to Analyze**：定义用于情感分析的输入文本。这是一个引用输入条目某字段的表达式。例如，如果输入来自聊天或消息源，可以用 `{{ $json.chatInput }}`。默认情况下，它期望一个 `text` 字段。

## 节点选项 <a id="node-options"></a>

* **Sentiment Categories**：定义要把输入分类到的类别。
  * 默认为 `Positive, Neutral, Negative`。你可以按自己的用例自定义这些类别，比如用 `Very Positive, Positive, Neutral, Negative, Very Negative` 做更细粒度的分析。
* **Include Detailed Results**：打开后，输出中会包含情感强度和置信度分数。注意这些分数是语言模型生成的估计值，只是粗略指标而非精确测量。
* **System Prompt Template**：用此选项更改情感分析所用的系统提示词。它使用 `{categories}` 占位符来代入类别。
* **Enable Auto-Fixing**：启用后，节点会自动修正模型输出，确保其符合预期格式。做法是把 schema 解析错误发回给 LLM，让它自行修复。

## 使用注意事项 <a id="usage-notes"></a>

### 模型温度设置 <a id="model-temperature-setting"></a>

强烈建议把所连接语言模型的温度设为 0 或接近 0 的值。这有助于让结果尽可能具有确定性，使多次运行之间的情感分析更一致、更可靠。

### 语言注意事项 <a id="language-considerations"></a>

节点的表现可能因输入文本的语言而异。

要获得最佳效果，请确保你选择的语言模型支持输入语言。

### 处理大量数据 <a id="processing-large-volumes"></a>

分析大量文本时，可以考虑把输入拆成较小的分块，以优化处理时间和资源占用。

### 迭代调优 <a id="iterative-refinement"></a>

对于复杂的情感分析任务，可能需要反复调整系统提示词和类别，才能达到理想的效果。

## 使用示例 <a id="example-usage"></a>

### 基础情感分析 <a id="basic-sentiment-analysis"></a>

1. 把数据源（例如 RSS Feed、HTTP Request）连接到 Sentiment Analysis 节点。
2. 把 "Text to Analyze" 字段设为相关的条目属性（例如博客文章内容用 `{{ $json.content }}`）。
3. 保留默认的情感类别。
4. 把节点的输出连接到不同的分支，分别处理正面、中性和负面情感。

### 自定义类别分析 <a id="custom-category-analysis"></a>

1. 把 **Sentiment Categories** 改为 `Excited, Happy, Neutral, Disappointed, Angry`。
2. 调整工作流，使其能处理这五个输出类别。
3. 用这套配置以更细腻的情感类别分析客户反馈。

## 相关资源 <a id="related-resources"></a>

查看 n8n 的 [Advanced AI](/build/integrate-ai/) 文档。
