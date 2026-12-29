---
title: "MiniMax"
---


MiniMax 节点让你可以在 n8n 中与 MiniMax AI 模型交互。本文档说明如何把 MiniMax 集成到你的 n8n 工作流中，以生成图像、从文本合成语音、生成

:::note
在 n8n Cloud 上，你可以使用[网关额度](/deploy/use-n8n-cloud/gateway-credits/)来运行 MiniMax 节点，而不必使用自己的 MiniMax API key。在节点的凭据字段中选择 **Use Gateway credits**，即可在没有 MiniMax 账户的情况下运行该节点。
:::

MiniMax 节点把 n8n 工作流连接到 MiniMax AI 模型。用它根据文本提示词生成图像、合成语音、根据文本或图像创建视频，以及向 MiniMax 语言模型发送消息。

:::note
**凭据**

本节点的身份验证信息参见 [MiniMax 凭据文档](/integrations/builtin/credentials/minimax/)。
:::

## 资源与操作 <a id="resources-and-operations"></a>

* **Audio**：使用 MiniMax 语音合成模型把文本转换为语音。
* **Image**：根据文本提示词生成图像。
* **Text**：向 MiniMax 语言模型发送消息并接收响应。
* **Video**：根据文本提示词或首帧图像生成视频。

### 文本转语音 <a id="text-to-speech"></a>

使用 MiniMax 语音合成模型把文本转换为语音。

**参数**

