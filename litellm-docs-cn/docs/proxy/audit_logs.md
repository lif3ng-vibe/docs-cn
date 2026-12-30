import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';
import Image from '@theme/IdealImage';


# 审计日志

<Image 
  img={require('../../img/release_notes/ui_audit_log.png')}
  style={{width: '100%', display: 'block', margin: '2rem auto'}}
/>


作为代理管理员（Proxy Admin），你可以查知某个实体（密钥、团队、用户、模型、防护栏）是否被创建、更新、删除或重新生成、发生在何时，以及由谁执行。这对审计与合规很有用。

通过 `/audit` 端点读取审计日志需要 `proxy_admin` 或 `proxy_admin_viewer` 角色，其他调用方会收到 `403` <SinceVersion v="1.114.0" />（该改动也已回移植到 `v1.108.32`、`v1.112.8` 和 `v1.113.6`）。{/* keep-version-note */}

LiteLLM 会追踪以下实体和操作：

- **实体**：密钥、团队、用户、模型、防护栏
- **操作**：创建、更新、删除、重新生成

<EnterpriseFeature />

## 用法

### 1. 开启审计日志 
拥有企业版许可时，审计日志默认开启，无需任何配置。如果你想显式声明，可以在 litellm 的 config.yaml 中加入 `store_audit_logs`，然后启动代理。没有企业版许可时，无论这个设置是什么，代理都不会写入审计日志。
```shell
litellm_settings:
  store_audit_logs: true
```

在企业版许可下要关闭审计日志，请把它显式设为 `false`，显式设置优先于默认值。`LITELLM_STORE_AUDIT_LOGS` 环境变量的作用与该配置项相同，在配置中未设置 `store_audit_logs` 时会被读取。

```shell
litellm_settings:
  store_audit_logs: false
```

### 2. 对实体做一次变更

在这个例子里，我们将删除一个密钥。

```shell
curl -X POST 'http://0.0.0.0:4000/key/delete' \
    -H "Authorization: Bearer $LITELLM_API_KEY" \
    -H 'Content-Type: application/json' \
    -d '{
        "key": "d5265fc73296c8fea819b4525590c99beab8c707e465afdf60dab57e1fa145e4"
    }'
```

### 3. 在 LiteLLM UI 上查看审计日志

在 LiteLLM UI 中，进入 Logs -> Audit Logs。你应该能看到这次密钥删除的审计日志。

<Image 
  img={require('../../img/key_delete.png')}
  style={{width: '100%', display: 'block', margin: '2rem auto'}}
/>


## 审计日志写入失败时 <SinceVersion v="1.113.0" />

即使数据库未能保存某条审计日志，对密钥/团队/用户/模型或其他被审计对象的变更本身仍会成功。代理会记录一条警告，然后在后台重试写入，最长 30 秒。如果仍然无法保存该条目，就会连同对象名称一起记录为错误，并在 `litellm_callback_logging_failures_metric` 上以 `callback_name="audit_log_database"` 计数，这样你就可以针对丢失的审计条目配置告警：

```yaml
groups:
  - name: litellm-audit
    rules:
      - alert: AuditLogEntriesLost
        expr: increase(litellm_callback_logging_failures_metric_total{callback_name="audit_log_database"}[5m]) > 0
```

如果数据库在重试窗口之后仍然不可用，只要过去 5 分钟内有条目丢失，这条规则就会触发，代理日志会为每一条显示 `Failed Creating audit log for <action> <table> <object id>`。

## 将审计日志导出到外部存储

除了存入数据库，你还可以把审计日志导出到外部存储后端（例如 S3）。日志会分批异步上传，因此不会阻塞你的代理请求。

### S3 示例

在 `litellm_settings` 中加入 `audit_log_callbacks` 和 `s3_callback_params`：

```yaml
litellm_settings:
  store_audit_logs: true
  audit_log_callbacks: ["s3_v2"]
  s3_callback_params:
    s3_bucket_name: my-audit-logs-bucket     # AWS Bucket Name
    s3_region_name: us-west-2                # AWS Region
    s3_aws_access_key_id: os.environ/AWS_ACCESS_KEY_ID
    s3_aws_secret_access_key: os.environ/AWS_SECRET_ACCESS_KEY
    s3_path: litellm-audit                   # [OPTIONAL] prefix path in the bucket
```

审计日志以 JSON 文件的形式写入：

```
s3://<bucket>/audit_logs/<YYYY-MM-DD>/<HH-MM-SS>_<audit-log-id>.json
# or, when s3_path is set:
s3://<bucket>/<s3_path>/audit_logs/<YYYY-MM-DD>/<HH-MM-SS>_<audit-log-id>.json
```

:::info

`audit_log_callbacks` 只有在企业版许可且审计日志处于开启状态时才会生效——这是默认行为，除非把 `store_audit_logs` 设为 `false`，或者它未设置而 `LITELLM_STORE_AUDIT_LOGS` 为 `false`。

:::

### 将审计日志发送到单独的 S3 存储桶

如果你还会通过 `callbacks: ["s3_v2"]` 把普通的请求/响应日志发送到 S3，默认情况下两条日志流共用 `s3_callback_params`，落在同一个存储桶里。要把审计日志发送到另一个存储桶（例如一个只放合规数据、访问控制更严格或保留期更长的存储桶），请添加一个 `s3_audit_callback_params` 块。它接受与 `s3_callback_params` 相同的字段，并且只作用于审计日志。

