
# 动态 TPM/RPM 分配

防止项目吃掉过多的 TPM/RPM。

**另请参阅**：[请求优先级排序](../scheduler.md) - 在高流量场景下，把 LLM API 请求加入优先级队列，让重要请求优先得到处理。

模型的 TPM/RPM 容量可以在多个密钥和团队之间共享。限流器会持续观察模型的饱和程度：当已记录的用量低于可配置的饱和阈值时，任何密钥都可以使用空闲容量；一旦用量越过阈值，每个优先级就只能占用各自预留的份额。[**查看代码**](https://github.com/BerriAI/litellm/blob/main/litellm/proxy/hooks/dynamic_rate_limiter_v3.py)

## 快速上手

1. 配置 config.yaml

```yaml showLineNumbers title="config.yaml"
model_list:
  - model_name: my-fake-model
    litellm_params:
      model: {{openai_small}}
      api_key: my-fake-key
      mock_response: hello-world
      tpm: 60

litellm_settings:
  callbacks: ["dynamic_rate_limiter_v3"]

general_settings:
  master_key: os.environ/LITELLM_MASTER_KEY # OR set `LITELLM_MASTER_KEY=".."` in your .env
  database_url: postgres://.. # OR set `DATABASE_URL=".."` in your .env
```

2. 启动代理

```bash
litellm --config /path/to/config.yaml
```

3. 测试一下！

```python showLineNumbers title="test.py"
"""
- Run 2 keys calling the same model
- model has 60 TPM
- Mock response returns 30 total tokens / request
- The model serves 2 requests in the window (2 x 30 = 60 tokens),
  then 429s every key until the 60s window rolls
"""

import requests
from openai import OpenAI, RateLimitError

def create_key(api_key: str, base_url: str):
    response = requests.post(
        url="{}/key/generate".format(base_url),
        json={},
        headers={
            "Authorization": "Bearer {}".format(api_key)
        }
    )

    _response = response.json()

    return _response["key"]

key_1 = create_key(api_key="sk-<your-litellm-api-key>", base_url="http://0.0.0.0:4000")
key_2 = create_key(api_key="sk-<your-litellm-api-key>", base_url="http://0.0.0.0:4000")

# call proxy with key 1 - works
openai_client_1 = OpenAI(api_key=key_1, base_url="http://0.0.0.0:4000")

response = openai_client_1.chat.completions.with_raw_response.create(
    model="my-fake-model", messages=[{"role": "user", "content": "Hello world!"}],
)

print("Headers for call 1 - {}".format(response.headers))
_response = response.parse()
print("Total tokens for call - {}".format(_response.usage.total_tokens))


# call proxy with key 2 -  works
openai_client_2 = OpenAI(api_key=key_2, base_url="http://0.0.0.0:4000")

response = openai_client_2.chat.completions.with_raw_response.create(
    model="my-fake-model", messages=[{"role": "user", "content": "Hello world!"}],
)

print("Headers for call 2 - {}".format(response.headers))
_response = response.parse()
print("Total tokens for call - {}".format(_response.usage.total_tokens))
# call proxy with key 2 -  fails
try:
    openai_client_2.chat.completions.with_raw_response.create(model="my-fake-model", messages=[{"role": "user", "content": "Hey, how's it going?"}])
    raise Exception("This should have failed!")
except RateLimitError as e:
    print("This was rate limited b/c - {}".format(str(e)))

```

**预期响应**

```
This was rate limited b/c - Error code: 429 - {'error': {'message': 'Model capacity reached for my-fake-model. Priority: None, Rate limit type: tokens, Model TPM: 60, Model RPM: not configured, Remaining: 0', 'type': 'throttling_error', 'param': None, 'code': '429'}}
```

每次响应完成后，Token 用量才会记入限流器的计数器，因此阻断发生在已记录用量达到模型 TPM 之后的第一个请求上。预算耗尽时仍在途中的请求不会被拦截；详见下文[限流执行机制](#限流执行机制)。


## [BETA] 设置优先级 / 预留配额

为不同的环境或用例预留 TPM/RPM 容量。这样关键的生产负载始终有保障的容量可用，而开发或其他较低优先级的任务则使用剩余配额。

**使用场景：**
- 生产环境与开发环境
- 实时应用与批处理
- 关键服务与实验性功能

<EnterpriseFeature feature="按优先级为密钥预留 TPM/RPM" />

### 优先级预留的工作原理

优先级预留会按百分比把模型的总 TPM/RPM 分配给特定的优先级。优先级更高的密钥会优先获得预留配额的保障。

**示例场景：**
- 模型总容量为 10 RPM
- 优先级预留配置：`{"prod": 0.9, "dev": 0.1}`
- 结果：生产密钥保证有 9 RPM，开发密钥保证有 1 RPM

### 配置

#### 1. 配置 config.yaml

```yaml showLineNumbers title="config.yaml"
model_list:
  - model_name: {{openai_small}}
    litellm_params:
      model: "{{openai_small}}"
      api_key: os.environ/OPENAI_API_KEY
      rpm: 10   # Total model capacity

litellm_settings:
  callbacks: ["dynamic_rate_limiter_v3"]
  priority_reservation:
    "prod": 0.9 # 90% reserved for production (9 RPM)
    "dev": 0.1 # 10% reserved for development (1 RPM)
    # Alternative format:
    # "prod":
    #   type: "rpm"    # Reserve based on requests per minute
    #   value: 9       # 9 RPM = 90% of 10 RPM capacity
    # "dev":
    #   type: "tpm"    # Reserve based on tokens per minute
    #   value: 100     # 100 TPM
  priority_reservation_settings:
    default_priority: 0  # Weight (0%) assigned to keys without explicit priority metadata
    saturation_threshold: 0.50 #  A model is saturated if it has hit 50% of its RPM limit
    saturation_check_cache_ttl: 60 # How long (seconds) saturation values are cached locally

general_settings:
  master_key: os.environ/LITELLM_MASTER_KEY # OR set `LITELLM_MASTER_KEY=".."` in your .env
  database_url: postgres://.. # OR set `DATABASE_URL=".."` in your.env
```

**配置细节：**

`priority_reservation`：Dict[str, Union[float, PriorityReservationDict]]
- **Key**（str）：优先级名称（任意字符串均可，如 "prod"、"dev"、"critical" 等）
- **Value**：可以是浮点数（0.0-1.0），也可以是带 `type` 与 `value` 的字典
  - 浮点数：`0.9` 表示 90% 的容量
  - 字典：`{"type": "rpm", "value": 9}` 表示每分钟 9 个请求
  - 支持的类型：`"percent"`、`"rpm"`、`"tpm"`

`priority_reservation_settings`：Object（可选）
- **default_priority**（float）：分配给未设置优先级元数据的 API 密钥的权重/百分比（0.0 到 1.0），默认 0.25。所有未显式设置优先级的密钥共享同一个该大小的池子，并非每个密钥各分一份。因此两个都没有标记的团队会在同一个默认池内竞争，彼此之间没有任何下限保障
- **saturation_threshold**（float）：模型饱和度达到该水平（0.0 到 1.0）时，严格的优先级限流开始生效。饱和度按 `max(current_rpm/max_rpm, current_tpm/max_tpm)` 计算。低于该阈值时，宽松模式允许各优先级借用未使用的容量；高于阈值时，严格模式强制执行按比例归一化的优先级上限。
  - 示例：模型用量低时，密钥可以使用超出其分配份额的容量；模型用量高时，密钥会被严格限制在分配份额之内。
- **saturation_check_cache_ttl**（int）：从 Redis 读取饱和度值时本地缓存的 TTL，单位为秒（默认 60）。在多节点部署中，它决定各节点多快收敛到同一饱和状态。取值越小，收敛越快，但 Redis 读取也越多。
  - 示例：设为 `5` 可加快多节点间的一致性，设为 `0` 则始终直接读取 Redis。
- **model_limit_borrowing_config.borrow_idle_capacity**（list）：允许哪些调用方在他人未使用的容量上突破自己的 `model_tpm_limit` 与 `model_rpm_limit`（默认空列表）。接受 `team`、`key` 和 `customer_organization`。只有本限流器覆盖的模型受影响。当模型低于 `saturation_threshold` 时，列入名单的调用方可以超出自身限制；模型饱和后，调用方会被拉回限制之内，超出则收到 429，其 `rate_limited_by` 头为 `model_per_team_saturated`、`model_per_key_saturated` 或 `model_per_customer_org_saturated`。模型自身的 `tpm` 和 `rpm` 始终执行，未列入名单的类型其限制保持刚性。参见[借用空闲容量的模型级限制](#借用空闲容量的模型级限制)。
- **priority_class_share_config.split_equally_among_active**（list）：允许哪些调用方在优先级份额内各自平分一份（默认空列表）。接受 `team`、`key`、`customer_organization` 和 `customer_member`。调用方在某个模型上发出一个请求即算作活跃，在一个限流窗口（60 秒）内没有再发请求就不再计入。配置的权重只会在有活跃调用方的类之间重新归一化，每个类的份额再在其活跃调用方之间平分。模型饱和后，每个调用方都被限制在自己的份额内，超出则收到 429，其 `rate_limited_by` 头为 `priority_class_share_saturated`。不匹配任何已列出类型的请求继续使用共享类池。参见[在活跃调用方之间拆分优先级份额](#在活跃调用方之间拆分优先级份额)。

**启动代理**

```bash
litellm --config /path/to/config.yaml
```

### 在团队或密钥上设置优先级

优先级既可以设置在**团队层级**，也可以设置在**密钥层级**；团队级设置优先于密钥级生效。

**方式 A：在团队上设置优先级（推荐）**

团队内的所有密钥都会继承团队的优先级。当你希望某个环境或项目的所有密钥都拥有相同优先级时，这种方式很有用。

```bash
curl -X POST 'http://0.0.0.0:4000/team/new' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-H 'Content-Type: application/json' \
-d '{
  "team_alias": "production-team",
  "metadata": {"priority": "prod"}
}'
```

为该团队创建密钥：
```bash
curl -X POST 'http://0.0.0.0:4000/key/generate' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-H 'Content-Type: application/json' \
-d '{
  "team_id": "team-id-from-previous-response"
}'
```

**方式 B：在单个密钥上设置优先级**

直接在密钥上设置优先级。当你需要对每个密钥做细粒度控制时，这种方式很有用。

**生产密钥：**
```bash
curl -X POST 'http://0.0.0.0:4000/key/generate' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-H 'Content-Type: application/json' \
-d '{
  "metadata": {"priority": "prod"}
}'
```

**开发密钥：**
```bash
curl -X POST 'http://0.0.0.0:4000/key/generate' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-H 'Content-Type: application/json' \
-d '{
  "metadata": {"priority": "dev"}
}'
```

**未设置优先级的密钥（使用 default_priority 权重）：**
```bash
curl -X POST 'http://0.0.0.0:4000/key/generate' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-H 'Content-Type: application/json' \
-d '{}'
```

**预期响应：**
```json
{
  "key": "sk-...",
  "metadata": {"priority": "prod"}, // or "dev"
  ...
}
```

**优先级判定顺序：**
1. 密钥所属团队设置了 `metadata.priority` → 使用团队优先级
2. 否则，若密钥自身设置了 `metadata.priority` → 使用密钥优先级
3. 否则 → 使用配置中的 `default_priority`

#### 3. 测试优先级分配

**测试生产密钥（应获得 9 RPM）：**
```bash
curl -X POST 'http://0.0.0.0:4000/chat/completions' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer sk-prod-key' \
  -d '{
    "model": "{{openai_small}}",
    "messages": [{"role": "user", "content": "Hello from prod"}]
  }'
```

**测试开发密钥（应获得 1 RPM）：**
```bash
curl -X POST 'http://0.0.0.0:4000/chat/completions' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer sk-dev-key' \
  -d '{
    "model": "{{openai_small}}",
    "messages": [{"role": "user", "content": "Hello from dev"}]
  }'
```

### 预期行为

某个优先级的预留量是下限，不是上限。密钥实际能用多少，取决于模型的饱和程度：

1. **低于饱和阈值**（宽松模式）：只执行模型级总容量限制。任何密钥无论优先级高低，都可以使用超出自身预留量的空闲容量
2. **达到或超过阈值**（严格模式）：在当前窗口的剩余时间内，每个优先级都被限制在其预留份额之内。优先级池耗尽的密钥会收到 429，而仍在预留额度内的优先级会继续得到服务
3. **未显式设置优先级的密钥**共享一个按 `default_priority` 加权的池。按上文的配置（`default_priority: 0`），它们什么也拿不到；按默认值（`0.25`），所有未标记的密钥合计拿到 25%
4. 密钥在宽松模式下借用消耗的容量，不会在严格模式启动后被收回。下限保护的是尚未被消耗的容量，因此只有当受保护的优先级在整个窗口内持续发送流量时，其下限才能得到完整保障

（1）和（2）带来一个重要推论：饱和度衡量的是已记录的用量，而不是活跃密钥的数量。即使模型上只有一个密钥，它自己的流量也会触发严格模式。因此单个优先级在一个窗口内最多能用 `max(its reservation, saturation_threshold) x model capacity`，外加至多一个在途请求。除非预留量或阈值允许，单个密钥永远到不了模型容量的 100%。

#### 示例推演

模型配置为 `tpm: 1000`、`priority_reservation: {"team_a": 0.5, "team_b": 0.5}`、`saturation_threshold: 0.5`。团队 A 每分钟的需求都超过全部容量；团队 B 的需求见各行所示。每一行都是一个全新的 60 秒窗口：

| 窗口 | A 的需求 | B 的需求 | A 实际获得 | B 实际获得 | 原因 |
|---|---|---|---|---|---|
| 1 | 100%+ | 空闲 | ~500 | | A 独自就把模型压到 50% 饱和，严格模式将 A 封顶在自身 500 的预留下限 |
| 2 | 100%+ | 500 | ~500 | ~500 | 严格模式按 50/50 的预留下限切分容量 |
| 3 | 100%+ | 400 | ~500 | ~400 | B 在自身下限之内，需求全部满足，没有 429；A 拿走剩余容量 |

把 `saturation_threshold` 提高到 `0.8` 会让窗口 1 变成约 800（A 一路借到阈值），但会削弱窗口 2：在严格模式启动前，A 在宽松模式里抢到约 600；B 最终只能拿到 420 左右，因为 A 借走的容量不会被收回，而模型级总量上限挡住了剩下的部分。

#### 限流执行机制

请求数会在调用 LLM 之前检查并累加，因此 RPM 限制是精确的。Token 数只有等响应完成才能确定，所以 TPM 的执行本质上是基于已记录用量的准入控制：只要已记录的 Token 低于上限，请求就会被放行，它自身的 Token 在之后才计入计数器。由此带来两个后果：

1. 窗口内实际服务的 Token 量可能超出配置的 TPM，超出量约为每个并发发送密钥一次请求的 Token 量。一波同时放行的并行请求还可能超出更多；TPM 并不是分钟内的硬上限
2. 如果配置的 TPM 小于单次典型响应的 Token 量，一个请求就会耗光全部预算，限流会退化成每个窗口大约只放行一个请求。测试这个功能时，请把 TPM 设得远高于单次请求的典型 Token 量

窗口是从模型收到第一个请求起滚动的 60 秒，而不是自然分钟。在多节点部署中，饱和度值还会在本地额外缓存 `saturation_check_cache_ttl` 秒，因此对未承接触发流量的节点来说，严格模式最多可能晚这么多秒才启动。

**限流报错示例：**

严格模式下优先级池耗尽：

```json
{
  "error": {
    "message": "Priority-based rate limit exceeded. Model: {{openai_small}}, Priority: dev, Rate limit type: tokens, Model TPM: 1000, Model RPM: not configured, Remaining: 0, Model saturation: 52.8%",
    "type": "throttling_error",
    "code": "429"
  }
}
```

模型级容量耗尽（任何优先级）：

```json
{
  "error": {
    "message": "Model capacity reached for {{openai_small}}. Priority: prod, Rate limit type: tokens, Model TPM: 1000, Model RPM: not configured, Remaining: 0",
    "type": "throttling_error",
    "code": "429"
  }
}
```

### 借用空闲容量的模型级限制

默认情况下，团队、密钥或客户组织（customer organization）上的 `model_tpm_limit` 和 `model_rpm_limit` 是硬性上限，由常规限流器在本限流器之前执行。哪怕其他调用方都把模型闲置着，触到上限的调用方照样被拒绝。要让哪些实体类型可以借用这份空闲容量，请把它们列在 `model_limit_borrowing_config.borrow_idle_capacity` 下。

```yaml
litellm_settings:
  callbacks: ["dynamic_rate_limiter_v3"]
  priority_reservation_settings:
    saturation_threshold: 0.5
    model_limit_borrowing_config:
      borrow_idle_capacity: ["team", "key", "customer_organization"]   # default: []
```

设模型为 `tpm: 1000`，团队 A 配置 `model_tpm_limit: {"my-model": 500}`，团队 B 闲置：模型饱和度低于 50% 时，团队 A 每分钟可以用超过 500 的 Token。用量一旦越过阈值，团队 A 从那一刻起被限制在 500 以内，超出的请求会收到 429，其 `rate_limited_by` 头为 `model_per_team_saturated`；团队 B 自己的 500 仍归它使用。`model_rpm_limit` 对请求数同理。总流量永远不会超过模型自身的 `tpm` 或 `rpm`，而且借用只发生在同一个模型上，绝不会动用另一个模型的限制。

`team` 覆盖密钥从所属团队继承的限制。`key` 覆盖直接设置在密钥上的 `model_tpm_limit` 或 `model_rpm_limit`，饱和时以 `model_per_key_saturated` 拒绝。`customer_organization` 覆盖客户组织预算上的按模型限制，以 `model_per_customer_org_saturated` 拒绝。客户组织的用量按"组织 × 模型"各设一个计数器，跨该组织请求经过的所有密钥合计，因此一个客户通过多个服务密钥调用时，借用与限流都按同一个调用方计算。当一个请求同时命中多个已列出的持有者时（例如密钥自身有限制、同时又代表某个客户组织调用），各自的份额都会生效，取更紧的那个拒绝。

未列入名单的实体类型，其限制仍是硬性上限；整体的 `tpm_limit` 和 `rpm_limit` 也一样。既没配置 `tpm` 也没配置 `rpm` 的模型，以及动态限流器不覆盖的模型，限制保持刚性。由于饱和度会被缓存 `saturation_check_cache_ttl` 秒，调用方可能在收紧生效之前略微超出限制。下文以团队为例，密钥与客户组织的行为相同。

#### 模型饱和后借用方拿回完整份额

模型闲置期间团队用掉的量不计入其份额。本限流器约束团队的按团队计数器，只统计模型饱和期间被放行的请求，因此饱和触发的那一刻它从零开始。在上面的例子里，模型越过 50% 饱和时团队 A 已经用了 510 个 Token。这一分钟的剩余时间团队 A 不会被拒绝；接下来 60 秒它仍保有完整的 500，团队 B 也有自己的 500，而份额之内的团队始终比超份额的团队优先放行。已消耗的 Token 永远不会被收回，所以模型自身的 `tpm` 仍然框定两个团队在这一分钟总共能拿到多少，放行的总流量不会超出它。

每个节点都要等刷新饱和度值时才知道模型已饱和，刷新周期为 `saturation_check_cache_ttl` 秒（默认 60）。在那之前，未承接触发流量的节点会继续按闲置条件放行借用方，因此当多个团队在竞争下共享一个模型时，请把 TTL 设为几秒。

```yaml
litellm_settings:
  callbacks: ["dynamic_rate_limiter_v3"]
  priority_reservation_settings:
    saturation_threshold: 0.5
    model_limit_borrowing_config:
      borrow_idle_capacity: ["team"]
    saturation_check_cache_ttl: 2
```

#### 限制借用幅度

模型闲置时，借用方可以用满模型自身的 `tpm` 和 `rpm`，单个调用方就能独占大部分空闲容量。要给每个借用方设上限，请在 `model_limit_borrowing_config` 下设置 `max_borrow_multiple`；它作用于 `borrow_idle_capacity` 中列出的每个团队、密钥和客户组织。

```yaml
litellm_settings:
  callbacks: ["dynamic_rate_limiter_v3"]
  priority_reservation_settings:
    saturation_threshold: 0.5
    model_limit_borrowing_config:
      borrow_idle_capacity: ["team", "key", "customer_organization"]
      max_borrow_multiple: 2   # default: no cap
```

要给某个团队或密钥单独设上限，请在其元数据里、`model_tpm_limit` 和 `model_rpm_limit` 旁边设置 `model_limit_max_borrow_multiple`。该值会替换该团队或密钥的配置值，且只有代理管理员能设置、修改或移除。客户组织始终使用配置值。此后，该团队在模型上的用量被限制为"份额 × 倍数"，TPM 和 RPM 均如此，模型闲置期间也一样。这个上限跑在单独的计数器上，统计团队在本窗口用掉的一切（无论模型是否闲置）；而份额计数器仍然只统计模型饱和后团队用掉的量，所以被设上限的团队在饱和时照样能拿到自己的新份额。

```bash
curl -X POST 'http://0.0.0.0:4000/team/new' \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY" \
  -H 'Content-Type: application/json' \
  -d '{
    "metadata": {
      "model_tpm_limit": {"my-model": 500},
      "model_limit_max_borrow_multiple": 2
    }
  }'
```

该团队配置 `model_tpm_limit: {"my-model": 500}`、倍数为 `2` 时，只要模型低于 `saturation_threshold`，它在 `my-model` 上每分钟最多可以借到 1000 个 Token。超出的请求会收到 429，其 `rate_limited_by` 头为 `model_per_team_max_borrow_multiple`，报错信息会写明份额、倍数和由此得出的上限。模型饱和后，团队照旧被限制在原先的 500 以内，`rate_limited_by` 为 `model_per_team_saturated`。倍数按"团队 × 模型"生效，一个团队的借用绝不会占用另一个团队的上限。密钥或客户组织超出各自上限时，会得到 `model_per_key_max_borrow_multiple` 或 `model_per_customer_org_max_borrow_multiple`。

两者都不设置时保持默认行为：借用方可以用满模型上限。两个值都必须是不小于 `1` 的数字。元数据里出现更小的值或非数字值时，会记录一条警告并忽略，团队或密钥改用配置值，而不是让每个请求都失败；配置文件里的 `max_borrow_multiple` 若非法，代理会在启动时拒绝。倍数只对 `borrow_idle_capacity` 中列出的实体类型有意义；不开启借用时，`model_tpm_limit` 和 `model_rpm_limit` 仍是硬性上限。

当请求由路由回退（fallback）服务时，其 Token 计入借用方在回退模型上的份额。若借用方在该回退模型上没有 `model_tpm_limit` 或 `model_rpm_limit`，这些 Token 不会记到失败的模型头上。

### 在活跃调用方之间拆分优先级份额

默认情况下，同一个优先级里的所有团队共用一个池子：`tpm: 1000` 的模型配置 `interactive: 0.6` 时，所有 interactive 团队合计每分钟拿 600 个 Token。一个繁忙的团队可以把池子抽干，其余 interactive 团队一个 Token 都没用上就收到 429，而留给闲置 `batch` 类的 400 也白白躺着。把 `team` 列在 `priority_class_share_config.split_equally_among_active` 下，可以把每个类的份额在实际使用模型的团队之间拆分。

```yaml
litellm_settings:
  callbacks: ["dynamic_rate_limiter_v3"]
  priority_reservation:
    interactive: 0.6
    batch: 0.4
  priority_reservation_settings:
    saturation_threshold: 0.5
    priority_class_share_config:
      split_equally_among_active: ["team"]   # default: []
```

团队这边没有任何需要配置的东西。团队在某个模型上发出请求即成为活跃，最后一个请求之后 60 秒（一个限流窗口）内没有再发就不再计入。活跃团队按模型记录在 Redis 里，因此每个 worker 看到的集合一致。团队仍然像从前一样通过团队或密钥上的 `metadata.priority` 获得自己的类；没有优先级的团队共同构成一个 `default` 类，权重为 `default_priority`。

份额在每个请求上分两步计算。第一步，类权重只在"该模型上有活跃团队"的类之间重新归一化：没有 batch 团队发流量时，interactive 独占整个模型；一旦 batch 团队发请求，它立刻回落到 0.6。第二步，每个类的份额在该类的活跃团队之间平分。在 `tpm: 500000000` 的模型上，两个活跃的 interactive 团队和四个活跃的 batch 团队分别拿到各 150M 和各 50M；若只有四个 batch 团队活跃，每个拿 125M。某个团队安静满一个窗口后就在两步中都不再计入，其余团队的份额随之回升。

低于 `saturation_threshold` 时，团队照常借用空闲容量。模型闲置期间团队用掉的量会计入它这一分钟的份额，因此饱和之后发放的各份额加起来不会超过模型剩下的容量。模型饱和后，超出自身份额的团队会收到 429，其 `rate_limited_by` 头为 `priority_class_share_saturated`，报错信息会写明团队名、所属类、该类中有多少活跃团队，以及该团队以 Token 或请求数计的份额。守住份额的队友不受影响。如果 `team` 同时也列在 `borrow_idle_capacity` 里，团队的 `model_tpm_limit` 份额同样生效，两者取更紧的一个。

名单同样接受 `key`、`customer_organization` 和 `customer_member`，每种列出的类型都按团队的方式各拿一份。客户组织的份额跨它调用所经的所有密钥合计；客户成员的份额只归它自己。优先级类始终来自请求所用密钥或团队上的 `metadata.priority`。同时命中多个已列出类型的请求，按 `team`、`customer_member`、`customer_organization`、`key` 的顺序归入其中一个。团队排在最前，因为客户头是由调用方自行声明的，所以属于某个团队的密钥无论声明哪个客户，都留在其团队的份额里。一个类型都不匹配的请求（例如只列了 `team`，而密钥没有所属团队）被限制在共享类池上，但仍会把所属类计为活跃，因此只承载这类流量的类也不会把份额让出去。

```yaml
litellm_settings:
  callbacks: ["dynamic_rate_limiter_v3"]
  priority_reservation: {interactive: 0.6, batch: 0.4}
  priority_reservation_settings:
    saturation_threshold: 0.5
    priority_class_share_config:
      split_equally_among_active: ["team", "key", "customer_organization", "customer_member"]
```

### 份额与限流的 Prometheus 指标

在 `dynamic_rate_limiter_v3` 旁边启用 `prometheus` 回调后，限流器会发布每个团队在模型上的应得份额、超出幅度以及被拒绝的原因。有了这些序列，不用翻代理日志就能区分"被饿着的团队"和"超出份额的团队"。

```yaml
litellm_settings:
  callbacks: ["dynamic_rate_limiter_v3", "prometheus"]
  priority_reservation_settings:
    saturation_threshold: 0.5
    model_limit_borrowing_config:
      borrow_idle_capacity: ["team"]
```

| 指标 | 类型 | 含义 |
|--------|------|---------|
| `litellm_dynamic_limiter_share_tokens` | gauge | 该团队在本窗口内该模型上的 Token 份额，取团队最近一次结算请求时的值。即团队的 `model_tpm_limit`，或当 `team` 列在 `split_equally_among_active` 中时其在优先级份额中的切片，取两者中较小的一个。 |
| `litellm_dynamic_limiter_borrowed_tokens` | gauge | 本窗口内团队超出该份额已用的 Token。低于份额时为 `0`。 |
| `litellm_dynamic_limiter_throttled_total` | counter | 限流器拒绝的请求数，按团队、模型和原因细分。 |

两个 gauge 携带 `model_group`、`priority` 以及份额持有者的标签：`team` 与 `team_alias`、`hashed_api_key` 与 `api_key_alias`，或 `customer_org_id` 与 `customer_org_alias`。每条序列只填充自己持有者的标签，其余读作 `None`。counter 额外带 `rate_limit_type`（`tokens` 或 `requests`）和 `reason`。`reason` 标签的值就是调用方收到的 429 上的 `rate_limited_by` 头，因此仪表板和客户端日志永远一致。取值有 `model_per_team_saturated`（团队超出其 `model_tpm_limit` 或 `model_rpm_limit`，且模型已饱和）、`model_per_team_max_borrow_multiple`（团队在借用时撞上自己的 `model_limit_max_borrow_multiple` 上限）和 `priority_class_share_saturated`（团队超出其在类份额中的切片，且模型已饱和）。

两个 gauge 都会在请求结算时（无论成败）从实际用量刷新，停止发送流量的团队会保留上一次的值，直到它的下一个请求结算。在多个代理 worker 下，这些 gauge 按 `livemostrecent` 聚合：`/metrics` 上每个团队 × 模型只有一条序列，值来自结算该团队最近一次请求的 worker 所写入的数，而新窗口的第一次结算会替换旧窗口的值，无论由哪个 worker 处理。团队 A 在已饱和的模型上用超 100 的 Token 份额之后，抓取 `/metrics` 大致如下：

```
litellm_dynamic_limiter_share_tokens{model_group="my-model",priority="default",team="team-a",team_alias="analytics"} 100.0
litellm_dynamic_limiter_borrowed_tokens{model_group="my-model",priority="default",team="team-a",team_alias="analytics"} 260.0
litellm_dynamic_limiter_throttled_total{model_group="my-model",priority="default",rate_limit_type="tokens",reason="model_per_team_saturated",team="team-a",team_alias="analytics"} 4.0
```

指标输出端的故障只会记录日志，绝不会改变请求被放行还是被拒绝。

### 演示视频

这段视频完整演示了如何配置带优先级预留的动态限流，并通过 locust 压测验证其行为。

<iframe width="840" height="500" src="https://www.loom.com/embed/1b54b93139ee415d959402cc0629f3f7
" frameborder="0" webkitallowfullscreen mozallowfullscreen allowfullscreen></iframe>

## 在首选模型饱和之前先回退

有的团队在乎由哪个模型响应，有的团队只在乎有个好模型尽快响应。路由回退（fallback）通常在请求被拒绝之后才启动，于是灵活的团队会一直用首选模型直到它被占满，而只能用该模型的团队则陪着一起吃 429。启用 `dynamic_rate_limiter_v3` 后，密钥或团队可以在自己的 `router_settings` 里设置 `fallback_on_saturation`：只要所请求的模型到达 `saturation_threshold`（还有余量时）就立即沿着自己的回退列表走：

```bash
curl -X POST 'http://0.0.0.0:4000/team/new' \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY" \
  -H 'Content-Type: application/json' \
  -d '{
    "team_alias": "flexible-team",
    "models": ["luna", "opus"],
    "router_settings": {
      "fallbacks": [{"luna": ["opus"]}],
      "fallback_on_saturation": true
    }
  }'
```

该团队的密钥请求 `luna` 时，代理读取动态限流器已在追踪的 `luna` 饱和度（也就是把优先级预留切换到严格模式的那个值）。低于 `saturation_threshold` 时，请求照常发往 `luna`。达到或超过阈值时，请求走与"被本地限流拒绝"相同的路径：代理按顺序遍历 `luna` 的 `fallbacks` 条目，选用第一个自身低于阈值且能放行该请求的回退。回退列表按 Key > Team > Global 的顺序解析，因此自己没有 `fallbacks` 的密钥或团队会沿用路由器的。每个回退都要通过所有限流回退都要过的检查：调用方必须被允许调用它（见[回退时强制执行密钥的模型访问权限](https://docs.litellm.ai/docs/proxy/reliability#enforce-key-model-access-on-fallbacks)），其团队成员预算必须有余额，而且它必须支持请求的端点。没有合格的回退时，请求回到 `luna`，按原来的方式放行或限流，所以这个配置绝不会把 `luna` 本可服务的请求变成 429。

由回退服务的请求带有常规回退头，只是原因标注的是饱和，而不是拒绝请求的那个限制：

```text
x-litellm-attempted-fallbacks: 1
x-litellm-fallback-reason: rate_limit:model_saturation_fallback
```

请求计入实际服务它的模型。花费日志按 `opus` 的价格记录 `opus`，请求也计入 `opus` 的速率限制，从而把 `luna` 的容量留给只要 `luna` 的团队。没有设置 `fallback_on_saturation` 的密钥和团队不受影响，动态限流器不覆盖的模型也不受影响。阈值就是上文所述的 `priority_reservation_settings.saturation_threshold`，饱和度值会缓存 `saturation_check_cache_ttl` 秒，因此回退遍历最多可能滞后一个突发这么久。

## Azure 预配部署上的 PTU 份额上限

通过 `model_info.ptu_shares` 把一个 Azure 预配吞吐（PTU）部署拆分给多个团队时，无需手算任何 `model_tpm_limit` 就能得到按团队、按分钟的上限。代理会用内置的 Azure 容量表（每 PTU 的输入 TPM，以及该模型的输出/输入比）把各团队的份额换算出来，并按 Azure 的归一化 Token 对每个请求计费，因此份额变化时上限会跟着预留同步变化：

```yaml
model_list:
  - model_name: gpt-4.1-ptu
    litellm_params:
      model: azure/<your-deployment-name>
      api_key: os.environ/AZURE_API_KEY
      api_base: os.environ/AZURE_API_BASE
    model_info:
      id: gpt-4.1-ptu-shared
      base_model: gpt-4.1
      ptu_count: 50
      cost_per_ptu_per_hour: 1.0
      ptu_effective_from: "2026-01-01T00:00:00Z"
      ptu_shares:
        <team a id>: 30
        <team b id>: 20
```

团队 A 的 30 个 gpt-4.1 PTU 等于每分钟 30 x 3,000 = 90,000 个归一化 Token（输出按 4 倍计），超过之后的第一个请求会收到 429，团队 B 的 20 个 PTU 不受影响：

```json
{
  "error": {
    "message": "Rate limit exceeded for model_per_team_ptu: <team a id>:gpt-4.1-ptu. Limit type: tokens. Current limit: 90000, Remaining: 0. Limit resets at: ...",
    "type": "throttling_error",
    "code": "429"
  }
}
```

这个上限与团队的 `model_tpm_limit` 共用每分钟窗口，只需设置 `LITELLM_ENABLE_PTU_COST_ATTRIBUTION=True`；份额过滤本身（部署向哪些团队开放）不需要该标志即可生效。配置方法、按份额分摊成本，以及用量路由上的 PTU 小时数，见 [Azure PTU 固定成本归属](./ptu_flat_cost.md#%E6%88%90%E6%9C%AC%E5%A6%82%E4%BD%95%E8%AE%A1%E7%AE%97)
