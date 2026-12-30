---
title: 面向组织的 Open WebUI（SSO、团队、技能、Artifacts）
sidebar_label: 面向组织的 Open WebUI
description: 在 LiteLLM 之上部署 Open WebUI，作为 Claude 与 ChatGPT 桌面应用的内部替代：单点登录，登录用户的 IdP 令牌由 LiteLLM JWT 认证校验，IdP 组映射为 LiteLLM 团队与组织，按组控制模型访问、预算、技能与 artifacts。
---

import Image from '@theme/IdealImage';

# 面向组织的 Open WebUI

本教程把 Open WebUI 部署为 LiteLLM 之前的全公司聊天工作区，适合希望给员工一个统一受管入口来使用 Claude、GPT 和其他模型的组织，替代人手一份的 Claude 与 ChatGPT 桌面订阅。员工用你的身份提供方（IdP）登录 Open WebUI；Open WebUI 把每个用户的 IdP 访问令牌转发给 LiteLLM，LiteLLM 将其作为 JWT 校验，因此每个请求都能归属到真实的人、其团队和组织，模型访问与预算也跟随 IdP 组成员关系。全程不发放虚拟密钥，也不在 Open WebUI 中存储密钥。

如果只需要单密钥的基础接入，请改看 [Open WebUI](./openweb_ui.md)。