```yaml
litellm_settings:
  store_audit_logs: true
  callbacks: ["s3_v2"]                       # normal request logs
  audit_log_callbacks: ["s3_v2"]             # audit logs

  s3_callback_params:                        # used for normal logs
    s3_bucket_name: my-llm-logs-bucket
    s3_region_name: us-west-2
    s3_aws_access_key_id: os.environ/AWS_ACCESS_KEY_ID
    s3_aws_secret_access_key: os.environ/AWS_SECRET_ACCESS_KEY
    s3_path: litellm-logs

  s3_audit_callback_params:                  # used for audit logs only
    s3_bucket_name: my-audit-logs-bucket
    s3_region_name: us-east-1                # different region OK
    s3_aws_access_key_id: os.environ/AWS_AUDIT_ACCESS_KEY_ID  # different creds OK
    s3_aws_secret_access_key: os.environ/AWS_AUDIT_SECRET_ACCESS_KEY
    s3_path: litellm-audit
```

## 高级用法

### 将管理操作的变更归因到用户

以某个用户的名义调用管理端点，让审计日志把这次变更归因到该用户，而不是调用密钥的 `user_id`。（在把代理接入你的开发平台时很有用。）

:::warning[自 v1.84.0 起，该请求头需要显式开启]

v1.84.0 之前，`LiteLLM-Changed-By` 请求头会被无条件采纳，任何调用方都能借此改写审计归因。自 v1.84.0 起，除非调用密钥或其团队在 metadata 中设置了 `allow_litellm_changed_by_header: true`，代理会忽略该请求头；未显式开启时，`changed_by` 回退为调用密钥的 `user_id`。主密钥（master key）无法显式开启，因为它没有存储的 metadata，所以请用管理员虚拟密钥发送该请求头。

:::

#### 1. 允许你的管理员密钥设置该请求头

在将要发送该请求头的管理员虚拟密钥（virtual key）的 metadata 中设置 `allow_litellm_changed_by_header: true`。如果改设在密钥所属团队的 metadata 上，则该团队下的每个密钥都会开启。

```shell
curl -X POST 'http://0.0.0.0:4000/key/update' \
    -H "Authorization: Bearer $LITELLM_API_KEY" \
    -H 'Content-Type: application/json' \
    -d '{
        "key": "sk-my-admin-key",
        "metadata": {"allow_litellm_changed_by_header": true}
    }'
```

#### 2. 在请求头中设置 `LiteLLM-Changed-By`

调用管理端点时，在请求头中设置 'user_id'。[查看完整列表](https://docs.litellm.ai/api-reference/#tag/team~20management)。

- 用已开启该选项的管理员密钥更新团队预算。
- 将变更归因到 'alice@example.com'。

**关键改动**：传入 `-H 'LiteLLM-Changed-By: alice@example.com'`

```shell
curl -X POST 'http://0.0.0.0:4000/team/update' \
    -H 'Authorization: Bearer sk-my-admin-key' \
    -H 'LiteLLM-Changed-By: alice@example.com' \
    -H 'Content-Type: application/json' \
    -d '{
        "team_id" : "8bf18b11-7f52-4717-8e1f-7c65f9d01e52",
        "max_budget": 2000
    }'
```

#### 3. 产生的审计日志 

```bash
{
   "id": "bd136c28-edd0-4cb6-b963-f35464cf6f5a",
   "updated_at": "2024-06-08 23:41:14.793",
   "changed_by": "alice@example.com", # CHANGED BY
   "changed_by_api_key": "example-api-key-123",
   "action": "updated",
   "table_name": "LiteLLM_TeamTable",
   "object_id": "8bf18b11-7f52-4717-8e1f-7c65f9d01e52",
   "before_value": {
     "spend": 0,
     "max_budget": 0,
   },
   "updated_values": {
     "team_id": "8bf18b11-7f52-4717-8e1f-7c65f9d01e52",
     "max_budget": 2000 # CHANGED TO
   },
 }
```

## 审计日志的 API 规范 


### `id`
- **类型**：`String`
- **说明**：每条审计日志条目的唯一标识符。默认自动生成为 UUID（Universally Unique Identifier）。

### `updated_at`
- **类型**：`DateTime`
- **说明**：该字段存储审计日志条目创建或更新的时间戳。默认自动设置为当前日期和时间。

### `changed_by`
- **类型**：`String`
- **说明**：执行被审计操作的 `user_id`。如果传入了 `LiteLLM-Changed-By` 请求头，且调用密钥或其团队在 metadata 中设有 `allow_litellm_changed_by_header: true`，则 `changed_by=<value passed for LiteLLM-Changed-By header>`

### `changed_by_api_key`
- **类型**：`String`
- **说明**：该字段存储执行被审计操作时所用 API 密钥的哈希值。留空时默认为空字符串。

### `action`
- **类型**：`String`
- **说明**：执行的操作类型。取值为 `"created"`、`"updated"`、`"deleted"`、`"blocked"`、`"unblocked"`、`"rotated"` 或 `"kill_switch_fired"` 之一。

### `table_name`
- **类型**：`String`
- **说明**：该字段存储被审计操作影响的表的名称。取值为以下之一：`LiteLLM_TeamTable`、`LiteLLM_UserTable`、`LiteLLM_VerificationToken`、`LiteLLM_ProxyModelTable`、`LiteLLM_GuardrailsTable`、`LiteLLM_ManagedFileTable`、`LiteLLM_ToolTable`、`LiteLLM_CacheConfig`、`LiteLLM_ConfigOverrides`、`LiteLLM_Config`、`LiteLLM_SSOConfig`、`LiteLLM_UISettings`、`LiteLLM_AgentsTable`。


### `object_id`
- **类型**：`String`
- **说明**：该字段存储被审计操作影响的对象的 ID。可以是密钥 ID、团队 ID、用户 ID。

### `before_value`
- **类型**：`Json?`
- **说明**：该字段存储被审计操作执行前该行的值。可选，可以为 null。

### `updated_values`
- **类型**：`Json?`
- **说明**：该字段存储被审计操作执行后该行被更新的值。
