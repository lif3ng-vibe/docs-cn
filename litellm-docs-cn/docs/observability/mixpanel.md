import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# Mixpanel

<SinceVersion v="1.113.0" />

通过 `mixpanel` 回调，把 LiteLLM 的 OpenTelemetry v2 追踪记录发送到 [Mixpanel](https://mixpanel.com)。该预设会把规范的 OpenTelemetry `gen_ai.*` span 属性导出到 Mixpanel 分区域的 `/v1/ai/otel/traces` 摄取端点，采用 HTTP Basic 认证（`Authorization: Basic <base64(project_token:)>`），并在整条追踪记录上打上 `user.id`，让 Mixpanel 能把每个 span 都映射到 `distinct_id`。

## 前提条件

你需要满足三个条件：在 LiteLLM 代理或 SDK 环境中启用 `LITELLM_OTEL_V2=true`；准备好 Mixpanel 的 Project Token（`MIXPANEL_PROJECT_TOKEN`）；请求上带有用户标识（见[设置 `user.id`](#设置-userid)）。`user.id` 为空的 span 会被 Mixpanel 丢弃。项目令牌也可以来自团队或密钥而不只是环境变量，见[按团队与按密钥路由](#按团队与按密钥路由)。无需额外安装 Python 包；该回调使用 `litellm[proxy]` 自带的 OTLP HTTP 导出器。

## 快速上手

把 `mixpanel` 加入 `callbacks` 并设置项目令牌即可。v2 追踪记录包含哪些内容，见 [OpenTelemetry v2](./opentelemetry_v2)。

```yaml title="config.yaml"
litellm_settings:
  callbacks: ["mixpanel"]
```

<Tabs>
<TabItem value="us" label="美国（默认）" default>

```shell title=".env"
LITELLM_OTEL_V2=true
MIXPANEL_PROJECT_TOKEN="<your-project-token>"
```

导出到 `https://ingestion-us.mixpanel.com/v1/ai/otel/traces`。

</TabItem>
<TabItem value="eu" label="欧盟">

```shell title=".env"
LITELLM_OTEL_V2=true
MIXPANEL_PROJECT_TOKEN="<your-project-token>"
MIXPANEL_REGION="eu"
```

导出到 `https://ingestion-eu.mixpanel.com/v1/ai/otel/traces`。

</TabItem>
<TabItem value="in" label="印度">

```shell title=".env"
LITELLM_OTEL_V2=true
MIXPANEL_PROJECT_TOKEN="<your-project-token>"
MIXPANEL_REGION="in"
```

导出到 `https://ingestion-in.mixpanel.com/v1/ai/otel/traces`。

</TabItem>
</Tabs>

启动代理，并发送一个带用户标识的请求：

```shell
curl -X POST 'http://localhost:4000/v1/chat/completions' \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -H 'Content-Type: application/json' \
  -d '{
    "model": "{{openai_small}}",
    "user": "user-123",
    "messages": [{"role": "user", "content": "Hello Mixpanel!"}]
  }'
```

也可以在管理界面（Admin UI）的 **Settings > Logging & Alerts** 中启用该回调：Mixpanel 会以卡片形式出现，填入 `mixpanel_project_token` 和 `mixpanel_region` 即可。

## 设置 `user.id`

Mixpanel 要求每个 span 都带有非空的 `user.id` 属性，并把 `user.id` 映射为 `distinct_id`。LiteLLM 按下表顺序取第一个有可用值的来源：

| 顺序 | 来源 | 是否同时设置代理的终端用户？ |
|---|---|---|
| 1 | `metadata["user.id"]`（也会读取 `litellm_metadata`，以及嵌套的 `metadata["user"]["id"]`） | 否 |
| 2 | `metadata["user_id"]` | 是 |
| 3 | `metadata["trace_user_id"]` | 否 |
| 4 | W3C `baggage` 请求头或进程内 Baggage，键为 `user.id` | 否 |
| 5 | 代理的终端用户：`x-litellm-customer-id` 及其他客户标识请求头、`user` 参数、`litellm_metadata.user`、`safety_identifier`，或虚拟密钥的 `end_user_id` | 是 |

空值、布尔值、超过 1024 个字符的值或含控制字符的值都会被跳过并改用下一个来源。数字会以字符串形式发送。

`metadata["user.id"]` 只用于标记 span。它不会创建客户，不会应用客户的预算或速率限制，也不会作为终端用户出现在消费日志里。要在标记 span 的同时对客户生效限额，请照常发送 `user` 或 `x-litellm-customer-id`。由于两者分开读取，同时带 `metadata["user.id"]` 和 `user` 的请求会在 Mixpanel 显示一个 id，在消费日志上显示另一个。

自行填写 `metadata.user_id` 的客户端会把该值作为 `distinct_id`。Claude Code 在 `/v1/messages` 上会在这里发送一个会话级取值，因此每个会话都会显示为独立的用户。如果这些客户端允许设置，请改为发送 `metadata["user.id"]`。

从认证阶段结束起，请求的每个 span 都会带上该 id：请求根 span、`auth` span、防护栏、LLM 调用，以及认证之后的数据库与缓存操作。在 Mixpanel 收到的副本里，它会覆盖 span 原有的 `user.id`，因此一个请求只对应一个用户。有四类 span 不带 id，因为 LiteLLM 此时还叫不出调用者，或者根本没有调用者：`auth` 阶段中密钥解析完成前执行的读取、`POST /mcp` 传输 span 及 MCP 认证前的查询、在认证阶段被拒绝的请求，以及不属于任何请求的后台任务。这些 span 仍会导出到用 `MIXPANEL_PROJECT_TOKEN` 配置的项目，但会被 Mixpanel 丢弃；团队或密钥的项目不会收到它们。`baggage` 只在请求通过认证后才读取，因此没有有效密钥的调用者无法指定用户。

## 按团队与按密钥路由

在 OpenTelemetry v2（`LITELLM_OTEL_V2=true`）下，团队或虚拟密钥可以把自己的追踪记录路由到专属的 Mixpanel 项目和数据驻留区域（`us`、`eu` 或 `in`）。它复用[基于团队/密钥的日志](../proxy/team_logging)中同一套密钥与团队回调机制；通用行为（覆盖模式与叠加模式、租户能收到什么、密钥优先于团队）见[按密钥 / 按团队凭据](./opentelemetry_v2#per-key--per-team-credentials-multi-tenant)。

这种方式不需要 `MIXPANEL_PROJECT_TOKEN`。无论 `callbacks` 里是否列有 `mixpanel` 都能生效，也可与其他回调并存。`user.id` 只发给 Mixpanel，请求导出到的其他后端不会收到。唯一的例外是配置在密钥或团队上的 Langfuse 项目，它也会从 LLM 调用 span 读取 `user.id` 作为其 Langfuse 用户。

在团队上注册回调：

```shell
curl -X POST 'http://localhost:4000/team/<team-id>/callback' \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -H 'Content-Type: application/json' \
  -d '{
    "callback_name": "mixpanel",
    "callback_type": "success",
    "callback_vars": {
      "mixpanel_project_token": "<team-project-token>",
      "mixpanel_region": "eu"
    }
  }'
```

或在虚拟密钥上注册，包括不属于任何团队的密钥：

```shell
curl -X POST 'http://localhost:4000/key/generate' \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -H 'Content-Type: application/json' \
  -d '{
    "metadata": {
      "logging": [{
        "callback_name": "mixpanel",
        "callback_type": "success",
        "callback_vars": {
          "mixpanel_project_token": "<key-project-token>",
          "mixpanel_region": "us"
        }
      }]
    }
  }'
```

在团队或密钥的日志设置里，Mixpanel 卡片下也有同样两个输入项。

只要设置了任何 `mixpanel_*` 变量，`mixpanel_project_token` 就是必填的。空令牌和脱敏后的 `***REDACTED***` 值都会被 LiteLLM 以 400 拒绝，因此更新回调时要重新发送真实令牌。

`mixpanel_region` 默认为 `us`，不会继承 `MIXPANEL_REGION`——后者只作用于代理自己的项目。数据属于其他区域的每个团队或密钥都要单独设置。

`callback_type` 请使用 `success` 或 `success_and_failure`。单独一个 `failure` 条目不会把团队或密钥的追踪记录路由到 Mixpanel。

令牌以加密形式存储。`GET /team/{team_id}/callback` 返回的是脱敏值；`/team/info` 和 `/key/info` 返回加密值；`/get/config/callbacks` 会向代理管理员显示代理自身的 `MIXPANEL_PROJECT_TOKEN`。

## 提示词与补全内容

默认不发送提示词与补全内容。span 仍会携带 OpenTelemetry v2 为所有后端记录的字段：模型、Token 用量、成本、延迟和 `user.id`，以及调用者的 IP 地址与 User Agent、请求 URL、API 密钥哈希与密钥属主 id；数据库 span 上还有数据库系统与表名。使用环境变量中的项目令牌时，还会收到数据库主机、端口和名称，团队或密钥的项目则不会。要包含这些内容，请设置 `OTEL_INSTRUMENTATION_GENAI_CAPTURE_MESSAGE_CONTENT=span_only`，它会在 `chat` span 上附加 `gen_ai.input.messages` 与 `gen_ai.output.messages`。

如果只有部分流量可以安全记录，可以保持采集开启，但默认对所有请求脱敏，再让受信任的调用者按请求选择加入。在代理配置中开启脱敏后，span 会以 `redacted-by-litellm` 代替消息内容：

```yaml
litellm_settings:
  callbacks: ["mixpanel"]
  turn_off_message_logging: true
```

给允许退出脱敏的每个密钥或团队的 metadata 加上 `allow_client_message_redaction_opt_out: true`，并让这些调用者在其内容可被记录的请求上发送 `LiteLLM-Disable-Message-Redaction: true`。代理会丢弃其他任何密钥上的这个请求头，因此只有密钥与请求双方都选择加入时内容才会导出。密钥的配置方法见[关闭消息脱敏](../proxy/logging#disable-message-redaction)。

## 与其他回调共用 Mixpanel

`callbacks` 中第一个 OpenTelemetry v2 回调拥有请求的整条追踪记录，其后的每个回调只导出自己的 LLM 调用 span。如果用 `MIXPANEL_PROJECT_TOKEN` 配置的项目要收到所有 span，请把 `mixpanel` 列在最前面，如 `callbacks: ["mixpanel", "otel"]`。写成 `callbacks: ["otel", "mixpanel"]` 时，该项目只会收到 LLM 调用 span。团队或密钥的项目则无论顺序如何都能收到整条追踪记录。

## 环境变量

| 变量 | 是否必填 | 说明 |
|---|---|---|
| `LITELLM_OTEL_V2` | 是 | 启用 OpenTelemetry v2 必须设为 `true` |
| `MIXPANEL_PROJECT_TOKEN` | 是（仅在使用按团队/密钥路由时可不填） | Mixpanel 项目令牌，按 HTTP Basic 认证格式编码（`<token>:`） |
| `MIXPANEL_REGION` | 否 | `us`（默认）、`eu` 或 `in`。仅作用于代理自己的项目 |
| `MIXPANEL_ENDPOINT` | 否 | 可选的完整 OTLP 追踪端点覆盖 |
| `OTEL_INSTRUMENTATION_GENAI_CAPTURE_MESSAGE_CONTENT` | 否 | 设为 `span_only` 可包含 `gen_ai.input.messages` 与 `gen_ai.output.messages`（默认 `no_content`） |
