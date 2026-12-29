# Claude Code with Okta SSO（JWT 认证）

让 Claude Code 经由 LiteLLM 使用每位开发者自己的 Okta 身份。Claude Code 会在每个请求上携带开发者本人的 Okta 访问令牌，LiteLLM 向你的 Okta 授权服务器校验该令牌并在首次请求时自动创建用户，用量、花费与日志都归属到该用户名下。无需为每个用户发放 API 密钥，也无需手动预配，10 个开发者和 10,000 个开发者的配置方式完全一样。

<EnterpriseFeature feature="JWT authentication" />

本指南以 Okta 为例，但任何签发 JWT 访问令牌的 OIDC 提供商（Azure AD、Keycloak、Auth0 等）做法都一样；只有 issuer URL 和应用配置有所不同。

## 工作原理

开发者第一次使用 Claude Code 时，一个小的 `apiKeyHelper` 脚本会打开 Okta 登录页。此后一切都在后台静默进行：脚本提供缓存的令牌并在后台刷新，Claude Code 把令牌当作 API 密钥发送，LiteLLM 则用 Okta 公布的 JWKS 密钥校验令牌签名。由于启用了 `user_id_upsert`，LiteLLM 会在首次请求时根据令牌的 `sub` 和 `email` 声明创建内部用户记录，因此按用户的花费追踪立即生效，管理员无需发放任何东西。

## 1. 创建 Okta 应用

在 Okta Admin Console 中为 Claude Code 创建一个 **OIDC Native Application**：

1. **Applications > Create App Integration**，选择 **OIDC** 和 **Native Application**。
2. 在 **Grant type** 下，启用 **Device Authorization**（最适合 CLI 工具；无需 client secret，也无需 localhost 重定向）和 **Refresh Token**。
3. 把应用分配给应拥有访问权限的 Okta 组。
4. 记下 **Client ID**。

令牌必须来自 **custom authorization server**（例如名为 `default` 的内置授权服务器），而不是组织级授权服务器，因为只有自定义授权服务器的访问令牌才是可以对照 JWKS 端点校验的 JWT。在 **Security > API > Authorization Servers** 下确认 `default` 服务器存在，并记下两个值：

- JWKS URL：`https://<your-okta-domain>/oauth2/default/v1/keys`
- Audience：`api://default`（或你的服务器实际设置的 audience）

自定义授权服务器的访问令牌默认包含 `sub`。想让访问令牌中也带上用户邮箱，请在 **Security > API > Authorization Servers > default > Claims** 下添加一条 claim：名称为 `email`，包含在 **Access Token** 中，值为 `user.email`。

## 2. 配置 LiteLLM

在代理配置中启用 JWT 认证：

```yaml
model_list:
  - model_name: {{anthropic_large}}
    litellm_params:
      model: anthropic/{{anthropic_large}}
      api_key: os.environ/ANTHROPIC_API_KEY

  - model_name: {{anthropic}}
    litellm_params:
      model: anthropic/{{anthropic}}
      api_key: os.environ/ANTHROPIC_API_KEY

general_settings:
  master_key: os.environ/LITELLM_MASTER_KEY
  enable_jwt_auth: true
  litellm_jwtauth:
    user_id_jwt_field: "sub"
    user_email_jwt_field: "email"
    user_id_upsert: true
```

设置环境变量。用户 upsert 会写数据库，所以必须设置 `DATABASE_URL`：

```bash
export JWT_PUBLIC_KEY_URL="https://<your-okta-domain>/oauth2/default/v1/keys"
export JWT_AUDIENCE="api://default"
export DATABASE_URL="postgresql://..."
export LITELLM_LICENSE="<your-enterprise-license>"
export ANTHROPIC_API_KEY="sk-ant-..."
export LITELLM_MASTER_KEY="sk-<paste-a-long-random-key>"
```

启动代理：

```bash
litellm --config /path/to/config.yaml
```

:::tip

想限制只有你的公司域名可以访问，请在 `litellm_jwtauth` 下添加 `user_allowed_email_domain: "yourcompany.com"`。claim 查找见 [JWT 身份映射](../proxy/jwt_user_team_auth)，访问控制见 [JWT 权限](../proxy/access_management/jwt_permissions)。

:::

## 3. 用令牌验证

先为你自己的 Okta 用户获取一枚访问令牌（例如把第 4 步的辅助脚本跑一遍），然后用它调用代理：

```bash
export OKTA_TOKEN="<your-okta-access-token>"

curl -X POST http://0.0.0.0:4000/v1/messages \
  -H "Authorization: Bearer $OKTA_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "{{anthropic}}",
    "max_tokens": 100,
    "messages": [{"role": "user", "content": "Hello"}]
  }'
```

响应成功说明令牌已通过 Okta 的 JWKS 校验。打开管理界面（Admin UI）的 **Internal Users**，你会看到一个根据你令牌 `sub` 声明创建的用户，这次请求的花费已经归属到他名下。

## 4. 配置 Claude Code

