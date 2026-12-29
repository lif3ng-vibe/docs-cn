---
title: "Image operations"
---


自动化工作流平台 n8n 中 OpenAI 节点 Image 操作的文档。包含操作与配置的详细信息，以及示例和凭据信息的链接。

使用这个操作可以在 OpenAI 中分析或生成图像。关于 OpenAI 节点本身的更多信息，参见 [OpenAI](/integrations/builtin/app-nodes/n8n-nodes-langchain-openai/)。

## Analyze Image <a id="analyze-image"></a>

使用这个操作可以接收图像并回答与图像相关的问题。

输入这些参数：

* **Credential to connect with**：创建或选择一个已有的 [OpenAI 凭据](/integrations/builtin/credentials/openai/)。
* **Resource**：选择 **Image**。
* **Operation**：选择 **Analayze Image**。
* **Model**：选择用于分析图像的模型。
* **Text Input**：就图像提出问题。
* **Input Type**：选择输入图像的方式。选项包括：
  * **Image URL(s)**：输入要分析图像的 **URL(s)**。多个 URL 用逗号分隔的列表添加。
  * **Binary File(s)**：在 **Input Data Field Name** 中输入包含图像的二进制属性的名称。

### 选项 <a id="options"></a>

* **Detail**：指定响应时间与 token 用量之间的平衡。
* **Length of Description (Max Tokens)**：默认为 300。token 数越少，图像描述越短、越不详细。

更多信息参见 [Images | OpenAI](https://platform.openai.com/docs/api-reference/images) 文档。

## Generate an Image <a id="generate-an-image"></a>

使用这个操作可以根据文本提示词创建图像。

输入这些参数：

* **Credential to connect with**：创建或选择一个已有的 [OpenAI 凭据](/integrations/builtin/credentials/openai/)。
* **Resource**：选择 **Image**。
* **Operation**：选择 **Generate an Image**。
* **Model**：选择用于生成图像的模型。
* **Prompt**：输入想要的图像的文本描述。`dall-e-2` 最大长度为 1000 个字符，`dall-e-3` 最大长度为 4000 个字符。

### 选项 <a id="options"></a>

* **Quality**：生成图像的质量。**HD** 生成的图像细节更精细、整体一致性更强。只有 `dall-e-3` 支持这个选项。否则请选 **Standard**。
* **Resolution**：选择生成图像的分辨率。`dall-e-2` 选择 **1024x1024**。`dall-e-3` 模型可选 **1024x1024**、**1792x1024** 或 **1024x1792**。
* **Style**：选择生成图像的风格。只有 `dall-e-3` 支持这个选项。
  * **Natural**：用它生成更自然的图像。
  * **Vivid**：用它生成超写实、戏剧感强的图像。
* **Respond with image URL(s)**：是否返回图像 URL(s) 而不是二进制文件。
* **Put Output in Field**：默认为 `data`。输入用于存放二进制文件数据的输出字段名。仅在 **Respond with image URL(s)** 关闭时可用。

更多信息参见 [Create image | OpenAI](https://platform.openai.com/docs/api-reference/images/create) 文档。

## Edit an Image <a id="edit-an-image"></a>

使用这个操作可以根据文本提示词编辑图像。

输入这些参数：

* **Credential to connect with**：创建或选择一个已有的 [OpenAI 凭据](/integrations/builtin/credentials/openai/)。
* **Resource**：选择 **Image**。
* **Operation**：选择 **Edit Image**。
* **Model**：选择用于生成图像的模型。支持 `dall-e-2` 和 `gpt-image-1`。
* **Prompt**：输入对输入图像想要的修改的文本描述。
* **Image(s)**：添加一个或多个二进制字段，把图像随提示词一起提供。每张图像应为小于 50MB 的 png、webp 或 jpg 文件。最多提供 16 张图像。
* **Number of Images**：要生成的图像数量。必须在 1 到 10 之间。
* **Size**：生成图像的尺寸（单位为 px）。
* **Quality**：要生成图像的质量（auto、low、medium、high、standard）。仅 `gpt-image-1` 支持。
* **Output Format**：生成图像的返回格式（png、webp 或 jpg）。仅 gpt-image-1 支持。
* **Output Compression**：生成图像的压缩级别（0-100%）。仅 `gpt-image-1` 在 webp 或 jpeg 输出格式下支持。

### 选项 <a id="options"></a>

* **Background**：可以为生成图像的背景设置透明度。仅 `gpt-image-1` 支持。
* **Input Fidelity**：控制模型尽力匹配输入图像风格和特征的程度。仅 `gpt-image-1` 支持。
* **Image Mask**：包含图像的二进制属性的名称。第二张图像中完全透明的区域（例如 alpha 为零的地方）标示图像应被编辑的位置。如果提供了多张图像，遮罩会应用在第一张图像上。必须是小于 4MB 的有效 PNG 文件，且与图像尺寸相同。
* **User**：代表你的最终用户的唯一标识符，可以帮助 OpenAI 监控和检测滥用行为。

## 常见问题 <a id="common-issues"></a>

常见错误或问题及建议的解决步骤，参见[常见问题](/integrations/builtin/app-nodes/n8n-nodes-langchain-openai/common-issues/)。
