---
title: 通过管理 API 配置 LiteLLM
sidebar_label: 管理 API
toc_max_heading_level: 2
description: 通过 HTTP API 注册模型、创建团队和虚拟密钥、更新访问权限并吊销密钥，管理运行中的 LiteLLM 网关。
---

# 通过管理 API 配置 LiteLLM

{/* keep-version-note */}

使用管理 API（Management API）把内部门户或自动化服务接入运行中的 LiteLLM 网关。你的应用可以通过 HTTP 请求注册模型、授予团队访问权限、签发虚拟密钥（virtual key）以及吊销密钥。

[管理界面](./ui.md)（Admin UI）和 [Terraform provider](./terraform.md) 也通过 API 管理网关资源。当你的应用需要完成这类变更时，可以直接调用 API。安装 LiteLLM 并搭建其基础设施见[部署指南](../deploy.md)。

## API 能管理什么

| 任务 | API | 存储位置与归属 | 变更何时生效 |
| --- | --- | --- | --- |
| 新增、更新或移除数据库模型 | `POST /model/new`、`PATCH /model/{model_id}/update`、`POST /model/delete` | 数据库。需要 `STORE_MODEL_IN_DB=True`。 | 无需重启代理。请确认每个副本都已刷新其模型列表。 |
| 创建团队，或更新其模型访问权限和限额 | `POST /team/new`、`POST /team/update` | 数据库 | 无需重启代理。通过网关测试访问。 |
| 签发、更新或吊销虚拟密钥 | `POST /key/generate`、`POST /key/update`、`POST /key/delete` | 数据库 | 无需重启代理。在各副本间测试访问变更。 |
| 修改受支持的网关设置 | `POST /config/update` | YAML 之外的设置存入数据库。需要数据库配置存储。 | 网关会刷新其配置。请查看该设置的文档说明行为。 |
| 修改归 YAML 管的模型或设置 | 编辑对应的 `config.yaml` 条目 | 文件 | 文件变更后重新加载或重启代理。归属规则见下文。 |

