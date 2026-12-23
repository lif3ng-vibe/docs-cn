import Image from '@theme/IdealImage';
import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# 用 Claude 订阅（Pro、Max、Team、Enterprise）使用 Claude Code

<div style={{ textAlign: 'center' }}>
<Image img={require('../../img/claude_code_max.png')} style={{ width: '100%', maxWidth: '800px', height: 'auto' }} />

把以 Claude Pro、Max、Team 或 Enterprise 订阅登录的 Claude Code 流量接入 LiteLLM AI 网关。
</div>

**为什么选 Claude 订阅而不是直接用 API**？
- **成本更低**：对 Claude Code 重度用户来说，Claude 订阅比按 Token 计费的 API 定价更便宜

**为什么要经由 LiteLLM 路由**？
- **花费归属**：按用户、团队或密钥追踪花费
- **预算与速率限制**：设置消费上限和请求数限制
- **防护栏**：对所有请求应用内容过滤与安全控制



## 快速上手视频

观看用 LiteLLM 网关配置 Claude Code 的端到端完整演练：

<iframe width="840" height="500" src="https://www.loom.com/embed/2d069b9e3bcc4cecaa5eb27a72ba7b3c" frameBorder="0" allowFullScreen></iframe>

## 前置要求

- 已安装 [Claude Code](https://code.claude.com/docs/en/overview)
- 一份 Claude Pro、Max、Team 或 Enterprise 订阅（Team 与 Enterprise 成员用管理员邀请的那个 Claude 账号登录）
- LiteLLM 网关 v1.81.14 或更高版本
- 一个供代理使用的 PostgreSQL 数据库，仪表板需要它来管理虚拟密钥与日志

## 第 1 步：配置 LiteLLM 代理

创建一个把所有 Claude 模型路由到 Anthropic 的 `config.yaml`：

```yaml showLineNumbers title="config.yaml"
model_list:
  - model_name: "anthropic/*"
    litellm_params:
      model: "anthropic/*"

general_settings:
  master_key: os.environ/LITELLM_MASTER_KEY
  database_url: os.environ/DATABASE_URL
```

Claude Code 会请求 `{{anthropic}}` 这类 Claude 模型 id，具体是哪个模型取决于你的套餐以及你在 `/model` 中的选择。`anthropic/*` 通配能路由 Claude Code 请求的任何 Claude 模型，因此无需为每个模型单独配置 `model_name`。下文的仪表板操作步骤需要 `database_url`。

:::info[无需任何请求头转发设置]

从 v1.81.14 起，LiteLLM 无需 `forward_client_headers_to_llm_api` 就会把客户端的 `Authorization: Bearer sk-ant-oat...` 订阅令牌转发给 `anthropic/` 部署。该令牌优先于部署上配置的任何 `api_key`，并且 LiteLLM 会自动补上 Anthropic 为 OAuth 要求的 `anthropic-beta: oauth-2025-04-20` 请求头。只有当你还想转发其他客户端请求头时，才需要打开 `forward_client_headers_to_llm_api`。

没有配置 `api_key` 的部署只服务于订阅用户：不带订阅令牌到达的请求会以 `401 Missing Anthropic API Key` 失败。如果你配置了 `api_key`，不带令牌的请求会回退到它，并计入这把 API 密钥。

:::

## 第 2 步：启动 LiteLLM 代理

```bash showLineNumbers title="Start LiteLLM Proxy"
export LITELLM_MASTER_KEY="sk-<a-long-random-key>"
export DATABASE_URL="postgresql://<user>:<password>@<host>:5432/<database>"
litellm --config /path/to/config.yaml

# RUNNING on http://0.0.0.0:4000
```

## 操作演练

以下截图来自 LiteLLM v1.104.2 与 Claude Code v2.1.296。

### 第 1 部分：在 LiteLLM 中创建虚拟密钥

在 LiteLLM 仪表板中创建一把供 Claude Code 使用的虚拟密钥（virtual key）。

#### 1.1 打开 Virtual Keys 页面

在浏览器打开 `http://localhost:4000/ui`，用用户名 `admin`、主密钥作为密码登录，然后进入 **Virtual Keys**。

<Image img={require('../../img/claude_code_max/virtual-keys-page.png')} style={{ width: '800px', height: 'auto' }} />

#### 1.2 点击 “Create New Key”

点击 **+ Create New Key**。**Owned By** 保持为 **You**，并填写一个 **Key Name**，例如 `claude-code-test`。

<Image img={require('../../img/claude_code_max/create-key-modal.png')} style={{ width: '800px', height: 'auto' }} />

#### 1.3 选择模型

打开 **Models** 并选择 **All anthropic models**。它与配置中的 `anthropic/*` 通配对应，因此这把密钥可以调用所有 Claude 模型，此外一概不行。如果 **Models** 留空，密钥反而可以调用代理上的所有模型。

<Image img={require('../../img/claude_code_max/models-dropdown.png')} style={{ width: '800px', height: 'auto' }} />

<Image img={require('../../img/claude_code_max/models-selected.png')} style={{ width: '800px', height: 'auto' }} />

#### 1.4 创建密钥

滚动到表单底部并点击 **Create Key**。从 **Save your Key** 对话框中复制虚拟密钥，因为仪表板只显示这一次。

<Image img={require('../../img/claude_code_max/key-created.png')} style={{ width: '800px', height: 'auto' }} />

---

### 第 2 部分：用订阅登录 Claude Code（客户端侧）

把 Claude Code 指向 LiteLLM 网关，并用你的 Claude 订阅登录。

#### 2.1 设置环境变量

配置 Claude Code 使用 LiteLLM 网关和你的虚拟密钥：

```bash showLineNumbers title="Configure Claude Code Environment Variables"
export ANTHROPIC_BASE_URL=http://localhost:4000
export ANTHROPIC_CUSTOM_HEADERS="x-litellm-api-key: Bearer sk-<your-virtual-key>"
```

#### 环境变量说明

| 变量 | 说明 |
|----------|-------------|
| `ANTHROPIC_BASE_URL` | 把 Claude Code 指向你的 LiteLLM 网关端点 |
| `ANTHROPIC_CUSTOM_HEADERS` | 用于 LiteLLM 认证的 `x-litellm-api-key` 请求头 |

你不需要设置 `ANTHROPIC_MODEL`。Claude Code 会使用套餐默认模型，`/model` 可以切换，而第 1 步中的通配两者都能路由。如果你确实要设置 `ANTHROPIC_MODEL`，请使用 `{{anthropic_large}}` 这类 Claude 模型 id，而不是自定义别名，因为 Claude Code 会对它不认识的模型名发出警告。

不要再设置 `ANTHROPIC_AUTH_TOKEN`、`ANTHROPIC_API_KEY` 或 `apiKeyHelper`。Claude Code 只要设置了其中任何一个就会用它代替订阅登录，请求便不再走订阅。

#### 2.2 启动 Claude Code

在项目文件夹中启动 Claude Code：

```bash showLineNumbers title="Launch Claude Code"
claude
```

首次运行时，Claude Code 会让你选择一种文本样式。选一个并按 Enter。

<Image img={require('../../img/claude_code_max/claude-code-theme.png')} style={{ width: '800px', height: 'auto' }} />

#### 2.3 选择登录方式

选择 **Claude account with subscription**（Pro、Max、Team 或 Enterprise）。

<Image img={require('../../img/claude_code_max/claude-code-login-method.png')} style={{ width: '800px', height: 'auto' }} />

#### 2.4 在浏览器中登录

Claude Code 会在浏览器中打开 claude.com。用带有订阅的 Claude 账号登录并批准访问请求。如果浏览器显示了一个验证码，请把它粘贴到 **Paste code here if prompted** 一行。如果浏览器没有自动打开，按 `c` 复制登录 URL 并自行打开。

<Image img={require('../../img/claude_code_max/claude-code-sign-in.png')} style={{ width: '800px', height: 'auto' }} />

#### 2.5 信任项目文件夹

登录后，按 Enter 走完剩余的设置界面。随后 Claude Code 会询问你是否信任当前文件夹；选择 **Yes, I trust this folder**。

<Image img={require('../../img/claude_code_max/claude-code-trust-folder.png')} style={{ width: '800px', height: 'auto' }} />

---

### 第 3 部分：通过 LiteLLM 使用 Claude Code

现在你可以正常使用 Claude Code，LiteLLM 会追踪每一个请求。

#### 3.1 在 Claude Code 中发起请求

像平常一样使用 Claude Code。界面顶部会显示模型与你的套餐，每个请求都经由 LiteLLM 网关。

<Image img={require('../../img/claude_code_max/claude-code-request.png')} style={{ width: '800px', height: 'auto' }} />

#### 3.2 在 LiteLLM 仪表板中查看日志

在仪表板中打开 **Logs**。一次 Claude Code 会话的请求会归并为一行，显示请求次数以及该会话的总成本和时长。

<Image img={require('../../img/claude_code_max/logs-page.png')} style={{ width: '800px', height: 'auto' }} />

#### 3.3 查看请求详情

点击该行打开会话。左侧列出会话中的每个请求，右侧显示选中的请求。

<Image img={require('../../img/claude_code_max/request-details.png')} style={{ width: '800px', height: 'auto' }} />

请求详情显示：
- **Key Alias**（Logs 页面上）：`claude-code-test`，即你创建的虚拟密钥
- **Model**：Claude Code 使用的 Claude 模型，例如 `anthropic/claude-opus-5-5`
- **Tokens**：输入、输出与提示词缓存 Token
- **Cost**：按 Anthropic API 牌价计算，见[花费归属与成本](#attribution-and-cost)
- **Tags**：Claude Code 的 `User-Agent`，例如 `claude-cli/2.1.296`
- **Status**：Success

---

## 工作原理

LiteLLM 网关处理两类认证：
1. **`x-litellm-api-key`**：向 LiteLLM 认证请求（用量统计、预算、速率限制）
2. **OAuth 令牌（经 `Authorization` 请求头）**：转发给 Anthropic API，用于 Claude 订阅认证

```mermaid
sequenceDiagram
    participant User as Claude Code User
    participant LiteLLM as LiteLLM AI Gateway
    participant Anthropic as Anthropic API

    User->>LiteLLM: Request with:<br/>- x-litellm-api-key (LiteLLM auth)<br/>- Authorization: Bearer {oauth_token}

    Note over LiteLLM: 1. Validate x-litellm-api-key<br/>2. Check budgets/rate limits<br/>3. Log request for tracking

    LiteLLM->>Anthropic: Forward request with:<br/>- Authorization: Bearer {oauth_token}<br/>(User's Claude subscription OAuth token)

    Note over Anthropic: Authenticate user via<br/>OAuth token from their plan

    Anthropic-->>LiteLLM: Response

    Note over LiteLLM: Log usage, tokens, cost

    LiteLLM-->>User: Response
```

### 请求头流程

| 请求头 | 用途 | 处理方 |
|--------|---------|------------|
| `x-litellm-api-key` | LiteLLM 网关认证、预算追踪、速率限制 | LiteLLM |
| `Authorization: Bearer {oauth_token}` | Claude 订阅认证 | Anthropic API |

### 完整请求流程示例

Claude Code 经由 LiteLLM 发起调用时，一个典型请求是这样的：

```bash showLineNumbers title="Example Request from Claude Code to LiteLLM"
curl -X POST "http://localhost:4000/v1/messages" \
  -H "x-litellm-api-key: Bearer sk-<your-virtual-key>" \
  -H "Authorization: Bearer sk-ant-oat01-..." \
  -H "Content-Type: application/json" \
  -d '{
    "model": "{{anthropic}}",
    "max_tokens": 1024,
    "messages": [{"role": "user", "content": "Hello, Claude!"}]
  }'
```

随后 LiteLLM：
1. 校验 `x-litellm-api-key` 以放行网关访问
2. 记录请求用于用量统计
3. 把请求转发给 Anthropic，携带 OAuth `Authorization` 请求头，替代任何已配置的 `x-api-key`

## 套餐、凭据与花费归属

### 支持的套餐

LiteLLM 不检查令牌来自哪个套餐。Pro、Max、Team 与 Enterprise 登录都会给 Claude Code 一枚 `sk-ant-oat` OAuth 令牌，LiteLLM 对它们的处理方式完全相同。套餐限制、用量上报与计费由 Anthropic 施加在登录的那个 Claude 账号上，而 Team 与 Enterprise 的管理控制（如席位分配、SSO、移除成员）仍在 Claude 的管理控制台里。想让成员挂在你的组织而不是个人账号下，请设置 Claude Code 的 `forceLoginOrgUUID` [设置项](https://code.claude.com/docs/en/authentication#restrict-login-to-your-organization)。

Anthropic 的 [Legal and compliance](https://code.claude.com/docs/en/legal-and-compliance) 页面限制代表其他用户使用订阅凭据。每位开发者都应使用自己的账号登录，LiteLLM 只在每个请求上原样透传该令牌；不要把订阅令牌塞进部署的 `api_key` 来共享。

### 哪些请求会使用订阅令牌

当模型是 `anthropic/` 部署时，令牌会在 `/v1/messages` 与 `/v1/chat/completions` 上转发。它绝不会发给其他提供商，包括 Bedrock 或 Vertex AI 上的 Claude——这些部署继续使用各自的凭据（自 v1.99.0 起）。`/v1/messages/count_tokens` 使用部署配置的密钥，而不是订阅令牌。当代理已配置 Anthropic 密钥时，`/anthropic` 透传路由不会使用订阅令牌，因此请像上文那样把 `ANTHROPIC_BASE_URL` 指向代理根路径，而不是 `/anthropic`。

### 凭据的存储、刷新与撤销

订阅凭据归 Claude Code 所有。它把登录状态保存在本地（macOS 钥匙串，或 Linux 与 Windows 上的 `~/.claude/.credentials.json`；设置了 `CLAUDE_CONFIG_DIR` 时则存放在其下），自行刷新令牌，`/logout` 则将其登出。LiteLLM 不保存任何东西：令牌只用于它随行的那个上游请求，不会跨请求缓存，也不会写入日志或花费日志（花费日志只记录是否用过一枚令牌，见[查看哪些请求按席位计费](#seeing-which-requests-were-billed-to-a-seat)）。不同用户的并发请求各自带着自己的令牌上行。

当令牌过期或被撤销时，Anthropic 会回答 `401 OAuth access token is invalid.`，LiteLLM 把它原样返回给 Claude Code；用户需要重新执行 `/login`。LiteLLM 无法撤销 Claude 登录。想在网关处切断某个用户，可以[封禁](/docs/proxy/virtual_keys)或删除他的虚拟密钥，这会阻止他的请求经由 LiteLLM；但在他本人或管理员移除之前，他的 Claude 登录仍然可以直接对 Anthropic 生效。

目前，一个用户的令牌过期或被撤销可能会阻塞同一模型上的所有其他人。LiteLLM 把上游 401 记为一次部署失败并让该部署进入冷却，冷却期间其他用户对该模型的请求都会以 `429 No deployments available for selected model` 失败，根本到不了 Anthropic。在服务订阅用户的代理上，请关闭冷却：

```yaml showLineNumbers title="config.yaml - Keep one user's 401 from blocking others"
router_settings:
  disable_cooldowns: true
```

### 花费归属与成本 {#attribution-and-cost}

花费会归属到 `x-litellm-api-key` 中的虚拟密钥及其所属用户与团队，因此按用户、按团队的报表、预算和速率限制照常生效。LiteLLM 看不到令牌属于哪个 Claude 账号或组织。成本按 Anthropic API 牌价计算，并计入密钥、用户与团队预算——即使 Anthropic 把用量记在订阅账上，所以这里的预算应视为以 API 等价金额表示的用量上限。

想区分订阅计费与密钥计费的请求，见[查看哪些请求按席位计费](#seeing-which-requests-were-billed-to-a-seat)。

## 高级配置

### 按模型转发请求头

不开启该设置，订阅令牌也会转发。如果你还想转发其他客户端请求头，可以只对特定模型启用请求头转发：

```yaml showLineNumbers title="config.yaml - Per-Model Header Forwarding"
model_list:
  - model_name: anthropic-claude
    litellm_params:
      model: anthropic/{{anthropic}}

  - model_name: {{anthropic_large}}
    litellm_params:
      model: anthropic/{{anthropic_large}}

general_settings:
  master_key: os.environ/LITELLM_MASTER_KEY

litellm_settings:
  model_group_settings:
    forward_client_headers_to_llm_api:
      - anthropic-claude
      - {{anthropic_large}}
```

### 预算控制

在使用 Claude 订阅的同时也可以设置按用户的预算（成本按 API 牌价追踪，见[花费归属与成本](#attribution-and-cost)）。在第 1 步的 `database_url` 就位后，创建带预算的虚拟密钥：

```bash showLineNumbers title="Create Virtual Key with Budget"
curl -X POST "http://localhost:4000/key/generate" \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "key_alias": "developer-1",
    "max_budget": 100.00,
    "budget_duration": "monthly"
  }'
```

### 查看哪些请求按席位计费 {#seeing-which-requests-were-billed-to-a-seat}

每条花费日志都会在 `metadata.used_client_oauth_token` 中记录上游调用用的是哪份凭据：请求带着开发者转发的 OAuth 令牌发往 Anthropic 时为 `true`（由订阅席位买单），带着部署配置的 `api_key` 发出时为 `false`。令牌本身绝不会写入日志。该字段需要 LiteLLM v1.105.0 或更高版本（最早出现于 `v1.105.0-rc.1`），更早版本写入的行没有该值，因此与下面任一过滤条件都不匹配。路由器发往 Bedrock 或 Vertex 部署的请求即使客户端带了 OAuth 令牌也读作 `false`，因为只有直连 Anthropic 的路径才会转发它。经 `/anthropic` 透传路由的请求不携带该字段。

两类行上的 `spend` 都保持为模型牌价，因此预算和速率限制在席位计费与密钥计费的流量上都照常工作。想知道真实的 API 账单金额，把席位计费的行扣掉即可。

在 `http://localhost:4000/ui/?page=logs` 的 Logs 页面上用 **Credential** 下拉框过滤（**Client OAuth token** 或 **Configured key**）；该行详情抽屉的 Request Details 下也显示同样的值。花费日志 API 上也有同样的过滤参数：

```bash showLineNumbers title="List Seat-Billed Requests"
curl "http://localhost:4000/spend/logs/ui?used_client_oauth_token=true" \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY"
```

传 `used_client_oauth_token=false` 则得到由配置密钥买单的请求。

## 故障排查

### OAuth 令牌未被转发

**症状**：来自 Anthropic API 的认证错误，或用量被记到配置的 API 密钥而不是订阅上

**解决**：确认你使用的 LiteLLM 是 v1.81.14 或更高版本、模型是 `anthropic/` 部署，并且 Claude Code 访问的是代理根路径（`/v1/messages`）而不是 `/anthropic`。在 Claude Code 中，`/status` 会显示当前登录；如果设置了 `ANTHROPIC_AUTH_TOKEN`、`ANTHROPIC_API_KEY` 或 `apiKeyHelper`，Claude Code 会改发它们而不是订阅令牌。出现 `401 OAuth access token is invalid.` 说明登录已过期或被撤销；请执行 `/login`。

### LiteLLM 认证失败

**症状**：来自 LiteLLM 网关的 401 错误

**解决**：自己发送同样的请求头，验证 `ANTHROPIC_CUSTOM_HEADERS` 中的 `x-litellm-api-key` 设置是否正确。返回 `200` 说明密钥可用；返回 `401` 且报 `Invalid proxy server token passed` 说明密钥错误或已被删除：

```bash showLineNumbers title="Verify the Virtual Key"
curl "http://localhost:4000/v1/models" \
  -H "x-litellm-api-key: Bearer sk-<your-virtual-key>"
```

### 找不到模型

**症状**：找不到模型的错误，或密钥无权访问该模型

**解决**：确认配置中含有第 1 步的 `anthropic/*` 通配（或为 Claude Code 会请求的每个模型配置了 `model_name`），并确认虚拟密钥的 **Models** 包含该模型；**All anthropic models** 覆盖所有 Claude 模型。如果设置了 `ANTHROPIC_MODEL`，它必须是代理上存在的模型。列出你的密钥可以调用的模型：

```bash showLineNumbers title="List Available Models"
curl "http://localhost:4000/v1/models" \
  -H "Authorization: Bearer sk-<your-virtual-key>"
```

## 相关文档

- [Forward Client Headers](/docs/proxy/forward_client_headers) - 请求头转发的详细配置
- [Claude Code 快速上手](/docs/tutorials/claude_responses_api) - 基础的 Claude Code + LiteLLM 配置
- [虚拟密钥](/docs/proxy/virtual_keys) - 创建与管理 API 密钥
- [预算与速率限制](https://docs.litellm.ai/docs/proxy/budgets) - 设置用量控制
