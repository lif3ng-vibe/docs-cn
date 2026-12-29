---
title: "Google Cloud 上的 Claude（Anthropic 托管）配合 LiteLLM"
sidebar_label: "Google Cloud 上的 Claude（Anthropic 托管）"
description: "通过 LiteLLM Python SDK 或 AI 网关在 /chat/completions、/messages 与 /responses 上调用 Google Cloud 上 Anthropic 托管的 Claude（claude.googleapis.com），费用通过你的 Google Cloud 账户结算。"
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# Google Cloud 上的 Claude（Anthropic 托管）

<SinceVersion v="1.116.0" />

[Claude on Google Cloud, Anthropic managed](https://platform.claude.com/docs/en/build-with-claude/claude-models-on-google-cloud/anthropic-managed) 是由 Anthropic 运营、通过 Google Cloud 计费的 Claude API。请求发往 `claude.googleapis.com`，并使用 Google 凭据完成身份验证。请求体、流式行为与模型名称都和 Claude API 一致，LiteLLM 按 Claude API 的价格追踪它的花费。

该产品与 [Claude on Vertex AI](./vertex_partner.md) 不同，后者由 Google 在 `aiplatform.googleapis.com` 上运营。Anthropic 托管的产品使用 `anthropic_google_cloud/` 前缀，Google 托管的则使用 `vertex_ai/`。

| 属性 | 详情 |
|---|---|
| 提供商路由 | `anthropic_google_cloud/` |
| 支持的端点 | `/chat/completions`、`/messages`、`/responses` |
| 身份验证 | Google Cloud 凭据（服务账号密钥或应用默认凭据） |
| 成本追踪 | 支持，按 Claude API 价格计 |

## 前置条件

1. 在你的 Google Cloud 项目中，于 Google Cloud Marketplace 订阅 **Claude Models on Google Cloud (Anthropic managed)**，在每个调用该 API 的项目上启用 `claude.googleapis.com` 与 `anthropic-managed-claude.cloudpartnerservices.goog` 服务，并从控制台激活 Anthropic 组织。Anthropic 的[设置指南](https://platform.claude.com/docs/en/build-with-claude/claude-models-on-google-cloud/anthropic-managed)逐步演示了每个环节。
2. 为运行 LiteLLM 的身份授予项目上的 `roles/claude.user` 角色。
3. 在 Claude 控制台的 **Settings > Workspaces** 下复制你的工作区 ID。它以 `wrkspc_` 开头。

## 参数

| 参数 | 环境变量 | 说明 |
|---|---|---|
| `vertex_credentials` | `GOOGLE_APPLICATION_CREDENTIALS` | 服务账号密钥文件的路径，或密钥本身的 JSON。两者都未设置时使用应用默认凭据。 |
| `vertex_project` | `ANTHROPIC_GOOGLE_CLOUD_PROJECT` | Google Cloud 项目 ID。默认取凭据所属的项目。使用应用默认凭据时，若设置了 Google 的 `GOOGLE_CLOUD_PROJECT`，则优先使用它。 |
| `workspace_id` | `ANTHROPIC_GOOGLE_CLOUD_WORKSPACE_ID` | Claude 工作区 ID。除非设置了 `api_base`，否则必填。 |
| `api_base` | `ANTHROPIC_GOOGLE_CLOUD_BASE_URL` | 完整的 `.../invoke` 基础 URL。会覆盖 LiteLLM 由项目和工作区拼出的 URL。该环境变量只对既未设置 `vertex_project` 也未设置 `workspace_id` 的部署生效。 |
| `api_key` | | 一个现成的 Google 访问令牌。LiteLLM 会原样发送它，因此令牌过期后即告失效。使用它时请同时设置 `vertex_project`、`ANTHROPIC_GOOGLE_CLOUD_PROJECT` 或 `api_base` 之一。若三者都缺省，LiteLLM 会加载应用默认凭据来查找项目，因此在 Google Cloud 虚拟机上，请求会发往该虚拟机所属的项目。 |

该路由不读取 `VERTEXAI_PROJECT`、`VERTEXAI_LOCATION` 或 `VERTEXAI_CREDENTIALS`，它们只被 `vertex_ai/` 路由使用。

LiteLLM 会为每个部署铸造并刷新 Google 访问令牌，因此长期运行的网关不会发出过期的令牌。

## 用法

<Tabs>
<TabItem value="sdk" label="SDK">

```python
import os
import litellm

os.environ["GOOGLE_APPLICATION_CREDENTIALS"] = "/path/to/service-account.json"
os.environ["ANTHROPIC_GOOGLE_CLOUD_PROJECT"] = "my-gcp-project"
os.environ["ANTHROPIC_GOOGLE_CLOUD_WORKSPACE_ID"] = "wrkspc_01..."

response = litellm.completion(
    model="anthropic_google_cloud/{{anthropic_large}}",
    messages=[{"role": "user", "content": "Write a haiku about the sea."}],
)
print(response.choices[0].message.content)
```

</TabItem>
<TabItem value="ai-gateway" label="AI 网关">

**1. 添加到 config.yaml**

```yaml
model_list:
  - model_name: claude-opus-gcp
    litellm_params:
      model: anthropic_google_cloud/{{anthropic_large}}
      vertex_credentials: os.environ/GOOGLE_APPLICATION_CREDENTIALS
      vertex_project: my-gcp-project
      workspace_id: os.environ/ANTHROPIC_GOOGLE_CLOUD_WORKSPACE_ID
```

**2. 启动 LiteLLM AI 网关**

```shell
litellm --config /path/to/config.yaml
```

**3. 在三个端点中的任意一个上调用**

```bash
curl http://0.0.0.0:4000/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -d '{
    "model": "claude-opus-gcp",
    "messages": [{"role": "user", "content": "Write a haiku about the sea."}]
  }'
```

```bash
curl http://0.0.0.0:4000/v1/messages \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -d '{
    "model": "claude-opus-gcp",
    "max_tokens": 1024,
    "messages": [{"role": "user", "content": "Write a haiku about the sea."}]
  }'
```

```bash
curl http://0.0.0.0:4000/v1/responses \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -d '{
    "model": "claude-opus-gcp",
    "input": "Write a haiku about the sea."
  }'
```

</TabItem>
</Tabs>

流式、工具调用与提示词缓存的用法和 [Anthropic 提供商](./anthropic.md)相同。`/v1/messages/count_tokens` 与 SDK 的 `litellm.acount_tokens` 会返回 Google 计数端点给出的精确数值，并使用与该请求相同的凭据调用。

[advisor 工具](../completion/anthropic_advisor_tool.md)会原样发给 Google，由 Google 运行。对 [Anthropic 列出的支持快速模式的模型](https://platform.claude.com/docs/en/build-with-claude/fast-mode)——Claude Opus 5.5、Claude Fable 5.2 与 Claude Mythos 5.2，LiteLLM 会把快速模式（`speed: "fast"`）发给 Google，并按 2 倍价格追踪成本。1.108.x LTS 系列没有捆绑 Claude Fable 5.2 与 Claude Mythos 5.2 的条目，它靠启动时下载的成本映射获得它们的价格与快速模式，因此设置了 `LITELLM_LOCAL_MODEL_COST_MAP=True` 的代理两者都没有。在其他模型上，设置了 `drop_params` 时 LiteLLM 会丢弃 `speed`，未设置时则返回 400。

## 仅美国推理

传入 `inference_geo: "us"` 可将推理保留在美国境内。LiteLLM 的成本追踪会应用 Claude API 对仅美国推理的 [1.1 倍价格](https://platform.claude.com/docs/en/about-claude/pricing)。只有 Claude 4.6 及之后的模型接受该参数；Claude Haiku 4.5 等更早的模型会返回 400。

```yaml
model_list:
  - model_name: claude-opus-gcp-us
    litellm_params:
      model: anthropic_google_cloud/{{anthropic_large}}
      vertex_project: my-gcp-project
      workspace_id: os.environ/ANTHROPIC_GOOGLE_CLOUD_WORKSPACE_ID
      inference_geo: us
```

## 错误

| 状态码 | 含义 |
|---|---|
| 400 `too many total text bytes` | 请求的文本超过 32 MB。 |
| 401 | 未设置工作区，或 `vertex_project`、`ANTHROPIC_GOOGLE_CLOUD_PROJECT` 与凭据中都没有项目，LiteLLM 在调用 Google 之前就直接返回。令牌无效或过期（例如使用超过一小时的 `api_key`）时，Google 也会返回 401 `UNAUTHENTICATED`。 |
| 403 `has not been used in project ... or it is disabled` | LiteLLM 所调用项目（报错信息中会点名）未启用 `claude.googleapis.com` API。检查 `vertex_project`、`api_base` 及其环境变量是否指向已订阅的项目。 |
| 403，其他消息 | 该身份在项目上缺少 `roles/claude.user` 角色。 |
| 404 `not_found_error` | 你的 Anthropic 组织无法使用该模型。 |
