---
title: "Audio operations"
---


自动化工作流平台 n8n 中 OpenAI 节点 Audio 操作的文档。包含操作与配置的详细信息，以及示例和凭据信息的链接。

使用这个操作可以在 OpenAI 中生成音频，或转录、翻译录音。关于 OpenAI 节点本身的更多信息，参见 [OpenAI](/integrations/builtin/app-nodes/n8n-nodes-langchain-openai/)。

## Generate Audio <a id="generate-audio"></a>

使用这个操作可以根据文本提示词创建音频。

输入这些参数：

* **Credential to connect with**：创建或选择一个已有的 [OpenAI 凭据](/integrations/builtin/credentials/openai/)。
* **Resource**：选择 **Audio**。
* **Operation**：选择 **Generate Audio**。
* **Model**：选择用于生成音频的模型。更多信息参见 [TTS | OpenAI](https://platform.openai.com/docs/models/tts-1)。
  * **TTS-1**：用它来优化速度。
  * **TTS-1-HD**：用它来优化质量。
* **Text Input**：输入要为其生成音频的文本。最大长度为 4096 个字符。
* **Voice**：选择生成音频时使用的音色。音色试听请见 [Text to speech guide | OpenAI](https://platform.openai.com/docs/guides/text-to-speech#voice-options)。

### 选项 <a id="options"></a>

* **Response Format**：选择音频响应的格式。可选 **MP3**（默认）、**OPUS**、**AAC**、**FLAC**、**WAV** 和 **PCM**。
* **Audio Speed**：输入生成音频的语速，取值从 `0.25` 到 `4.0`。默认为 `1`。
* **Put Output in Field**：默认为 `data`。输入用于存放二进制文件数据的输出字段名。

更多信息参见 [Create speech | OpenAI](https://platform.openai.com/docs/api-reference/audio/createSpeech) 文档。

## Transcribe a Recording <a id="transcribe-a-recording"></a>

使用这个操作可以把音频转录为文本。OpenAI API 限制音频文件大小不超过 25 MB。OpenAI 默认使用 `whisper-1` 模型。

输入这些参数：

* **Credential to connect with**：创建或选择一个已有的 [OpenAI 凭据](/integrations/builtin/credentials/openai/)。
* **Resource**：选择 **Audio**。
* **Operation**：选择 **Transcribe a Recording**。
* **Input Data Field Name**：默认为 `data`。输入包含音频文件的二进制属性的名称，格式为以下之一：`.flac`、`.mp3`、`.mp4`、`.mpeg`、`.mpga`、`.m4a`、`.ogg`、`.wav` 或 `.webm`。

### 选项 <a id="options"></a>

* **Language of the Audio File**：以 [ISO-639-1](https://en.wikipedia.org/wiki/List_of_ISO_639_language_codes) 格式输入输入音频的语言。使用这个选项可以提升准确率并降低延迟。
* **Output Randomness (Temperature)**：默认为 `1.0`。调整响应的随机性。范围在 `0.0`（确定性）到 `1.0`（最大随机性）之间。建议只调整这一项或 **Output Randomness (Top P)**，不要两个都调。从中等温度（约 0.7）开始，再根据观察到的输出调整。如果响应太重复或太死板，就调高温度；如果太混乱或跑偏，就调低。

更多信息参见 [Create transcription | OpenAI](https://platform.openai.com/docs/api-reference/audio/createTranscription) 文档。

## Translate a Recording <a id="translate-a-recording"></a>

使用这个操作可以把音频翻译成英语。OpenAI API 限制音频文件大小不超过 25 MB。OpenAI 默认使用 `whisper-1` 模型。

输入这些参数：

* **Credential to connect with**：创建或选择一个已有的 [OpenAI 凭据](/integrations/builtin/credentials/openai/)。
* **Resource**：选择 **Audio**。
* **Operation**：选择 **Translate a Recording**。
* **Input Data Field Name**：默认为 `data`。输入包含音频文件的二进制属性的名称，格式为以下之一：`.flac`、`.mp3`、`.mp4`、`.mpeg`、`.mpga`、`.m4a`、`.ogg`、`.wav` 或 `.webm`。

### 选项 <a id="options"></a>

* **Output Randomness (Temperature)**：默认为 `1.0`。调整响应的随机性。范围在 `0.0`（确定性）到 `1.0`（最大随机性）之间。建议只调整这一项或 **Output Randomness (Top P)**，不要两个都调。从中等温度（约 0.7）开始，再根据观察到的输出调整。如果响应太重复或太死板，就调高温度；如果太混乱或跑偏，就调低。

更多信息参见 [Create transcription | OpenAI](https://platform.openai.com/docs/api-reference/audio/createTranscription) 文档。

## 常见问题 <a id="common-issues"></a>

常见错误或问题及建议的解决步骤，参见[常见问题](/integrations/builtin/app-nodes/n8n-nodes-langchain-openai/common-issues/)。
