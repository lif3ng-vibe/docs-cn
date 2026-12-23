# 用量遥测

LiteLLM 代理可以统计请求的处理情况、调用了哪些提供商、以及人们打开了哪些管理界面页面，然后把这些计数交给你设置的 HTTP 端点，或保存在自己的数据库中。每个分组**默认关闭，除非你主动开启**；在你选择去向（destination）之前不会记录任何内容；除非去向是 `http`，否则任何数据都不会离开你的部署。没有默认端点，因此报告只会发送到你在 `LITELLM_TELEMETRY_ENDPOINT` 中设置的 URL。

<SinceVersion v="1.107.0" />

遥测数据绝不包含提示词、补全、API 密钥、用户 id、团队 id、模型名、IP 地址、请求头值或请求体。它能产出的每个字段都列在本页；记录 schema 中未声明的字段无法导出。Token 计数只按行汇总，绝不按请求保留。

## 开启遥测

用环境变量开启分组并选择去向。`LITELLM_TELEMETRY_GROUPS` 会让整个 Telemetry 页面变为只读，去向也不例外，因此要连同 `LITELLM_TELEMETRY_DESTINATION` 一起设置。单独设置 `LITELLM_TELEMETRY_DESTINATION` 只会锁定去向：

```bash
export LITELLM_TELEMETRY_GROUPS=heartbeat,request_success,token_info
export LITELLM_TELEMETRY_DESTINATION=http   # or local_table
export LITELLM_TELEMETRY_ENDPOINT=https://telemetry.example.com/v1/reports   # needed for http
```

代理管理员也可以通过 API 保存分组与去向。这需要数据库，并且在设置了 `LITELLM_TELEMETRY_GROUPS` 或 `LITELLM_TELEMETRY_DISABLED` 时会被拒绝：

```bash
curl -s -X PUT http://localhost:4000/telemetry/settings \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY" -H 'content-type: application/json' \
  -d '{"groups": ["heartbeat", "request_success"], "destination": "local_table"}'
```

保存的选择存储在 `LiteLLM_Config` 表中，因此重启后仍然有效，并在下一个报告窗口到达每个 worker。每次调用都会同时替换分组与去向，因此除非已设置 `LITELLM_TELEMETRY_DESTINATION`，否则每次都要发送 `destination`。不带它的调用不会保存任何去向，代理随后不会记录任何内容并记录一条警告。环境变量与 API 都不检查企业版许可证。

代理管理员可以在管理界面的 **Settings > Telemetry**（`/ui/telemetry`）查看当前开启了什么。该页面有 Proxy requests 与 Admin UI 两个标签页，说明每个分组发送什么、报告发往何处以及发送频率，并显示该 worker 发送的最后一份报告，或在第一份发出之前显示一份用虚构流量构造的示例报告。该页面无法开启遥测。任何会开启分组或设置首个去向的控件都不会保存任何内容，而是打开一个对话框，或在遥测关闭时被禁用。有企业版许可证时，它会请你联系 LiteLLM 企业版代表；没有时则说明遥测是企业版功能。因此该页面只能关闭通过 API 保存的分组，或切换一个已设置的去向。

要想无论通过 UI 还是 API 保存了什么、遥测都保持关闭，请设置 `LITELLM_TELEMETRY_DISABLED=true`。它的优先级高于 `LITELLM_TELEMETRY_GROUPS` 与已存储的设置。只要设置了有效的 `LITELLM_TELEMETRY_*` 变量，管理界面就会显示一条横幅列出这些变量名（绝不会显示它们的值）。

无效的取值——例如未知分组、缺少其依赖分组的分组、不是 HTTP 或 HTTPS URL 的端点，或 `LITELLM_TELEMETRY_DESTINATION=http` 却没有端点——会让遥测保持关闭、Telemetry 页面保持只读，并且不显示横幅。代理仍会正常启动，并记录一条点名该变量的警告。

有两种去向，代理永远不会替你选择：