上表只列出常见任务。API 支持情况因资源和设置而异。请查阅 [API 参考](https://docs.litellm.ai/api-reference/)和你运行中的网关的 API 文档，确认请求结构与所需权限。更多操作和设置见[模型管理](../model_management.md#%E8%87%AA%E5%8A%A8%E5%8C%96api)、[虚拟密钥](../virtual_keys.md)和[配置参考](../config_settings.md)。

自动生成的 OpenAPI 文档未包含管理界面所用的 `/config/update` 和 `/config/field/update` 端点。这两个端点的存储与归属规则见 [YAML 与数据库设置](../configs.md#configyaml-%E4%B8%8E%E6%95%B0%E6%8D%AE%E5%BA%93%E8%AE%BE%E7%BD%AE)。

## 开始之前

将网关连接到 PostgreSQL 并设置 `LITELLM_MASTER_KEY`。在网关的环境变量中设置 `STORE_MODEL_IN_DB=True`，或在 YAML 中设置 `general_settings.store_model_in_db: true`。保持凭据加密密钥不变。参见[数据库模型存储](../model_management.md#%E6%95%B0%E6%8D%AE%E5%BA%93%E6%A8%A1%E5%9E%8B%E4%B8%8E-configyaml-%E6%A8%A1%E5%9E%8B)。

如果你运行多个 worker 或副本，请[配置共享 Redis](../redis_requirements.md#%E9%85%8D%E7%BD%AE-redis)，用于速率限制和缓存失效，包括跨 worker 的密钥吊销。

示例使用一个有权访问管理端点的代理管理员凭据。请把该凭据保存在你的平台服务中，只给客户端应用发放下文创建的推理密钥。为自动化选择凭据时，参见[角色与权限](../access_control.md)。

自托管模型必须暴露一个 LiteLLM 可访问的 OpenAI 兼容 API。在 **LiteLLM server** 上将 `SELF_HOSTED_API_KEY` 设置为该上游服务的凭据。下文的模型定义会引用这个环境变量。

在安装了 `curl` 和 `jq` 的同一个 Bash 会话中运行示例。开始前请替换示例中的网关 URL、上游 URL、所服务模型名和管理员凭据。

```bash
set -euo pipefail

export LITELLM_API_BASE="https://llm.example.com"
export LITELLM_ADMIN_KEY="<proxy-admin-credential>"
export SELF_HOSTED_URL="https://models.internal.example.com/v1"
export SELF_HOSTED_MODEL="<model-name-served-by-your-upstream>"
```

## 从你的平台开通访问

该流程会创建 `client-chat` 模型别名、一个团队，以及一个只能使用该模型的密钥。创建步骤只需执行一次，并把返回的 ID 保存在你的平台中以供后续更新。

### 1. 注册自托管模型

客户端使用 `model_name` 的值在 LiteLLM 中选择该模型。`openai/` 前缀选择 OpenAI 兼容提供商，前缀之后的名称标识你上游服务上的模型。

```bash
MODEL_ID=$(
  jq -n \
    --arg upstream_model "$SELF_HOSTED_MODEL" \
    --arg upstream_url "$SELF_HOSTED_URL" \
    '{
      model_name: "client-chat",
      litellm_params: {
        model: ("openai/" + $upstream_model),
        api_base: $upstream_url,
        api_key: "os.environ/SELF_HOSTED_API_KEY"
      }
    }' |
  curl --fail-with-body -sS -X POST "$LITELLM_API_BASE/model/new" \
    -H "Authorization: Bearer $LITELLM_ADMIN_KEY" \
    -H "Content-Type: application/json" \
    --data-binary @- |
  jq -er '.model_id'
)
```

`MODEL_ID` 标识这个部署，供后续更新使用。如果你想完全通过 API 管理该模型，请勿把 `client-chat` 写入 YAML。

### 2. 创建有模型访问权限的团队

```bash
TEAM_ID=$(
  curl --fail-with-body -sS -X POST "$LITELLM_API_BASE/team/new" \
    -H "Authorization: Bearer $LITELLM_ADMIN_KEY" \
    -H "Content-Type: application/json" \
    -d '{
      "team_alias": "client-applications",
      "models": ["client-chat"],
      "rpm_limit": 120
    }' |
  jq -er '.team_id'
)
```

团队的模型列表和速率限制会作用于其密钥。如有需要，可添加[团队预算](../team_budgets.md)。要让自托管模型支持基于成本的预算和花费报表，请为其设置[自定义定价](../custom_pricing.md)。

### 3. 签发推理密钥

```bash
CLIENT_KEY=$(
  jq -n --arg team_id "$TEAM_ID" \
    '{
      team_id: $team_id,
      key_alias: "client-application",
      key_type: "llm_api",
      models: ["client-chat"],
      duration: "30d",
      rpm_limit: 60
    }' |
  curl --fail-with-body -sS -X POST "$LITELLM_API_BASE/key/generate" \
    -H "Authorization: Bearer $LITELLM_ADMIN_KEY" \
    -H "Content-Type: application/json" \
    --data-binary @- |
  jq -er '.key'
)
```

把 `CLIENT_KEY` 保存到应用的密钥存储中。`key_type: "llm_api"` 选用推理路由预设。模型列表把该密钥限定在 `client-chat` 上。应用使用该密钥调用 LiteLLM。

### 4. 验证模型请求

```bash
curl --fail-with-body -sS "$LITELLM_API_BASE/v1/chat/completions" \
  -H "Authorization: Bearer $CLIENT_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "client-chat",
    "messages": [{"role": "user", "content": "Reply with hello."}]
  }'
```

应能收到来自自托管模型的补全结果。如果网关还在服务其他模型，请确认该密钥无法调用它们。密钥权限与团队权限如何叠加，参见[密钥认证与模型访问](../key_auth_arch.md)。

### 5. 更新模型与密钥

使用部署 ID 修改其请求超时，而无需重建模型：

```bash
curl --fail-with-body -sS -X PATCH \
  "$LITELLM_API_BASE/model/$MODEL_ID/update" \
  -H "Authorization: Bearer $LITELLM_ADMIN_KEY" \
  -H "Content-Type: application/json" \
  -d '{"litellm_params": {"timeout": 90}}'
```

使用密钥更新端点降低该应用的速率限制：

```bash
jq -n --arg key "$CLIENT_KEY" '{key: $key, rpm_limit: 30}' |
curl --fail-with-body -sS -X POST "$LITELLM_API_BASE/key/update" \
  -H "Authorization: Bearer $LITELLM_ADMIN_KEY" \
  -H "Content-Type: application/json" \
  --data-binary @-
```

更新团队时，调用 `POST /team/update` 并传入 `team_id` 和要修改的字段。通过 `GET /model/info` 读取已保存的模型，通过 `GET /team/info?team_id=<team-id>` 读取团队。然后通过你正常的网关地址测试请求。

### 6. 吊销密钥

```bash
jq -n --arg key "$CLIENT_KEY" '{keys: [$key]}' |
curl --fail-with-body -sS -X POST "$LITELLM_API_BASE/key/delete" \
  -H "Authorization: Bearer $LITELLM_ADMIN_KEY" \
  -H "Content-Type: application/json" \
  --data-binary @-
```

响应中的 `deleted_keys` 只会包含确实找到并删除的密钥 <SinceVersion v="1.117.0" />。如果你同时发送多个密钥而其中某个不存在，调用仍会返回 HTTP 200，并且该密钥不会出现在 `deleted_keys` 里（所以你确实需要把发送的列表与返回结果比对一遍）。如果一个密钥都不存在，调用会返回 HTTP 404。按 `key_aliases` 删除时行为相同。

重复第 4 步的补全请求，此时应认证失败。如果你运行多个副本，请逐一测试每个副本都会拒绝该密钥。团队和模型仍对其他应用可用。

## YAML 与 API 变更相遇时

从 v1.103.0 起，凡是在 `general_settings`、`router_settings`、`litellm_settings` 和 `environment_variables` 中声明的设置，都由 YAML 控制。若试图通过 `/config/update` 或 `/config/field/update` 修改这些设置，会返回 HTTP 400。请编辑并重新加载文件，或者把该设置从 YAML 中移除，改由数据库控制。移除后，已保存的数据库值可以重新生效。

模型适用另一条规则：与 YAML 模型同 `model_name` 的数据库模型，会作为一份部署与之并存，而不是替换文件中的条目。修改数据库模型用 `PATCH /model/{model_id}/update`；YAML 模型则在其文件中编辑。

v1.103.0 之前，数据库设置优先于 YAML。存储要求、刷新行为和版本差异见 [YAML 与数据库设置](../configs.md#configyaml-%E4%B8%8E%E6%95%B0%E6%8D%AE%E5%BA%93%E8%AE%BE%E7%BD%AE)。

## 管理请求故障排查

| 现象 | 检查项 |
| --- | --- |
| 认证或权限错误 | 使用平台的管理凭据，检查其角色和允许的路由，并确认它可以管理目标资源。 |
| 创建模型时提示缺少数据库存储 | 将网关连接到 PostgreSQL 并启用 `STORE_MODEL_IN_DB`。 |
| 更新时提示某设置由配置文件控制 | 修改请求前，先检查 YAML 归属和网关版本。 |
| 未知路由或字段被拒绝 | 将方法与负载和你所用版本的 API schema 对照。即使 UI 或 YAML 中有类似选项，也要确认 API 是否支持。 |
| 请求未使用已保存的变更 | 重新读取该资源，检查其配置刷新或缓存行为，并在每个副本上测试。 |

如果请求仍然失败，请记录网关版本、端点、请求和响应，并从这些记录中去除密钥等敏感信息，同时注明该资源由 YAML 还是数据库存储。这些细节有助于定位权限问题、YAML 控制的设置、不支持的操作或 bug。