Claude Code 支持通过 [`apiKeyHelper`](https://code.claude.com/docs/en/settings) 使用动态凭据：一个由它运行来获取新鲜 API 密钥的脚本，而不是使用静态密钥。把下面的内容保存为 `~/.claude/okta-token.sh`（填入你的 Okta 域名和第 1 步的 Client ID）：

```bash
#!/usr/bin/env bash
set -euo pipefail

OKTA_DOMAIN="https://<your-okta-domain>"
AUTH_SERVER="default"
CLIENT_ID="<okta-app-client-id>"
SCOPES="openid profile email offline_access"
CACHE="$HOME/.claude/okta_token.json"

token_url="$OKTA_DOMAIN/oauth2/$AUTH_SERVER/v1/token"
now=$(date +%s)

if [ -f "$CACHE" ]; then
  if [ "$now" -lt "$(( $(jq -r '.expires_at // 0' "$CACHE") - 60 ))" ]; then
    jq -r '.access_token' "$CACHE"
    exit 0
  fi
  refresh=$(jq -r '.refresh_token // empty' "$CACHE")
  if [ -n "$refresh" ]; then
    if resp=$(curl -sf "$token_url" \
        -d grant_type=refresh_token \
        -d client_id="$CLIENT_ID" \
        -d refresh_token="$refresh" \
        -d scope="$SCOPES"); then
      echo "$resp" | jq --argjson now "$now" '. + {expires_at: ($now + .expires_in)}' > "$CACHE"
      chmod 600 "$CACHE"
      jq -r '.access_token' "$CACHE"
      exit 0
    fi
  fi
fi

device=$(curl -sf "$OKTA_DOMAIN/oauth2/$AUTH_SERVER/v1/device/authorize" \
  -d client_id="$CLIENT_ID" \
  -d scope="$SCOPES")
echo "Sign in with Okta: $(echo "$device" | jq -r '.verification_uri_complete')" >&2
device_code=$(echo "$device" | jq -r '.device_code')
interval=$(echo "$device" | jq -r '.interval // 5')

while true; do
  sleep "$interval"
  resp=$(curl -s "$token_url" \
    -d grant_type=urn:ietf:params:oauth:grant-type:device_code \
    -d client_id="$CLIENT_ID" \
    -d device_code="$device_code")
  if echo "$resp" | jq -e '.access_token' > /dev/null; then
    echo "$resp" | jq --argjson now "$(date +%s)" '. + {expires_at: ($now + .expires_in)}' > "$CACHE"
    chmod 600 "$CACHE"
    jq -r '.access_token' "$CACHE"
    exit 0
  fi
  err=$(echo "$resp" | jq -r '.error // empty')
  if [ "$err" != "authorization_pending" ] && [ "$err" != "slow_down" ]; then
    echo "Okta sign-in failed: $resp" >&2
    exit 1
  fi
done
```

脚本只把访问令牌打印到 stdout（这正是 `apiKeyHelper` 的要求），登录提示走 stderr。用 `chmod +x ~/.claude/okta-token.sh` 赋予可执行权限。

然后在 `~/.claude/settings.json` 中把 Claude Code 指向 LiteLLM：

```json
{
  "env": {
    "ANTHROPIC_BASE_URL": "https://litellm.yourcompany.com",
    "CLAUDE_CODE_API_KEY_HELPER_TTL_MS": "3300000"
  },
  "apiKeyHelper": "~/.claude/okta-token.sh"
}
```

`CLAUDE_CODE_API_KEY_HELPER_TTL_MS` 控制 Claude Code 缓存脚本输出的时长；把它设得刚好低于 Okta 访问令牌的有效期（Okta 默认 1 小时，这里取 55 分钟）。首次启动时开发者在浏览器中完成一次 Okta 登录，之后的每个请求都自动带上他的身份。

## 5. 在组织中推广

以上步骤都不需要逐个用户做管理操作，因此推广只需通过设备管理工具分发两个文件：辅助脚本和 Claude Code 设置。想集中强制这些设置而不是依赖每个开发者的 `~/.claude/settings.json`，可以把它们部署为[托管设置](https://code.claude.com/docs/en/settings)（macOS 上是 `/Library/Application Support/ClaudeCode/managed-settings.json`，Linux 上是 `/etc/claude-code/managed-settings.json`），它们优先生效且无法在本地覆盖。

## 可选：团队、预算与按用户密钥

基础流程跑通之后，常见的扩展有两种。想把花费归属到团队，可以在 Okta 访问令牌中加入 `groups` claim，并用 `team_ids_jwt_field: "groups"` 做映射；组值必须与 LiteLLM 的团队 ID 一致，你可以通过 [SCIM](../tutorials/scim_litellm) 从 Okta 同步，也可以手动创建。想让每位开发者拥有自己的预算、速率限制和模型访问，而不是共享团队设置，可以使用 [JWT → 虚拟密钥映射](../proxy/jwt_key_mapping)并设置 `unregistered_jwt_client_behavior: "auto_register"`，它会在用户首次请求时为其预配一把虚拟密钥。

## 相关文档

- [JWT 配置参考](../proxy/jwt_auth_reference)：令牌校验与身份 claim
- [JWT 权限](../proxy/access_management/jwt_permissions)：角色、作用域与路由
- [JWT → 虚拟密钥映射](../proxy/jwt_key_mapping)：按用户密钥、预算与模型访问
- [预配身份与签发密钥](../proxy/identity_provisioning)：JWT 认证、SCIM 与密钥自动注册如何配合
- [Claude Code Gateway（SSO 登录）](./claude_code_gateway)：开发者经由代理的 SSO 用 `/login` 登录，无需辅助脚本
- [Claude Code 快速上手](./claude_responses_api)：基础的 Claude Code + LiteLLM 配置
