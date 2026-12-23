# 项目管理

<EnterpriseFeature />

在 LiteLLM 的组织层级中，项目（project）位于团队与密钥之间，可为特定用例或应用实现细粒度的访问控制与预算管理。

```mermaid
graph TD
    A[Organization] --> B[Team 1]
    A --> C[Team 2]
    B --> D[Project A]
    B --> E[Project B]
    C --> F[Project C]
    D --> G[API Key 1]
    D --> H[API Key 2]
    E --> I[API Key 3]
    F --> J[API Key 4]
    
    style A fill:#e1f5ff
    style B fill:#fff4e6
    style C fill:#fff4e6
    style D fill:#f3e5f5
    style E fill:#f3e5f5
    style F fill:#f3e5f5
    style G fill:#e8f5e9
    style H fill:#e8f5e9
    style I fill:#e8f5e9
    style J fill:#e8f5e9
```

**层级结构**：`Organizations > Teams > Projects > Keys`

## 快速上手

本演练演示如何创建项目、生成 API 密钥、发起请求，以及在 UI 中查看项目级的花费追踪（spend tracking）。

### 步骤 1：创建项目

```bash showLineNumbers
curl --location 'http://0.0.0.0:4000/project/new' \
--header "Authorization: Bearer $LITELLM_API_KEY" \
--header 'Content-Type: application/json' \
--data '{
    "project_alias": "flight-search-assistant",
    "team_id": "ad898803-c8a3-4f4a-976a-a3c372cffa45",
    "models": ["{{openai_large}}", "{{openai_small}}"],
    "max_budget": 100,
    "metadata": {
        "use_case_id": "SNOW-12345",
        "responsible_ai_id": "RAI-67890"
    }
}' | jq
```

**响应**：
```json
{
  "project_id": "e402a141-725a-4437-bff5-d47459189716",
  "project_alias": "flight-search-assistant",
  "team_id": "ad898803-c8a3-4f4a-976a-a3c372cffa45",
  "models": ["{{openai_large}}", "{{openai_small}}"],
  "max_budget": 100,
  ...
}
```

### 步骤 2：为项目生成 API 密钥

```bash showLineNumbers
curl 'http://0.0.0.0:4000/key/generate' \
--header "Authorization: Bearer $LITELLM_API_KEY" \
--header 'Content-Type: application/json' \
--data-raw '{
    "models": ["{{openai_small}}", "{{openai_large}}"],
    "metadata": {"user": "bob@example.com"},
    "project_id": "e402a141-725a-4437-bff5-d47459189716"
}' | jq
```

**响应**：
```json
{
  "key": "sk-your-key",
  "key_name": "sk-...YiXA",
  "project_id": "e402a141-725a-4437-bff5-d47459189716",
  ...
}
```

### 步骤 3：在对话补全中使用 API 密钥

```bash showLineNumbers
curl http://localhost:4000/v1/chat/completions \
--header 'Content-Type: application/json' \
--header 'Authorization: Bearer sk-your-key' \
--data '{
    "model": "{{openai_large}}",
    "messages": [{"role": "user", "content": "What is litellm?"}]
}' | jq
```

### 步骤 4：在 UI 中查看项目花费

进入 LiteLLM 管理界面（Admin UI）的 **Logs** 页面，你会在请求元数据中看到被追踪的 `user_api_key_project_id`：

![项目花费追踪](/img/project_spend.png)

如上所示，花费日志的元数据包含：
- `"user_api_key_project_id": "e402a141-725a-4437-bff5-d47459189716"` —— 将请求关联到你的项目
- 所有成本与 Token 用量都会自动归入该项目
- 可以按项目 ID 查询和筛选日志，进行详细的报表分析

## API 端点

### POST /project/new

创建一个新项目。

**调用权限**：管理员或团队管理员

**参数**：
- `project_alias`（string，可选）：项目的人类可读名称
- `team_id`（string，必填）：该项目所属的团队
- `models`（array，可选）：项目可访问的模型列表
- `max_budget`（float，可选）：项目的最大花费预算
- `tpm_limit`（int，可选）：每分钟 Token 数上限
- `rpm_limit`（int，可选）：每分钟请求数上限
- `budget_duration`（string，可选）：预算重置周期（例如 "30d"、"1mo"）
- `metadata`（object，可选）：项目的自定义元数据
- `blocked`（boolean，可选）：阻断该项目的所有 API 调用