* **Model**（type: options, field: `modelId`）：要使用的语音合成模型。默认：`speech-2.8-hd`
* **Text**（type: string, field: `text`）：要转换为语音的文本。最多 10,000 个字符。必填。
* **Voice ID**（type: string, field: `voiceId`）：用于合成的音色。可用音色请在 [MiniMax 文档](https://platform.minimax.io/docs/faq/system-voice-id)中浏览。默认：`English_Graceful_Lady`。必填。
* **Download Audio**（type: boolean, field: `downloadAudio`）：是否把生成的音频下载为二进制数据。关闭时，节点只返回音频 URL。默认：`true`

**选项**

* **Audio Format**（type: options, field: `audioFormat`）：输出音频格式。选项：MP3、PCM、FLAC、WAV。节点仅在非流式模式下支持 WAV。默认：`mp3`
* **Emotion**（type: options, field: `emotion`）：应用于合成语音的情感。模型会自动选择最自然的情感。默认：`calm`
* **Language Boost**（type: options, field: `languageBoost`）：提升特定语言的识别准确率。默认：`auto`
* **Pitch**（type: number, field: `pitch`）：语音的音高调整，范围 –12 到 12。`0` 保持原始音高。默认：`0`
* **Speed**（type: number, field: `speed`）：语速，范围 0.5 到 2。值越大语速越快。默认：`1`
* **Volume**（type: number, field: `volume`）：音量，范围 0.1 到 10。值越大声音越响。默认：`1`

### 生成图像 <a id="generate-an-image"></a>

使用 MiniMax 图像生成模型根据文本提示词创建图像。

**参数**

* **Model**（type: options, field: `modelId`）：要使用的图像生成模型。默认：`image-01`
* **Prompt**（type: string, field: `prompt`）：要生成图像的文本描述。最多 1500 个字符。必填。
* **Aspect Ratio**（type: options, field: `aspectRatio`）：生成图像的宽高比。选项包括 1:1、16:9、9:16、4:3、3:4、3:2、2:3 和 21:9。默认：`1:1`
* **Number of Images**（type: number, field: `numberOfImages`）：每次请求生成的图像数量，范围 1 到 9。默认：`1`
* **Download Image**（type: boolean, field: `downloadImage`）：是否把生成的图像下载为二进制数据。关闭时，节点只返回图像 URL。默认：`true`

**选项**

* **Prompt Optimizer**（type: boolean, field: `promptOptimizer`）：是否自动优化提示词以获得更好的效果。默认：`false`
* **Seed**（type: number, field: `seed`）：用于可复现输出的随机种子。相同参数使用相同种子会生成相同的图像。默认：`0`

### 与模型对话 <a id="message-a-model"></a>

向 MiniMax 语言模型发送一条或多条消息，并接收其响应。

**参数**

* **Model**（type: options, field: `modelId`）：要使用的语言模型。默认：`MiniMax-M2.7`
* **Messages**（type: fixedCollection, field: `messages`）：构成对话的一条或多条消息。每条消息包含：
  * **Prompt**（type: string, field: `content`）：消息的文本内容。
  * **Role**（type: options, field: `role`）：消息发送者的角色。用 `user` 发送消息并接收响应，或用 `assistant` 设定模型的语气或人设。
* **Simplify Output**（type: boolean, field: `simplify`）：开启时，节点返回简化版的响应，而不是完整的原始 API 输出。默认：`true`

**选项**

* **Hide Thinking**（type: boolean, field: `hideThinking`）：从响应中剥离思维链推理，只返回最终答案。默认：`true`
* **Maximum Number of Tokens**（type: number, field: `maxTokens`）：生成的最大 token 数。默认：`1024`
* **Max Tool Calls Iterations**（type: number, field: `maxToolsIterations`）：模型停止前运行的工具迭代轮数上限。一轮迭代可以包含多次工具调用。设为 `0` 表示不限制。默认：`15`
* **Output Randomness (Temperature)**（type: number, field: `temperature`）：控制输出的随机性。值越低，输出越确定、越容易重复。范围：0–1。默认：`0.7`
* **Output Randomness (Top P)**（type: number, field: `topP`）：采样时考虑的 token 的最大累计概率。范围：0–1。默认：`0.95`
* **System Message**（type: string, field: `system`）：引导模型行为和语气的系统级指令。

### 从文本生成视频 <a id="generate-video-from-text"></a>

使用 MiniMax 视频生成模型根据文本提示词生成视频。

**参数**

* **Model**（type: options, field: `modelId`）：要使用的视频生成模型。默认：`MiniMax-Hailuo-2.3`
* **Prompt**（type: string, field: `prompt`）：视频的文本描述。最多 2000 个字符。你可以使用 `[command]` 语法控制镜头运动，例如 `[Push in]` 或 `[Pan left]`。必填。
* **Duration (Seconds)**（type: options, field: `duration`）：生成视频的时长。选项：6 秒或 10 秒。默认：`6`
* **Resolution**（type: options, field: `resolution`）：生成视频的分辨率。可用选项取决于模型。选项：720P、768P、1080P。默认：`768P`
* **Download Video**（type: boolean, field: `downloadVideo`）：是否把生成的视频下载为二进制数据。关闭时，节点只返回视频 URL。默认：`true`

**选项**

* **Prompt Optimizer**（type: boolean, field: `promptOptimizer`）：是否自动优化提示词以获得更好的效果。默认：`true`

### 从图像生成视频 <a id="generate-video-from-image"></a>

使用一张图像作为首帧来生成视频。

**参数**

* **Model**（type: options, field: `modelId`）：要使用的视频生成模型。默认：`MiniMax-Hailuo-2.3`
* **Image Input Type**（type: options, field: `imageInputType`）：提供首帧图像的方式。选项：URL 或 Binary File。默认：`url`
* **Image URL**（type: string, field: `imageUrl`）：首帧图像的公开 URL。支持最大 20MB 的 JPG、JPEG、PNG 和 WebP 文件。当 **Image Input Type** 为 `URL` 时显示。必填。
* **Input Data Field Name**（type: string, field: `binaryPropertyName`）：包含二进制图像数据的输入字段名。当 **Image Input Type** 为 `Binary File` 时显示。默认：`data`。必填。
* **Prompt**（type: string, field: `prompt`）：视频的可选文本描述。最多 2000 个字符。你可以使用 `[command]` 语法控制镜头运动，例如 `[Zoom in]`。
* **Duration (Seconds)**（type: options, field: `duration`）：生成视频的时长。选项：6 秒或 10 秒。默认：`6`
* **Resolution**（type: options, field: `resolution`）：生成视频的分辨率。可用选项取决于模型。选项：512P、720P、768P、1080P。默认：`768P`
* **Download Video**（type: boolean, field: `downloadVideo`）：是否把生成的视频下载为二进制数据。关闭时，节点只返回视频 URL。默认：`true`

**选项**

* **Prompt Optimizer**（type: boolean, field: `promptOptimizer`）：是否自动优化提示词。默认：`true`
* **Last Frame Image Input Type**（type: options, field: `lastFrameInputType`）：提供尾帧图像，生成首尾帧视频。仅 MiniMax-Hailuo-2.3 和 MiniMax-Hailuo-02 支持此选项。默认：`none`
  * **Last Frame Image URL**（type: string, field: `lastFrameImageUrl`）：尾帧图像的公开 URL。当 **Last Frame Image Input Type** 为 `URL` 时显示。
  * **Last Frame Data Field Name**（type: string, field: `lastFrameBinaryPropertyName`）：包含尾帧图像的二进制字段名。当 **Last Frame Image Input Type** 为 `Binary File` 时显示。默认：`lastFrame`
* **Subject Reference Input Type**（type: options, field: `subjectReferenceInputType`）：提供一张人脸照片，以在生成的视频中保持面部一致性。仅 MiniMax-Hailuo-2.3 支持此选项。默认：`none`
  * **Subject Reference Image URL**（type: string, field: `subjectReferenceImageUrl`）：参考人脸图像的公开 URL。当 **Subject Reference Input Type** 为 `URL` 时显示。
  * **Subject Reference Data Field Name**（type: string, field: `subjectReferenceBinaryPropertyName`）：包含参考人脸图像的二进制字段名。当 **Subject Reference Input Type** 为 `Binary File` 时显示。默认：`subjectReference`

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 MiniMax 节点的集成模板](https://n8n.io/integrations/minimax)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [MiniMax 文档](https://platform.minimax.io/docs)。
