---
title: "Text Classifier"
---

了解如何在 n8n 中使用 Text Classifier 节点。参考技术文档，把 Text Classifier 节点集成到你的工作流中。

用 Text Classifier 节点对传入数据做分类。节点把每个条目交给模型，由模型把它归入你在 **Categories** 参数中定义的一个或多个类别。

本页列出 Text Classifier 节点的节点参数，并提供更多资源的链接。

## 节点参数 <a id="node-parameters"></a>

* **Input Prompt**：定义要分类的输入。通常是一个引用输入条目某字段的表达式。例如，如果输入来自聊天触发器，可以用 `{{ $json.chatInput }}`。默认引用 `text` 字段。
* **Categories**：添加要把输入分类到的类别。每个类别有名称和描述。用描述告诉模型这个类别的含义——含义不明显时这一步很重要。类别数量不限。

## 节点选项 <a id="node-options"></a>

* **Allow Multiple Classes To Be True**：你可以配置分类器每个条目只输出一个类别（关闭），或允许模型选出多个类别（打开）。
* **When No Clear Match**：定义模型找不到合适匹配时该怎么处理。有两个选项：
  * **Discard Item**（默认）：节点没有检测到任何类别时，丢弃该条目。
  * **Output on Extra, 'Other' Branch**：创建一个名为 **Other** 的独立输出分支。节点没有检测到任何类别时，把条目输出到这个分支。
* **Include Confidence Scores**：把模型对每个类别的评分加入输出。该选项默认关闭，关闭时输出不变。节点把评分放在一个 `classification` 对象里，详见[置信度分数](#置信度分数)。
* **System Prompt Template**：用此选项更改分类所用的系统提示词。它使用 `{categories}` 占位符来代入类别。
* **Enable Auto-Fixing**：启用后，节点会自动修正模型输出，确保其符合预期格式。做法是把 schema 解析错误发回给 LLM，让它自行修复。

## 置信度分数

:::note
**功能可用性**

Text Classifier 节点的 **Include Confidence Scores** 选项从 n8n 2.45.0 起可用。节点的每个版本都带这个选项，因此已建好的节点在升级 n8n 后即可使用。
:::

打开 **Include Confidence Scores**，可以查看模型匹配每个条目的强弱程度。每个被路由的条目保留自己的字段，并获得一个 `classification` 对象：

* `category`：条目被路由到的类别分支。
* `confidence`：模型对该类别的评分，取值 0.0 到 1.0。如果模型给出的评分无法被读成数字，节点会省略该字段。
* `scores`：模型对你定义的每个类别的评分，包括条目未匹配的类别。无法读取的类别会被省略；如果没有任何类别带评分，`scores` 本身也会被省略。

```json
{
	"text": "My invoice is wrong and I need it fixed today",
	"classification": {
		"category": "Billing",
		"confidence": 0.92,
		"scores": {
			"Billing": 0.92,
			"Urgent": 0.61
		}
	}
}
```

当一个条目匹配多个类别时，每个副本都带有自己分支的置信度。如果你把 **When No Clear Match** 设为 **Output on Extra, 'Other' Branch**，该分支上的条目会得到 `category` 为 `Other`。在这里 `confidence` 的含义是反过来的：1.0 表示没有任何类别匹配该条目，0.0 表示有类别匹配。`scores` 只覆盖你定义的类别，因此不包含 **Other** 的条目。

这些评分是模型的估计值，不是实测概率。它们可能因运行和模型而变化。要找出较弱分类结果，可以比较 `scores` 里各类别之间的相对值，这比用固定阈值更稳妥。如果你确实要按固定值过滤，请先检查字段是否存在。阈值应基于你自己的数据设定，更换模型后要重新校验。

该选项还会把评分加入模型必须返回的格式中，因此每个条目会消耗更多 token，模型的回答也可能变化。打开该选项后请重新测试你的工作流。

节点会把 `classification` 写到传入条目的同名字段上（覆盖原值）。如果你把某个类别命名为 `confidence`，节点会报错停止：`The category name "confidence" is reserved when confidence scores are on`。请重命名该类别，或关闭 **Include Confidence Scores**。

## 相关资源 <a id="related-resources"></a>

查看 n8n 的 [Advanced AI](/build/integrate-ai/) 文档。