**示例**：

```bash
curl --location 'http://0.0.0.0:4000/project/new' \
--header "Authorization: Bearer $LITELLM_API_KEY" \
--header 'Content-Type: application/json' \
--data '{
    "project_alias": "hotel-recommendations",
    "team_id": "team-123",
    "models": ["{{anthropic}}"],
    "max_budget": 200,
    "tpm_limit": 100000,
    "metadata": {
        "use_case_id": "SNOW-12346",
        "cost_center": "travel-products"
    }
}'
```

**响应**：

```json
{
    "project_id": "project-def",
    "project_alias": "hotel-recommendations",
    "team_id": "team-123",
    "models": ["{{anthropic}}"],
    "spend": 0.0,
    "budget_id": "budget-xyz",
    "metadata": {
        "use_case_id": "SNOW-12346",
        "cost_center": "travel-products"
    },
    "created_at": "2025-01-15T10:00:00Z",
    "updated_at": "2025-01-15T10:00:00Z"
}
```

### POST /project/update

更新一个已有项目。

**调用权限**：管理员或团队管理员

**参数**：
- `project_id`（string，必填）：要更新的项目
- `project_alias`（string，可选）：更新后的项目名称
- `team_id`（string，可选）：将项目移动到其他团队
- `models`（array，可选）：更新后的允许模型列表
- `max_budget`（float，可选）：更新后的预算
- `tpm_limit`（int，可选）：更新后的 TPM 上限
- `rpm_limit`（int，可选）：更新后的 RPM 上限
- `metadata`（object，可选）：整体替换项目已存储的元数据，见下文
- `blocked`（boolean，可选）：更新后的阻断状态

**示例**：

```bash
curl --location 'http://0.0.0.0:4000/project/update' \
--header "Authorization: Bearer $LITELLM_API_KEY" \
--header 'Content-Type: application/json' \
--data '{
    "project_id": "project-abc",
    "max_budget": 200,
    "tpm_limit": 200000,
    "metadata": {
        "status": "production"
    }
}'
```

:::warning

`POST /project/update` 会整体替换项目已存储的 `metadata`，而不是合并进去。项目的 `tags`、`guardrails`、`policies`、`model_rpm_limit` 和 `model_tpm_limit` 也存储在 `metadata` 中，因此只要更新请求携带了其中任意一项或 `metadata`，项目就只会保留该请求所携带的内容。也就是说，上面的示例还会同时删除项目的标签和模型级限制。每次更新这些字段中的任何一个时，请把想保留的所有键都一并发送。

:::

### GET /project/info

获取指定项目的信息。

**参数**：
- `project_id`（string，必填）：查询参数

**示例**：

```bash
curl --location 'http://0.0.0.0:4000/project/info?project_id=project-abc' \
--header "Authorization: Bearer $LITELLM_API_KEY"
```

**响应**：

```json
{
    "project_id": "project-abc",
    "project_alias": "flight-search-assistant",
    "team_id": "team-123",
    "models": ["{{openai_large}}", "{{openai_small}}"],
    "spend": 45.67,
    "model_spend": {
        "{{openai_large}}": 42.30,
        "{{openai_small}}": 3.37
    },
    "litellm_budget_table": {
        "budget_id": "budget-xyz",
        "max_budget": 100.0,
        "tpm_limit": 100000,
        "rpm_limit": 100
    },
    "metadata": {
        "use_case_id": "SNOW-12345"
    }
}
```

### GET /project/list

列出用户有权访问的所有项目。

**示例**：

```bash
curl --location 'http://0.0.0.0:4000/project/list' \
--header "Authorization: Bearer $LITELLM_API_KEY"
```

**响应**：

```json
[
    {
        "project_id": "project-abc",
        "project_alias": "flight-search-assistant",
        "team_id": "team-123",
        "spend": 45.67
    },
    {
        "project_id": "project-def",
        "project_alias": "hotel-recommendations",
        "team_id": "team-123",
        "spend": 23.45
    }
]
```

### DELETE /project/delete

删除一个或多个项目。

