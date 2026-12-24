---
title: "Video operations"
---


自动化工作流平台 n8n 中 OpenAI 节点 Video 操作的文档。包含操作与配置的详细信息，以及示例和凭据信息的链接。

使用这个操作可以在 OpenAI 中生成视频。关于 OpenAI 节点本身的更多信息，参见 [OpenAI](/integrations/builtin/app-nodes/n8n-nodes-langchain-openai/)。

## Generate Video <a id="generate-video"></a>

使用这个操作可以根据文本提示词生成视频。

输入这些参数：

* **Credential to connect with**：创建或选择一个已有的 [OpenAI 凭据](/integrations/builtin/credentials/openai/)。
* **Resource**：选择 **Video**。
* **Operation**：选择 **Generate Video**。
* **Model**：选择用于生成视频的模型。目前支持 `sora-2` 和 `sora-2-pro`。
* **Prompt**：用于生成视频的提示词。
* **Seconds**：片段时长，单位为秒（最多 25）。
* **Size**：输出分辨率，格式为宽 x 高。1024x1792 和 1792x1024 仅 Sora 2 Pro 支持。

### 选项 <a id="options"></a>

* **Reference**：可选的参考图像，用于引导生成。必须以二进制条目传入。
* **Wait Timeout**：等待视频生成的时间，单位为秒。默认为 300。
* **Output Field Name**：用于存放二进制文件数据的输出字段名。默认为 `data`。

更多信息参见 [Video Generation | OpenAI](https://platform.openai.com/docs/guides/video-generation)。
