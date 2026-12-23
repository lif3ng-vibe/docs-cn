# AssemblyAI

面向 AssemblyAI 的透传端点——以原生格式调用 AssemblyAI 端点（不做任何转换）。

| 功能 | 支持情况 | 说明 |
|-------|-------|-------|
| 成本追踪 | ✅ | 适用于所有集成 |
| 日志 | ✅ | 适用于所有集成 |


支持**全部** AssemblyAI 端点

[**查看所有 AssemblyAI 端点**](https://www.assemblyai.com/docs/api-reference)


## 支持的路由

| AssemblyAI 服务 | LiteLLM 路由 | AssemblyAI Base URL |
|-------------------|---------------|---------------------|
| 语音转文字（美国区） | `/assemblyai/*` | `api.assemblyai.com` |
| 语音转文字（欧洲区） | `/eu.assemblyai/*` | `eu.api.assemblyai.com` |

## 快速上手

我们来调用 AssemblyAI 的 [`/v2/transcripts` 端点](https://www.assemblyai.com/docs/api-reference/transcripts)

1. 把 AssemblyAI API 密钥加入你的环境

```bash
export ASSEMBLYAI_API_KEY=""
```

2. 启动 LiteLLM 代理

```bash
litellm

# RUNNING on http://0.0.0.0:4000
```

3. 测试一下！

我们来调用 AssemblyAI 的 [`/v2/transcripts` 端点](https://www.assemblyai.com/docs/api-reference/transcripts)。其中包含若干注释掉的[语音理解](https://www.assemblyai.com/docs/speech-understanding)功能，需要时可自行打开。

```python
import assemblyai as aai

aai.settings.base_url = "http://0.0.0.0:4000/assemblyai" # <your-proxy-base-url>/assemblyai
aai.settings.api_key = "Bearer sk-<your-litellm-api-key>" # Bearer <your-virtual-key>

# Use a publicly-accessible URL
audio_file = "https://assembly.ai/wildfires.mp3"

# Or use a local file:
# audio_file = "./example.mp3"

config = aai.TranscriptionConfig(
    speech_models=["universal-3-pro", "universal-2"],
    language_detection=True,
    speaker_labels=True,
    # Speech understanding features
    # sentiment_analysis=True,
    # entity_detection=True,
    # auto_chapters=True,
    # summarization=True,
    # summary_type=aai.SummarizationType.bullets,
    # redact_pii=True,
    # content_safety=True,
)

transcript = aai.Transcriber().transcribe(audio_file, config=config)

if transcript.status == aai.TranscriptStatus.error:
    raise RuntimeError(f"Transcription failed: {transcript.error}")

print(f"\nFull Transcript:\n\n{transcript.text}")

# Optionally print speaker diarization results
# for utterance in transcript.utterances:
#     print(f"Speaker {utterance.speaker}: {utterance.text}")
```

4. [使用 Universal-3 Pro 进行提示词引导](https://www.assemblyai.com/docs/speech-to-text/prompting)（可选）

```python
import assemblyai as aai

aai.settings.base_url = "http://0.0.0.0:4000/assemblyai" # <your-proxy-base-url>/assemblyai
aai.settings.api_key = "Bearer sk-<your-litellm-api-key>" # Bearer <your-virtual-key>

audio_file = "https://assemblyaiassets.com/audios/verbatim.mp3"

config = aai.TranscriptionConfig(
    speech_models=["universal-3-pro", "universal-2"],
    language_detection=True,
    prompt="Produce a transcript suitable for conversational analysis. Every disfluency is meaningful data. Include: fillers (um, uh, er, ah, hmm, mhm, like, you know, I mean), repetitions (I I, the the), restarts (I was- I went), stutters (th-that, b-but, no-not), and informal speech (gonna, wanna, gotta)",
)

transcript = aai.Transcriber().transcribe(audio_file, config)

print(transcript.text)
```

## 调用 AssemblyAI 欧洲端点

如果你想把请求发往 AssemblyAI 欧洲端点，只需把 `LITELLM_PROXY_BASE_URL` 设置为 `<your-proxy-base-url>/eu.assemblyai`


```python
import assemblyai as aai

aai.settings.base_url = "http://0.0.0.0:4000/eu.assemblyai" # <your-proxy-base-url>/eu.assemblyai
aai.settings.api_key = "Bearer sk-<your-litellm-api-key>" # Bearer <your-virtual-key>

# Use a publicly-accessible URL
audio_file = "https://assembly.ai/wildfires.mp3"

# Or use a local file:
# audio_file = "./path/to/file.mp3"

transcriber = aai.Transcriber()
transcript = transcriber.transcribe(audio_file)
print(transcript)
print(transcript.id)
```

## LLM 网关

把 AssemblyAI 的 [LLM Gateway](https://www.assemblyai.com/docs/llm-gateway) 当作 OpenAI 兼容的提供商来使用：它为 Claude、GPT 与 Gemini 模型提供统一 API，并完整支持 LiteLLM 的日志、防护栏与成本追踪。

[**查看可用模型**](https://www.assemblyai.com/docs/llm-gateway#available-models)

### 用法

#### LiteLLM Python SDK

```python
import litellm
import os

os.environ["ASSEMBLYAI_API_KEY"] = "your-assemblyai-api-key"

response = litellm.completion(
    model="assemblyai/claude-sonnet-4-5-20250929",
    messages=[{"role": "user", "content": "What is the capital of France?"}]
)

print(response.choices[0].message.content)
```

#### LiteLLM 代理

1. 配置

```yaml
model_list:
  - model_name: assemblyai/*
    litellm_params:
      model: assemblyai/*
      api_key: os.environ/ASSEMBLYAI_API_KEY
```

2. 启动代理

```bash
litellm --config config.yaml

# RUNNING on http://0.0.0.0:4000
```

3. 测试一下！

```python
import requests

headers = {
    "authorization": "Bearer sk-<your-litellm-api-key>"  # Bearer <your-virtual-key>
}

response = requests.post(
    "http://0.0.0.0:4000/v1/chat/completions",
    headers=headers,
    json={
        "model": "assemblyai/claude-sonnet-4-5-20250929",
        "messages": [
            {"role": "user", "content": "What is the capital of France?"}
        ],
        "max_tokens": 1000
    }
)

result = response.json()
print(result["choices"][0]["message"]["content"])
```
