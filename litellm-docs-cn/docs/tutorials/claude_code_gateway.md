import Image from '@theme/IdealImage';

# Claude Code Gateway（SSO 登录）

让开发者用你的 SSO 提供商登录 Claude Code，而不是用 API 密钥。LiteLLM 实现了与 Anthropic 自托管的 [Claude apps gateway](https://code.claude.com/docs/en/claude-apps-gateway) 相同的网关协议：Claude Code 的 `/login` 会打开 **Cloud gateway** 界面，开发者在浏览器中通过你的身份提供商登录，之后的每个请求都携带一张绑定该开发者用户与团队的 LiteLLM 令牌，因此花费、预算和日志都能归到个人名下，无需发放或轮换任何密钥

<EnterpriseFeature feature="SSO">从 v1.76.0 起，SSO 对最多 5 个用户免费。超过之后需要企业版许可证。</EnterpriseFeature>

这套流程支持 LiteLLM 的任何 SSO 提供商（Google、Microsoft Entra ID、Okta，或通过通用客户端接入的任何 OIDC 提供商）。它与 [Claude Code with Okta SSO (JWT Auth)](./claude_code_okta_sso) 不同——后者靠一个辅助脚本获取 IdP 令牌、再由 Claude Code 把该令牌当作 API 密钥发送；这里没有需要分发的脚本，登录本身就是 Claude Code 的功能，而且代理可以把[托管设置](#4-push-managed-settings-from-the-proxy)推送给每个已登录的客户端。开发者的机器上需要 Claude Code v2.1.195 或更高版本

要为这类会话选择个人或团队成员预算，参见[为不使用 SCIM 的 SSO 用户设置月度额度](../proxy/identity_provisioning.md#set-monthly-allowances-for-sso-users-without-scim)（无需发放虚拟密钥，也无需配置 SCIM）。

## 工作原理

Claude Code 从托管设置文件读取网关 URL，获取网关的 OAuth discovery 文档，并请开发者确认一次信任该网关。随后它发起 [OAuth device authorization](https://www.rfc-editor.org/rfc/rfc8628) 流程：终端显示一个短码并打开浏览器进入 LiteLLM 的 SSO 登录页，开发者用你的身份提供商登录并确认短码，而一直在轮询令牌端点的 Claude Code 便收到一张 LiteLLM CLI 令牌和一个刷新令牌。CLI 令牌是一张限定在该开发者用户与团队上的 JWT，默认 24 小时有效，Claude Code 会在过期前用刷新令牌续期，所以持续使用 Claude Code 的开发者不会被踢回浏览器（见[会话生命周期与登出](#session-lifetime-and-sign-out)）。Claude Code 把两者都保存下来，用 CLI 令牌拉取托管设置，并把它作为 bearer 令牌把每个推理请求发往 `/claude_code_gateway/v1/messages`。底层上，该网关复用了代理既有的 [CLI SSO device flow](../proxy/cli_sso)，因此凡是适用于 `lite login` 的东西（SSO 提供商、团队成员关系、模型访问、预算）在这里同样适用

## 1. 打开网关

在 `general_settings` 中启用网关。`anthropic/*` 通配很关键：Claude Code 会自己请求模型名（当前版本是 `claude-opus-4-7`），所以代理必须能解析它发来的任何名称，而在通配旁边放一个具名别名还能给你一个稳定的名字用于授予团队

```yaml
model_list:
  - model_name: {{anthropic}}
    litellm_params:
      model: anthropic/{{anthropic}}
      api_key: os.environ/ANTHROPIC_API_KEY
  - model_name: "anthropic/*"
    litellm_params:
      model: "anthropic/*"
      api_key: os.environ/ANTHROPIC_API_KEY

general_settings:
  master_key: os.environ/LITELLM_MASTER_KEY
  database_url: os.environ/DATABASE_URL
  enable_claude_code_gateway: true
```

浏览器侧的登录走的是代理的 SSO 登录，所以请按 [SSO for Admin UI](../proxy/admin_ui_sso) 的说明配置你的 SSO 提供商，并把 `<proxy base url>/sso/callback` 注册为重定向 URI。对 Google 来说只需要两个变量；Microsoft、Okta 和通用 OIDC 在那一页各有自己的配置集

```bash
export GOOGLE_CLIENT_ID="<client id>"
export GOOGLE_CLIENT_SECRET="<client secret>"
export PROXY_BASE_URL="https://litellm.internal.example.com"
litellm --config config.yaml
```

`PROXY_BASE_URL` 是开发者实际访问的源站。网关会从它构造 discovery 文档、令牌端点和浏览器验证 URL，因此在负载均衡器或 TLS 终结器后面，它必须写面向公网的源站名，而不是 pod 地址。Claude Code 只会登录主机名解析为私有地址的网关（RFC 1918、链路本地、CGNAT `100.64.0.0/10`、IPv6 ULA `fc00::/7` 或回环地址），因为受信任的网关可以推送会在开发者机器上执行命令的设置。请把代理放在 TLS 之后的内部主机名上；CLI 会在首次连接时按主机名固定 TLS 证书。回环地址上的明文 `http://`（如下文截图所示）可用于本地测试

有两个可选设置可以调整流程。`LITELLM_CLI_JWT_EXPIRATION_HOURS` 设定会话令牌在两次续期之间的有效期（默认 `24`）。Claude Code 会在过期前用刷新令牌续期会话令牌，因此开发者的登录状态可以延续超过这个时长。当 14 天没有任何续期、某次续期被拒绝，或开发者执行 `/logout` 时，会话结束（见[会话生命周期与登出](#session-lifetime-and-sign-out)）。请把它保持在 `336` 及以下，否则会话令牌活得比 14 天的刷新令牌还久，就超出了本应续期它的那张令牌的寿命，开发者会在它过期后重新回到 `/login`。`general_settings` 下的 `allow_cli_sso_verification_uri_complete: true` 会在设备授权响应里附加 `verification_uri_complete`，它把短码带在 URL 中，支持的客户端打开浏览器页面时就已自动填好短码。它默认关闭，因为手输短码正是把浏览器页面与发起登录的终端绑定的环节；参见[预填验证码](../proxy/cli_sso#预填验证码)

当存在多个 worker 或副本时，浏览器侧登录与终端轮询可能落在不同进程上，而登录状态保存在代理的 CLI SSO 缓存里。哪些刷新令牌已被使用或撤销的记录同样保存在这个缓存中，一个从未见过该记录的进程会接受另一个进程已经轮换或撤销过的刷新令牌。请配置 Redis（在环境中设置 `REDIS_HOST`、`REDIS_PORT` 和 `REDIS_PASSWORD`，或在 `general_settings.coordination_redis` 中配置）让这个缓存被共享，或者只运行单个 worker。Redis 不可用时，续期和登出会回答 `503 temporarily_unavailable` 而不是贸然猜测，Claude Code 会继续使用手上的会话令牌并稍后再次续期

## 2. 在命令行上验证

Discovery 文档无需认证即可获取。`issuer` 就是下一步要写进每个开发者的托管设置文件的 URL

```bash
curl http://localhost:4000/claude_code_gateway/.well-known/oauth-authorization-server
```

```json
{
  "issuer": "http://localhost:4000/claude_code_gateway",
  "device_authorization_endpoint": "http://localhost:4000/claude_code_gateway/oauth/device_authorization",
  "token_endpoint": "http://localhost:4000/claude_code_gateway/oauth/token",
  "revocation_endpoint": "http://localhost:4000/claude_code_gateway/oauth/revoke",
  "grant_types_supported": ["urn:ietf:params:oauth:grant-type:device_code", "refresh_token"]
}
```

手动发起一次设备授权，就能看到 Claude Code 在 `/login` 时看到的东西：给开发者的短码、浏览器 URL、十分钟有效期和五秒轮询间隔

```bash
curl -X POST http://localhost:4000/claude_code_gateway/oauth/device_authorization
```

```json
{
  "device_code": "cli-tyQu2vOB-r2ynASXPqyOKDd0g_cr6NOm.mAVkxaITywoFfMB-_x87HqgyZ886Hz6luXiZw2qssVo",
  "user_code": "XPCA-X2K2",
  "verification_uri": "http://localhost:4000/sso/key/generate?source=litellm-cli&key=cli-tyQu2vOB-r2ynASXPqyOKDd0g_cr6NOm",
  "expires_in": 600,
  "interval": 5
}
```

在浏览器登录完成之前轮询令牌端点会回答 `authorization_pending`，Claude Code 正是在等待这个

```bash
curl -X POST http://localhost:4000/claude_code_gateway/oauth/token \
  -d grant_type=urn:ietf:params:oauth:grant-type:device_code \
  -d device_code="cli-tyQu2vOB-r2ynASXPqyOKDd0g_cr6NOm.mAVkxaITywoFfMB-_x87HqgyZ886Hz6luXiZw2qssVo"
```

```json
{"error": "authorization_pending"}
```

开发者在浏览器中批准短码之后（下一节展示这一步），同样的轮询就会回答会话令牌，旁边还带着一张刷新令牌，响应带 `cache-control: no-store`。`expires_in` 是以秒表示的 `LITELLM_CLI_JWT_EXPIRATION_HOURS`，`user_id` 与 `team_id` 标明会话限定的用户和团队

```json
{
  "access_token": "litellm_login_<redacted>",
  "token_type": "Bearer",
  "expires_in": 86400,
  "refresh_token": "llm_srefresh_e<redacted>",
  "user_id": "<the signed-in user id>",
  "team_id": "<the first team on the user record, or null when it has none>"
}
```

续期是对同一端点的 `refresh_token` 授权，且不带 `client_id`，这正是 Claude Code 发送的内容。响应结构相同，包含新的会话令牌和新的刷新令牌，而刚出示的那张刷新令牌随即作废

```bash
curl -X POST http://localhost:4000/claude_code_gateway/oauth/token \
  -d grant_type=refresh_token \
  -d refresh_token="$REFRESH_TOKEN"
```

第二次出示的刷新令牌、已被撤销的令牌，或从来不是刷新令牌的值，都会回答 `400 invalid_grant`

```json
{
  "error": "invalid_grant",
  "error_description": "the refresh token was already used"
}
```

登出是 `revocation_endpoint` 上的 [RFC 7009](https://www.rfc-editor.org/rfc/rfc7009) 撤销。`/logout` 会把会话令牌和刷新令牌各发一次请求到那里。撤销刷新令牌才是真正终结登录的动作；会话令牌是无状态的、会自行过期，所以它的请求没有任何效果。无论端点是否认识这个令牌，它都回答 `200` 和 `{}`，因此调用两次也是安全的

```bash
curl -X POST http://localhost:4000/claude_code_gateway/oauth/revoke \
  -d token="$REFRESH_TOKEN" \
  -d token_type_hint=refresh_token
```

## 3. 把 Claude Code 指向代理

只有当网关 URL 来自托管设置文件时，Claude Code 的 `/login` 才会打开网关界面。这些键在开发者自己的 `~/.claude/settings.json` 里会被忽略，所以请通过设备管理工具下发这个文件，或直接写入：macOS 上是 `/Library/Application Support/ClaudeCode/managed-settings.json`，Linux 与 WSL 上是 `/etc/claude-code/managed-settings.json`，Windows 上是 `C:\Program Files\ClaudeCode\managed-settings.json`

```json
{
  "forceLoginMethod": "gateway",
  "forceLoginGatewayUrl": "https://litellm.internal.example.com/claude_code_gateway"
}
```

这个 URL 就是 discovery 文档中的 `issuer`，带上 `/claude_code_gateway` 路径。如果开发者的机器经由公司代理走 HTTPS，请把 LiteLLM 主机加进 `NO_PROXY`，让 CLI 直连它；如果你的内网使用了你自有的公网 IPv4 段，请在 `gatewayInternalNetworks` 托管设置中列出这些网段（需要 Claude Code v2.1.268 或更高版本）；这两点在 Anthropic 的[网关前置条件](https://code.claude.com/docs/en/claude-apps-gateway#prerequisites)中都有说明

文件就位后，运行 `claude`（或在运行中的会话里执行 `/login`）。网关界面会显示托管设置里的 URL

要跳过团队选择、把花费归到单一团队，请让管理员[为网关登录设置默认团队](./claude_code_gateway_reference.md#set-a-default-team-for-gateway-sign-in)。

<Image img={require('../../img/claude_code_gateway/gateway_detected.png')} style={{ width: '800px', height: 'auto' }} />

首次连接时，Claude Code 会请开发者信任该网关，因为受信任的网关可以向这台机器推送设置。每个网关主机只询问一次

<Image img={require('../../img/claude_code_gateway/trust_gateway.png')} style={{ width: '800px', height: 'auto' }} />

随后 Claude Code 显示验证码，并打开浏览器进入代理的 SSO 登录页。如果浏览器没有自动打开，开发者可以手动访问显示的 URL

<Image img={require('../../img/claude_code_gateway/device_code.png')} style={{ width: '800px', height: 'auto' }} />

浏览器走完你的身份提供商（已在该提供商登录过的浏览器会直接进入下一页，无需再次输入）之后，会要求输入终端上的验证码

<Image img={require('../../img/claude_code_gateway/browser_verification_code.png')} style={{ width: '800px', height: 'auto' }} />

点击 Continue 后，浏览器确认登录，终端在下一次轮询时收到结果

<Image img={require('../../img/claude_code_gateway/browser_login_complete.png')} style={{ width: '800px', height: 'auto' }} />

<Image img={require('../../img/claude_code_gateway/connected.png')} style={{ width: '800px', height: 'auto' }} />

从这里开始，Claude Code 继续它的常规首次运行提示（安全说明与工作区信任），最后停在提示符上，模型旁边显示 **Cloud gateway**。请求会带着开发者的令牌命中代理上的 `POST /claude_code_gateway/v1/messages`，每一条都会以该开发者的用户和团队出现在代理的日志与花费中

<Image img={require('../../img/claude_code_gateway/signed_in_session.png')} style={{ width: '800px', height: 'auto' }} />

### 会话生命周期与登出 {#session-lifetime-and-sign-out}

Claude Code 会把会话令牌和刷新令牌一起保存。在会话令牌过期前五分钟（默认 24 小时），它会向令牌端点提交刷新令牌，并保存返回的新会话令牌与新刷新令牌，因此持续使用 Claude Code 的开发者不会被踢回浏览器。每张刷新令牌只能用一次、有效期 14 天，且每次续期都会发一张新的，所以一个会话在 14 天没有续期后结束，Claude Code 会在它持有的会话令牌过期后要求重新 `/login`。同一台机器上的两个 Claude Code 终端共享保存的凭据，但各自独立续期，因此后续期的那个会出示前者已经轮换过的刷新令牌、被拒绝（代理访问日志里出现一次或多次 `400`，来自 `/claude_code_gateway/oauth/token`），然后继续使用前者保存的凭据

每次续期都会重新读取开发者在 LiteLLM 中的用户记录和团队成员关系。在 LiteLLM 中停用或删除该用户，或把他移出会话所归属的团队，都会让下一次续期以 `400 invalid_grant` 被拒绝，Claude Code 会在当前会话令牌过期后（`LITELLM_CLI_JWT_EXPIRATION_HOURS` 之内）要求重新 `/login`。被删除的用户对 `/claude_code_gateway/v1/messages` 的请求会在会话令牌过期之前就直接回答 `401`。仅在身份提供商一侧停用开发者并不会结束进行中的会话，因为续期检查的是 LiteLLM 自己的用户与团队状态，而不是身份提供商，该会话会一直续期下去，直到 14 天没有任何续期。想让会话更早结束，请在 LiteLLM 中也把该用户停用

`/logout` 会把会话令牌和刷新令牌提交到 `POST /claude_code_gateway/oauth/revoke`（discovery 文档中的 `revocation_endpoint`），然后删除保存的凭据。撤销刷新令牌就终结了这次登录，因为从它轮换出的每一张刷新令牌，无论在谁手上，此后都会被拒绝。会话令牌本身是自包含的，不会被撤销；它保持有效直到自然过期

续期与撤销需要 LiteLLM v1.106.0 或更高版本（最早出现在 `v1.106.0-rc.1`）。更早的版本不发放刷新令牌，并对每次刷新回答 `401`，于是 Claude Code 每到过期就要求重新 `/login`；滚动升级期间，由仍停留在旧版本的副本处理的续期对该开发者也会出现同样的情况一次

## 4. 从代理推送托管设置 {#4-push-managed-settings-from-the-proxy}

凡是你放在 `claude_code_gateway_managed_settings` 下的内容，都会原样作为组织托管设置下发给每个经由网关登录的客户端。它的值是一份 Claude Code [managed settings](https://code.claude.com/docs/en/managed-settings) 文档，所以同样的键都适用：`permissions`、`env`、hooks、允许的工具等。Claude Code 会在启动时拉取它，之后每小时再拉取一次，且被锁定的键无法在本地覆盖

```yaml
general_settings:
  enable_claude_code_gateway: true
  claude_code_gateway_managed_settings:
    permissions:
      defaultMode: acceptEdits
    env:
      CLAUDE_CODE_ENABLE_TELEMETRY: "1"
      OTEL_METRICS_EXPORTER: otlp
      OTEL_LOGS_EXPORTER: otlp
      OTEL_EXPORTER_OTLP_PROTOCOL: http/protobuf
      OTEL_EXPORTER_OTLP_ENDPOINT: https://litellm.internal.example.com/claude_code_gateway
```

端点是 `GET /claude_code_gateway/managed/settings`，用 CLI 令牌认证（任何 LiteLLM 密钥都可以用来检查它）。响应会把你的配置块包进 Claude Code 期望的 `{uuid, checksum, settings}` 信封，两个 id 都是规范化 JSON 的 SHA-256，同一个值也作为 `ETag` 返回。Claude Code 在每小时刷新时以 `If-None-Match` 回传它，在配置块变化之前得到 `304 Not Modified`。当 `claude_code_gateway_managed_settings` 未设置时，端点回答 `404`，CLI 将其解读为“没有托管策略”

```bash
curl -s http://localhost:4000/claude_code_gateway/managed/settings \
  -H "Authorization: Bearer $LITELLM_KEY"
```

```json
{
  "uuid": "sha256:c74c6a3f7f6bfda0c71ded0a60e3f1669b61f86f5ef603291fd39be2fea600a5",
  "checksum": "sha256:c74c6a3f7f6bfda0c71ded0a60e3f1669b61f86f5ef603291fd39be2fea600a5",
  "settings": {
    "permissions": {"defaultMode": "acceptEdits"},
    "env": {
      "CLAUDE_CODE_ENABLE_TELEMETRY": "1",
      "OTEL_METRICS_EXPORTER": "otlp",
      "OTEL_LOGS_EXPORTER": "otlp",
      "OTEL_EXPORTER_OTLP_PROTOCOL": "http/protobuf",
      "OTEL_EXPORTER_OTLP_ENDPOINT": "https://litellm.internal.example.com/claude_code_gateway"
    }
  }
}
```

某些设置在首次生效时需要开发者批准。遥测目的地就是其中之一：Claude Code 会展示遥测将发往何处，并且只在开发者接受之后才应用整个配置块，所以请提前告诉你的开发者会看到这个界面

<Image img={require('../../img/claude_code_gateway/managed_settings_approval.png')} style={{ width: '800px', height: 'auto' }} />

## 5. 遥测

在经由 `/login` 登录的会话中，Claude Code 会把它的 OpenTelemetry 导出（OTLP over HTTP；网关会话不支持 gRPC）发给网关，而不是发给本地设置的 `OTEL_EXPORTER_OTLP_ENDPOINT`，除非某个托管设置指定了另一个收集器。上文 `env` 块会打开导出器并把它们指向代理，代理提供 `POST /claude_code_gateway/v1/metrics`、`/v1/logs` 和 `/v1/traces`，用同一张令牌认证并回答 `200`。目前代理接受这些导出后直接丢弃；每请求的用量、花费和日志来自代理自身在 `/claude_code_gateway/v1/messages` 上的日志，而不是 OTLP 流。如果你已经在收集 Claude Code 遥测，请在托管设置中把 `OTEL_EXPORTER_OTLP_ENDPOINT` 设为你的收集器

## 部署拓扑

**Claude Code 到 LiteLLM。** 即本页所述的架构：开发者通过 LiteLLM 登录，LiteLLM 持有提供商凭据，代理的[模型访问](../proxy/virtual_keys)、[预算](https://docs.litellm.ai/docs/proxy/budgets)、[速率限制](https://docs.litellm.ai/docs/proxy/budgets)和[日志](../proxy/logging)都按用户与团队生效。当 LiteLLM 已经是其他客户端的网关时，选这个拓扑

**Claude Code 到负载均衡器后面的 LiteLLM。** 同样的架构，但带多个副本：`PROXY_BASE_URL` 写均衡器的源站，让 discovery 文档和浏览器 URL 指向开发者能访问到的地址，TLS 在私有主机名上的均衡器处终结，并配置 Redis 让设备流程可以在任何副本上完成。不需要粘性会话

**Claude Code 到 Claude apps gateway 再到 LiteLLM。** Anthropic 不提供托管网关；[Claude apps gateway](https://code.claude.com/docs/en/claude-apps-gateway) 是需要你自己运行的软件。如果你已经在跑它（为了它的 IdP 分组策略，或因为 Claude Desktop 经由它接入），它可以作为 `anthropic` 上游前置在 LiteLLM 之前，其 `base_url` 指向代理、`api_key` 是一把 LiteLLM 虚拟密钥。在该上游上设置 `forward_user_identity: true`，Claude apps gateway 就会在它转发的每个请求上附加 `x-litellm-end-user-id`（开发者的邮箱）；LiteLLM 无需额外配置就把该请求头读作[客户 ID](../proxy/customers)，因此即使代理只看到一把密钥，花费也能按开发者追踪。这类请求上来自 LiteLLM 的 `429` 会原样返回给开发者，而不是故障转移到另一个上游（Claude apps gateway v2.1.267 或更高版本），所以按客户的预算与速率限制依然有效。在这个拓扑中，登录与托管设置都归 Claude apps gateway 管，LiteLLM 上的 `enable_claude_code_gateway` 保持关闭

```yaml
upstreams:
  - provider: anthropic
    base_url: https://litellm.internal.example.com
    auth:
      api_key: ${LITELLM_VIRTUAL_KEY}
    forward_user_identity: true
```

## 已知限制 {#known-limits}

撤销只覆盖刷新令牌。会话令牌是自包含的，因此 `/logout` 之后开发者手中的会话令牌会继续有效，直到在 `LITELLM_CLI_JWT_EXPIRATION_HOURS` 内自然过期

被重放的刷新令牌本身会被拒绝，但不会牵连其他东西，所以一张抢在真令牌之前完成续期的刷新令牌副本能让这条链延续下去。真正的 Claude Code 在这次拒绝后会丢弃自己的刷新令牌，让 `/logout` 无令牌可撤销，因此终结这条链的办法是在 LiteLLM 中停用或删除该用户，或把他移出团队

刷新令牌用 MCP 网关的会话签名密钥签名，除非设置了 `general_settings.mcp_session_token_signing`，否则从 `master_key` 派生。在无法加载该配置块的代理上，登录仍然成功但不返回刷新令牌，代理会记录这个故障，于是开发者在修复之前每到过期就得重新登录

令牌限定在开发者用户记录上的第一个团队。属于多个团队的开发者在这个流程中没有团队选择器，拿到的是第一个团队的模型和预算；开发者需要其他团队的令牌时，`lite login` 提供选择器

协议中的两个端点不提供服务：`GET /claude_code_gateway/v1/models` 和 `HEAD /claude_code_gateway/api/hello` 回答 `404`。登录、托管设置和推理都不依赖它们。在 Claude Code 中，除非设置了 `CLAUDE_CODE_ENABLE_GATEWAY_MODEL_DISCOVERY=1`，经 `/v1/models` 的模型发现是关闭的，而在这个端点不提供服务的情况下，`/model` 选择器显示的是 Claude Code 内置列表，这正是代理配置保留 `anthropic/*` 通配的原因。团队模型列表仍决定开发者可以使用的模型范围

`enable_claude_code_gateway`、`claude_code_gateway_managed_settings` 和 `allow_cli_sso_verification_uri_complete` 只从 `config.yaml` 的 `general_settings` 读取；它们无法从管理界面或数据库设置

Claude Code 在网关会话上禁用服务端 WebSearch，并使用 5 分钟的提示词缓存 TTL 而不是 1 小时的那个，因为它看不到网关把请求路由到了哪个上游。这两点都是 Claude Code 对任何网关的固有行为，LiteLLM 也不例外

## 相关文档

- [CLI SSO Authentication](../proxy/cli_sso)：网关复用的设备流程、令牌生命周期、PKCE 登录（本网关复用其刷新令牌族与撤销机制），以及原生客户端契约
- [SSO for Admin UI](../proxy/admin_ui_sso)：在代理上配置 Google、Microsoft、Okta 或通用 OIDC
- [Claude Code with Okta SSO (JWT Auth)](./claude_code_okta_sso)：`apiKeyHelper` 替代方案，由 Claude Code 自己发送 IdP 令牌
- [Claude Code 快速上手](./claude_responses_api)：用 API 密钥完成基础 Claude Code + LiteLLM 配置
