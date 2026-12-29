---
title: "Databricks Zerobus 记录 LiteLLM AI 网关日志"
sidebar_label: "Databricks Zerobus"
description: "使用 Databricks Zerobus Ingest，把 LiteLLM AI 网关的请求日志发送到 Unity Catalog 的 Delta 表，通过服务主体以 YAML 或管理界面配置。"
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';
import ZerobusArchitecture from '@site/src/components/ZerobusArchitecture';

# Databricks Zerobus

通过 Databricks Zerobus Ingest，把 LiteLLM 网关的请求日志发送到 Unity Catalog 的 Delta 表。在 Databricks 中查询模型用量、延迟、成本与请求元数据，并与你已有的企业数据放在一起。

本快速上手把一个已有的 LiteLLM 网关部署连接到 Databricks：创建目标表、配置服务主体认证、启用集成，并验证一次使用 LiteLLM 虚拟密钥发起的请求。你可以通过部署的 YAML 配置或 LiteLLM 管理界面（Admin UI）来配置本集成。

<ZerobusArchitecture />

LiteLLM 会缓冲日志，并使用 OAuth client credentials 向 Zerobus REST API 发送 JSON 批次。默认刷写间隔为 10 秒，当队列达到 100 行时会提前刷写。

## 开始之前

你需要一个已有的 LiteLLM 网关部署、它的 HTTPS URL，以及配置日志所需的管理员权限。网关必须已经有一个可用的模型，你还需要一个被授权调用该模型的 LiteLLM 虚拟密钥。网关所在的云环境必须允许对 Databricks workspace 与 Zerobus 端点的出站 HTTPS 连接。