:::info
LiteLLM JWT 认证是[企业版功能](https://www.litellm.ai/enterprise)，需要设置 `LITELLM_LICENSE`。本页每个步骤都在 Open WebUI v0.12.0、Keycloak 26.4 以及 LiteLLM main 和 v1.105.0 上做过端到端验证。
:::

## 整体协作方式

```
Browser ──SSO (OIDC)──> Open WebUI ──Authorization: Bearer <user's IdP access token>──> LiteLLM ──> Anthropic, OpenAI, Bedrock, ...
                                                                                          │
                                         IdP JWKS <── signature, audience, issuer checks ─┘
```

每类对象都只存放在一处，谁属于哪个组以 IdP 为准。

| 概念 | 存放位置 | 控制内容 |
|---|---|---|
| 用户 | IdP；首次登录时自动创建于 Open WebUI，首次请求时自动创建于 LiteLLM | 消费归属、按用户的日志 |
| 组 | IdP 的 `groups` claim | Open WebUI 组（模型可见性、技能共享）与 LiteLLM 团队（模型访问、预算） |
| 团队 | LiteLLM，`team_id` 等于 IdP 组名 | 可用模型、预算、速率限制、日志 |
| 组织 | LiteLLM，管理团队，可选 `org_id` claim | 跨团队的可用模型、消费汇总 |
| 技能、artifacts | Open WebUI 工作区 | 按组共享的可复用指令，渲染出的 HTML/SVG/代码预览 |

示例使用名为 `acme` 的 Keycloak realm、两个 IdP 组 `engineering` 和 `data-science`、两个 LiteLLM 组织 `acme-us` 和 `acme-eu`，以及两个模型。任何 OIDC 提供商都适用同样的做法（Okta、Microsoft Entra ID、Google Workspace、Auth0），只是 claim 名称与控制台操作不同。

## 第 1 步：在你的 IdP 中注册 Open WebUI

为 Open WebUI 创建一个机密（confidential）OIDC 客户端（在 Entra ID 中是"应用注册"，在 Okta 中是"Web 应用"），使用授权码流程，重定向 URI 为 `https://<open-webui-host>/oauth/oidc/callback`。记住 client ID 和 secret，第 4 步要用。

让访问令牌带上 Open WebUI 和 LiteLLM 都要读取的 claim：

| Claim | 取值 | 使用方 |
|---|---|---|
| `email` | 用户邮箱 | Open WebUI 账号、LiteLLM 的 `user_id` |
| `groups` | 纯组名列表，例如 `["engineering"]` | Open WebUI 组、LiteLLM 团队 |
| `aud` | 包含专用受众（audience），如 `litellm` | LiteLLM 的受众校验 |
| `org_id`（可选） | 组织 ID，如 `acme-us` | LiteLLM 的组织归属 |

在 Keycloak 中，也就是在客户端的专用 scope 上加三个 mapper：一个 Group Membership mapper，claim 名为 `groups` 且关闭"Full group path"；一个 Audience mapper，包含自定义受众 `litellm`；如果使用 `org_id` claim，再加一个 User Attribute mapper，把 `org` 这类用户属性映射到 claim `org_id`。三个都要启用"Add to access token"。Keycloak 24 及以上版本只输出在 realm 用户配置中声明过的属性，所以在你于 **Realm settings > User profile** 中声明 `org`，或把 **Realm settings > General > Unmanaged Attributes** 设为 Enabled 之前，`org_id` claim 会静默缺失。在 Entra ID 中，把 `groups` 添加为可选 claim（或应用角色）并暴露一个 API 作为受众；除非专门输出名称，组值是对象 ID，因此要把这些 ID 用作 LiteLLM 团队 ID，或用 `team_alias_jwt_field` 做映射。

把访问令牌的有效期设为 15 分钟以上。Open WebUI 会在令牌距过期不足 5 分钟时刷新，所以如果用 5 分钟的令牌（Keycloak 默认值），每个请求都会触发刷新。

把 `CLIENT_SECRET`、`ALICE_PASSWORD` 和 `BOB_PASSWORD` 设为 client secret 和各用户的 Keycloak 密码。下面的密码授权命令要求在 Keycloak 客户端的 **Capability config** 中启用 **Direct access grants**。

继续之前，先解码一个令牌确认 claim：

```bash
ALICE_TOKEN=$(curl -s -X POST https://<idp>/realms/acme/protocol/openid-connect/token \
  -d grant_type=password -d client_id=open-webui -d client_secret=$CLIENT_SECRET \
  -d username=alice@acme.com -d password="$ALICE_PASSWORD" -d scope=openid \
  | jq -r .access_token)

printf '%s' "$ALICE_TOKEN" | cut -d. -f2 | tr '_-' '/+' \
  | awk '{ padding = (4 - length($0) % 4) % 4; printf "%s", $0; for (i = 0; i < padding; i++) printf "="; print "" }' \
  | base64 -d | jq '{iss,aud,email,groups,org_id,exp,iat}'
```

用同样方式设置 `BOB_TOKEN`，把 `username` 换成 `bob@acme.com`、密码用 `$BOB_PASSWORD`。

```json
{
  "iss": "http://keycloak.localhost:8080/realms/acme",
  "aud": ["litellm", "account"],
  "email": "alice@acme.com",
  "groups": ["engineering"],
  "org_id": "acme-us",
  "exp": 1791680573,
  "iat": 1791679673
}
```

密码授权只用于这次校验，之后请在客户端上关闭 direct access grants。

本地 Docker 测试时，所有地方都用 `http://keycloak.localhost:8080` 作为 IdP URL，这样容器内外的令牌签发者（issuer）一致。运行这些命令前，先把 `KC_BOOTSTRAP_ADMIN_PASSWORD` 设为仅测试用的值：

```bash
docker network create owui

docker run -d --name keycloak --network owui --network-alias keycloak.localhost \
  -p 8080:8080 \
  -e KC_HOSTNAME=http://keycloak.localhost:8080 \
  -e KC_HTTP_ENABLED=true \
  -e KC_BOOTSTRAP_ADMIN_USERNAME=admin \
  -e KC_BOOTSTRAP_ADMIN_PASSWORD \
  quay.io/keycloak/keycloak:26.4 start-dev
```

LiteLLM 和 Open WebUI 必须加入同一个 `owui` 网络，Keycloak 的端口在容器内外都必须是 8080。这条路线在 macOS Docker Desktop 上也可用，那里没有主机网络选项。

## 第 2 步：配置 LiteLLM JWT 认证

启动 LiteLLM 时设置 `LITELLM_LICENSE`，否则 JWT 认证会报 `JWT Auth is an enterprise only feature` 被拒绝。

```yaml title="config.yaml"
model_list:
  - model_name: claude-sonnet
    litellm_params:
      model: anthropic/claude-sonnet-5-5
      api_key: os.environ/ANTHROPIC_API_KEY
  - model_name: claude-haiku
    litellm_params:
      model: anthropic/claude-haiku-5-5
      api_key: os.environ/ANTHROPIC_API_KEY

general_settings:
  master_key: os.environ/LITELLM_MASTER_KEY
  database_url: os.environ/DATABASE_URL
  enable_jwt_auth: true
  litellm_jwtauth:
    user_id_jwt_field: "email"
    user_email_jwt_field: "email"
    user_id_upsert: true
    team_ids_jwt_field: "groups"
    org_id_jwt_field: "org_id"
    enforce_team_based_model_access: true
```

```bash
export JWT_PUBLIC_KEY_URL="https://<idp>/realms/acme/protocol/openid-connect/certs"
export JWT_AUDIENCE="litellm"
export JWT_ISSUER="https://<idp>/realms/acme"
litellm --config config.yaml
```

```bash
docker run --rm --network owui -p 4000:4000 \
  -v "$PWD/config.yaml:/app/config.yaml:ro" \
  -e LITELLM_LICENSE -e LITELLM_MASTER_KEY -e DATABASE_URL \
  -e ANTHROPIC_API_KEY -e JWT_PUBLIC_KEY_URL -e JWT_AUDIENCE -e JWT_ISSUER \
  ghcr.io/berriai/litellm:v1.105.0 \
  --config /app/config.yaml
```

`user_id_jwt_field: "email"` 让 LiteLLM 用户 ID 使用可读的邮箱，而不是 IdP 中不透明的 `sub`；`user_id_upsert` 会在首次请求时创建用户。`team_ids_jwt_field: "groups"` 把令牌里的每个组都视为候选 LiteLLM 团队；`enforce_team_based_model_access` 要求这些团队中有一个允许所请求的模型，请求才会放行。不设置 `JWT_AUDIENCE` 和 `JWT_ISSUER` 时，LiteLLM 会接受该 IdP 签发的任何令牌，包括为无关应用签发的令牌，所以两个都要设置。主密钥仍可用于管理 API 调用和管理界面。LiteLLM 只在主密钥未设置、为空或等于示例配置中公开的默认值时拒绝启动，不检查密钥长度。可用 `openssl rand -hex 32` 生成随机值。仅限本地开发，`LITELLM_DANGEROUSLY_PERMIT_WEAK_OR_UNSET_MASTER_KEY=true` 可绕过这项检查。

同一用户由其他客户端签发、不带 `litellm` 受众的令牌会被拒绝：

```json
{"error": {"message": "Authentication Error, Validation fails: Audience doesn't match", "type": "auth_error", "param": "None", "code": "401"}}
```

身份 claim 映射（含 `team_alias_jwt_field`）见 [JWT 配置参考](../proxy/jwt_auth_reference.md)。`jwt_litellm_role_map` 与 `sync_user_role_and_teams` 见 [JWT 权限](../proxy/access_management/jwt_permissions.md)。

## 第 3 步：在 LiteLLM 中创建组织与团队

组 claim 要能匹配上，团队必须先存在。用主密钥创建它们，以 IdP 组名作为 `team_id`。同样的对象也可以在管理界面的 **Organizations** 和 **Teams** 下创建。

```bash
export LITELLM=https://litellm.acme.com
export LITELLM_MASTER_KEY="<master-key>"

curl -X POST "$LITELLM/organization/new" -H "Authorization: Bearer $LITELLM_MASTER_KEY" -H "Content-Type: application/json" \
  -d '{"organization_id": "acme-us", "organization_alias": "Acme US", "models": ["claude-sonnet", "claude-haiku"]}'

curl -X POST "$LITELLM/organization/new" -H "Authorization: Bearer $LITELLM_MASTER_KEY" -H "Content-Type: application/json" \
  -d '{"organization_id": "acme-eu", "organization_alias": "Acme EU", "models": ["claude-haiku"]}'

curl -X POST "$LITELLM/team/new" -H "Authorization: Bearer $LITELLM_MASTER_KEY" -H "Content-Type: application/json" \
  -d '{"team_id": "engineering", "team_alias": "Engineering", "organization_id": "acme-us", "models": ["claude-sonnet", "claude-haiku"], "max_budget": 100}'

curl -X POST "$LITELLM/team/new" -H "Authorization: Bearer $LITELLM_MASTER_KEY" -H "Content-Type: application/json" \
  -d '{"team_id": "data-science", "team_alias": "Data Science", "organization_id": "acme-eu", "models": ["claude-haiku"], "max_budget": 50}'
```

按第 1 步的方式设置 `ALICE_TOKEN` 和 `BOB_TOKEN`，在引入 Open WebUI 之前，先用真实用户令牌检查结果：

```bash
curl -s "$LITELLM/v1/models" -H "Authorization: Bearer $ALICE_TOKEN" | jq -c '[.data[].id]'
# ["claude-sonnet","claude-haiku"]

curl -s "$LITELLM/v1/chat/completions" -H "Authorization: Bearer $BOB_TOKEN" -H "Content-Type: application/json" \
  -d '{"model": "claude-sonnet", "messages": [{"role": "user", "content": "hi"}]}' | jq -r .error.message
# No team has access to the requested model: claude-sonnet. Checked teams={'data-science'}. ...
```

令牌里没有任何组能匹配 LiteLLM 团队的用户，每次调用都会收到 `403 No teams found in token`，包括 `/v1/models`，因此在 Open WebUI 里看不到任何模型。Open WebUI 管理员也一样，所以要把管理员也放进某个组。

`org_id` claim 会按发送原样记录。LiteLLM 不会用团队所属组织来校验它：`engineering` 组（属 `acme-us`）的用户，如果令牌写着 `org_id: acme-eu`，依然会被放行，消费记到 `acme-eu`。请让 IdP 属性与团队归属保持一致；如果不需要从令牌获取组织归属，就不要配置 `org_id_jwt_field`。

## 第 4 步：配置 Open WebUI SSO 与 LiteLLM 连接

```bash title="openwebui.env"
WEBUI_URL=https://chat.acme.com
WEBUI_SECRET_KEY=<random string>
ENABLE_OLLAMA_API=false

# LiteLLM 连接，用登录用户的 IdP 令牌认证
OPENAI_API_BASE_URL=https://litellm.acme.com/v1
OPENAI_API_KEY=
OPENAI_API_CONFIGS={"0":{"enable":true,"auth_type":"system_oauth"}}

# SSO
ENABLE_OAUTH_SIGNUP=true
OAUTH_MERGE_ACCOUNTS_BY_EMAIL=true
OAUTH_CLIENT_ID=open-webui
OAUTH_CLIENT_SECRET=<client secret>
OPENID_PROVIDER_URL=https://<idp>/realms/acme/.well-known/openid-configuration
OAUTH_PROVIDER_NAME=Acme SSO
OAUTH_SCOPES=openid email profile
DEFAULT_USER_ROLE=user

# 每次登录时把 IdP 组同步为 Open WebUI 组
ENABLE_OAUTH_GROUP_MANAGEMENT=true
ENABLE_OAUTH_GROUP_CREATION=true
OAUTH_GROUP_CLAIM=groups
```

```bash
docker run -d --name open-webui -p 3000:8080 --env-file openwebui.env \
  -v open-webui:/app/backend/data ghcr.io/open-webui/open-webui:v0.12.0
```

`auth_type: system_oauth` 是让这套方案生效的关键设置。每次模型调用，Open WebUI 都会查找该用户保存的 OAuth 会话，必要时刷新访问令牌，并以 `Authorization: Bearer <token>` 发给 LiteLLM。同样的配置也可以在界面的 **Admin Panel > Settings > Connections** 中完成：编辑 LiteLLM 连接，把认证类型选为 **OAuth**。模型列表是按用户用自己的令牌获取的，因此每个用户的 Open WebUI 能列出哪些模型，由 LiteLLM 的团队校验决定。

`WEBUI_URL` 必须与用户在浏览器中打开的源（origin）一致，否则 SSO 重定向会失败。`DEFAULT_USER_ROLE=user` 让 SSO 用户立即可以对话；不设置的话，新账号会落在 `pending` 状态，等待管理员审批。在 v0.12.0 上，全新安装会先显示 **Get started** 欢迎页，点它之后用 SSO 按钮，而不是 **Create Admin Account**。第一个登录的账号会成为 Open WebUI 管理员，所以请先用管理员的 IdP 账号登录。这些变量大多会在首次启动时持久化到 Open WebUI 的数据库中，之后的修改要走 Admin Panel，除非重置数据卷。

Open WebUI 的 API 密钥默认关闭（`ENABLE_API_KEYS`）。这属于持久化配置，首次启动后再改环境变量不会生效，请在 Admin Panel 设置中启用。用 Open WebUI API 密钥发起的请求没有 OAuth 会话：调用方会看到 `400 Model not found`，LiteLLM 则记录 `401 No api key passed in`。如果用户的 IdP 会话无法再刷新，其模型调用会失败，直到重新登录。

## 第 5 步：在 Open WebUI 中把组映射到模型与权限

只有当组内至少一名成员登录过，该 IdP 组才会出现在 **Admin Panel > Users > Groups** 中。这次登录之后，组会持续按 `groups` claim 同步，所以要等组出现后再授予模型访问权限。

在管理员授权之前，Open WebUI 会对非管理员用户隐藏来自连接的模型，即使 LiteLLM 允许也一样。打开 **Admin Panel > Settings > Models**，点击每个 LiteLLM 模型的铅笔图标，选择 **Access**，点击 **Add Access**，勾选相应组，点 **Add**，关闭对话框，再点 **Save & Update**。授予组权限后标签仍显示 **Private**。访问权限按模型逐个设置，因此每个模型都要重复一遍，与 LiteLLM 团队模型保持一致：`claude-sonnet` 给 `engineering`，`claude-haiku` 给 `engineering` 和 `data-science`。配置完成后，Alice 能看到两个模型，Bob 只能看到 `claude-haiku`。LiteLLM 仍在强制校验访问，所以在 Open WebUI 里分享得过宽的模型会收到 LiteLLM 的 403，而不会泄露。

同一页上的组权限可以决定谁能创建工作区模型、提示词、知识库、工具和技能。常见的做法是让所有员工都能使用共享技能，由一个平台组负责编写。

## 第 6 步：与团队共享技能

技能是可复用的指令集，相当于 Open WebUI 版的 Claude skills 或自定义 GPT 指令。在 **Workspace > Skills** 下创建一个名为 **Release notes** 的技能，描述填 `Use when the user asks for release notes or a changelog.`，再写入类似下面的 Markdown 指令。版本历史与多文件技能按技能保存，技能也可以从 URL、GitHub 或 ZIP 导入。

```markdown
# Release notes house style

Always start with the heading `## Acme Release Notes` followed by the version.
Group changes under **New**, **Improved**, and **Fixed**.
End with the line `Questions? Ask in #release-eng`.
```

把它的访问权限设为 `engineering` 组。该组用户索要发布说明时，模型会看到技能的名称与描述，调用内置的 `view_skill` 工具加载并遵循它。用户也可以在聊天输入框中显式选择技能。组外用户永远看不到这个技能，只会得到通用回答。

<Image img={require('../../img/openwebui_org/skill.png')} />

技能发现依赖工具调用，因此需要模型原生支持函数调用（LiteLLM 上当前所有 Claude、GPT、Gemini 模型都满足），并在模型设置中保留 **Skills** 内置工具启用。技能正文会作为对话的一部分发给 LiteLLM，因此像其他提示词一样计费并记录。技能发现只在 Open WebUI 聊天界面的对话中发生。测试中直接调用 Open WebUI 的 `/api/chat/completions` 不会触发 `view_skill`，所以不要指望通过 API 脚本化使用技能。

## 第 7 步：使用 artifacts

当响应包含 HTML、SVG 或可渲染的代码块时，Open WebUI 会在聊天旁边打开一个 artifact 面板，支持跨编辑的版本历史、复制、下载和全屏。无需任何配置。让它"创建一个包含三档定价表的单文件 HTML 页面"，渲染出的页面就会出现在右侧，后续消息会为它生成新版本。

<Image img={require('../../img/openwebui_org/artifact.png')} />

Artifacts 在用户浏览器的沙箱 iframe 中渲染。Admin Panel 中的两个界面设置决定 artifacts 这类内嵌页面能否运行脚本和发起下载，`IFRAME_CSP` 环境变量为它们设置内容安全策略，安全团队可以据此收紧预览而不必关闭 artifacts。

## 第 8 步：验证归属与预算

现在每条 Open WebUI 对话都会在 LiteLLM 中落在真实用户、团队和组织名下。在管理界面中，**Logs** 和 **Usage** 可以按用户、团队、组织筛选，团队预算在消费产生时立即生效。

```bash
psql "$DATABASE_URL" -c 'SELECT "user", team_id, organization_id, model_group FROM "LiteLLM_SpendLogs" ORDER BY "startTime" DESC LIMIT 2;'
```

每条对话会写入多行消费日志，因为 Open WebUI 还会用同一个用户令牌调用模型来生成对话标题、标签和后续建议。这些后台调用默认使用对话所用模型；要改用更便宜的模型，在 **Admin Panel > Settings > Interface** 下设置 **Task Model**。

```
bob@acme.com   | data-science | acme-eu | claude-haiku
alice@acme.com | engineering  | acme-us | claude-sonnet
```

在 LiteLLM 中为团队或组织设置的预算、速率限制、防护栏和日志回调，会自动作用于匹配 IdP 组中的所有人，Open WebUI 侧无需任何配置。要给某个组新增模型，把它加进 LiteLLM 团队，并在 Open WebUI 中给该组授权即可。要让人离场，在 IdP 中停用其账号；Open WebUI 无法再刷新其访问令牌，当前令牌到期后其模型调用就会失效。

## 故障排查

| 现象 | 原因 |
|---|---|
| 普通用户在 Open WebUI 中看不到模型 | 未在 **Admin Panel > Settings > Models** 中给其组授予模型访问，或令牌中没有组能匹配 LiteLLM 团队 |
| 所有人都看不到模型，LiteLLM 记录 `403 No teams found in token` | 访问令牌缺少 `groups` claim，或没有任何值匹配 LiteLLM 的 `team_id` |
| LiteLLM 记录 `401 No api key passed in` | 连接的认证类型不是 **OAuth** |
| Open WebUI API 密钥请求返回 `400 Model not found` | Open WebUI API 密钥没有 OAuth 会话；LiteLLM 记录 `401 No api key passed in` |
| 新用户卡在"account activation pending" | 未把 `DEFAULT_USER_ROLE` 设为 `user` |
| LiteLLM 以受众或签发者错误拒绝令牌 | `JWT_AUDIENCE` 或 `JWT_ISSUER` 与第 1 步解码出的令牌不一致 |
| 代理启动即退出，报 `LiteLLM proxy refused to start: the master key is a publicly known default.` | 设置随机的 `LITELLM_MASTER_KEY` |
| 模型在 Open WebUI 中可见，但对话返回 403 | 组在 Open WebUI 中能看到该模型，但其 LiteLLM 团队不允许 |
