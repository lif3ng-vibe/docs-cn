---
title: "Qwen Cloud"
---


与 Qwen Cloud 上可用的模型交互。本页说明如何在 n8n 工作流中使用该节点来生成文本补全、分析或生成图像，以及从文本创建视频

:::note
在 n8n Cloud 上，你可以使用[网关额度](/deploy/use-n8n-cloud/gateway-credits/)来运行 Qwen Cloud 节点，而不必使用自己的 Qwen Cloud API key。在节点的凭据字段中选择 **Use Gateway credits**，即可在没有 Qwen Cloud 账户的情况下运行该节点。
:::

Qwen Cloud 节点让你可以在 n8n 中调用 Qwen Cloud 上可用的模型。用它来生成补全、分析或创建图像，以及根据文本或图像生成短视频。

:::note
**凭据**

本节点的身份验证信息参见 [Qwen Cloud 凭据文档](/integrations/builtin/credentials/alibaba/)。
:::

## 资源与操作 <a id="resources-and-operations"></a>

* **Text**：与模型对话，创建文本补全和类似智能体的响应。
* **Image**：用视觉语言模型分析图像，或根据提示词生成图像。
* **Video**：根据文本或一张或多张图像生成短视频。

### 与模型对话 <a id="message-a-model"></a>

使用 Qwen 模型创建补全。

**参数**

* **Model**（type: options, field: `modelId`）：用于生成的模型（例如 Qwen3.5 Flash、Qwen3 Max）。
* **Messages**（type: fixedCollection, field: `messages`）：构成对话的一条或多条消息。
  * Message 取值：
    * **Content**（type: string, field: `content`）：消息的内容。
    * **Role**（type: options, field: `role`）：消息发送者的角色（User 或 Assistant）。
* **Simplify Output**（type: boolean, field: `simplify`）：返回简化版的响应，而不是完整的原始 API 输出。

**选项**

* **Enable Search**（type: boolean, field: `enableSearch`）：启用联网搜索，以获取最新信息。
* **Max Tokens**（type: number, field: `maxTokens`）：生成的最大 token 数。
* **Max Tools Iterations**（type: number, field: `maxToolsIterations`）：停止前工具调用迭代的最大次数。设为 0 表示不限次数。
* **Repetition Penalty**（type: number, field: `repetitionPenalty`）：对 token 重复的惩罚。值越高，重复越少。
* **Seed**（type: number, field: `seed`）：用于可复现输出的随机种子。
* **Stop Sequences**（type: string, field: `stop`）：以逗号分隔的停止序列列表，API 生成到这些序列时会停止。
* **System Message**（type: string, field: `system`）：给模型的系统指令。
* **Temperature**（type: number, field: `temperature`）：控制随机性。值越低越确定。
* **Top K**（type: number, field: `topK`）：将采样池限制为概率最高的 K 个 token。
* **Top P**（type: number, field: `topP`）：核采样（nucleus sampling）参数。

### 分析图像 <a id="analyze-image"></a>

以图像作为输入，并就图像提出视觉语言问题。

**参数**

* **Model**（type: options, field: `modelId`）：要使用的视觉语言模型（例如 Qwen-VL Flash）。
* **Input Type**（type: options, field: `inputType`）：提供图像的方式（URL 或二进制数据）。
* **Image URL**（type: string, field: `imageUrl`）：要分析的图像的 URL（使用 URL 输入时必填）。
* **Input Data Field Name**（type: string, field: `binaryPropertyName`）：使用二进制输入时，读取图像的二进制字段名。
* **Question**（type: string, field: `question`）：关于该图像的问题或指令。
* **Simplify Output**（type: boolean, field: `simplify`）：返回简化版的响应。

**选项**

* **Temperature**（type: number, field: `temperature`）：控制视觉模型的随机性。
* **Max Tokens**（type: number, field: `maxTokens`）：视觉模型输出的最大 token 数。

### 生成图像 <a id="generate-an-image"></a>

根据文本提示词创建图像。

**参数**

