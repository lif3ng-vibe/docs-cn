---
description: 运行 LiteLLM 的 FIPS 镜像，其密码学运算使用通过 FIPS 140-3 验证的模块；了解它改变了什么，以及哪些内容不在覆盖范围内。
---

# FIPS 镜像

<SinceVersion v="1.113.4" />

LiteLLM 的 FIPS 镜像让 LiteLLM 的密码学运算运行在通过 FIPS 140-3 验证的模块中：Python 使用 OpenSSL FIPS provider，镜像还在 LiteLLM 的 Rust 层中编译了 AWS-LC FIPS 模块。LiteLLM 本身并未通过 FIPS 140-3 认证。本页介绍如何运行 FIPS 镜像、它会改变什么，以及哪些部署方式和操作不在覆盖范围内。

:::warning[仅限新部署]
使用新数据库启动 FIPS 镜像。不支持在 FIPS 镜像与标准镜像之间迁移现有部署：一方存储的密码、加密密文和令牌另一方无法读取，也没有任何机制会迁移它们。
:::

## 运行 FIPS 镜像

向[企业版支持团队](../enterprise/support.md)申请 FIPS 镜像的访问权限，然后从[私有容器仓库](https://docs.litellm.ai/docs/enterprise/private_registry)拉取 `litellm/enterprise/litellm-fips`。没有任何设置可以开关镜像的 FIPS 模块。在配置文件被读取之前发起的 AWS 请求——例如从 S3 获取配置、KMS 解密、配置加载期间读取 AWS Secrets Manager，以及 RDS IAM 登录令牌——同样在 FIPS 模块内签名。当 Helm 或 Terraform 把组件分开部署时，每个组件都要运行 FIPS 镜像并使用相同的 `LITELLM_SALT_KEY`，因为运行标准镜像的组件会为存储的密文派生出不同的密钥。标准镜像和 `pip install` 不使用 FIPS 模块。

镜像需要一个 salt key 和一个主密钥，两者都至少 14 字节：

```shell
export LITELLM_SALT_KEY="sk-$(openssl rand -hex 32)"
export LITELLM_MASTER_KEY="sk-$(openssl rand -hex 32)"
```

FIPS 镜像的加密密钥从 `LITELLM_SALT_KEY` 派生，绝不从主密钥派生，因此要保持 salt key 稳定并做好备份。主密钥用于签名管理界面（Admin UI）的登录 cookie、邀请链接发放的引导令牌以及其他 HS256 令牌。主密钥过短时这些都会失败，代理会记录一条错误，要求提供至少 112 位的 HMAC 密钥。

## 启动检查

FIPS 镜像会在启动时检查密码学环境。出现下表中的情况时，它会拒绝启动，并报错说明需要修复什么：

| 检查项 | 拒绝启动的条件 |
|---|---|
| Python 的 OpenSSL | 未通过 `default_properties = fips=yes` 启用 FIPS provider |
| `cryptography` 库 | 未在使用可正常工作的 FIPS provider |
| `LITELLM_SALT_KEY` | 未设置，或长度不足 14 字节 |

如果 OpenSSL 根本无法加载 FIPS provider，Python 会在这些检查运行之前抛出 `ssl.SSLError` 而失败。

启动检查不校验主密钥的长度。

## FIPS 镜像改变了什么

| 领域 | 在 FIPS 镜像中的行为 |
|---|---|
| 管理界面密码 | 使用 PBKDF2 哈希。登录校验逐个进行，因此登录突发时会排队 |
| 存储的密钥 | 无论 `encryption_algorithm` 如何设置，都使用 AES-256-GCM 加密，密钥由 `LITELLM_SALT_KEY` 经 KBKDF 派生 |
| MCP 会话 | 密钥由 `LITELLM_SALT_KEY` 经 KBKDF 派生，并以主密钥作为上下文，因此轮换任一密钥都会使已开启的 MCP 会话失效 |
| MCP OAuth bridge | 密钥由 `LITELLM_SALT_KEY` 经 KBKDF 派生。`dcr_bridge: true` 的授权使用 FIPS provider 的 AES-256-GCM 封存 |
| 会话与 MCP 状态令牌 | `litellm_login_` 会话令牌、Control Plane SSO 返回 cookie 以及 MCP 状态令牌（`tools/list` 分页游标和交互令牌）使用 `LITELLM_SALT_KEY` 经 KBKDF 派生的密钥，以 FIPS provider 的 AES-256-GCM 封存 |
| HS256 令牌 | 使用 FIPS provider 的 HMAC 签名 |
| AWS Signature Version 4 | 在 FIPS 模块内签名，由 LiteLLM 的 Rust 签名器和 botocore 完成。botocore 要求 AWS secret access key 至少 10 个字符，否则报错说明该要求 |
| Python 发起的出站 TLS | TLS 1.2 或更新版本，禁用 RSA 密钥交换和 ChaCha20。如果 `SSL_SECURITY_LEVEL` 没有留下任何 TLS 1.2 密码套件，则只提供 TLS 1.3，只支持 TLS 1.2 的服务器会连接失败 |
| Rust 层的 TLS | 在 AWS-LC FIPS 模块中运行，忽略 `SSL_ECDH_CURVE=X25519` 和 ChaCha20 密码套件 |
| JWT 认证 | 拒绝低于 2048 位或位数为奇数的 RSA 密钥 |
| UI 插件会话声明 | 使用 KBKDF 派生的密钥加密，参见 [UI 插件密钥](https://docs.litellm.ai/docs/proxy/fips_image#ui-plugin-keys) |

### UI 插件密钥

在 FIPS 镜像中，代理使用 FIPS 模块中的 KBKDF 派生每个 [UI 插件](./plugins.md)的会话声明密钥，而不是使用插件页面上的 `HMAC-SHA256(LITELLM_SALT_KEY, plugin_name)` 密钥。在代理主机上用以下命令计算插件的密钥（把 `my-plugin` 替换为插件名称），并把结果作为 `PLUGIN_AUTH_KEY` 提供给插件：

```bash
python -c 'import base64,os; from cryptography.hazmat.primitives import hashes; from cryptography.hazmat.primitives.kdf.kbkdf import KBKDFHMAC, CounterLocation, Mode; \
print(base64.urlsafe_b64encode(KBKDFHMAC(hashes.SHA256(), Mode.CounterMode, 32, 4, 4, CounterLocation.BeforeFixed, b"litellm-plugin:session-claim:", b"my-plugin", None).derive(os.environ["LITELLM_SALT_KEY"].encode())).decode())'
```

插件解密其声明的方式与标准镜像相同。

## FIPS 镜像不支持的环境

### PostgreSQL 登录

FIPS 镜像不支持 SCRAM-SHA-256 或 MD5 的 Postgres 登录。SCRAM-SHA-256 是 Postgres 默认的密码认证方式，而 LiteLLM 用到的每个数据库客户端都在 FIPS 模块之外计算这些哈希：Prisma 的引擎、LiteLLM 的 Rust 数据库连接池、用于启动时迁移步骤的 libpq，以及容器内的 PgBouncer。

唯一支持的登录方式是 TLS 上的 `password` 方法。客户端在由 FIPS 模块加密的 TLS 连接内发送密码，自身不计算任何密码哈希。在 `pg_hba.conf` 中，只允许 LiteLLM 的数据库用户通过 TLS 登录：

```text
hostssl  litellm  litellm_user  all  password
host     litellm  litellm_user  all  reject
```

`DATABASE_URL` 必须校验服务器证书，这样密码只会发往你的 Postgres 服务器。Prisma 将 `sslcert` 读取为签署服务器证书的 CA：

```bash
DATABASE_URL="postgresql://<user>:<password>@<host>:5432/<dbname>?sslmode=require&sslcert=/path/to/ca.pem&sslaccept=strict"
```

不支持 TLS 客户端证书（`pg_hba.conf` 中的 `cert` 搭配 `DATABASE_URL` 中的 `sslidentity`）。迁移锁通过 libpq 连接且不携带证书，因此代理会在启动时停止并报错 `connection requires a valid client certificate`。容器内的 PgBouncer（`LITELLM_PGBOUNCER_ENABLED`）同样不受支持，因为它使用 SCRAM-SHA-256 为 worker 登录。

### 加密的 Redis 客户端密钥

当 Redis 要求客户端证书，且 `ssl_keyfile` 是由 `ssl_password` 解锁的 PKCS#8 `ENCRYPTED PRIVATE KEY` 时，FIPS 镜像会在 FIPS 模块内解密该密钥。模块无法将其解密为已批准服务的密钥会被拒绝。这包括使用 `des-ede3-cbc` 或 `scrypt` 加密的密钥、PBKDF2 使用 `hmacWithSHA224` 的密钥，以及 PBKDF2 的 salt 不足 16 字节、迭代次数少于 1000 次、或 `ssl_password` 不足 14 字节的密钥。

OpenSSL 3.0 和 3.1 默认写入 8 字节 salt，因此请用 OpenSSL 3.2 或更新版本、以及至少 14 个字符的 `ssl_password` 重新加密这些密钥：

```bash
openssl pkcs8 -topk8 -v2 aes-256-cbc -v2prf hmacWithSHA256 -in client.key -out client-fips.key
```

密钥被拒绝时 LiteLLM 仍会启动，并记录 `Redis is not usable from the Rust stores, their state stays in memory` 以及原因。在你更换密钥之前，LiteLLM Rust 层中的存储（例如速率限制、花费计数器和路由器冷却）会把状态保存在各实例的内存中而不是 Redis，因此每个实例各自执行自己的限制。

## FIPS 模块之外的操作

以下操作在 FIPS 镜像中可以工作，但其密码学运算有一部分运行在通过 FIPS 140-3 验证的模块之外。如果你的策略要求所有密码学操作都使用该模块，请不要使用它们。

### AWS 签名

LiteLLM 在模块内签名 AWS Signature Version 4 请求，但有以下例外：

- **SigV4a**。对 S3 Multi-Region Access Point 的请求由 `awscrt` 签名。
- **Bedrock 知识库摄取与 Bedrock 实时**。它们用各自的代码签名，知识库摄取使用 `requests_aws4auth`。
- **`s3_v2` 上传**。`s3_v2` 日志回调在模块外计算每次上传的 `Content-MD5` 校验和。

### 来自 AWS 的 Google Cloud 凭据

当 `vertex_credentials` 包含 `credential_source` 为 AWS 的 Workload Identity Federation 凭据（`"type": "external_account"`）时，LiteLLM 会签名一个 AWS `GetCallerIdentity` 请求来获取 Google 访问令牌。在由 Python 层服务的路由上，Google 的 Python 认证库用 `hmac.new` 计算该签名的 HMAC，处于 FIPS provider 的 HMAC 服务之外。

要让 Vertex AI 登录保持在模块内，可以在 `vertex_credentials` 中使用服务账号密钥，或使用 `credential_source` 为保存非 AWS 身份提供方 OIDC 令牌的 `file` 或 `url` 的 Workload Identity Federation 凭据（可带或不带 `service_account_impersonation_url`）。这两种方式都不会签名 AWS 请求。
