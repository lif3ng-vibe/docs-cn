---
title: Claude Code Gateway 参考
sidebar_label: 网关参考
displayed_sidebar: tutorialSidebar
---

import Image from '@theme/IdealImage';

# Claude Code Gateway 参考

先阅读 [Claude Code SSO 配置](./claude_code_gateway.md)，选择并配置一种登录流程。

让开发者通过你的 SSO 提供商（或他们自己的 LiteLLM 登录 <SinceVersion v="1.114.0" />）登录 Claude Code，而不是用 API 密钥。LiteLLM 实现了与 Anthropic 自托管的 [Claude apps gateway](https://code.claude.com/docs/en/claude-apps-gateway) 相同的网关协议：Claude Code 的 `/login` 会打开 **Cloud gateway** 界面，开发者在浏览器中通过你的身份提供商（或管理界面（Admin UI）登录表单 <SinceVersion v="1.114.0" />）登录，之后的每个请求都携带一张绑定该开发者用户与团队的 LiteLLM 令牌。消费、预算和日志都能归到个人名下，无需发放或轮换任何密钥。

<EnterpriseFeature feature="SSO">从 v1.76.0 起，SSO 对最多 5 个用户免费。超过之后需要企业版许可证。</EnterpriseFeature>

这套流程支持 LiteLLM 的任何 SSO 提供商（Google、Microsoft Entra ID、Okta，或通过通用客户端接入的任何 OIDC 提供商）。它与 [Claude Code with Okta SSO (JWT Auth)](./claude_code_okta_sso) 不同——后者靠一个辅助脚本获取 IdP 令牌、再由 Claude Code 把该令牌当作 API 密钥发送；这里完全没有需要分发的辅助脚本，登录全部由 Claude Code 自己处理，代理只需把[托管设置](#4-push-managed-settings-from-the-proxy)推送给每个已登录的客户端。开发者的机器上需要 Claude Code v2.1.195 或更高版本。

## 工作原理

Claude Code 从托管设置文件读取网关 URL，获取网关的 OAuth discovery 文档，并请开发者确认一次信任该网关。随后它发起 [OAuth device authorization](https://www.rfc-editor.org/rfc/rfc8628) 流程：终端显示一个短码并打开浏览器进入 LiteLLM 登录页。开发者通过自己的身份提供商或管理界面（Admin UI）登录表单 <SinceVersion v="1.114.0" /> 登录；如果身属多个团队 <SinceVersion v="1.109.0" /> 且未配置[默认团队](#set-a-default-team-for-gateway-sign-in)，还需要选择团队，然后确认短码。此时一直在轮询令牌端点的 Claude Code 已经拿到一张 LiteLLM CLI 令牌和一个刷新令牌。CLI 令牌是一张由代理加密的 LiteLLM 凭据，限定在该开发者的用户与团队上，默认 24 小时有效。它不携带身份提供商声明，[自定义回调](#identify-the-developer-in-a-custom-callback)改为从代理填充的字段中读取开发者身份。之后 Claude Code 会在 CLI 令牌过期前用刷新令牌续期，因此持续使用 Claude Code 的开发者不会被踢回浏览器（见[会话生命周期与登出](#session-lifetime-and-sign-out)）。两个令牌都会保存，托管设置用 CLI 令牌拉取，而每个推理请求都以 CLI 令牌作为 bearer 令牌发往 `/claude_code_gateway/v1/messages`。底层上，该网关复用了代理既有的 [CLI SSO device flow](../proxy/cli_sso)，因此凡是适用于 `lite login` 的东西（SSO 提供商、团队成员关系、模型访问、预算）在这里同样适用。

## 1. 打开网关

在 `general_settings` 中启用网关。`anthropic/*` 通配在这里很关键：Claude Code 会自己决定请求哪些模型名，所以代理必须能解析它发来的任何名称。在通配旁边放一个具名别名，还能给你一个稳定的名字用于授予团队。[设置默认模型](#set-the-default-model)讲的是如何更改 Claude Code 默认使用的模型。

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

浏览器侧的登录走的是代理的管理界面（Admin UI）登录。要使用你的 SSO 提供商，请按 [SSO for Admin UI](../proxy/admin_ui_sso) 的说明配置，并把 `<proxy base url>/sso/callback` 注册为重定向 URI。对 Google 来说只需要两个变量；Microsoft、Okta 和通用 OIDC 在那一页各有自己的配置集。

```bash
export GOOGLE_CLIENT_ID="<client id>"
export GOOGLE_CLIENT_SECRET="<client secret>"
export PROXY_BASE_URL="https://litellm.internal.example.com"
litellm --config config.yaml
```

没有 SSO 提供商的代理也能用 <SinceVersion v="1.114.0" />。浏览器会先走管理界面（Admin UI）的用户名/密码登录表单，再回到短码页。每个开发者都需要一个带密码的 LiteLLM 用户（例如通过 [Admin UI 邀请链接](../proxy/ui#invite-other-users)创建）。仍需修改管理员所设密码的用户会先完成修改，再回到同一登录流程。创建时未指定角色的用户也能登录，其角色就是代理在其他场合会给该用户分配的角色（若 `default_internal_user_params` 有设置，则为 `internal_user` 或 `internal_user_viewer`）。配置了[自定义 UI SSO 处理器](../proxy/custom_sso)的代理，即使同时配有 SSO 提供商，也会通过该处理器完成浏览器登录 <SinceVersion v="1.114.0" />。登录表单依赖管理界面（Admin UI），因此设置了 `DISABLE_ADMIN_UI`、又没有 SSO 提供商和自定义 UI SSO 处理器的代理只会显示 “Admin UI is Disabled” 页面。

短码页会显示浏览器当前登录的账户 <SinceVersion v="1.114.0" />，主密钥对应的管理员是 `default_user_id`。在没有 SSO 的代理上，如果开发者的浏览器已经以其他人身份登录了仪表板，需要先从仪表板登出，再重新执行 `/login`。

`PROXY_BASE_URL` 是开发者实际访问的源站。网关会从它构造 discovery 文档、令牌端点和浏览器验证 URL，因此在负载均衡器或 TLS 终结器后面，它必须写面向公网的源站名，而不是 pod 地址。Claude Code 只会登录主机名解析为私有地址的网关（RFC 1918、链路本地、CGNAT `100.64.0.0/10`、IPv6 ULA `fc00::/7` 或回环地址），因为受信任的网关可以推送会在开发者机器上执行命令的设置。请把代理放在 TLS 之后的内部主机名上；CLI 会在首次连接时按主机名固定 TLS 证书。回环地址上的明文 `http://`（如下文截图所示）可用于本地测试。

有两个可选设置可以调整流程。`LITELLM_CLI_JWT_EXPIRATION_HOURS` 设定会话令牌在两次续期之间的有效期（默认 `24`）。Claude Code 会在过期前用刷新令牌续期会话令牌，因此开发者的登录状态可以延续超过这个时长。当 14 天没有任何续期、某次续期被拒绝，或开发者执行 `/logout` 时，会话结束（见[会话生命周期与登出](#session-lifetime-and-sign-out)）。请把它保持在 `336` 及以下，否则会话令牌活得比 14 天的刷新令牌还久，就超出了本应续期它的那张令牌的寿命，开发者会在它过期后重新回到 `/login`。`general_settings` 下的 `allow_cli_sso_verification_uri_complete: true` 会在设备授权响应里附加 `verification_uri_complete`，它把短码带在 URL 中，支持的客户端打开浏览器页面时短码已经填好。它默认关闭，因为手输短码正是把浏览器页面与发起登录的终端绑定的环节（见[预填验证码](../proxy/cli_sso#pre-fill-the-verification-code)）。

当存在多个 worker 或副本时，浏览器侧登录与终端轮询可能落在不同进程上，而登录状态保存在代理的 CLI SSO 缓存里。哪些刷新令牌已被使用或撤销的记录同样保存在这个缓存中，一个从未见过该记录的进程会接受另一个进程已经轮换或撤销过的刷新令牌。请配置 Redis（在环境中设置 `REDIS_HOST`、`REDIS_PORT` 和 `REDIS_PASSWORD`，或在 `general_settings.coordination_redis` 中配置）让这个缓存被共享，或者只运行单个 worker。Redis 不可用时，续期和登出会回答 `503 temporarily_unavailable` 而不是贸然猜测，Claude Code 会继续使用手上的会话令牌并稍后再次续期。

### 为网关登录设置默认团队

<SinceVersion v="1.115.0" />

把 `general_settings.claude_code_gateway.default_team_id` 设为某个现有 LiteLLM 团队的 ID。下次通过网关设备码登录时，浏览器将直接显示团队名称，而不再出现团队下拉框；用户仍需完成验证码。LiteLLM 随后把会话绑定到该团队，并把消费记到它名下。省略 `default_team_id` 则维持现有的团队选择行为。

```yaml
general_settings:
  enable_claude_code_gateway: true
  claude_code_gateway:
    default_team_id: "claude-desktop-dev"
    auto_enroll: false
```

`auto_enroll: false`（默认值）时，现有成员无需选择团队即可登录；非成员会收到 HTTP 403，且完全不写数据库。配置的团队不存在时登录会失败。

设置 `auto_enroll: true` 后，凡通过你组织 SSO 成功认证的用户（包括没有任何团队的）都会加入默认团队。这会保留所有现有的团队成员关系，且要求设置 `default_team_id`。要阻止某个用户再次加入，必须在其身份提供商处撤销他对 SSO 应用的访问；仅仅把他从 LiteLLM 团队里移除，他下次网关登录成功时仍会重新加入。

这个配置块要写在代理的 YAML 里，`/config/update` 会拒绝它。该配置块只作用于 Claude 网关设备码流程，对 LiteLLM UI 的登录流程、`lite login`、[直接 OIDC bearer 令牌方案](./claude_code_okta_sso)以及任何其他 LiteLLM 客户端都没有影响。自动加入会改变用户的 LiteLLM 团队成员关系，因此其他 LiteLLM 客户端能看到这一变化。

## 2. 在命令行上验证

Discovery 文档无需认证即可获取。`issuer` 就是下一步要写进每个开发者的托管设置文件的 URL。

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

手动发起一次设备授权，就能看到 Claude Code 在 `/login` 时看到的东西：给开发者的短码、浏览器 URL、十分钟有效期和五秒轮询间隔。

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

开发者在浏览器中批准短码之后（下一节展示这一步），同样的轮询就会返回会话令牌，旁边还带着一张刷新令牌（响应同样带 `cache-control: no-store`）。`expires_in` 是以秒表示的 `LITELLM_CLI_JWT_EXPIRATION_HOURS`，`user_id` 与 `team_id` 标明会话限定的用户和团队。

```json
{
  "access_token": "litellm_login_<redacted>",
  "token_type": "Bearer",
  "expires_in": 86400,
  "refresh_token": "llm_srefresh_e<redacted>",
  "user_id": "<the signed-in user id>",
  "team_id": "<the team the session is issued for, or null when the user has none>"
}
```

续期是对同一端点的 `refresh_token` 授权，且不带 `client_id`，这正是 Claude Code 发送的内容。响应结构相同：新的会话令牌和新的刷新令牌，而刚出示的那张刷新令牌随即作废。

```bash
curl -X POST http://localhost:4000/claude_code_gateway/oauth/token \
  -d grant_type=refresh_token \
  -d refresh_token="$REFRESH_TOKEN"
```

第二次出示的刷新令牌、已被撤销的令牌，或从来不是刷新令牌的值，都会回答 `400 invalid_grant`。

```json
{
  "error": "invalid_grant",
  "error_description": "the refresh token was already used"
}
```

登出是对 `revocation_endpoint` 的 [RFC 7009](https://www.rfc-editor.org/rfc/rfc7009) 撤销请求。`/logout` 会分别提交会话令牌和刷新令牌（各一个请求）。真正终止登录的是撤销刷新令牌；会话令牌是无状态的、会自行过期，撤销它没有影响。无论端点是否认识该令牌，都会以 `200` 和 `{}` 响应，因此重复调用完全安全。

```bash
curl -X POST http://localhost:4000/claude_code_gateway/oauth/revoke \
  -d token="$REFRESH_TOKEN" \
  -d token_type_hint=refresh_token
```

## 3. 把 Claude Code 指向代理

只有当网关 URL 来自托管设置文件时，Claude Code 才会在网关界面启用 `/login`。开发者自己的 `~/.claude/settings.json` 里的这些键会被完全忽略，所以你必须通过设备管理工具下发这个文件，或直接写入：macOS 是 `/Library/Application Support/ClaudeCode/managed-settings.json`，Linux 与 WSL 是 `/etc/claude-code/managed-settings.json`，Windows 是 `C:\Program Files\ClaudeCode\managed-settings.json`。

```json
{
  "forceLoginMethod": "gateway",
  "forceLoginGatewayUrl": "https://litellm.internal.example.com/claude_code_gateway"
}
```

这个 URL 就是 discovery 文档里的 `issuer`，带 `/claude_code_gateway` 路径。如果开发者机器的 HTTPS 流量经由公司代理，需要把 LiteLLM 主机加入 `NO_PROXY`，让 CLI 能直连它。如果你的内部网络由你自有的一段公网 IPv4 组成，则应把那些地址块加进托管设置 `gatewayInternalNetworks`（Claude Code v2.1.268 及以上）。这两点都写在 Anthropic 的[网关前置条件](https://code.claude.com/docs/en/claude-apps-gateway#prerequisites)里。

文件就位后，运行 `claude`（若已在会话中则运行 `/login`）。网关界面随后会显示托管设置中的 URL。

<Image img={require('../../img/claude_code_gateway/gateway_detected.png')} style={{ width: '800px', height: 'auto' }} />

首次连接时，Claude Code 会请你信任该网关（受信任的网关之后可以向机器推送设置）。每个网关主机只询问一次。

<Image img={require('../../img/claude_code_gateway/trust_gateway.png')} style={{ width: '800px', height: 'auto' }} />

随后 Claude Code 显示验证码，并打开浏览器进入代理登录页。浏览器没有自动打开时，开发者手动访问显示的 URL 即可。

<Image img={require('../../img/claude_code_gateway/device_code.png')} style={{ width: '800px', height: 'auto' }} />

浏览器先经过你的身份提供商（没有提供商的代理则走管理界面（Admin UI）登录表单 <SinceVersion v="1.114.0" />；浏览器已经登录时不会提示，直接进入下一页），然后要求输入终端上显示的短码。

<Image img={require('../../img/claude_code_gateway/browser_verification_code.png')} style={{ width: '800px', height: 'auto' }} />

在同一页面上，身属多个团队的开发者要为会话选择团队 <SinceVersion v="1.109.0" />。**Attribute requests to team** 下拉框初始为 **Choose a team**，未做选择时页面无法提交。每个选项显示团队别名（没有别名则显示团队 ID）；如果开发者的两个团队同名，选项还会在括号里附上团队 ID。会话令牌按所选团队签发，因此会话使用该团队的模型与预算，消费记到该团队名下，后续所有续期也继续落到该团队。只属于一个团队的开发者看到的是 “Requests are attributed to team” 加团队名称，而不是下拉框；不属于任何团队的开发者两者都看不到，得到的会话不绑定团队。

<Image img={require('../../img/claude_code_gateway/browser_team_choice.png')} style={{ width: '800px', height: 'auto' }} />

代理会在登录时对照该开发者的团队校验所选团队（页面提交时一次，Claude Code 领取令牌时一次）。选择的团队不在其中（即下拉框里没有的团队）会得到 `400 {"detail":"Choose one of the teams you belong to"}`。如果开发者已被移出某团队，却又用同一链接再次登录并选择了它，令牌端点会回答 `400 invalid_grant`，并附 “The team picked at sign-in is no longer one of your teams; sign in again”，开发者随后重新执行 `/login`。

更早的版本没有下拉框，会把会话交给代理最先读到的开发者团队（未必是用户记录里的第一个）。滚动升级期间，如果仍运行旧版本的副本发起了登录、渲染了页面或处理了 **Continue**，那么无论开发者选了什么，最终分配的都是那个团队。只响应 Claude Code 令牌轮询的旧版本副本则会保留所选团队。会话续期时会保持原团队，因此最初在旧版本上登录的会话在升级后仍留在原团队。Claude Code 不会显示会话属于哪个团队，所以在升级之前或升级期间登录过多团队的开发者，需要等所有副本都升到 1.109.0 或更高后再重新执行 `/login`。

点击 Continue 之后，浏览器确认登录完成，终端在下一轮轮询时收到结果

<Image img={require('../../img/claude_code_gateway/browser_login_complete.png')} style={{ width: '800px', height: 'auto' }} />

<Image img={require('../../img/claude_code_gateway/connected.png')} style={{ width: '800px', height: 'auto' }} />

接下来 Claude Code 继续正常的首次运行提示（安全说明与工作区信任），然后启动提示词界面，模型旁边显示 **Cloud gateway**。请求通过开发者的令牌发往代理的 `POST /claude_code_gateway/v1/messages`，每个请求连同其消费都记录在代理上，归到该开发者的用户与团队名下。

<Image img={require('../../img/claude_code_gateway/signed_in_session.png')} style={{ width: '800px', height: 'auto' }} />

### 会话生命周期与登出

Claude Code 会把会话令牌与刷新令牌一起保存。在会话令牌过期前 5 分钟（默认有效期为 24 小时），它会向令牌端点提交刷新令牌，并保存返回的新会话令牌和刷新令牌。这意味着持续使用 Claude Code 的开发者不会被踢回浏览器。每张刷新令牌一次性使用，有效期为 14 天。每次续期都会签发新的刷新令牌，因此一个会话 14 天内没有任何续期，它最终会过期；Claude Code 手中的会话令牌到期后就会要求 `/login`。同一台机器上的两个 Claude Code 终端会共享保存的凭据，但各自独立续期。后续期的那个终端出示的是第一个终端已经轮换过的刷新令牌（代理访问日志里的 `/claude_code_gateway/oauth/token` 会出现一个或多个 `400`），因此会被拒绝，随后它会改用第一个终端保存的凭据。

每个请求和每次续期都会重新读取该开发者在 LiteLLM 中的用户记录和团队成员关系。把他从签发会话的团队中移除后，他对 `/claude_code_gateway/v1/messages` 的下一个请求会得到 `403`。删除该用户，或通过 SCIM 停用内部用户，则会得到 `401`。在 LiteLLM 中停用或删除该用户、或把他移出团队后，下一次续期会被拒绝并返回 `400 invalid_grant`，当前会话令牌到期后（`LITELLM_CLI_JWT_EXPIRATION_HOURS` 之内）Claude Code 便要求 `/login`。未配置协调用 Redis 的代理存在缓存延迟，以及哪些操作能让会话恢复，见[以管理员身份结束用户会话](../proxy/cli_sso#end-a-users-session-as-an-admin)。只在身份提供商处解除对开发者的配置并不会终止进行中的会话，因为续期检查的是 LiteLLM 中的用户与团队状态，而不是身份提供商中的状态。因此该会话会一直续期，直到 14 天没有发生续期为止。想更早结束会话，还必须在 LiteLLM 中停用该用户。

`/logout` 会把会话令牌和刷新令牌发往 discovery 文档中的 `revocation_endpoint`，即 `POST /claude_code_gateway/oauth/revoke`，然后删除本地保存的凭据。撤销刷新令牌实际上就终止了这次登录，因为从它轮换出的所有刷新令牌（无论现在在哪一方手里）从这一刻起都会被拒绝。会话令牌本身是自包含的，完全不会被撤销，只会继续有效直至过期。

续期与撤销自 <SinceVersion v="1.106.0" /> 起可用（最早出现在 `v1.106.0-rc.1`）。更早的版本不签发刷新令牌，对所有刷新请求一律回答 `401`，在这种情况下 Claude Code 每次到期都会要求重新 `/login`。滚动升级期间，仍运行旧版本的副本处理的那次续期会让该开发者经历一次同样的过程。

## 4. 从代理推送托管设置

通过 `general_settings.claude_code_gateway_managed_settings` 可以提供一份面向全组织的 [Claude Code managed settings](https://code.claude.com/docs/en/managed-settings) 文档。文档里可以包含权限、钩子、环境变量和其他 Claude Code 设置。Claude Code 会在启动时拉取该文档，之后每小时拉取一次。锁定的设置优先于任何本地覆盖。下面的示例用 YAML 设置了默认权限模式与遥测目的地。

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

端点是 `GET /claude_code_gateway/managed/settings`，用 CLI 令牌认证（测试时任何 LiteLLM 密钥都可以）。响应会把你的配置块包进 Claude Code 期望的 `{uuid, checksum, settings}` 信封里。两个 ID 都是规范化 JSON 的 SHA-256，同一个值也会作为 `ETag` 返回。Claude Code 在每小时刷新时把它作为 `If-None-Match` 回传，配置块未变化时收到 `304 Not Modified`。未设置 `claude_code_gateway_managed_settings` 时，端点回答 `404`，CLI 将其解释为“没有托管策略”。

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

部分设置在首次应用时需要开发者批准，遥测目的地就是其中之一。Claude Code 会展示遥测数据的去向，开发者批准之后才会应用该配置块。请提前告知开发者会看到这个界面。

<Image img={require('../../img/claude_code_gateway/managed_settings_approval.png')} style={{ width: '800px', height: 'auto' }} />

### 把全组织文档存进 PostgreSQL

在连接了 PostgreSQL 的代理上，启用 `general_settings.store_model_in_db` 并从 YAML 中省略 `claude_code_gateway_managed_settings`，让数据库接管这个字段。没有 `store_model_in_db` 时，代理会在启动时忽略数据库中保存的文档，只有处理过写入的那个 worker 能看到它。此后代理管理员可以通过 config API 替换整份文档。v1.113.5 及更早版本的 Swagger 不列出这个端点。下面的示例用 `$PROXY_BASE_URL` 表示代理源站，用 `$LITELLM_MASTER_KEY` 作为管理员凭据。参见[文件与数据库的归属](../proxy/configs.md#configyaml-vs-database-settings)。

```bash
curl --fail-with-body -X POST "$PROXY_BASE_URL/config/field/update" \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "config_type": "general_settings",
    "field_name": "claude_code_gateway_managed_settings",
    "field_value": {"permissions": {"defaultMode": "plan"}}
  }'
```

用网关会话令牌读取 `GET /claude_code_gateway/managed/settings`，确认 `settings.permissions.defaultMode` 已是 `plan`。所有团队都会拿到这份文档。其他 worker 与 pod 会在下一次配置重载时加载它（默认每 30 秒一次，由 `general_settings.proxy_config_reload_interval_seconds` 控制）。

### 设置默认模型

在网关会话上，Claude Code 会自行决定 **Default** 和 `opus`（别名）背后的模型，这可能是比通过 Anthropic API 使用的那一代更旧的 Opus。例如 Claude Code 2.1.341 在网关会话上会发送 `claude-opus-4-7`。想自己指定模型，就在托管 `env` 块里把 `ANTHROPIC_DEFAULT_OPUS_MODEL` 设为代理能解析的模型名。

```yaml
general_settings:
  enable_claude_code_gateway: true
  claude_code_gateway_managed_settings:
    env:
      ANTHROPIC_DEFAULT_OPUS_MODEL: {{anthropic_large}}
```

开发者下次登录或开始会话时 Claude Code 会应用它，此后 `/model` 显示的 Default 和 Opus 就是该模型。其他别名对应的变量见 Claude Code 的[模型配置](https://code.claude.com/docs/en/model-config)页面。

## 5. 遥测

在通过 `/login` 登录的会话中，Claude Code 会把它的 OpenTelemetry 导出（HTTP 上的 OTLP——网关会话不支持 gRPC）发往网关，而不是本地配置的 `OTEL_EXPORTER_OTLP_ENDPOINT`（除非托管设置要求它指向其他收集器）。上面的 `env` 块会打开这些 exporter 并指向代理；代理提供 `POST /claude_code_gateway/v1/metrics`、`/v1/logs` 和 `/v1/traces`（都用同一令牌认证），并以 `200` 响应。代理目前收到这些导出后直接丢弃。每个请求的用量、消费与日志都来自代理自身对 `/claude_code_gateway/v1/messages` 的日志记录，而不是 OTLP 流。如果你已经在收集 Claude Code 遥测数据，可以把托管设置中的 `OTEL_EXPORTER_OTLP_ENDPOINT` 改为指向你自己的收集器。

## 在自定义回调中识别开发者

对每个网关请求，代理会把会话令牌转换成与虚拟密钥相同的 `UserAPIKeyAuth` 对象，并为登录的开发者填充该对象。[自定义回调](../observability/custom_callback.md)可以从这个对象中读出开发者身份；`async_pre_call_hook` 等代理钩子会以 `user_api_key_dict` 接收它。

| 字段 | 网关会话上的取值 |
|---|---|
| `user_id` | 该开发者的 LiteLLM 用户 ID |
| `user_email` | 该用户记录上的邮箱，否则为 `None` |
| `user_role` | 该用户当前的角色 |
| `team_id` | 签发会话的团队，否则为 `None` |
| `team_alias` | 该团队的别名，否则为 `None` |
| `is_session_token` | `True` |
| `key_alias` | `cli-session-<user_id>` |
| `request_route` | `/claude_code_gateway/v1/messages` |
| `jwt_claims` | `None` |

`user_email` 和 `user_role` 在每个请求上都从开发者的用户记录读取，因此邮箱或角色变更无需重新 `/login` 即会生效。单 worker 代理在下一个请求上就能看到变化；多 worker 或多 pod 时，各实例从自己的缓存副本读取用户信息，该副本默认在 60 秒内从数据库重新加载（`general_settings.user_api_key_cache_ttl`）。如果代理配置了协调用 Redis（无论是设置在 `general_settings.coordination_redis`、取自 Redis 响应缓存，还是由 `REDIS_*` 环境变量构建），通过 `/user/update` 做出的变更会在下一个请求上被所有 worker 看到 <SinceVersion v="1.108.0" />。只要会话持续续期，`team_id` 与 `team_alias` 就保持在登录时选择的团队上；不属于任何团队的开发者则为 `None`。

用户没有邮箱、代理管理员在 1.112.0 之前的版本上，或代理无法从数据库读取该用户时（此时 `user_role` 也会停留在登录时的取值），`user_email` 为 `None`。`user_id` 总是有值，请以它作为兜底。`end_user_id` 不是开发者本人——在 Claude Code 请求上，它是 Claude Code 发送的 `metadata.user_id`。

`is_session_token` 用于让回调区分会话令牌（例如 Claude Code 会话的）与 API 密钥。虚拟密钥、主密钥以及来自管理界面（Admin UI）playground 的请求为 `False`。`lite login` 会话属于同一类凭据，同样为 `True`；代理为已登录用户铸造的其他凭据也可能是 `True`。因此单凭 `is_session_token` 无法判断请求是否经由网关，要看 `request_route`。会话不记录开发者是通过身份提供商还是管理界面（Admin UI）登录表单登录的。

如果 `general_settings.user_header_mappings` 把某个请求头映射到 `internal_user`，携带该请求头的请求会在 `user_id` 和所记录的 `user_api_key_user_id` 中填入请求头指定的用户。`user_email`、`user_role`、`key_alias` 与团队字段仍保持登录开发者。无论请求头怎么写都需要拿到登录开发者的回调，应读取 `authenticated_user_id` <SinceVersion v="1.116.0" />（其值为该开发者的用户 ID）。要用属性方式读取，因为 `model_dump()` 会省略它。1.116.0 之前，在 `is_session_token` 为 `True` 且 `key_alias` 形如 `cli-session-<user_id>` 的请求上，这个用户 ID 就是登录开发者。

下面这个回调会打印已登录会话上每个请求的发送者。

```python title="gateway_identity.py"
from litellm.integrations.custom_logger import CustomLogger


class GatewayIdentity(CustomLogger):
    async def async_pre_call_hook(self, user_api_key_dict, cache, data, call_type):
        if user_api_key_dict.is_session_token:
            print(
                f"{user_api_key_dict.user_email} ({user_api_key_dict.user_id}) "
                f"on team {user_api_key_dict.team_alias} via {user_api_key_dict.request_route}"
            )
        return data


proxy_handler_instance = GatewayIdentity()
```

```yaml title="config.yaml"
litellm_settings:
  callbacks: gateway_identity.proxy_handler_instance
```

以 `ana@example.com` 身份登录 Claude Code、属于 `platform-dev` 团队的开发者发出的每个请求都会打印这一行。一条提示词实际上可能产生多个请求。配置了请求头映射时，括号里的 ID 是请求头指定的用户。

```text
ana@example.com (dev-ana) on team platform-dev via /claude_code_gateway/v1/messages
```

`async_log_success_event` 这类日志回调会在 `kwargs["standard_logging_object"]["metadata"]` 中拿到同一个开发者，字段为 `user_api_key_user_id`、`user_api_key_user_email`、`user_api_key_team_id`、`user_api_key_team_alias` 和 `user_api_key_request_route`。这份元数据没有 `is_session_token` 字段。会话上的 `user_api_key_alias` 读作 `cli-session-<user_id>`，但虚拟密钥也可以设置同样的别名，因此必须区分会话与密钥的回调应在 `async_pre_call_hook` 这类代理钩子中读取 `is_session_token`。

## 部署拓扑

**Claude Code 直连 LiteLLM**：这里的架构是开发者通过 LiteLLM 登录，提供商凭据保存在 LiteLLM 上，而[模型访问](../proxy/virtual_keys)、[预算](../proxy/budgets)、[速率限制](../proxy/rate_limits)与[日志](../proxy/logging)等代理设置按用户和团队划分。如果 LiteLLM 已经是你为其他客户端准备的网关，那么就是这个架构。

**Claude Code 经负载均衡器连到 LiteLLM**：同样架构，只是有多个副本。`PROXY_BASE_URL` 指向均衡器，让 discovery 文档和浏览器 URL 都把开发者带到一个真正可达的地址。TLS 在均衡器上以私有主机名终结，Redis 的配置要保证设备流程能在任意副本上完成。不需要粘性会话。

**Claude Code 经 Claude apps gateway 连到 LiteLLM**：Anthropic 不提供托管网关，[Claude apps gateway](https://code.claude.com/docs/en/claude-apps-gateway) 是需要自行运行的软件。如果你已经在运行它（无论是因为 IdP 组策略，还是因为 Claude Desktop 正通过它连接），可以把它放在 LiteLLM 前面，作为一个 `anthropic` 上游：`base_url` 指向代理，`api_key` 用一张 LiteLLM 虚拟密钥。在该上游上设置 `forward_user_identity: true`，Claude apps gateway 会在它转发的每个请求上加 `x-litellm-end-user-id`（开发者的邮箱）。LiteLLM 无需额外配置就会把该请求头当作[传统终端用户 ID](../proxy/legacy_end_users.md)，因此即使代理看到的只是一把密钥，消费也能按开发者分别追踪。这类请求收到 LiteLLM 的 `429` 时会原样返回给开发者，而不是切换到另一个上游（Claude apps gateway v2.1.267 及以上），因此按客户的预算和速率限制仍然有效。在这种拓扑下，登录与托管设置由 Claude apps gateway 负责，LiteLLM 上的 `enable_claude_code_gateway` 处于关闭状态。

```yaml
upstreams:
  - provider: anthropic
    base_url: https://litellm.internal.example.com
    auth:
      api_key: ${LITELLM_VIRTUAL_KEY}
    forward_user_identity: true
```

## 已知限制

撤销只作用于刷新令牌。会话令牌是自包含的，因此 `/logout` 时持有的那张会话令牌仍然可用，直到在 `LITELLM_CLI_JWT_EXPIRATION_HOURS` 之内过期。

重放的刷新令牌只会被它自己拒绝，不会终止其他任何东西。在真令牌之前完成续期的一份刷新令牌副本会让它的令牌链继续存活。真正的 Claude Code 在被拒绝后会丢弃自己的刷新令牌，这让 `/logout` 无令牌可撤。真正终结这条链的是在 LiteLLM 中停用/删除该用户，或把他移出团队。

刷新令牌用 MCP 网关的会话签名密钥签名（除非设置了 `general_settings.mcp_session_token_signing`，否则从 `master_key` 派生）。在无法加载该配置块的代理上，登录仍然可用，但不会返回刷新令牌，代理会记录这一故障——在问题解决之前，开发者每次到期都得重新登录。

会话保持在签发它的团队上，每次续期也继续使用同一团队。开发者想用其他团队的模型，只需重新执行 `/login`，并在登录页选择所需团队 <SinceVersion v="1.109.0" />。更早的版本无法在 Claude Code 里选择其他团队；需要其他团队令牌时，`lite login` 提供团队选择器。

`HEAD /claude_code_gateway/api/hello` 不提供服务，回答 `404`；登录、托管设置与推理都不依赖它。`GET /claude_code_gateway/v1/models` 自 <SinceVersion v="1.109.0" /> 起提供服务，更早的版本回答 `404`。除非设置了 `CLAUDE_CODE_ENABLE_GATEWAY_MODEL_DISCOVERY=1`，否则 Claude Code 不开启通过 `/v1/models` 的模型发现；没有它时 `/model` 选择器会显示 Claude Code 内置列表，这正是代理配置里带 `anthropic/*` 通配的原因。团队模型列表仍然决定开发者能使用其中的哪些模型。

在网关会话上，Claude Code 会禁用服务端 WebSearch，并且只使用 5 分钟的提示词缓存 TTL 而不是 1 小时的那档，因为它看不到网关把请求路由到了哪个上游。这是 Claude Code 对所有网关的通用行为（LiteLLM 也一样）。

## 相关文档

- [CLI SSO 认证](../proxy/cli_sso)：网关复用的设备流程、令牌生命周期，以及本网关复用其刷新令牌族与撤销机制的 PKCE 登录和原生客户端契约
- [SSO for Admin UI](../proxy/admin_ui_sso)：在代理上配置 Google、Microsoft、Okta 或通用 OIDC
- [Claude Code with Okta SSO (JWT Auth)](./claude_code_okta_sso)：`apiKeyHelper` 方案，由 Claude Code 自己发送 IdP 令牌
- [Claude Code 快速上手](./claude_responses_api)：使用 API 密钥的 Claude Code 与 LiteLLM 基础配置
