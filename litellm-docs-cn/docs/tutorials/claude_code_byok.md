# 搭配自带密钥（BYOK）使用 Claude Code

通过 LiteLLM 代理，让 Claude Code 使用你自己的 Anthropic 凭据。Claude Code 有两种向 Anthropic 认证的方式：`/login` 会以 `Authorization: Bearer <token>` 的形式发送 OAuth 令牌（绑定你的 Claude 账号），而配置好的 Anthropic API 密钥则会以 `x-api-key` 发送。LiteLLM 会在对 Anthropic 的请求中使用这条转发来的凭据，因此你直接向 Anthropic 付费，同时仍能享受 LiteLLM 的路由、日志与防护栏能力。

## 工作原理

1. **Claude Code 认证**：走 `/login` 时，Claude Code 以 `Authorization: Bearer <token>` 发送你的 Anthropic OAuth 令牌；使用配置好的 API 密钥时，则改发 `x-api-key`。
2. **LiteLLM 认证**：你通过 `ANTHROPIC_CUSTOM_HEADERS`（例如 `x-litellm-api-key`）传入 LiteLLM 代理密钥，代理据此完成认证并统计你的用量，完全不碰上面那些 Anthropic 凭据请求头。
3. **密钥转发**：LiteLLM 会自动把 OAuth `Authorization` 请求头转发给 Anthropic。`x-api-key` 这条路径还需要 `forward_llm_provider_auth_headers: true`，因为 LiteLLM 默认会剥掉 `x-api-key`。

## 前置要求