**调用权限**：仅管理员

**参数**：
- `project_ids`（array，必填）：要删除的项目 ID 列表

**示例**：

```bash
curl --location --request DELETE 'http://0.0.0.0:4000/project/delete' \
--header "Authorization: Bearer $LITELLM_API_KEY" \
--header 'Content-Type: application/json' \
--data '{
    "project_ids": ["project-abc", "project-def"]
}'
```

**注意**：已关联 API 密钥的项目无法删除。请先删除或重新分配这些密钥。

## 模型级配额

你可以在同一个项目内为不同模型设置不同的配额：

```bash
curl --location 'http://0.0.0.0:4000/project/new' \
--header "Authorization: Bearer $LITELLM_API_KEY" \
--header 'Content-Type: application/json' \
--data '{
    "project_alias": "multi-model-project",
    "team_id": "team-123",
    "models": ["{{openai_large}}", "{{openai_small}}", "{{anthropic}}"],
    "max_budget": 500,
    "metadata": {
        "model_tpm_limit": {
            "{{openai_large}}": 50000,
            "{{openai_small}}": 200000,
            "{{anthropic}}": 100000
        },
        "model_rpm_limit": {
            "{{openai_large}}": 50,
            "{{openai_small}}": 500,
            "{{anthropic}}": 100
        }
    }
}'
```

### 强制要求项目模型设置配额

配额默认是可选的，因此创建项目时可以只给部分模型设置限制，其余模型则不设上限。在 `general_settings` 中设置 `enforce_project_model_quota` 即可强制要求设置配额 <SinceVersion v="1.100.0" />。

```yaml
general_settings:
  enforce_project_model_quota: true
```

设置为 `true` 后，`POST /project/new` 和 `POST /project/update` 会返回 `400`，除非项目上的每个模型都设置了正的 `model_rpm_limit` 和 `model_tpm_limit`，并且报错信息会点名每一个缺失限制的模型。在该设置开启期间，列有 `all-proxy-models`、通配路由（例如 `azure/*`）或模型访问组的项目会被拒绝，因为这些取值会在请求时展开成多个模型，而限流器是按确切的模型名查找配额的。下文的映射形式同样适用这条规则，即使映射豁免了该提供商也不例外。请改为列出具体的模型名。

这项检查只覆盖项目列出的模型，因此 `models` 列表为空的项目可以通过检查。但该项目也未被限定到任何模型，所以它的密钥可以调用密钥本身及其团队允许的所有模型，且这些模型都不受项目配额约束。如果要求每个项目都必须有上限，请为每个项目都给出 `models` 列表。