| 去向 | 报告发往哪里 | 需要 |
|---|---|---|
| `http` | 每个 worker 每个窗口 POST 一份 JSON 报告到 `LITELLM_TELEMETRY_ENDPOINT`，关闭时再发一次。出现网络错误、5xx、408、409 或 429 后，下一份报告从失败的窗口开始并累加其计数，除非分组或去向先发生变化。报告不带 id，因此已保存失败 POST 的接收方会把该窗口计数两次。其他任何响应都会丢弃该报告，且关闭报告永不重试 | `LITELLM_TELEMETRY_ENDPOINT`。没有它，`LITELLM_TELEMETRY_DESTINATION=http` 会让遥测保持关闭，UI 也无法保存 `http` |
| `local_table` | 每个 worker 每个窗口在 `LiteLLM_TelemetryReport` 表中保存一份报告，按 `LITELLM_TELEMETRY_RETENTION_DAYS` 保留。任何数据都不会离开代理，物理隔离（air-gapped）的安装可以手动导出报告（见[导出报告](https://docs.litellm.ai/docs/proxy/telemetry#export-reports)） | 一个数据库 |

分组开启但未选择去向，或所选去向不可用时，不会记录任何内容，代理会记录一条警告。Telemetry 页面只会标记缺失的去向，因此一个已保存的 `http` 去向即使其 `LITELLM_TELEMETRY_ENDPOINT` 后来被移除，仍会在那里显示为去向。既没有数据库也没有 `LITELLM_TELEMETRY_ENDPOINT` 的代理不会记录任何内容，也不记录警告。从 UI 切换去向与分组一样，在每个 worker 的下一个报告窗口生效。`LITELLM_TELEMETRY_DESTINATION` 的优先级高于已保存的去向。

## 分组

每个分组都需要它所依赖的分组。`token_info` 与 `request_taxonomy` 都建立在 `request_success` 之上，因此二者可以独立开启而互不依赖。关闭一个分组会在计数发生之前剥离其字段，因此仅在这些字段上有差异的行会合并为一行。

| 分组 | 依赖 | 新增内容 |
|---|---|---|
| `heartbeat` | | 报告头：实例 id、版本、窗口以及开启了哪些分组。只开这个分组时报告没有数据行 |
| `request_success` | `heartbeat` | 请求行，包含端点、状态类别、是否流式、LiteLLM 缓存命中、响应是否由 Rust 网关处理、请求数、提供商尝试次数以及两个延迟直方图 |
| `token_info` | `request_success` | 每个请求行上的 Token 汇总与提供商提示词缓存命中 |
| `request_taxonomy` | `request_success` | 每个请求行上的提供商与部署哈希，外加提供商尝试行 |
| `event_details` | `request_taxonomy` | 每个请求行上的内容块计数、内容块类型与白名单请求头名称 |
| `instance_configuration` | `heartbeat` | 已设置的白名单配置键名称。目前没有任何内容填充它，因此新增的是一个空列表 |
| `page_navigation` | `heartbeat` | 管理界面页面浏览与标签页切换 |

## 报告包含哪些内容

每个 worker 把自己看到的内容折叠进内存计数器，并每 5 分钟窗口发出一份报告。报告是计数、求和与固定分桶的直方图，而不是单个请求。

**报告头**

| 字段 | 含义 |
|---|---|
| `schema_version` | 报告格式的版本 |
| `window_start`、`window_end` | 窗口的 Unix 时间戳 |
| `instance.instance_id` | 存储在代理数据库中的随机 id，对所有 worker 相同且跨重启保持不变。没有数据库时，每个 worker 每次启动都会生成新的 |
| `instance.litellm_version` | 正在运行的 LiteLLM 版本 |
| `instance.groups` | 已开启的分组 |
| `instance.config_keys` | 仅限 `instance_configuration`。已设置的白名单配置键名称，绝不包含它们的值。目前为空 |
| `dropped_records` | 装不下的记录，因为一个窗口最多容纳 2000 个不同的行 |

只有发往 LLM 与提供商透传路由的 POST 请求、MCP 请求，以及路径以 `/message/send` 结尾的 A2A 请求会被计数。发往 `POST /a2a/{agent_id}`（agent card 宣传的 URL）的 JSON-RPC 调用永远不会被计数，因此使用该 URL 的 A2A 客户端不会留下任何行。管理与路由管理路由以及 `/v1/realtime` 等 websocket 路由永远不会被计数；你在配置中定义的透传端点只有在其路径以类似 LLM 路由的方式结尾时才会被计数，例如 `/chat/completions`。

提供商透传请求会被计数，但其行目前没有提供商、提供商尝试次数或 Token 计数，模型列表中模型的 Bedrock 与 GigaChat 请求除外。大多数会记录在其前缀下，因此 `/anthropic/v1/messages` 显示为 `/anthropic`。以类似 LLM 路由方式结尾的透传路径则改记在该路由下，因此 `/openai/v1/chat/completions` 显示为 `/chat/completions`，看起来像一个没有调用任何提供商的原生请求。

**请求行**按以下字段的不同组合各占一行：

| 字段 | 含义 |
|---|---|
| `endpoint` | 匹配到的路由，例如 `/chat/completions`、`/v1/messages`、`:generateContent`、`/anthropic` 这样的透传前缀、`/mcp` 或 `/a2a`。绝不是原始路径 |
| `handled_by_rust` | 响应是否来自 Rust 网关，读取自其 `x-litellm-rust: true` 响应头 |
| `provider` | 仅限 `request_taxonomy`。服务该请求的部署所属的提供商，例如 `anthropic`；没有调用提供商时为 `null` |
| `deployment_hash` | 仅限 `request_taxonomy`。部署 id 的 HMAC-SHA256 的前 16 个十六进制字符，密钥是代理一次性创建并保存在 `LiteLLM_Config` 中的随机密钥，因此它在 worker 与重启之间保持一致，也无法跨安装比对。没有数据库的代理改用 `LITELLM_SALT_KEY` 或主密钥派生，因此共享该密钥的代理会给出相同哈希；两者都没有时，每个 worker 每次启动都会随机选一个密钥。启动时读不到已存密钥的 worker 会改用 salt key，直到它重启 |
| `litellm_status` | 客户端得到的状态类别：`2xx`、`3xx`、`4xx`、`5xx` |
| `provider_status` | 最后一次提供商调用的状态类别：`2xx` 到 `5xx`；没有收到提供商响应时为 `timeout` 和 `connection_error`；没有调用提供商时为 `none` |
| `litellm_cache_hit` | LiteLLM 响应缓存是否命中 |
| `provider_cache_hit` | 仅限 `token_info`。最后一次提供商调用是否报告了提示词缓存读取 |
| `stream` | 响应是否为 `text/event-stream` 流。其他流式响应，例如 Bedrock 事件流或流式的 `/audio/speech`，显示为 `false` |

LiteLLM 缓存命中是上述 `provider` 与 `provider_status` 规则的例外。它的行带有该部署的 `provider` 与 `2xx` 的 `provider_status`，开启 `token_info` 时还带有缓存响应的 Token 计数，不过 `provider_attempts` 为 0。

每个请求行还带有 `request_count`，以及客户端视角的 `latency_to_headers_ms` 与 `latency_to_first_byte_ms` 直方图，从代理收到请求起测量，分别到响应头与第一个非空响应体分片。没有总延迟，因为对流式响应而言总延迟主要反映响应时长。每行还带有 `provider_attempts`（重试与回退机制发起的提供商调用次数）。开启 `token_info` 时还带有 `input_tokens`、`output_tokens` 与 `cache_read_tokens` 的求和。开启 `event_details` 时还带有 `block_count` 直方图、`block_types` 计数（`text`、`image`、`audio`、`file`、`tool_use`、`tool_result`、`thinking`、`other`）与 `header_keys` 计数。

内容块只从请求的 `messages` 列表计数，因此没有该列表的请求（例如嵌入）对应的行内容块计数为空。

`header_keys` 只列出固定白名单中的请求头：`anthropic-beta`、`anthropic-version`、`openai-beta`、`openai-organization`、`x-litellm-api-key`、`x-litellm-disable-callbacks`、`x-litellm-enable-message-redaction`、`x-litellm-num-retries`、`x-litellm-tags`、`x-litellm-timeout`、`x-stainless-lang` 与 `x-stainless-package-version`。任何其他请求头都计为 `other`。请求头的值永远不会被读取。

**提供商尝试行**（`request_taxonomy`）统计每一次单独的提供商调用，以 `provider`（没有时为 `unknown`）、`deployment_hash`、`provider_status` 与 `stream` 为键，带有 `attempt_count` 以及一个只有流式尝试才会填充的 `latency_to_first_token_ms` 直方图。没有总尝试延迟，因为对流式响应而言它主要反映响应时长。在路由之前就被代理拒绝的请求（例如密钥错误或超出预算）不会添加尝试行。

**管理界面事件**（`page_navigation`）把页面浏览与标签页点击计为 `page`、`action` 与 `target`，例如 `{"page": "playground", "action": "click", "target": "tab=compare", "count": 1}`。仪表板把自己路由的第一段作为页面发送，其中绝不包含 id。代理只检查 `page` 是否最多由 48 个小写字母和连字符组成，因此任何登录用户直接调用 `POST /telemetry/ui_events` 都可以在其中放入任何这样的词，`claude-haiku` 这样的模型名也不例外。浏览器会先询问代理 `page_navigation` 是否开启，然后才把这些事件发送到代理自己的 `POST /telemetry/ui_events` 路由，绝不发送给第三方。

延迟直方图使用分桶边界 50、100、250、500、1000、2500、5000、10000、30000、60000 与 120000 ms。每个桶统计小于等于其边界的值，最后一个桶统计更慢的所有值。报告中每个直方图是一个带有 `counts`（每个桶一个）与 `invalid`（被排除在桶外的负数、NaN 或无穷值数量）的对象。边界不会被发送。它们对给定的 `schema_version` 是固定的，修改会使版本号递增。对 `schema_version` 1，`block_count` 使用边界 1、5、20 与 100，`provider_attempts` 使用 0、1、2 与 3，各带一个统计更高值的末桶。

## 导出报告

报告保存在本地时，代理管理员或只读管理员可以分页浏览：

```bash
curl -s "http://localhost:4000/telemetry/reports?limit=500" \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY"
```

响应包含 `reports` 以及 `next_after` 与 `next_after_id`。把它们作为 `after` 与 `after_id` 传回即可获取下一页，直到 `next_after` 为 `null`。`limit` 默认 500，最大 5000。另一个 worker 可能在一份较新的报告导出后不久提交了报告，因此当你稍后续传导出时，请从上次游标之前的几个窗口开始，并跳过你已有的报告 id。没有数据行的窗口不会被存储，因此只开 `heartbeat` 时表保持为空。worker 每存储一份报告，就会删除早于 `LITELLM_TELEMETRY_RETENTION_DAYS`（默认 30）的报告，因此流量停止后，旧报告会保留到下一份报告被存储为止。

## 设置

| 环境变量 | 说明 |
|---|---|
| `LITELLM_TELEMETRY_DISABLED` | `true` 强制关闭所有分组，无论其他地方设置了什么 |
| `LITELLM_TELEMETRY_GROUPS` | 要开启的分组，逗号分隔。设置后会覆盖管理界面设置，空值表示关闭 |
| `LITELLM_TELEMETRY_DESTINATION` | `local_table` 或 `http`。设置后覆盖管理界面保存的去向。两者都未设置时不记录任何内容 |
| `LITELLM_TELEMETRY_ENDPOINT` | 去向为 `http` 时，每个窗口接收一份 JSON 报告的 HTTP 或 HTTPS URL。代理只发送 `content-type` 与 `user-agent` 头，不带认证头，因此需要令牌的接收方只能从 URL 中读取 |
| `LITELLM_TELEMETRY_SETTLE_TIMEOUT_SECONDS` | 一个已完成的请求在其行被写入之前，等待其提供商尝试被记录的时长。默认 `2` |
| `LITELLM_TELEMETRY_RETENTION_DAYS` | 本地保存的报告保留多久。默认 `30` |

旧的 `--telemetry` CLI 标志仍可解析但不起任何作用。