- 已安装 [Claude Code](https://docs.anthropic.com/en/docs/claude-code/overview)
- Anthropic API 密钥（来自 [console.anthropic.com](https://console.anthropic.com)）
- 已部署 LiteLLM 代理，并有一把用于认证的虚拟密钥

## 第 1 步：配置 LiteLLM 代理

如果你用 Anthropic API 密钥而非 `/login` 认证，需要开启 LLM 提供商认证请求头的转发，让你的密钥优先生效：

```yaml title="config.yaml"
model_list:
  - model_name: {{anthropic}}
    litellm_params:
      model: anthropic/{{anthropic}}
      # No api_key needed — client's key will be used

litellm_settings:
  forward_llm_provider_auth_headers: true  # Required for the x-api-key path; not needed for /login
```

:::info[为什么要 `forward_llm_provider_auth_headers`？]

出于安全考虑，LiteLLM 默认会从客户端请求中剥掉 `x-api-key`。把它设为 `true` 后，客户端提供的 Anthropic API 密钥可以被转发给 Anthropic，并覆盖代理侧配置的任何密钥。该设置只管 `x-api-key` 及类似的提供商密钥请求头；对 `/login` 没有影响——`/login` 用 `Authorization: Bearer` 的 OAuth 令牌认证，无论这个设置是什么，LiteLLM 都会转发它，前提是你用别的请求头（比如 `x-litellm-api-key`）向代理认证，而不是用 `Authorization`。

:::

:::tip[改用管理界面配置而不是 config.yaml]

你也可以在 LiteLLM 管理界面（Admin UI）里完成同样的配置：

- 通过 **Models → Add Model** 添加模型，把 **API Key** 字段留空。
- 在 **Settings → UI Settings → "Forward LLM provider auth headers"** 打开开关。

这两个界面操作都会写入数据库，并在运行时覆盖 `config.yaml`。

:::

## 第 2 步：创建 LiteLLM 虚拟密钥

在 LiteLLM UI 里或通过 API 创建虚拟密钥。
```bash
# Example: Create key via API
curl -X POST "http://localhost:4000/key/generate" \
  -H "Authorization: Bearer sk-your-master-key" \
  -H "Content-Type: application/json" \
  -d '{"key_alias": "claude-code-byok", "models": ["{{anthropic}}"]}'
```

## 第 3 步：配置 Claude Code

设置环境变量，让 Claude Code 走 LiteLLM，并把你的 LiteLLM 密钥作为代理认证发送：

```bash
# Point Claude Code to your LiteLLM proxy
export ANTHROPIC_BASE_URL="http://localhost:4000"

# Model name from your config
export ANTHROPIC_MODEL="{{anthropic}}"

# LiteLLM proxy auth: this is added to every request
# Use x-litellm-api-key so the proxy authenticates you; your Anthropic credential goes
# via Authorization (from /login) or x-api-key (if you configured a key directly)
export ANTHROPIC_CUSTOM_HEADERS="x-litellm-api-key: $LITELLM_API_KEY"
```

把 `sk-<your-litellm-api-key>` 换成你真实的 LiteLLM 虚拟密钥。

:::tip[多个请求头]

如果有多个请求头，用换行分隔：

```bash
export ANTHROPIC_CUSTOM_HEADERS="x-litellm-api-key: $LITELLM_API_KEY
x-litellm-user-id: my-user-id"
```

:::

## 第 4 步：登录 Claude Code

1. 启动 Claude Code：

   ```bash
   claude
   ```

2. 使用 **`/login`** 并用你的 Anthropic 账号登录（或直接使用你的 API 密钥）。

3. Claude Code 会发送 `x-litellm-api-key`（你的 LiteLLM 密钥，来自 `ANTHROPIC_CUSTOM_HEADERS`），再根据第 2 步的认证方式附上下列之一：
   - `Authorization: Bearer <oauth-token>`，如果你用了 `/login`
   - `x-api-key`，如果你直接配置了 Anthropic API 密钥

4. LiteLLM 通过 `x-litellm-api-key` 认证你的身份。它会自动把 OAuth `Authorization` 请求头转发给 Anthropic；转发 `x-api-key` 还需要 `forward_llm_provider_auth_headers: true`。无论哪种方式，你的 Anthropic 凭据都优先于代理侧配置的任何密钥。

## 总结

| 请求头 | 来源 | 用途 | 是否需要 `forward_llm_provider_auth_headers`？ |
|--------|--------|---------|---------|
| `Authorization: Bearer <token>` | Claude Code `/login`（OAuth） | 发给 Anthropic 用于 API 调用 | 不需要，默认转发 |
| `x-api-key` | 配置的 Anthropic API 密钥 | 发给 Anthropic 用于 API 调用 | 需要 |
| `x-litellm-api-key` | `ANTHROPIC_CUSTOM_HEADERS` | 代理认证、用量统计、速率限制 | 不适用 |

## 故障排查

### 请求失败，报 "invalid x-api-key"

这适用于配置 API 密钥的路径，与 `/login` 无关。

- 确认 `litellm_settings`（或 `general_settings`）中设置了 `forward_llm_provider_auth_headers: true`。
- 修改配置后重启 LiteLLM 代理。
- 确认客户端上的 Anthropic API 密钥配置正确。

### 代理返回 401

- 检查 `ANTHROPIC_CUSTOM_HEADERS` 是否包含 `x-litellm-api-key: <your-key>`。
- 确认 LiteLLM 密钥有效且有权访问该模型。

### 用的是代理密钥而不是我的 Anthropic 密钥

这适用于 `x-api-key` 路径；`/login` 带来的 OAuth `Authorization` 请求头不受该设置影响，始终转发。

- 确认配置中存在 `forward_llm_provider_auth_headers: true`。
- 该设置可以放在 `litellm_settings` 或 `general_settings`，取决于你的配置结构。
- 开启调试日志 `LITELLM_LOG=DEBUG`，查看实际转发的是哪把密钥。

### 一个用户触顶之后，所有人都看到模型不可用

如果一个状态正常的账号收到 `429 No deployments available for selected model`，请让代理管理员检查是否已存在该部署的冷却记录。可以等它过期，或按下面的步骤清除。

在过期前提前恢复会短暂中断代理流量。请让代理管理员执行：

1. 停掉所有使用受影响部署的代理 worker。
2. 如果配置了 Redis，用你的 Redis 管理工具只删除该部署的 `deployment:<model_id>:cooldown` 键。使用该部署的 `model_info.id`，而不是模型名；如果配置了 Redis namespace 前缀，也要一并带上。保留所有其他键。
3. 启动代理 worker，用状态正常的账号发一个请求，并在 **Logs** 中确认成功。

有 Redis 时，只重启 worker 可能会把旧条目重新加载回来。没有 Redis 时，重启所有 worker 即可清除内存中的冷却状态。这种恢复方式不会重置提供商侧的账号配额。

## 相关文档

- [Forward Client Headers](./../proxy/forward_client_headers.md) — BYOK 与请求头转发的完整文档
- [在 Claude Code 中使用 Claude Ultra 及其他 Claude 订阅](./claude_code_max_subscription.md)
