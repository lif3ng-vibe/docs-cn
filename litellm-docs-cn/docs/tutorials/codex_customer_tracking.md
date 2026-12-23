import Image from '@theme/IdealImage';

# Codex CLI - 细粒度成本追踪

通过 LiteLLM 代理按客户或标签追踪 Codex CLI 的用量。这可以为计费、预算与分析提供细粒度的成本归集。

## 工作原理

Codex 从 `~/.codex/config.toml` 读取配置。`[model_providers.<id>]` 配置块接受 `http_headers`（静态值）和 `env_http_headers`（在 Codex 启动时从环境变量读取的值），Codex 会把两者附加到它发往 `base_url` 的每个请求上。这相当于 Codex 版的 Claude Code `ANTHROPIC_CUSTOM_HEADERS`：把一个 LiteLLM 追踪请求头放进去，每个 `/v1/responses` 调用都会带着该客户或这些标签落入花费日志。

## 为什么要设置客户请求头

Codex 没有任何设置能把终端用户写进请求体，所以不带请求头时，其花费只会归到虚拟密钥（virtual key）名下，仅此而已。在 `config.toml` 里加一个请求头，就能让每个请求都带上终端用户，随之客户级预算、Logs 页面的 End User 筛选器以及 `/customer/info` 全部可用。请求头的检查优先于任何请求体字段，因此你在这里设置的值始终生效。

## 方式 1：按客户追踪

用这种方式把成本归集到特定客户或终端用户名下。`x-litellm-customer-id` 和 `x-litellm-end-user-id` 都会作为该花费记录的终端用户落地。

```toml
model = "gpt-5.3-codex"
model_provider = "litellm"

[model_providers.litellm]
name = "LiteLLM"
base_url = "http://localhost:4000/v1"
env_key = "LITELLM_API_KEY"
wire_api = "responses"
http_headers = { "x-litellm-end-user-id" = "alice" }
```

## 方式 2：按标签追踪

用这种方式把成本归集到项目、成本中心或环境名下。传入以逗号分隔的标签，可以单独使用，也可以在同一提供商配置块中与客户请求头并用。

```toml
[model_providers.litellm]
http_headers = { "x-litellm-customer-id" = "carol", "x-litellm-tags" = "project:onboarding,team:platform" }
```

## 方式 3：从环境变量读取每位开发者的取值

一份共享的 `config.toml` 无法硬编码每位开发者的 ID。`env_http_headers` 改为指定一个环境变量，因此文件在各台机器上保持一致，每位开发者只需在启动 Codex 前执行 `export LITELLM_END_USER_ID=alice`。当该变量未设置或为空时，Codex 会省略这个请求头。

```toml
[model_providers.litellm]
env_http_headers = { "x-litellm-end-user-id" = "LITELLM_END_USER_ID" }
```

## 方式 4：自定义请求头名称

如果你的开发者已经携带了身份请求头，只需在代理 `config.yaml` 的 `general_settings` 下用 `user_header_name` 指定它，LiteLLM 也会把该请求头读作客户 ID。[客户 ID 优先级表](https://docs.litellm.ai/docs/proxy/customers#1-携带客户-id-发起-llm-api-调用)提到 `user_header_mappings` 是声明这类请求头的更新方式。

```yaml
general_settings:
  user_header_name: x-okta-user
```

```toml
[model_providers.litellm]
env_http_headers = { "x-okta-user" = "CODEX_OKTA_USER" }
```

## 快速上手

### 1. 配置并运行 Codex

把方式 1 中的提供商配置块加入 `~/.codex/config.toml`，然后导出你的 LiteLLM 密钥并启动 Codex。

```bash
export LITELLM_API_KEY=sk-<your-api-key>
codex
```

此后所有请求都会记录在终端用户 `alice` 名下。Codex 的每一轮会发起两次 `/v1/responses` 调用，且都会被归集，所以一轮会显示为两条花费记录。

### 2. 在 LiteLLM UI 中查看用量

打开 LiteLLM UI 中的 **Logs** 标签页（`http://localhost:4000/ui/?page=logs`）。End User 列会在每条 Codex 记录上显示该请求头的值，Tags 列则把你的 `x-litellm-tags` 条目与 LiteLLM 自行添加的 `User-Agent: codex-tui` 标签并列显示。

<Image img={require('../../img/codex_customer_tracking_logs.png')} />

打开 **Filters** 并选择一个终端用户，即可只看该开发者的请求。点击某个请求可以查看详情，包括模型、`aresponses` 调用类型和成本。

### 3. 查询每位客户的花费

同样的记录也可以通过 API 获取。[`/customer/info?end_user_id=alice`](https://docs.litellm.ai/docs/proxy/customers#2-查询客户花费) 返回该客户的累计花费；企业版的 [`/global/spend/report`](../proxy/cost_tracking.md#企业版生成花费报告) 端点配合 `group_by=customer` 可以按客户和日期拆分花费。

## 支持的请求头

| 请求头 | 说明 |
|--------|-------------|
| `x-litellm-customer-id` | 按客户/终端用户 ID 追踪 |
| `x-litellm-end-user-id` | 备选的客户 ID 请求头 |
| `x-litellm-tags` | 用于成本归集的逗号分隔标签 |
| 由 `user_header_name` 指定的请求头 | 在代理上配置的自定义客户 ID 请求头 |

## 相关文档

- [Claude Code - 细粒度成本追踪](./claude_code_customer_tracking.md)
- [将 Codex CLI 接入 LiteLLM](../proxy/client_setup/codex_cli.md)
- [客户预算](../proxy/customers.md)
- [标签预算](../proxy/tag_budgets.md)
- [追踪编程工具的用量](./cost_tracking_coding.md)
