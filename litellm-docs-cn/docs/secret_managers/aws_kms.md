# AWS Key Management (KMS)

<EnterpriseFeature />

LiteLLM 提供两种用 AWS KMS 加密保存密钥值的方式。[启动时解密（v2）](#启动时解密v2)在代理启动时解密环境变量，新部署应使用这种方式。[托管密钥（v1）](#托管密钥v1)则解密 `config.yaml` 里选定的 `os.environ/` 引用。

## 启动时解密（v2）

你把每个密钥值以 KMS 密文的形式存进代理的环境变量。代理启动时，会先解密所有标记为 KMS 的值，把明文写回自己的环境，然后才读取配置、连接数据库或启动 worker。在那之后任何读取环境变量的代码看到的都是明文，包括 `DATABASE_URL`、`LITELLM_MASTER_KEY`、`LITELLM_SALT_KEY`、提供商密钥，以及 `config.yaml` 里的 `os.environ/<NAME>` 引用。

### 前提要求

代理需要在 `LITELLM_LICENSE` 中配置企业版许可证，或者把许可证本身加密后放进 `LITELLM_SECRET_AWS_KMS_LITELLM_LICENSE`。两者都没有时代理无法启动。

代理的 AWS 身份需要对密钥持有 `kms:Decrypt` 权限，加密这些值的人则需要 `kms:Encrypt` 权限。LiteLLM 走标准的 boto3 凭据链，因此实例角色、IRSA 或 ECS 任务角色、profile，或 `AWS_ACCESS_KEY_ID` / `AWS_SECRET_ACCESS_KEY` / `AWS_SESSION_TOKEN` 都可以使用。如果代理拿不到凭据或解密失败，会在启动时退出。

请使用对称 KMS 密钥，且加密时不带加密上下文（encryption context）。LiteLLM 只把密文发给 KMS，因此带上下文加密的值无法解密。

### 1. 加密每个密钥值

环境变量里放的是 base64 编码的 `CiphertextBlob`，也就是 AWS CLI 打印出来的那串值。

```bash
aws kms encrypt \
  --region us-west-2 \
  --key-id alias/litellm \
  --plaintext fileb://<(printf %s "$LITELLM_MASTER_KEY") \
  --query CiphertextBlob \
  --output text
```

对每个密钥值重复这一步。`printf %s` 可以避免把末尾换行符加进密文。

### 2. 设置环境变量

```bash
export USE_AWS_KMS="True"
export AWS_REGION_NAME="us-west-2"
export LITELLM_LICENSE="<your-license>"

export LITELLM_SECRET_AWS_KMS_LITELLM_MASTER_KEY="AQICAHh..."
export LITELLM_SECRET_AWS_KMS_DATABASE_URL="AQICAHh..."
export LITELLM_SECRET_AWS_KMS_ANTHROPIC_API_KEY="AQICAHh..."
```

`USE_AWS_KMS` 必须精确为字符串 `True`，`AWS_REGION_NAME` 必须是密钥所在区域。名为 `LITELLM_SECRET_AWS_KMS_<NAME>` 的变量会解密到 `<NAME>`，因此上例设置了 `LITELLM_MASTER_KEY`、`DATABASE_URL` 和 `ANTHROPIC_API_KEY`。`KMS` 后面的下划线不能省。你也可以保留原名，在值前面加 `aws_kms/` 前缀，例如 `ANTHROPIC_API_KEY="aws_kms/AQICAHh..."`。

只把确实是 KMS 密文的值标记出来。任何一个被标记的值解码或解密失败，代理都无法启动。在当前版本中，明文恰好为 `True` 或 `False` 也会阻止启动，因此请对密钥、URL、密码这类字符串型密钥值做加密。

### 3. 引用密钥并启动代理

解密后的提供商密钥与其他环境变量的读取方式完全一样。

```yaml
model_list:
  - model_name: claude
    litellm_params:
      model: anthropic/claude-opus-5-5
      api_key: os.environ/ANTHROPIC_API_KEY
```

```bash
litellm --config config.yaml
```

解密只在 `litellm` 命令里执行一次，发生在 uvicorn、gunicorn、hypercorn 或 granian 启动之前，因此每个 worker 都继承明文值。如果你用其他方式伺服 ASGI 应用，则什么都不会解密。由于值只在启动时解密，禁用或吊销 KMS 密钥不会影响已经在运行的代理，要到下一次重启才生效。

## 用 KMS 保护已存储的 MCP 凭据

LiteLLM 写入数据库的每一条 MCP 凭据都用一个由 `LITELLM_SALT_KEY` 派生的密钥加密。这涵盖服务器凭据（如 `auth_value` 与 OAuth 客户端机密）、BYOK 密钥、按用户配置的环境变量，以及按用户存储的 OAuth 令牌。LiteLLM 不会把每条凭据单独发给 KMS。要让这些凭据纳入 KMS 密钥的保护，请用[启动时解密（v2）](#启动时解密v2)加密 salt key。

```bash
export USE_AWS_KMS="True"
export AWS_REGION_NAME="us-west-2"
export LITELLM_LICENSE="<your-license>"
export LITELLM_SECRET_AWS_KMS_LITELLM_SALT_KEY="AQICAHh..."
```

把环境里所有明文的 `LITELLM_SALT_KEY` 移除。此后，已存储的凭据只能在启动时能调用 `kms:Decrypt` 的代理里解密。没有 AWS 凭据的代理无法启动，而没有 salt key，数据库的副本也读不出来。

对已有部署，请加密你正在使用的那个 salt key。LiteLLM 无法用新的 salt key 重新加密已存储的凭据，因此改动它的值会让所有已存储凭据都读不出来。轮换或更换 KMS 密钥是安全的，因为变化的只是同一个 salt key 的密文。

定义在 `config.yaml` 里的 MCP 服务器永远不会写入数据库。请直接加密它们的令牌，并用 `os.environ/` 引用。

```yaml
mcp_servers:
  github:
    url: https://api.githubcopilot.com/mcp
    transport: "http"
    auth_type: "bearer_token"
    auth_value: os.environ/GITHUB_MCP_TOKEN
```

```bash
export LITELLM_SECRET_AWS_KMS_GITHUB_MCP_TOKEN="AQICAHh..."
```

## 托管密钥（v1）

把加密后的值存进环境变量，并列在 `hosted_keys` 里。LiteLLM 解析 `os.environ/` 引用时会用 KMS 解密它。

```bash
export LITELLM_MASTER_KEY="djZ9xjVaZ..." # 👈 ENCRYPTED KEY
export AWS_REGION_NAME="us-west-2"
```

```yaml
general_settings:
  key_management_system: "aws_kms"
  key_management_settings:
    hosted_keys: ["LITELLM_MASTER_KEY"] # 👈 WHICH KEYS ARE STORED ON KMS
```

v1 不会解密 LiteLLM 直接从环境读取的值，例如 `LITELLM_SALT_KEY`。这类值请使用 v2。