你还需要一个支持 Unity Catalog 且位于[支持的 Zerobus 区域](https://docs.databricks.com/aws/en/resources/feature-region-support#ingestion-availability)的 Databricks workspace、用于托管 Delta 表的 catalog 与 schema，以及可用的 SQL warehouse 或 notebook 计算资源。Databricks 管理员必须能够创建服务主体并向目标表授权。

你的 Databricks 用户还需要 `USE CATALOG`、`USE SCHEMA` 与 `SELECT` 权限来运行验证查询。这些读取权限与摄取主体的授权是相互独立的。

要通过管理界面配置本集成，部署必须已连接 PostgreSQL 并启用 `general_settings.store_model_in_db: true`。使用你组织配置的认证方式登录，并具备代理管理员权限。

示例使用 `my_catalog.my_schema.litellm_traces`。凡出现 `my_catalog` 与 `my_schema` 的地方，都请替换为你已有的 catalog 与 schema。截图中的示例 workspace 使用 Databricks 托管的模型。Zerobus 日志同样适用于其他受支持的模型提供商。请使用你自己的 workspace URL、ID、区域与服务主体凭据。

## 1. 准备网关访问

向你的平台管理员索取网关的 HTTPS 基础 URL 和一个[虚拟密钥](https://docs.litellm.ai/docs/proxy/virtual_keys)。如果你自己管理密钥，请在已部署的管理界面中打开 **Virtual Keys → + Create New Key**，选择合适的团队与允许的模型，并按组织要求的预算与有效期创建密钥。

在将要发送验证请求的环境中，设置你的部署 URL 与虚拟密钥：

```bash
export LITELLM_BASE_URL="https://litellm.example.com"
export LITELLM_API_KEY="<your-litellm-virtual-key>"
```

把示例域名替换为你已部署的网关 URL，结尾不带斜杠或 `/v1` 后缀。记录下该密钥可访问的某个已有模型别名，第 6 步会用到它。虚拟密钥用于向 LiteLLM 认证请求；下文创建的 Databricks 服务主体用于向 Databricks 认证网关发出的日志投递。

## 2. 确认你的 Databricks 端点

打开作为目标的 Databricks workspace。从地址栏复制基础 URL，去掉路径、查询参数与片段。数字形式的 `o=` 参数标识 workspace。你可以在 workspace 切换器或 Databricks 账户控制台中找到它的区域。参见 [Databricks endpoint discovery](https://docs.databricks.com/aws/en/ingestion/zerobus-ingest#get-your-workspace-url-and-zerobus-ingest-endpoint)。

| 值 | 示例格式 |
| --- | --- |
| Workspace URL | `https://dbc-xxxxxxxx-xxxx.cloud.databricks.com` |
| Workspace ID | `?o=<workspace-id>` 中的数字 |
| Workspace 区域 | 例如 `us-east-2` |
| AWS 上的 Zerobus 服务端点 | `https://<workspace-id>.zerobus.<region>.cloud.databricks.com` |

**两个 URL 都必须带上 `https://`**。workspace URL 用于服务主体认证；Zerobus 端点用于接收日志。两者必须指向同一个 workspace 和区域。不要复制其他 workspace 的 ID，也不要使用账户 ID。Azure 用户请使用以 `.azuredatabricks.net` 结尾、属于你 workspace 的端点。

## 3. 创建目标表

使用与已部署网关相同的 LiteLLM 版本生成表定义。在网关的容器里，或在装有匹配包版本的管理环境中运行以下命令。也可以直接使用下方的完整表定义：

```bash
python - <<'PY'
from litellm.integrations.zerobus.row import create_table_sql

print(create_table_sql("my_catalog.my_schema.litellm_traces"))
PY
```

在 Databricks 中打开 **SQL Editor**，选择一个 SQL warehouse，粘贴生成的语句并运行，即可创建托管 Delta 表。你也可以在 SQL notebook 单元格中运行。然后打开 **Catalog**，定位到你的表，确认其列与生成的定义一致。

![The LiteLLM traces table and column definitions in Databricks Catalog Explorer](/img/zerobus/databricks-table.png)

*使用 LiteLLM 生成的模式创建一张专用的 Delta 表。*

<details>
<summary>完整表定义</summary>

```sql
CREATE TABLE my_catalog.my_schema.litellm_traces (
  id STRING,
  trace_id STRING,
  session_id STRING,
  litellm_call_id STRING,
  call_type STRING,
  status STRING,
  model STRING,
  model_group STRING,
  model_id STRING,
  custom_llm_provider STRING,
  api_base STRING,
  stream BOOLEAN,
  cache_hit BOOLEAN,
  start_time TIMESTAMP,
  end_time TIMESTAMP,
  completion_start_time TIMESTAMP,
  response_time DOUBLE,
  prompt_tokens LONG,
  completion_tokens LONG,
  total_tokens LONG,
  response_cost DOUBLE,
  saved_cache_cost DOUBLE,
  api_key_hash STRING,
  api_key_alias STRING,
  team_id STRING,
  team_alias STRING,
  user_id STRING,
  org_id STRING,
  end_user STRING,
  requester_ip_address STRING,
  user_agent STRING,
  request_tags VARIANT,
  messages VARIANT,
  response VARIANT,
  error_str STRING,
  error_information VARIANT,
  metadata VARIANT,
  model_parameters VARIANT,
  hidden_params VARIANT,
  guardrail_information VARIANT,
  cost_breakdown VARIANT
);
```

</details>

如果表已经存在，请先把它的模式与生成的 DDL 比对，再继续往下。嵌套字段使用 `VARIANT`；用 `STRING` 建出的同名列表与该模式不匹配。`LONG` 与 `BIGINT` 是等价的 Databricks SQL 类型。

## 4. 创建服务主体并授权

在 Databricks workspace 中，打开 **Settings → Identity and access**。在 **Service principals** 旁选择 **Manage**，然后选择 **Add service principal → Add new**。给它起一个描述性的名字，例如 `litellm-zerobus`。参见 [Databricks service principal setup](https://docs.databricks.com/aws/en/ingestion/zerobus-ingest#create-a-service-principal-and-grant-permissions)。

打开该服务主体的 **Secrets** 标签页，选择 **Generate secret**。选择一个有效期，并把 client ID 与 secret 复制到你的密钥保管处。client ID 就是主体的 application ID；secret 只会显示一次。本集成请求 `all-apis` OAuth scope，并把它的摄取令牌限定在下方的 catalog、schema 与表上。参见 [Databricks OAuth secrets](https://docs.databricks.com/aws/en/dev-tools/auth/oauth-m2m#step-1-create-an-oauth-secret)。

以一个有权授予这些权限的主体身份运行以下 SQL。把 application ID 占位符替换为你复制的 client ID：

```sql
GRANT USE CATALOG ON CATALOG my_catalog
TO `<service-principal-application-id>`;

GRANT USE SCHEMA ON SCHEMA my_catalog.my_schema
TO `<service-principal-application-id>`;

GRANT SELECT, MODIFY ON TABLE my_catalog.my_schema.litellm_traces
TO `<service-principal-application-id>`;
```

请把这些权限直接授予服务主体。组成员关系和宽泛的 `ALL PRIVILEGES` 授予不能替代 LiteLLM 请求 Zerobus 令牌时所用的显式授权。

在 **Catalog** 中打开目标表的 **Permissions** 标签页，确认该主体拥有 `SELECT` 与 `MODIFY`。同时确认 catalog 上的 `USE CATALOG` 与 schema 上的 `USE SCHEMA`。

![The service principal's permissions on the destination table in Databricks](/img/zerobus/databricks-permissions.png)

*摄取主体需要对 catalog、schema 与表的显式访问权限。*

## 5. 连接 LiteLLM 网关

任选一种配置方式。YAML 会为成功与失败的模型调用都启用日志。管理界面则添加一个成功回调、只记录成功调用；如果你也需要失败调用的记录，请使用 YAML。

### 方式 A：用 YAML 配置

通过你平台的配置与密钥管理系统，把以下环境变量加入网关部署，并让每个网关副本都能读到它们。把 client secret 存为密钥并在运行时注入。

| 网关环境变量 | 值 |
| --- | --- |
| `ZEROBUS_WORKSPACE_URL` | `https://<your-workspace-host>` |
| `ZEROBUS_SERVER_ENDPOINT` | `https://<workspace-id>.zerobus.<region>.cloud.databricks.com` |
| `ZEROBUS_CLIENT_ID` | 服务主体的 application ID |
| `ZEROBUS_CLIENT_SECRET` | 服务主体的 OAuth secret，从你的密钥管理器注入 |
| `ZEROBUS_TABLE_NAME` | `my_catalog.my_schema.litellm_traces` |

把下面这段合并进你的部署所用配置。如果 `litellm_settings.callbacks` 已有内容，请把 `zerobus` 追加到该列表，并保留你已有的回调与其他配置：

```yaml
litellm_settings:
  callbacks: ["zerobus"]
```

按部署常规的发布流程应用配置与密钥变更，并确认网关副本变为健康状态。

LiteLLM 从每个网关进程的环境读取连接值。只在发送请求的终端里设置这些变量并不会配置已部署的网关。缺少必填值会导致回调初始化失败。认证与表访问在发送第一批日志时才检查，所以发布成功后请继续完成验证步骤。

### 方式 B：在管理界面中配置

打开你已部署的管理界面（例如 `https://litellm.example.com/ui`），用组织配置的认证方式登录。部署必须已连接 PostgreSQL 并启用 `general_settings.store_model_in_db: true`，才能加载通过界面保存的配置。管理员权限与 SSO 设置见[管理界面指南](https://docs.litellm.ai/docs/proxy/ui)。

打开 **Settings → Logging & Alerts**，选择 **Add Callback**，并选择 **Databricks Zerobus**。填写以下字段：

| 字段 | 值 |
| --- | --- |
| **Workspace URL** | 第 2 步中的 workspace 基础 URL，包含 `https://` |
| **Zerobus Endpoint** | 同一 workspace 的 Zerobus URL，包含 `https://` |
| **Service Principal Client ID** | 服务主体的 application ID |
| **Service Principal Client Secret** | 第 4 步生成的 OAuth secret |
| **Table** | `my_catalog.my_schema.litellm_traces` |

![The Databricks Zerobus configuration form in the LiteLLM Admin UI](/img/zerobus/litellm-configure.png)

*填入全部五项连接值。OAuth secret 在表单中以掩码显示。*

选择 **Add Callback**。确认 **Databricks Zerobus** 出现在日志回调列表中。保存回调即完成集成配置；下方的请求与 SQL 查询用来验证投递。

![Databricks Zerobus listed as a configured logging callback in LiteLLM](/img/zerobus/litellm-active.png)

## 6. 通过 LiteLLM 发送请求

从一台能访问你已部署网关的客户端，使用第 1 步的基础 URL 与虚拟密钥发送一次对话补全。在下方选择 Python、JavaScript 或 cURL，并把 `your-model-alias` 替换为该密钥被授权使用的某个已有模型别名。每个示例发送的都是同一个请求，并打印响应 ID。

<Tabs>
<TabItem value="python" label="Python" default>

在你的客户端环境中安装 [OpenAI Python SDK](https://github.com/openai/openai-python)：

```bash
python3 -m pip install openai
```

把以下内容保存为 `zerobus_request.py`：

```python title="zerobus_request.py"
import os
from openai import OpenAI

client = OpenAI(
    api_key=os.environ["LITELLM_API_KEY"],
    base_url=f'{os.environ["LITELLM_BASE_URL"]}/v1',
)

response = client.chat.completions.create(
    model="your-model-alias",
    messages=[
        {"role": "user", "content": "Reply with: Zerobus integration verified."}
    ],
    user="zerobus-quickstart",
    extra_body={"metadata": {"tags": ["zerobus-quickstart"]}},
)

print("Response ID:", response.id)
print("Assistant:", response.choices[0].message.content)
```

在设置了 `LITELLM_BASE_URL` 与 `LITELLM_API_KEY` 的环境中运行它：

```bash
python3 zerobus_request.py
```

</TabItem>
<TabItem value="javascript" label="JavaScript">

在你的 Node.js 项目中安装 [OpenAI JavaScript SDK](https://github.com/openai/openai-node)：

```bash
npm install openai
```

把以下内容保存为 `zerobus-request.mjs`：

```javascript title="zerobus-request.mjs"
import OpenAI from "openai";

const client = new OpenAI({
  apiKey: process.env.LITELLM_API_KEY,
  baseURL: `${process.env.LITELLM_BASE_URL}/v1`,
});

const response = await client.chat.completions.create({
  model: "your-model-alias",
  messages: [
    { role: "user", content: "Reply with: Zerobus integration verified." },
  ],
  user: "zerobus-quickstart",
  metadata: { tags: ["zerobus-quickstart"] },
});

console.log("Response ID:", response.id);
console.log("Assistant:", response.choices[0].message.content);
```

在设置了 `LITELLM_BASE_URL` 与 `LITELLM_API_KEY` 的环境中运行它：

```bash
node zerobus-request.mjs
```

</TabItem>
<TabItem value="curl" label="cURL">

本示例用 cURL 发送请求，并用 `jq` 打印响应 ID 与助手消息。在设置了 `LITELLM_BASE_URL` 与 `LITELLM_API_KEY` 的环境中运行：

```bash
curl --fail-with-body --silent --show-error \
  "${LITELLM_BASE_URL}/v1/chat/completions" \
  -H "Authorization: Bearer ${LITELLM_API_KEY}" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "your-model-alias",
    "messages": [
      {"role": "user", "content": "Reply with: Zerobus integration verified."}
    ],
    "user": "zerobus-quickstart",
    "metadata": {"tags": ["zerobus-quickstart"]}
  }' > zerobus-response.json

jq -r '"Response ID: \(.id)", "Assistant: \(.choices[0].message.content)"' \
  zerobus-response.json
```

</TabItem>
</Tabs>

保存打印出的响应 ID。`user` 值让这个请求在表的 `end_user` 列中容易找到；`metadata.tags` 给请求打上标签，便于后续分析。

如果你的网关接了数据库，可在管理界面打开 **Logs** 并选中该请求，查看其状态、Token 计数与成本。数据库请求日志与 Zerobus 投递是两条独立的路径；下一步验证目标表。

![The successful completion in LiteLLM, showing request identity, token usage, and cost](/img/zerobus/litellm-request.png)

*示例请求使用了 22 个提示词 Token 和 10 个补全 Token。你的模型与用量可能不同。*

## 7. 在 Databricks 中验证请求

使用默认值时，请给下一次网关刷写留出至少 10 秒，再给 Databricks 摄取与查询可见性留出时间。模型响应成功本身并不能确认已写入表。

在 Databricks SQL Editor 或 SQL notebook 单元格中运行以下查询，把响应 ID 占位符替换为第 6 步返回的确切值：

```sql
SELECT
  id,
  status,
  model,
  end_user,
  prompt_tokens,
  completion_tokens,
  total_tokens,
  response_cost,
  start_time
FROM my_catalog.my_schema.litellm_traces
WHERE id = '<response-id-from-step-6>'
ORDER BY start_time DESC;
```

结果中应包含你的响应 ID、`status = 'success'`、`end_user = 'zerobus-quickstart'`，以及这次模型调用的用量。成本取决于模型配置的价格。如果没有出现行，请再等一个刷写间隔后重跑查询，并按下方的故障排查表检查网关日志。

![Databricks SQL Editor returning the verified LiteLLM response ID with success status, token counts, and cost.](/img/zerobus/databricks-verification.png)

*查询返回一行成功记录，Token 计数与 LiteLLM 中显示的一致。*

要找出本次快速上手的全部请求：

```sql
SELECT id, status, model, end_user, total_tokens, response_cost, start_time
FROM my_catalog.my_schema.litellm_traces
WHERE end_user = 'zerobus-quickstart'
ORDER BY start_time DESC
LIMIT 20;
```

## 配置参考

`zerobus` 回调接受位于 `litellm_settings.zerobus_params` 下的可选设置。连接参数优先于对应的环境变量，并支持 `os.environ/VARIABLE_NAME` 引用。

```yaml
litellm_settings:
  callbacks: ["zerobus"]
  zerobus_params:
    workspace_url: os.environ/ZEROBUS_WORKSPACE_URL
    server_endpoint: os.environ/ZEROBUS_SERVER_ENDPOINT
    client_id: os.environ/ZEROBUS_CLIENT_ID
    client_secret: os.environ/ZEROBUS_CLIENT_SECRET
    table_name: os.environ/ZEROBUS_TABLE_NAME
    batch_size: 100
    flush_interval: 10
    turn_off_message_logging: true
```

| 参数 | 环境变量回退 / 默认值 | 说明 |
| --- | --- | --- |
| `workspace_url` | `ZEROBUS_WORKSPACE_URL` | 必填。用于 OAuth 的 workspace 基础 URL。 |
| `server_endpoint` | `ZEROBUS_SERVER_ENDPOINT` | 必填。完整的 Zerobus URL，包含 `https://`。 |
| `client_id` | `ZEROBUS_CLIENT_ID` | 必填。服务主体 application ID。 |
| `client_secret` | `ZEROBUS_CLIENT_SECRET` | 必填。服务主体 OAuth secret。 |
| `table_name` | `ZEROBUS_TABLE_NAME` | 必填。全限定的 `catalog.schema.table`。 |
| `batch_size` | `100` | 正整数。触发提前刷写的队列长度。 |
| `flush_interval` | `10` | 正整数。周期性刷写的间隔秒数。 |
| `turn_off_message_logging` | `false` | 在入队前隐去提示词与响应内容。 |

`batch_size` 是刷写触发条件，不是单次请求的大小上限。一次刷写会送出队列中的所有行，因此积压可能产生更大的批次。

## 数据与隐私

每条被记录的事件都包含请求身份、状态、模型、时间、Token、成本与调用方归属等标量字段。嵌套值使用 `VARIANT` 列。团队、密钥与组织字段取决于虚拟密钥与请求上下文；缺少该上下文时可以为 null。API 密钥列存的是哈希值，而不是原始密钥。

默认情况下，日志包含提示词与响应内容。可设置 `zerobus_params.turn_off_message_logging: true`，在成功与失败事件中都隐去这些内容，同时保留运维字段。该设置不会移除每一个潜在敏感字段：请对照你组织的日志策略审查元数据、错误文本、用户标识与客户端信息。请把 OAuth secret 存入部署的密钥管理器，并通过 Unity Catalog 控制对目标表的访问。

例如，按团队与模型聚合花费与用量：

```sql
SELECT
  team_alias,
  model,
  COUNT(*) AS requests,
  SUM(total_tokens) AS tokens,
  SUM(response_cost) AS spend_usd
FROM my_catalog.my_schema.litellm_traces
WHERE start_time >= current_timestamp() - INTERVAL 1 DAY
  AND status = 'success'
GROUP BY team_alias, model
ORDER BY spend_usd DESC;
```

## 投递行为

本集成异步发送日志，并把队列保存在进程内存中。网络错误与 HTTP `408`、`429`、`500`、`502`、`503`、`504` 会保留批次以便稍后刷写。插入返回 `401` 时会丢弃缓存的令牌并用新令牌重试该批次。其他不可重试的响应会丢弃被拒批次并记录原因。

当请求已被接受但响应丢失时，重试可能产生重复行。进程终止、永久性拒绝或队列溢出都可能丢失日志。每个 logger 的队列上限为 50,000 行，因此该回调不提供可靠的送达保证。Zerobus 日志错误与模型响应是分开处理的。请监控网关日志失败，并在构建要求事件唯一的报表时按你的请求标识去重。

LiteLLM 会自动获取 OAuth 令牌，并在过期前刷新。轮换存放在网关进程环境中的凭据时，请更新已部署的密钥并重启受影响的进程。使用管理界面时，更新回调的连接设置。

## 故障排查

在你已部署网关的容器或服务日志中查找 `zerobus:` 消息与 `CustomLogger` 批量刷写消息。如果需要更多细节，可临时在网关部署中设置 `LITELLM_LOG=DEBUG`，并按常规发布流程应用变更。诊断完成后请恢复原来的日志级别，因为调试日志可能包含请求细节。

| 症状 | 检查什么 |
| --- | --- |
| 网关初始化回调失败 | 设置全部五项必填连接值。端点要带 `https://`，表名要用三段式。 |
| `token request returned 401: invalid_authorization_details` | 把第 4 步的显式授权直接重新应用到该 application ID。确认表位于签发令牌所用的 workspace 中。 |
| OAuth 认证失败 | 检查 client ID、secret 值与有效期、workspace 访问权限，以及该 secret 能否请求 `all-apis` scope。 |
| `insert returned 400` 且响应体为空 | 检查端点的数字 workspace ID 与区域是否属于 `ZEROBUS_WORKSPACE_URL`。端点错误可能导致该响应。 |
| `Record decoder/encoder error` | 用运行中的 LiteLLM 版本的 `create_table_sql(...)` 对比目标列与类型，包括嵌套的 `VARIANT` 字段。 |
| SQL Editor 报告 `INSUFFICIENT_PERMISSIONS` | 登录的读取者需要 `USE CATALOG`、`USE SCHEMA` 与 `SELECT`。即使其他浏览器用户无法查询该表，摄取也可能成功。 |
| 请求成功但没有出现行 | 留出刷写间隔加摄取时间，重跑查询，并检查已部署网关的令牌与插入错误。确认每个副本都有集成配置，且查询的表与 `ZEROBUS_TABLE_NAME` 一致。 |
| 测试请求返回 `401` 或 `403` | 检查虚拟密钥是否属于这个 LiteLLM 部署、是否有效，以及是否被授权使用所请求的模型别名。 |
| 成功有记录、失败没有 | 管理界面注册的是成功回调。成功与失败事件都要记录时，请用 `litellm_settings.callbacks: ["zerobus"]`。在模型调用日志之前就被拒绝的失败可能不产生行。 |
| 反复重试或队列溢出 | 检查网络可达性与 Databricks 的响应。在内存队列到达上限之前解决目的地错误。 |

其他回调请见 [LiteLLM 日志指南](https://docs.litellm.ai/docs/proxy/logging)；服务配置请见 [Databricks Zerobus Ingest](https://docs.databricks.com/aws/en/ingestion/zerobus-ingest)。
