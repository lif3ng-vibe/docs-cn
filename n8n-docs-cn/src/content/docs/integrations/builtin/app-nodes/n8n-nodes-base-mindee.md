---
title: "Mindee"
---


了解如何在 n8n 中使用 Mindee 节点。参考技术文档，把 Mindee 节点集成到你的工作流中。

用 Mindee 节点自动化 Mindee 中的工作，并把 Mindee 与其他应用集成。n8n 内置支持广泛的 Mindee 功能，包括数据提取、文档分类和原始文本提取。

:::note
**凭据**

身份验证的设置指引参见 [Mindee 凭据](/integrations/builtin/credentials/mindee/)。
:::

## 操作 <a id="operations"></a>

所有操作都使用你在 Mindee 上创建的某个模型。在 n8n 中使用模型之前，必须先在 Mindee 平台上创建它。

所有操作共有的参数：

* **Document Source**：要处理的文件，可以是二进制文件或 URL：
  * **Input Data Field Name**：从上一个节点中选择包含文件数据的字段。
  * **Document URL**：输入文档的 URL，必须使用 HTTPS。
* **Model ID**：从列表中选择一个模型，或输入自定义模型 ID。

所有操作共有的选项：

* **Polling Timeout (Seconds)**：等待 Mindee 完成文档处理的最长时间。默认 180 秒，最小 5 秒。

### 数据提取（Data Extraction）

使用任意 Mindee 提取模型从文档中提取数据。可以使用基于模板创建的模型，也可以使用从零创建的模型。

返回的字段取决于模型。字段及其类型参见你的 Data Schema。

**Data Extraction** 的选项：

* **Enable Confidence Scores**：提高提取的精度与准确性。为每个提取出的字段附加置信度分数。
* **Enable Polygons (Location Data)**：把每个提取字段的边界框坐标加到响应中。
* **Enable RAG**：使用你自己的文档，通过检索增强生成（RAG）提升提取准确性。
* **Enable Raw Text**：提取文档的原始文本。

每个选项默认为 **Use Model Default**，即沿用你的 Mindee 模型上的设置。选择 **Enabled** 或 **Disabled** 可以为此节点覆盖该默认值。

部分选项可能会消耗额外的额度。费用情况请查看平台上的模型 [Credit Cost](https://docs.mindee.com/models/pricing) 页面。

### 文档分类（Document Classification）

为给定文档归入一个类别。

每处理一个文件都会返回一个类别。

### 文档裁剪操作（Document Crop Operation）

识别每页中各个文档的边界，并把每个文档匹配到一个类别。

识别出的每个文档都包含其类别、坐标和从 0 开始的页码。

### 文档拆分操作（Document Split Operation）

把多页的源文件拆分成独立的文档，并为每个文档关联一个类别。

识别出的每个文档都包含其类别和从 0 开始的页码范围。第一个数字是起始页，第二个数字是最后一页。

### 文档原始文本读取（OCR）

使用 OCR 从文档的每一页提取原始文本。

## 使用 Mindee V1

:::caution
目前已[无法创建](https://docs.mindee.com/v1/get-started/setup-your-account)新的 Mindee V1 账户。
:::

如果你仍能访问 [Mindee V1 平台](https://platform.mindee.com/)，在 n8n 2.50.0 或 3.4.0 之前创建的 Mindee 节点（节点版本 1–3）可以继续使用这些资源：**Invoice**（Predict）和 **Receipt**（Predict）。新的 Mindee 节点仅使用 V2 API。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Mindee 节点的集成模板](https://n8n.io/integrations/mindee)或[搜索全部模板](https://n8n.io/workflows/)

### 节点不支持你要用的操作时怎么办 <a id="what-to-do-if-your-operation-isnt-supported"></a>

如果该节点不支持你要做的操作，可以用 [HTTP Request 节点](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/)调用该服务的 API。

你可以在 HTTP Request 节点中使用为该服务创建的凭据：

1. 在 HTTP Request 节点中选择 **Authentication** > **Predefined Credential Type**。
2. 选择你要连接的服务。
3. 选择你的凭据。

更多信息参见 [Custom API operations](/integrations/builtin/custom-api-actions-for-existing-nodes/)。
