# Amazon Transcribe

面向 [Amazon Transcribe](https://docs.aws.amazon.com/transcribe/latest/dg/what-is.html) 批处理与管理 API 的透传端点（启动、轮询、删除转写任务，管理自定义词表、词表过滤器、语言模型与 Call Analytics 类别），均为原生 AWS 格式（不做任何转换）。

| 功能 | 支持情况 | 说明 |
|-------|-------|-------|
| 成本追踪 | ✅ | `StartTranscriptionJob` 在任务完成时按其转写的媒体文件长度计价，费率取 LiteLLM 模型成本表中的 `transcribe/StartTranscriptionJob`，因此密钥、团队与用户预算均会生效。管理类调用以 `transcribe/{Operation}` 记录日志，花费为 `0`。LiteLLM 尚无法定价的任务类型与媒体会被拒绝，见"成本追踪与预算" |
| 日志 | ✅ | 适用于所有集成 |
| 终端用户追踪 | ❌ | [如需此能力请告诉我们](https://github.com/BerriAI/litellm/issues/new) |
| 流式 | ❌ | 流式转写（`StartStreamTranscription`，即 `transcribestreaming` 的 HTTP/2 与 WebSocket 端点）是独立协议，不在本透传覆盖范围内 |

只需把 `https://transcribe.{aws_region_name}.amazonaws.com` 替换为 `LITELLM_PROXY_BASE_URL/transcribe` 🚀

LiteLLM 会用代理的 AWS 凭证对转发的请求做 SigV4 签名，因此客户端只需要一把 LiteLLM 虚拟密钥。

## 快速上手

1. 在代理环境中设置 AWS 凭证与区域。凭证需要对你调用的操作具备 `transcribe:*` 权限，外加对存放音频的 S3 存储桶的读取权限

```bash showLineNumbers
export AWS_ACCESS_KEY_ID=""
export AWS_SECRET_ACCESS_KEY=""
export AWS_REGION_NAME="us-west-2"
```

2. 列出虚拟密钥可从中转写音频、并可写入转写结果的 S3 存储桶，然后启动代理。没有这份清单时，只有代理管理员密钥能启动任务，见"访问控制"

```yaml showLineNumbers
general_settings:
  transcribe_media_buckets:
    - my-bucket
```

```bash showLineNumbers
litellm --config config.yaml

# RUNNING on http://0.0.0.0:4000
```

3. 通过代理启动一个转写任务

```bash showLineNumbers
curl -X POST 'http://0.0.0.0:4000/transcribe/StartTranscriptionJob' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-H 'Content-Type: application/json' \
-d '{
  "TranscriptionJobName": "my-job",
  "LanguageCode": "en-US",
  "MediaFormat": "wav",
  "Media": {"MediaFileUri": "s3://my-bucket/audio.wav"}
}'
```

4. 轮询任务直至完成，然后从 `TranscriptFileUri` 下载转写结果

```bash showLineNumbers
curl -X POST 'http://0.0.0.0:4000/transcribe/GetTranscriptionJob' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-H 'Content-Type: application/json' \
-d '{"TranscriptionJobName": "my-job"}'
```

URL 中的操作名可以是 Amazon Transcribe JSON API 的任意操作，例如 `StartTranscriptionJob`、`GetTranscriptionJob`、`ListTranscriptionJobs`、`DeleteTranscriptionJob`、`CreateVocabulary`。允许清单读取自 botocore 自带的 AWS 服务模型，因此会跟随所安装 SDK 的版本。清单之外的任何操作都会返回 400 并列出受支持的集合。[查看所有 Amazon Transcribe 操作](https://docs.aws.amazon.com/transcribe/latest/APIReference/API_Operations_Amazon_Transcribe_Service.html)。LiteLLM 尚未定价的可计费任务类型（`StartMedicalTranscriptionJob`、`StartMedicalScribeJob`、`StartCallAnalyticsJob`）会在向 AWS 发送任何内容之前被 400 拒绝，见"成本追踪与预算"

## 配合 AWS SDK（boto3）使用

把 SDK 的 `endpoint_url` 指向 `LITELLM_PROXY_BASE_URL/transcribe`，并把你的 LiteLLM 虚拟密钥作为 AWS access key id 传入。代理会按照 AWS JSON 1.1 协议，从 SDK 的 `X-Amz-Target` 请求头读取操作名。

```python showLineNumbers
import boto3

client = boto3.client(
    "transcribe",
    region_name="us-west-2",
    endpoint_url="http://0.0.0.0:4000/transcribe",
    aws_access_key_id="sk-<your-litellm-api-key>",
    aws_secret_access_key="placeholder",
)

client.start_transcription_job(
    TranscriptionJobName="my-job",
    LanguageCode="en-US",
    MediaFormat="wav",
    Media={"MediaFileUri": "s3://my-bucket/audio.wav"},
)
job = client.get_transcription_job(TranscriptionJobName="my-job")["TranscriptionJob"]
print(job["TranscriptionJobStatus"])
```

SDK 会用占位凭证在本地给请求签名。LiteLLM 从该签名的 `Credential=` 字段读取虚拟密钥并用它完成认证，随后丢弃 SDK 签名，再用代理的 AWS 凭证重新签名。

## 成本追踪与预算

Amazon Transcribe 按媒体文件的每一秒计费（包括静音），且不上报该时长。`StartTranscriptionJob` 成功后，LiteLLM 会在后台轮询 `GetTranscriptionJob`，直到任务到达 `COMPLETED` 或 `FAILED`；随后用代理的 AWS 凭证从 S3 下载该任务转写的媒体文件，读取其时长，向上取整到整秒，再乘以模型成本表中 `transcribe/StartTranscriptionJob` 条目的 `input_cost_per_second`。这笔花费会写入 SpendLogs 以及密钥、团队与用户，因此一旦超出 `max_budget` 就会阻止后续请求。`FAILED` 的任务收取 `0`。如果任务无法轮询，或媒体文件无法获取或读取，LiteLLM 会按 Transcribe 标准批处理任务允许的最长媒体时长（8 小时，28800 秒）计费，这样一次不可读的任务永远不会变成免费。其余所有操作（`GetTranscriptionJob`、`ListTranscriptionJobs`、词表管理等）都以 `transcribe/{Operation}` 记录日志，花费为 `0`。

由于花费在任务完成时才落账，在第一笔费用写入之前提交的任务不会被预算拦下，而轮询被代理重启打断的任务则不会计费。可以用密钥或团队的 `rpm_limit` 限制一个密钥在该窗口内能启动多少任务，并用 `allowed_routes` 限定哪些密钥能访问 `/transcribe`。

只有标准批处理费率会被定价。凡是带每秒附加费的 `StartTranscriptionJob` 请求（`ContentRedaction`、`ToxicityDetection`，或通过 `ModelSettings.LanguageModelName` / `LanguageIdSettings.<language>.LanguageModelName` 指定的自定义语言模型），以及单独定价的任务类型 `StartMedicalTranscriptionJob`、`StartMedicalScribeJob` 与 `StartCallAnalyticsJob`，都会在向 AWS 发送任何内容之前被 400 拒绝并说明原因。如果模型成本表中缺少 `transcribe/StartTranscriptionJob`，`StartTranscriptionJob` 也会以同样方式被拒绝，而不是以未定价状态被转发。

LiteLLM 用 libsndfile 读取媒体时长，因此媒体必须是 `flac`、`mp3`、`ogg` 或 `wav`。格式优先取自 `MediaFormat`，否则取自 `Media.MediaFileUri` 的文件扩展名。媒体为其他格式（`mp4`、`m4a`、`webm`、`amr`）或无法判定格式的请求，会在向 AWS 发送任何内容之前被 400 拒绝；请转换文件或设置 `MediaFormat` 后再提交。

## 访问控制

每个经过 `/transcribe` 的请求都以代理的 AWS 凭证运行，因此 LiteLLM 会限制虚拟密钥凭借它们能触达的范围。

非代理管理员的密钥只能启动 `Media.MediaFileUri` 与 `OutputBucketName` 都指向 `general_settings.transcribe_media_buckets` 所列存储桶的任务，且不能设置 `DataAccessRoleArn` 或 `JobExecutionSettings`；其他任何内容都会在请求被签名之前被 403 拒绝。当清单未设置、为空或格式有误时，只有代理管理员密钥能启动任务。清单可以像上面那样在 `config.yaml` 中设置，也可以在管理界面的 Settings、Router Settings、General Settings 下设置（`transcribe_media_buckets`，逗号分隔的存储桶名）；在那里保存的值会被运行中的代理在下一次配置重载时读取，而 `config.yaml` 中的值优先于它。

每个 `StartTranscriptionJob` 都会打上调用密钥所有者的标签（有团队则打团队，否则打用户，再否则打密钥本身）。`GetTranscriptionJob` 与 `DeleteTranscriptionJob` 只响应带有调用方所有者标签的任务，对其他任何任务名返回 404，而调用方自行提供的 `litellm-owner` 标签会被拒绝。账号级操作（如 `ListTranscriptionJobs` 与词表管理）仅限代理管理员密钥。代理管理员绕过这两项检查，能看到 AWS 账户中的所有任务。

## 限制

只有 `transcribe.{region}.amazonaws.com` 的 JSON API 会被代理。流式转写使用独立的 `transcribestreaming.{region}.amazonaws.com` 端点，走 HTTP/2 事件流或 WebSocket，无法经由这些端点路由；需要流式的客户端目前仍应直接调用 AWS。

转写结果由 AWS 写入 S3，并以预签名的 `TranscriptFileUri` 返回；转写内容本身从不经由 LiteLLM 返回。为了给任务定价，代理会用它自己的 AWS 凭证把媒体文件下载一次，因此凭证需要对 `Media.MediaFileUri` 所指存储桶具备 `s3:GetObject` 权限，代理也需要足够的临时磁盘来同时容纳一个媒体文件。