* **Model**（type: options, field: `modelId`）：要使用的图像生成模型（例如 Z-Image Turbo）。
* **Prompt**（type: string, field: `prompt`）：描述要生成图像的文本提示词。
* **Download Image**（type: boolean, field: `downloadImage`）：为 true 时，将生成的图像下载为二进制数据；否则只返回 URL。

**选项**

* **Size**（type: options, field: `size`）：生成图像的尺寸（例如 1024*1024、1664*928）。
* **Prompt Extend**（type: boolean, field: `promptExtend`）：自动扩展和优化提示词。

### 从文本生成视频 <a id="generate-video-from-text"></a>

根据文本提示词生成短视频。

**参数**

* **Model**（type: options, field: `modelId`）：要使用的文生视频模型（例如 Wan 2.6 Text-to-Video）。
* **Prompt**（type: string, field: `prompt`）：用于生成视频的文本提示词。
* **Resolution**（type: options, field: `resolution`）：分辨率档位（720P 或 1080P）。
* **Duration (Seconds)**（type: number, field: `duration`）：生成视频的时长，单位为秒（2–15）。
* **Shot Type**（type: options, field: `shotType`）：Single 或 Multi（多镜头叙事）。
* **Download Video**（type: boolean, field: `downloadVideo`）：为 true 时，将生成的视频下载为二进制数据；否则只返回 URL。
* **Simplify Output**（type: boolean, field: `simplify`）：返回简化版的响应。

**选项**

* **Prompt Extend**（type: boolean, field: `promptExtend`）：自动扩展和优化提示词。
* **Audio**（type: boolean, field: `audio`）：是否为视频生成音频。
* **Audio Input Type**（type: options, field: `audioInputType`）：激活 **Audio** 选项时必须指定。定义提供音频的方式，通过音频 URL 或二进制文件。
* **Audio URL**（type: string, field: `audioUrl`）：**Audio Input Type** 设为 URL 时必须指定。定义要使用的音频文件的 URL。
* **Audio Data Field Name**（type: string, field: `audioBinaryPropertyName`）：**Audio Input Type** 设为 **Binary File** 时必须指定。定义音频输入的二进制字段名。

### 从图像生成视频 <a id="generate-video-from-image"></a>

使用 Wan 模型从一张或多张图像生成视频。

**参数**

* **Model**（type: options, field: `modelId`）：要使用的图生视频模型（例如 Wan 2.6 Image-to-Video Flash）。
* **Input Type**（type: options, field: `inputType`）：定义提供图像的方式，通过图像 URL 或二进制文件。
* **Image URL**（type: string, field: `imgUrl`）：用作视频首帧的图像 URL。
* **Input Data Field Name**（type: string, field: `binaryPropertyName`）：使用二进制输入时，读取图像的二进制字段名。
* **Prompt**（type: string, field: `prompt`）：可选文本，描述想要的内容和视觉特征。
* **Resolution**（type: options, field: `resolution`）：分辨率档位（720P 或 1080P）。
* **Duration (Seconds)**（type: number, field: `duration`）：时长，单位为秒（2–15）。
* **Shot Type**（type: options, field: `shotType`）：单镜头或多镜头叙事。
* **Download Video**（type: boolean, field: `downloadVideo`）：为 true 时，将生成的视频下载为二进制数据；否则只返回 URL。
* **Simplify Output**（type: boolean, field: `simplify`）：返回简化版的响应。

**选项**

* **Prompt Extend**（type: boolean, field: `promptExtend`）：自动扩展和优化提示词。
* **Audio**（type: boolean, field: `audio`）：是否为视频生成音频。
* **Audio Input Type**（type: options, field: `audioInputType`）：定义提供音频的方式，通过音频 URL 或二进制文件。
* **Audio URL**（type: string, field: `audioUrl`）：**Audio Input Type** 设为 URL 时，要使用的音频文件的 URL。
* **Audio Data Field Name**（type: string, field: `audioBinaryPropertyName`）：**Audio Input Type** 设为二进制数据时，音频输入的二进制字段名。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Qwen Cloud 节点的集成模板](https://n8n.io/integrations/alibaba-cloud-model-studio)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

可用模型与 API 行为的更多信息，参见 [Qwen Cloud 文档](https://docs.qwencloud.com/)。
