# Claude Code - 细粒度成本追踪

通过[客户管理](../proxy/customers.md)按客户组织与成员追踪 Claude Code 的花费。添加标签即可按项目或环境归集成本。

<SinceVersion v="1.111.0" />

## 设置客户追踪

先准备一个 v1.111 或更高版本的网关、已完成迁移的 PostgreSQL，以及一个能调用你所配置 Claude 模型的应用密钥。沿用你现有的 `LITELLM_BASE_URL` 与 `LITELLM_API_KEY` 环境变量值。网关 URL 保持在根路径，不带 `/v1`。

按每行一个请求头的方式设置 `ANTHROPIC_CUSTOM_HEADERS`：

```bash
export ANTHROPIC_BASE_URL="$LITELLM_BASE_URL"
export ANTHROPIC_API_KEY="$LITELLM_API_KEY"
export ANTHROPIC_CUSTOM_HEADERS="x-litellm-customer-org-alias: Acme
x-litellm-customer-member-id: acme-alice"
claude
```

把 `Acme` 与 `acme-alice` 替换为你客户的组织别名和稳定的成员 ID。成员 ID 要在整个网关范围内唯一。LiteLLM 会把新身份注册到默认团队下，并受[容量限制](../proxy/customers.md#开始之前)约束。如果从第一个请求起就需要客户上限，请[先创建预算](../proxy/customer_management/track-customer-spend.md#2-import-a-customer)。

在 Claude Code 里发一条提示词。然后打开 **客户管理 → 客户 → Acme**，选择一个包含该请求的日期范围，查看该成员的花费、请求数与 Token 数。后台记账需要一点时间。想查看解析出的客户与成本，参见[请求详情](../proxy/customer_management/track-customer-spend.md#7-debug-a-request-in-spend-logs)在日志中核对。

## 添加项目或环境标签

在同一个变量里追加 `x-litellm-tags`。保留那两个客户请求头，可以同时把请求归到某个客户名下：

```bash
export ANTHROPIC_CUSTOM_HEADERS="x-litellm-customer-org-alias: Acme
x-litellm-customer-member-id: acme-alice
x-litellm-tags: project:support,env:prod"
```

你也可以只发标签请求头。标签的花费限额参见[标签预算](../proxy/tag_budgets.md)。

## 旧版终端用户追踪

下面的示例仍然可用，适用于扁平的 `/customer/*` API 与 **End User** 日志字段。要做客户管理，请使用上面的配置。以下截图展示的是旧版追踪流程。

### 工作原理

Claude Code 支持通过 `ANTHROPIC_CUSTOM_HEADERS` 使用自定义请求头。LiteLLM 会自动按这些特定请求头追踪请求，完成成本归集。

### 为什么要设置客户请求头

不设置也能用：Claude Code 自身就会触达客户追踪。它会在 `metadata.user_id` 里发送一个每次会话的 JSON 串，LiteLLM 把它读作客户 ID，因此每个会话都会以一个独立客户出现，并继承你所配置的默认客户预算。设置 `x-litellm-customer-id` 可以覆盖这一行为，因为请求头的检查先于任何请求体字段。如果你宁愿这些流量完全不挂任何客户，参见[限制哪些 ID 成为客户](../proxy/legacy_end_users.md#限制哪些-id-成为客户)。

### 追踪选项

选择你想用的成本归集方式：

| 追踪维度 | 请求头 | 适用场景 |
|----------|--------|----------|
| 客户 | `x-litellm-customer-id` | 向客户计费、按用户设预算 |
| 标签 | `x-litellm-tags` | 项目追踪、成本中心、环境区分 |

### 环境变量

| 变量 | 说明 | 示例 |
|----------|-------------|---------|
| `ANTHROPIC_BASE_URL` | LiteLLM 代理 URL | `http://localhost:4000` |
| `ANTHROPIC_API_KEY` | LiteLLM API 密钥 | `sk-<your-api-key>` |
| `ANTHROPIC_CUSTOM_HEADERS` | 自定义请求头（`header-name: value` 格式） | 见下方示例 |

### 方式 1：按客户追踪

用于把成本归集到特定客户或终端用户。

```bash
export ANTHROPIC_BASE_URL=http://localhost:4000
export ANTHROPIC_API_KEY=sk-<your-api-key>
export ANTHROPIC_CUSTOM_HEADERS="x-litellm-customer-id: claude-ishaan-local"
```

### 方式 2：按标签追踪

用于把成本归集到项目、成本中心或环境。标签以逗号分隔传递。

```bash
export ANTHROPIC_BASE_URL=http://localhost:4000
export ANTHROPIC_API_KEY=sk-<your-api-key>
export ANTHROPIC_CUSTOM_HEADERS="x-litellm-tags: project:acme,env:prod,team:backend"
```


### 快速上手

#### 1. 设置环境变量

```bash
export ANTHROPIC_BASE_URL=http://localhost:4000
export ANTHROPIC_API_KEY=sk-<your-api-key>
export ANTHROPIC_CUSTOM_HEADERS="x-litellm-customer-id: claude-ishaan-local"
```

#### 2. 使用 Claude Code

```bash
claude
```

现在所有请求都会被记录到客户 ID `claude-ishaan-local` 名下。

![](https://colony-recorder.s3.amazonaws.com/files/2026-01-16/8f45872e-2d00-4d01-bf3d-4d6ae11d1396/ascreenshot_d2a745b8da4f4a56aaf2cac02871ef53_text_export.jpeg)

![](https://colony-recorder.s3.amazonaws.com/files/2026-01-16/dd41eae3-2592-4bc9-a8d2-d6d02614cd2d/ascreenshot_43ec9ee48ad946cca49732f007e786fc_text_export.jpeg)

![](https://colony-recorder.s3.amazonaws.com/files/2026-01-16/0c30309e-7117-4999-a3df-d22a2d5629c1/ascreenshot_d76a48c53b9a4fad8f6727baf4aa6a9c_text_export.jpeg)

#### 3. 在 LiteLLM UI 中查看用量

进入 LiteLLM UI 的 **Logs** 标签页。

![](https://colony-recorder.s3.amazonaws.com/files/2026-01-16/ff774392-69f5-483e-83e2-fb749c94ee90/ascreenshot_d264fc04c9ee47edb047f61b6eb8c4d7_text_export.jpeg)

点击某个请求查看详情。

![](https://colony-recorder.s3.amazonaws.com/files/2026-01-16/5f71589b-5fdd-4759-9b6e-e6874be0eb21/ascreenshot_92dd86dadccb4764b1169c29c10dfe65_text_export.jpeg)

按客户 ID 过滤，即可看到该客户的所有请求。

![](https://colony-recorder.s3.amazonaws.com/files/2026-01-16/dd1c8aba-e75b-4714-9eee-c785e9db99af/ascreenshot_36aaec0fe12f4189b64f704a551e6729_text_export.jpeg)

### 支持的请求头

| 请求头 | 说明 |
|--------|-------------|
| `x-litellm-customer-id` | 按客户/终端用户 ID 追踪 |
| `x-litellm-end-user-id` | 备选的客户 ID 请求头 |
| `x-litellm-tags` | 用于成本归集的逗号分隔标签 |

### 相关文档

- [Claude Code 快速上手](./claude_responses_api.md)
- [Codex CLI - 细粒度成本追踪](./codex_customer_tracking.md)
- [旧版客户预算](../proxy/legacy_end_users.md)
- [标签预算](../proxy/tag_budgets.md)
- [追踪编程工具的用量](./cost_tracking_coding.md)