更新请求会按照变更之后的项目状态来检查。省略 `models` 的请求会保留已存储的列表，但限制存储在项目的 `metadata` 中，而更新请求只要携带了存储在 `metadata` 中的任何字段就会整体替换它们，正如 [`POST /project/update`](#post-projectupdate) 所描述的那样。因此这类更新只按它自己发送的限制来检查，除非它重复携带项目模型所需的全部限制，否则会返回 `400`，哪怕它只是想改标签。不携带任何存储在 `metadata` 中的字段的更新（例如只修改描述的更新）则按已存储的限制来检查。所以一旦该设置开启，对任何缺失限制的项目的每一次更新都会返回 `400`，哪怕只是设置 `blocked`，直到某次更新补齐该限制或把该模型从 `models` 中移除为止。

### 按提供商与按模型的要求

<SinceVersion v="1.109.0" />

有些模型不需要 rpm 或 tpm 限制，例如视频生成模型或透传名称。此时不要设为 `true`，而是给该设置一个映射，说明每个提供商和模型各需要哪些限制：

```yaml
general_settings:
  enforce_project_model_quota:
    default: [rpm, tpm]
    providers:
      vertex_ai: [rpm, tpm]
      runwayml: []
    models:
      "veo-*": [rpm]
      my-passthrough-model: []
```

每个条目列出它所要求的限制：`[rpm, tpm]`、`[rpm]`、`[tpm]` 或 `[]`。条目会整体替换原有的要求，因此 `[]` 表示豁免该提供商或模型，`[rpm]` 表示去掉 `tpm` 要求。`default` 适用于没有其他条目做出决定的所有情况，省略时为 `[rpm, tpm]`，因此只列出豁免项的映射仍然要求其他所有模型同时满足两项限制。以上面的配置为例：项目中的 Runway 模型和 `my-passthrough-model` 可以不设限制，名称以 `veo-` 开头的模型只需设置 `model_rpm_limit`，Vertex AI 上的 Gemini 模型则两项都要设置。

低于 1.109.0 的代理会把任何映射都当作 `true` 处理，即要求每个模型同时满足两项限制并忽略豁免项。在把 `true` 换成映射之前，请先升级代理。

对项目中的每个模型，按以下顺序取第一条适用的规则来决定要求：

1. `models` 下与模型确切名称匹配的条目。
2. `models` 下匹配名称前缀的最具体 `*` 模式，其排序方式与路由器对通配路由的排序相同。模式不必匹配到名称末尾，因此 `"*-mini"` 也能匹配 `gpt-5.4-mini-high`。
3. `providers` 下适用于该名称所路由到的部署之提供商的条目，包括别名、路由组以及请求实际会使用的通配路由。一个名称如果由多个提供商提供服务，则需要满足其中任何一个提供商所要求的全部限制。
4. `default`，它也覆盖没有任何部署提供服务的名称。

提供商指的是部署的 LiteLLM 提供商 ID。它依次取：部署设置的 `custom_llm_provider`；否则取其 `litellm_params.model` 的前缀（如 `vertex_ai/gemini-3.8-flash` 中的 `vertex_ai`）；否则取已知 OpenAI 兼容 `api_base` 背后的提供商（如带 `https://api.deepseek.com/v1` 的 `deepseek-v4-flash` 对应 `deepseek`）；否则取 LiteLLM 从模型名推断出的提供商（如裸名称 `gemini-3.8-flash` 对应 `vertex_ai`）。团队模型提供的名称在与 `models` 条目匹配时，依据的是每个团队部署实际调用的模型，即去掉提供商前缀后的 `litellm_params.model`，而不是团队管理员选定的公开名称，因此把团队模型命名为某个豁免条目并不能使它获得豁免。不过被调用的模型同样由团队管理员选定，所以 `models` 下的豁免条目也会豁免调用同名模型的团队模型，无论其提供商是什么。已设置的限制仍必须是正数，即使在豁免模型上也是如此，因此 `0` 或负值依旧会返回 `400`。

只要策略豁免了任何提供商或模型，团队模型的增、改、删操作就会重新检查那些列有受此变更影响的名称的团队项目。如果变更导致该名称需要项目尚未设置的限制（例如把它从一个豁免提供商移动到需要限制的提供商），请求会返回 `400` 并点名这些项目，因此请先在项目上设置好限制，再变更模型。如果删除后没有任何部署再提供该名称的服务，则不会重新检查，因为已经没有任何调用方可以使用该名称。此时该名称会落到它的 `models` 条目或 `default` 上，因此当这些条目要求限制时，列出该名称的每个项目都会在下一次更新时返回 `400`，直到它移除该名称或补齐限制为止。只有团队模型的写操作会重新检查项目。通过 API 或 `config.yaml` 新增或修改的共享模型，以及对策略本身的修改，都可能让某个项目缺少限制而不报错，该项目在下一次更新时才会返回 `400`，直到补齐限制为止。

布尔设置原先接受的所有取值含义保持不变。任何假值（falsy）都表示关闭，其他任何取值都要求每个模型同时满足两项限制。这包括字符串 `"true"` 和 `"false"`，以及形如 `{enabled: false}` 的映射，因此要关闭这项检查，请使用 `false` 或直接移除该键。只有包含 `default`、`providers` 或 `models` 的映射才会被当作策略读取。如果策略在这三个键之外还含有未知键、包含 `rpm` 或 `tpm` 之外的限制，或含有 LiteLLM 不认识的提供商 ID，项目的创建与更新以及团队模型的每一次增、改、删都会返回 `500`，并在报错中指出 `general_settings.enforce_project_model_quota`，而不是悄悄关闭检查。`models` 下的模型名不会对照模型列表校验，因为条目可以在模型被添加之前就先写上名称，所以拼错的名称会被忽略，该模型回退到按其提供商处理。
