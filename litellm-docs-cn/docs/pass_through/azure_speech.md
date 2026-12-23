# Azure AI 语音

面向 [Azure AI Speech](https://learn.microsoft.com/azure/ai-services/speech-service/) 语音转文字的透传端点：涵盖短音频 REST 识别端点与批量转写 REST API，均为原生 Azure 格式（不做任何转换）。这是 Cognitive Services 的语音服务，与 Azure OpenAI 的 Whisper 和 `gpt-4o-transcribe` 不同，后者由 LiteLLM 通过 `/v1/audio/transcriptions` 提供。

| 功能 | 支持情况 | 说明 |
|-------|-------|-------|
| 成本追踪 | ✅ | 短音频识别与快速转写按音频秒数计价，取自 `model_prices_and_context_window.json` 中的 `azure/speech/azure-stt` 条目。批量转写任务无法从其响应中定价，且由代理上所有密钥共享，因此批量 API 仅限代理管理员密钥使用，并以花费 `0` 记录日志 |
| 日志 | ✅ | 适用于所有集成 |
| 终端用户追踪 | ❌ | [如需此能力请告诉我们](https://github.com/BerriAI/litellm/issues/new) |
| 流式 | ❌ | 实时识别使用 Speech SDK 的 WebSocket 协议，不在本透传覆盖范围内 |

只需把 `https://{region}.stt.speech.microsoft.com` 或 `https://{region}.api.cognitive.microsoft.com` 替换为 `LITELLM_PROXY_BASE_URL/azure_speech` 🚀

LiteLLM 会从代理的 Azure Speech 凭证注入 `Ocp-Apim-Subscription-Key` 请求头，因此客户端只需要一把 LiteLLM 虚拟密钥。客户端自行发送的订阅密钥会被丢弃，永远不会到达 Azure。

## 快速上手

1. 在代理环境中设置 Azure Speech 密钥与区域。该密钥就是你 Azure AI Speech 资源的订阅密钥

```bash showLineNumbers
export AZURE_SPEECH_API_KEY=""
export AZURE_SPEECH_REGION="swedencentral"
```

密钥也可以在管理界面的 Models + Endpoints > Credentials 下选择 `Azure AI Speech` 提供商来保存，此时就不需要环境变量了。如果资源是通过自定义域名或私有端点访问的，请用 `AZURE_SPEECH_API_BASE` 代替 `AZURE_SPEECH_REGION`；两个端点家族共用同一个 base

2. 启动代理

```bash showLineNumbers
litellm

# RUNNING on http://0.0.0.0:4000
```

3. 通过代理转写一个短 WAV 文件。音频字节会原样转发，所以请按照你直接发给 Azure 的方式发送文件

```bash showLineNumbers
curl -X POST 'http://0.0.0.0:4000/azure_speech/speech/recognition/conversation/cognitiveservices/v1?language=en-US&format=detailed' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-H 'Content-Type: audio/wav; codecs=audio/pcm; samplerate=16000' \
--data-binary @audio.wav
```

```json
{"RecognitionStatus":"Success","Offset":9700000,"Duration":89500000,"DisplayText":"Britain Tranquility Base. Here the eagle has landed."}
```

4. 或者用快速转写 API 转写文件，它在一次请求中返回转写文本，并上报 LiteLLM 用于计价的音频时长

```bash showLineNumbers
curl -X POST 'http://0.0.0.0:4000/azure_speech/speechtotext/transcriptions:transcribe?api-version=2024-11-15' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-F 'audio=@audio.wav' \
-F 'definition={"locales":["en-US"]};type=application/json'
```

```json
{"durationMilliseconds":5061,"combinedPhrases":[{"text":"Listen, Tranquility Base here. The Eagle has landed."}],"phrases":[...]}
```

5. 或者用代理管理员密钥创建一个批量转写任务并轮询它（整个批量 API 仅限管理员使用，见"限制"一节）

```bash showLineNumbers
curl -X POST 'http://0.0.0.0:4000/azure_speech/speechtotext/v3.2/transcriptions' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-H 'Content-Type: application/json' \
-d '{
  "displayName": "my-job",
  "locale": "en-US",
  "contentUrls": ["https://example.blob.core.windows.net/audio/recording.wav?<sas>"]
}'

curl 'http://0.0.0.0:4000/azure_speech/speechtotext/v3.2/transcriptions?top=10' \
-H "Authorization: Bearer $LITELLM_API_KEY"
```

## 端点家族与主机

这两个 API 由不同的主机提供服务，LiteLLM 会根据你调用的路径选择主机。`/azure_speech/speech/` 下的路径（短音频 REST API，例如 `/speech/recognition/conversation/cognitiveservices/v1`）会发往 `https://{AZURE_SPEECH_REGION}.stt.speech.microsoft.com`。`/azure_speech/speechtotext/` 下的路径（批量转写 API，例如 `/speechtotext/v3.2/transcriptions` 及其 `/files` 子资源）会发往 `https://{AZURE_SPEECH_REGION}.api.cognitive.microsoft.com`。查询参数、JSON 请求体、multipart 请求体与原始音频请求体都会原样转发；只有 `Content-Type` 与 `Accept` 会从客户端请求中复制。`/azure_speech/` 下的任何其他路径都会在向 Azure 发送任何内容之前返回 400。[短音频 REST 参考见此](https://learn.microsoft.com/azure/ai-services/speech-service/rest-speech-to-text-short)，[批量转写参考见此](https://learn.microsoft.com/azure/ai-services/speech-service/batch-transcription)

讲原生 Azure 协议、把凭证放在 `Ocp-Apim-Subscription-Key` 里的客户端，也可以改为把 LiteLLM 虚拟密钥放在这个请求头中，而不是 `Authorization: Bearer`；LiteLLM 会用它完成认证，并在转发前把该请求头替换为代理的 Azure 密钥

## 限制

只有 REST API 会被代理。实时与连续识别使用 Speech SDK 在 `wss://{region}.stt.speech.microsoft.com` 上的 WebSocket 协议，无法经由本透传路由；需要流式的客户端目前仍应直接调用 Azure

仅支持订阅密钥认证。本路由不会签发或转发 Microsoft Entra ID 令牌（面向 Azure 的 `Authorization: Bearer <token>`），因此代理的凭证必须是 Speech 资源的订阅密钥

短音频识别响应中的 `Offset` 与 `Duration` 以 100 纳秒为单位，快速转写响应则携带 `durationMilliseconds`。LiteLLM 会把两者都换算成秒，并按 `model_prices_and_context_window.json` 中的 `azure/speech/azure-stt` 条目计价（与通过 `/v1/audio/transcriptions` 使用 Azure Speech 时用的是同一个条目），因此成功的转写会计入密钥、团队与用户的预算。快速转写请求会以模型 `azure_speech/fast-transcription` 记录日志。对于短音频识别，LiteLLM 还会解码上传的音频，并按较长者计费——上传时长与识别出的 `Duration` 取大——所以对一份可解码的上传（例如静音，或请求未要求语言的话语）返回 `RecognitionStatus: NoMatch` 时，仍会按 Azure 处理的音频计价。只有当 LiteLLM 无法解码上传内容、且响应中不携带任何时长时，才会以花费 `0` 记录日志

批量 API 的其余部分（`/speechtotext/v3.2/...`）仅限代理管理员密钥使用；其他任何密钥在该路径下的所有方法都会得到 403。原因有二：它在 Azure 侧按音频小时计费，但其响应并不上报可供 LiteLLM 定价的时长，因此一次 `POST` 或 `PUT`（创建转写任务、自定义模型或端点）会消耗代理 Azure 资源的费用，却不触及任何 LiteLLM 预算；而且该 API 下的每个任务、文件和模型都归属于代理唯一的 Azure 订阅，某个密钥的一次 `GET`、`PATCH` 或 `DELETE` 就可能读取或删除另一个密钥创建的内容。管理员在这些路径上的调用会以模型 `azure_speech/batch-transcription` 与花费 `0` 记录日志。需要一次性转写的普通密钥应改用上面的快速转写端点，它按请求计价
