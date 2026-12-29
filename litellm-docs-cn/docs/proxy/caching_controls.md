---
title: 缓存控制
description: 控制 LiteLLM 代理缓存哪些内容、缓存多久，可按请求、按虚拟密钥或在整个代理范围内设置。
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';
import SinceVersion from '@site/src/components/SinceVersion';

# 缓存控制

缓存一旦开启，就会作用于所有受支持的调用类型。本页介绍如何缩小这一范围：在请求体里传入 `cache` 对象按请求控制，通过密钥元数据按虚拟密钥（virtual key）控制，以及通过 `cache_params` 在整个代理范围内控制。

## 动态缓存控制

| 参数        | 类型             | 说明                                                                              |
| ----------- | ---------------- | --------------------------------------------------------------------------------- |
| `ttl`       | _Optional(int)_  | 按用户自定义的时长（秒）缓存响应                                                  |
| `s-maxage`  | _Optional(int)_  | 只接受在用户自定义时间范围（秒）以内的缓存响应                                    |
| `no-cache`  | _Optional(bool)_ | 为 true 时跳过缓存查询，重新获取一条全新响应。响应仍会写入缓存                     |
| `no-store`  | _Optional(bool)_ | 为 true 时，响应不会写入缓存                                                       |
| `namespace` | _Optional(str)_  | 将响应缓存到用户自定义的命名空间下                                                |

每个缓存参数都可以按请求单独控制。下面给出每个参数的示例：

### `ttl`

设置缓存响应的时长（秒）。

<Tabs>
<TabItem value="openai" label="OpenAI Python SDK">

```python
from openai import OpenAI

client = OpenAI(
    api_key="your-api-key",
    base_url="http://0.0.0.0:4000"
)

chat_completion = client.chat.completions.create(
    messages=[{"role": "user", "content": "Hello"}],
    model="{{openai_small}}",
    extra_body={
        "cache": {
            "ttl": 300  # Cache response for 5 minutes
        }
    }
)
```

</TabItem>

<TabItem value="curl" label="curl">

```shell
curl http://localhost:4000/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -d '{
    "model": "{{openai_small}}",
    "cache": {"ttl": 300},
    "messages": [
      {"role": "user", "content": "Hello"}
    ]
  }'
```

</TabItem>
</Tabs>

### `s-maxage`

只接受不超过指定时长（秒）的缓存响应。

<Tabs>
<TabItem value="openai" label="OpenAI Python SDK">

```python
from openai import OpenAI

client = OpenAI(
    api_key="your-api-key",
    base_url="http://0.0.0.0:4000"
)

chat_completion = client.chat.completions.create(
    messages=[{"role": "user", "content": "Hello"}],
    model="{{openai_small}}",
    extra_body={
        "cache": {
            "s-maxage": 600  # Only use cache if less than 10 minutes old
        }
    }
)
```

</TabItem>

<TabItem value="curl" label="curl">

```shell
curl http://localhost:4000/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -d '{
    "model": "{{openai_small}}",
    "cache": {"s-maxage": 600},
    "messages": [
      {"role": "user", "content": "Hello"}
    ]
  }'
```

</TabItem>
</Tabs>

### `no-cache`

跳过缓存查询，获取一条全新响应。全新响应仍会写入缓存，因此还需同时设置 `no-store`，才能确保请求完全不进入缓存。

<Tabs>
<TabItem value="openai" label="OpenAI Python SDK">

```python
from openai import OpenAI

client = OpenAI(
    api_key="your-api-key",
    base_url="http://0.0.0.0:4000"
)

chat_completion = client.chat.completions.create(
    messages=[{"role": "user", "content": "Hello"}],
    model="{{openai_small}}",
    extra_body={
        "cache": {
            "no-cache": True  # Skip cache check, get fresh response
        }
    }
)
```

</TabItem>

<TabItem value="curl" label="curl">

```shell
curl http://localhost:4000/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -d '{
    "model": "{{openai_small}}",
    "cache": {"no-cache": true},
    "messages": [
      {"role": "user", "content": "Hello"}
    ]
  }'
```

</TabItem>
</Tabs>

### `no-store`

不把响应存入缓存。

<Tabs>
<TabItem value="openai" label="OpenAI Python SDK">

```python
from openai import OpenAI

client = OpenAI(
    api_key="your-api-key",
    base_url="http://0.0.0.0:4000"
)

chat_completion = client.chat.completions.create(
    messages=[{"role": "user", "content": "Hello"}],
    model="{{openai_small}}",
    extra_body={
        "cache": {
            "no-store": True  # Don't cache this response
        }
    }
)
```

</TabItem>

<TabItem value="curl" label="curl">

```shell
curl http://localhost:4000/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -d '{
    "model": "{{openai_small}}",
    "cache": {"no-store": true},
    "messages": [
      {"role": "user", "content": "Hello"}
    ]
  }'
```

</TabItem>
</Tabs>

### `namespace`

将响应存到指定的缓存命名空间下。

<Tabs>
<TabItem value="openai" label="OpenAI Python SDK">

```python
from openai import OpenAI

client = OpenAI(
    api_key="your-api-key",
    base_url="http://0.0.0.0:4000"
)

chat_completion = client.chat.completions.create(
    messages=[{"role": "user", "content": "Hello"}],
    model="{{openai_small}}",
    extra_body={
        "cache": {
            "namespace": "my-custom-namespace"  # Store in custom namespace
        }
    }
)
```

</TabItem>

<TabItem value="curl" label="curl">

```shell
curl http://localhost:4000/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -d '{
    "model": "{{openai_small}}",
    "cache": {"namespace": "my-custom-namespace"},
    "messages": [
      {"role": "user", "content": "Hello"}
    ]
  }'
```

</TabItem>
</Tabs>

### `Cache-Control` 请求头

无法在请求体中加入 `cache` 字段的客户端，可以改为发送标准的 HTTP `Cache-Control` 请求头。<SinceVersion v="1.112.0" /> 代理会从中读取 `no-cache` 与 `no-store`，并按上文请求体控制项的方式应用。

<Tabs>
<TabItem value="openai" label="OpenAI Python SDK">

```python
from openai import OpenAI

client = OpenAI(
    api_key="your-api-key",
    base_url="http://0.0.0.0:4000"
)

chat_completion = client.chat.completions.create(
    messages=[{"role": "user", "content": "Hello"}],
    model="{{openai_small}}",
    extra_headers={"Cache-Control": "no-cache"}  # Skip the cached response for this request
)
```

</TabItem>

<TabItem value="curl" label="curl">

```shell
curl http://localhost:4000/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -H "Cache-Control: no-cache" \
  -d '{
    "model": "{{openai_small}}",
    "messages": [
      {"role": "user", "content": "Hello"}
    ]
  }'
```

</TabItem>
</Tabs>

请求头里只会读取 `no-cache` 与 `no-store`，`max-age`、`s-maxage` 等其他指令一律忽略。请求体 `cache` 字段中的值优先于请求头。当虚拟密钥设置了 `allowed_cache_controls` 时，不在该列表内的请求头指令会被忽略而不是拒绝。下文介绍的密钥元数据缓存控制，同样以这种方式优先于请求头。对于设置了 `cache` 元数据的密钥，只有当请求体同时发送 `"use-cache": true` 时，请求头才会生效。因此，只能设置请求头的客户端，其请求头在这类密钥上会被忽略。

有些 HTTP 客户端（例如 Postman）会在每个请求中默认发送 `Cache-Control: no-cache`，除非它们的密钥按上文所述配置为忽略请求头，否则这类请求永远拿不到缓存响应。

## 按密钥的缓存控制

在虚拟密钥的元数据中设置 `cache` 字段，代理就会把它应用到使用该密钥发出的每个请求上，客户端无需任何改动。这是让某一类流量绕开缓存、其余场景照常缓存的常用做法。要做到这一点，需要同时设置 `no-cache` 与 `no-store`。只设 `no-cache` 只会跳过缓存读取，该密钥的响应仍会写入缓存。

```shell
curl http://localhost:4000/key/generate \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "metadata": {"cache": {"no-cache": true, "no-store": true}}
  }'
```

密钥级缓存控制支持：`ttl`、`s-maxage`、`no-cache`、`no-store`。密钥还可以设置 `"use-cache": false`，它不会应用到请求上，但会让请求自身的控制项及其 `use-cache` 被丢弃（见下文说明）。在 `default_on` 代理上，该密钥的请求仍会被缓存。密钥自身的 `"use-cache": true` 会被忽略，因此在 `default_off` 代理上，每个请求仍需自行发送它，除非有 `cache_params` 设置把缓存打开（见下文说明）。

如果密钥还设置了 `allowed_cache_controls`，那么要么把它的 `cache` 所设置的每个控制项（即本例中的 `no-cache` 与 `no-store`）都放进列表，要么把列表留空。空列表还有一个效果：解除对客户端可发送哪些控制项的限制。代理目前也会对照该列表检查密钥自身的控制项，因此只要其中一项不在列表里，该密钥上的所有请求都会以 403 失败。

当密钥设置了 `cache` 时，请求自身的缓存控制项只有在请求以 `"use-cache": true` 显式开启时才会生效。<SinceVersion v="1.111.0" /> 此时密钥的控制项会叠加在其上，两者设置同一控制项时以密钥为准。未发送 `"use-cache": true` 的请求，其自身的缓存控制项会被丢弃，仅应用密钥的控制项。`Cache-Control` 请求头中的控制项遵循与请求体 `cache` 字段相同的规则。设置了 `"no-cache": true` 或 `"use-cache": false` 的密钥，同样会丢弃请求的控制项及其 `use-cache`。因此在 [`default_off`](#set-caching-default-off-opt-in-only) 代理上，该密钥的请求永远不会被缓存（下文所述的 `cache_params` 情形除外）。如果密钥还设置了 `allowed_cache_controls`，那么只有当请求的每个控制项（包括 `use-cache`）都在该列表内时才会生效；否则它们会被无声丢弃，请求会按未发送 `cache` 字段的情况处理。

在密钥（或其用户、其团队）的元数据中设置带 `"enabled": true` 的 `cache_params`，即使在 `default_off` 代理上也能在不使用 `use-cache` 的情况下开启缓存。<SinceVersion v="1.113.0" /> 这是管理界面（Admin UI）中密钥／用户／团队页面上的"响应缓存"设置所保存的元数据 `cache_params`，与 `litellm_settings` 下代理级的 `cache_params` 是两回事。对密钥而言，它看起来像这样：

```json
{"metadata": {"cache_params": {"enabled": true}}}
```

在这类代理上使用精确缓存时，设置了 `no-cache` 或 `"use-cache": false` 的密钥仍然不会被缓存。使用语义缓存（semantic caching）时，该设置的优先级高于密钥的 `"use-cache": false`，并且只设了 `no-cache` 的密钥仍会写入其响应。在 `default_on` 代理上，该设置对这些密钥没有影响。同时设置了 `no-cache` 与 `no-store` 的密钥在任何情况下都不会被缓存。

<SinceVersion v="1.113.0" /> 在设置了 `cache` 元数据的密钥上，请求的 `namespace` 总是被丢弃。

## 按模型的缓存控制

在模型的 `litellm_params` 下设置 `cache`，代理就会把它应用到路由至该部署（deployment）的每个请求上，客户端无需任何改动。可用的控制项与请求体相同：`ttl`、`s-maxage`、`no-cache`、`no-store`。没有设置 `cache` 的模型则沿用代理级缓存设置。

```yaml
model_list:
  - model_name: cached-long
    litellm_params:
      model: openai/gpt-4o
      cache: {ttl: 3600}          # cache for 1 hour
  - model_name: cached-short
    litellm_params:
      model: openai/gpt-4o-mini
      cache: {ttl: 60}            # cache for 1 minute
  - model_name: uncached
    litellm_params:
      model: anthropic/claude-sonnet-4-5
      cache: {no-cache: true, no-store: true}   # never read from or write to the cache
      allowed_response_cache_overrides: []   # clients cannot change this
  - model_name: default
    litellm_params:
      model: openai/gpt-4o        # no cache setting, uses litellm_settings

litellm_settings:
  cache: true
```

该设置按部署生效。多个部署共用同一个 `model_name` 时，需要在每个部署上都写一遍。

设置了 `allowed_response_cache_overrides` 的模型，也会决定其回退（fallback）模型的缓存行为。当该模型的请求由一个自身未设置 `allowed_response_cache_overrides` 的回退模型服务时，所请求模型的 `cache` 控制项会覆盖回退模型的，回退模型则保留所请求模型未设置的控制项。当回退模型有自己的 `allowed_response_cache_overrides` 时，每个控制项取更严格的值：任一模型设置了 `no-cache` 或 `no-store` 就保持开启，寿命更短者生效。请求中的控制项只有在两个模型都允许时才会被采纳。未设置 `allowed_response_cache_overrides` 的模型，其每个回退模型各按自身设置行事。

当虚拟密钥自身的 `cache` 控制项不比模型的宽松时，它们仍会在设置了 `allowed_response_cache_overrides` 的模型上生效：密钥设了 `no-store` 或 `no-cache`，即使模型的列表里没有这两项，该密钥的请求依旧不缓存；模型把同一控制项设为相等或更长的寿命时，密钥的 `ttl` 或 `s-maxage` 仍然成立。凡是会放宽模型规则的密钥控制项都会被忽略，并照常在响应头中列出。

### 选择客户端可覆盖哪些控制项

模型的 `cache` 与请求的 `cache` 会逐个控制项进行合并。模型的值是每个控制项的默认值，默认情况下请求可以覆盖它发送的控制项，其余保持不变。向上面的 `uncached` 模型发送 `"cache": {"ttl": 600}` 的请求只会改动 `ttl`；`no-cache` 与 `no-store` 保持不变。

在同一个 `litellm_params` 下添加 `allowed_response_cache_overrides`，即可列出请求可以在该模型上设置的控制项。列表之外的请求控制项会被忽略，改用模型的值。

| `allowed_response_cache_overrides` | 客户端在该模型上可以改动的控制项 |
|---|---|
| 未设置 | 它发送的任意控制项 |
| `[]` | 均不可，模型的 `cache` 被锁定 |
| `["ttl"]` | 仅 `ttl` |
| `["no-cache", "no-store"]` | 可以选择不使用缓存，但不能改动 `ttl` |

被忽略的控制项不会被无声丢弃。响应会携带 `x-litellm-ignored-cache-controls` 响应头，列出每一个被忽略的控制项，请求本身仍然成功。

```shell
curl -i http://localhost:4000/v1/chat/completions   -H "Authorization: Bearer $LITELLM_API_KEY"   -H "Content-Type: application/json"   -d '{
    "model": "uncached",
    "messages": [{"role": "user", "content": "Hello"}],
    "cache": {"ttl": 600, "no-store": false}
  }'

# HTTP/1.1 200 OK
# x-litellm-ignored-cache-controls: ttl,no-store
```

这与虚拟密钥上的 `allowed_cache_controls` 不同，后者会以 403 拒绝列表之外的控制项（设置了 `cache` 元数据的密钥除外——此时请求的控制项只会被丢弃，参见[按密钥的缓存控制](#per-key-cache-controls)）。它也与提供商的提示词缓存（prompt caching）无关，例如 Anthropic 在消息块上的 `cache_control`，本设置不会触及。

### 优先级顺序

`litellm_settings` 中的代理级设置决定缓存是否开启，并提供默认 `ttl`。模型的 `cache` 会为其部署覆盖这些默认值。接下来是请求的控制项，按以下顺序解析：虚拟密钥的元数据，然后是请求体的 `cache` 字段，最后是 `Cache-Control` 请求头。在设置了 `cache` 元数据的密钥上，只有当请求发送 `"use-cache": true` 时，请求体与请求头的控制项才会生效（[按密钥的缓存控制](#per-key-cache-controls)对此有说明）。其结果会在模型允许的每个控制项上覆盖模型的值，因此模型的 `allowed_response_cache_overrides` 同样适用于来自虚拟密钥的控制项。当代理完全没有配置缓存时，任何请求或密钥设置都无法将其打开。在 `default_off` 代理上，`cache_params` 设置可以把缓存打开（[按密钥的缓存控制](#per-key-cache-controls)对此有说明）。

## 将缓存设为默认关闭（仅限显式开启）

1. **为缓存设置 `mode: default_off`**

```yaml
model_list:
  - model_name: fake-openai-endpoint
    litellm_params:
      model: openai/fake
      api_key: fake-key
      api_base: https://exampleopenaiendpoint-production.up.railway.app/

# default off mode
litellm_settings:
  set_verbose: True
  cache: True
  cache_params:
    mode: default_off # 👈 Key change cache is default_off
```

2. **缓存默认关闭时显式启用缓存**

<Tabs>
<TabItem value="openai" label="OpenAI Python SDK">

```python
import os
from openai import OpenAI

client = OpenAI(api_key="<litellm-api-key>", base_url="http://0.0.0.0:4000")

chat_completion = client.chat.completions.create(
    messages=[
        {
            "role": "user",
            "content": "Say this is a test",
        }
    ],
    model="{{openai_small}}",
    extra_body = {        # OpenAI python accepts extra args in extra_body
        "cache": {"use-cache": True}
    }
)
```

</TabItem>

<TabItem value="curl" label="curl">

```shell
curl http://localhost:4000/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -d '{
    "model": "{{openai_small}}",
    "cache": {"use-cache": true},
    "messages": [
      {"role": "user", "content": "Say this is a test"}
    ]
  }'
```

</TabItem>

</Tabs>

## 控制缓存对哪些调用类型生效（`/chat/completion`、`/embeddings` 等）

默认情况下，缓存对所有调用类型生效。通过在 `cache_params` 中设置 `supported_call_types`，可以控制缓存对哪些调用类型生效。

**缓存只对 `supported_call_types` 中指定的调用类型开启**

```yaml
litellm_settings:
  cache: True
  cache_params:
    type: redis
    supported_call_types:
      ["acompletion", "atext_completion", "aembedding", "atranscription", "aresponses"]
      # /chat/completions, /completions, /embeddings, /audio/transcriptions, /v1/responses
```

### 把调用类型排除在缓存之外

`excluded_call_types` 已通过 [PR #52902](https://github.com/BerriAI/litellm/pull/52902) 合入 LiteLLM `main` 分支，尚未包含在任何正式发布版本中。

`excluded_call_types` 会从 `supported_call_types`（未设置时则从默认列表）中移除指定的调用类型，其余调用类型的缓存行为保持不变。`embedding` 与 `aembedding` 要同时列出，因为代理上的 `/embeddings` 以 `aembedding` 运行，而 SDK 的 `embedding()` 调用以 `embedding` 运行。

```yaml
litellm_settings:
  cache: True
  cache_params:
    type: redis
    excluded_call_types: ["embedding", "aembedding"]
```

被排除的调用类型既不读缓存也不写缓存，因此在排除之前已缓存的条目不会再被返回。该设置不会删除既有条目；它们原有的过期与淘汰规则照旧生效。不设置或设为空的 `excluded_call_types` 不会带来任何变化，`supported_call_types: []` 或 `null` 依旧什么都不缓存。嵌入默认仍是缓存的。关于何时使用该设置，参见[防止嵌入把速率限制与花费数据挤出缓存](./caching_redis.md#%E9%98%B2%E6%AD%A2%E5%B5%8C%E5%85%A5%E6%8A%8A%E9%80%9F%E7%8E%87%E9%99%90%E5%88%B6%E4%B8%8E%E8%8A%B1%E8%B4%B9%E6%95%B0%E6%8D%AE%E6%8C%A4%E5%87%BA%E7%BC%93%E5%AD%98)。

## 仅为代理开启缓存，而不作用于实际的 LLM API 调用

如果你只是想启用限流（rate limiting）、跨实例负载均衡（load balancing）这类功能，就可以用这个配置。

将 `supported_call_types` 设为 `[]`，即可在实际 API 调用上关闭缓存。

```yaml
litellm_settings:
  cache: True
  cache_params:
    type: redis
    supported_call_types: []
```

## 删除缓存键：`/cache/delete` {#deleting-cache-keys---cachedelete}

要删除某个缓存键，向 `/cache/delete` 发送请求，并在 `keys` 中指定要删除的键。

示例

```shell
curl -X POST "http://0.0.0.0:4000/cache/delete" \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -d '{"keys": ["586bf3f3c1bf5aecb55bd9996494d3bbc69eb58397163add6d49537762a7548d", "key2"]}'
```

```shell
# {"status":"success"}
```

### 查看响应中的缓存键

可以在响应头中查看 cache_key。命中缓存时，缓存键会通过 `x-litellm-cache-key` 响应头返回。

```shell
curl -i --location 'http://0.0.0.0:4000/chat/completions' \
    --header "Authorization: Bearer $LITELLM_API_KEY" \
    --header 'Content-Type: application/json' \
    --data '{
    "model": "{{openai_small}}",
    "user": "ishan",
    "messages": [
        {
        "role": "user",
        "content": "what is litellm"
        }
    ],
}'
```

LiteLLM 代理返回的响应

```text
date: Thu, 04 Apr 2024 17:37:21 GMT
content-type: application/json
x-litellm-cache-key: 586bf3f3c1bf5aecb55bd9996494d3bbc69eb58397163add6d49537762a7548d

{
    "id": "chatcmpl-9ALJTzsBlXR9zTxPvzfFFtFbFtG6T",
    "choices": [
        {
            "finish_reason": "stop",
            "index": 0,
            "message": {
                "content": "I'm sorr.."
                "role": "assistant"
            }
        }
    ],
    "created": 1712252235,
}

```

## 提供商特有可选参数的缓存

默认情况下，LiteLLM 的缓存键只包含标准 OpenAI 参数。但部分提供商（provider，如 Vertex AI）会使用一些影响输出的额外参数，这些参数不会被纳入标准缓存键的生成过程。

### 开启提供商特有参数缓存

在 `config.yaml` 中加入以下设置，即可把提供商特有的可选参数纳入缓存键：

```yaml
litellm_settings:
  cache: True
  cache_params:
    type: "redis"
  enable_caching_on_provider_specific_optional_params: True  # Include provider-specific params in cache keys
```

## 精确响应缓存的分区

<SinceVersion v="1.114.0" />（同时已回移至 `v1.108.32`、`v1.112.8` 与 `v1.113.6`）{/* keep-version-note */}

精确响应缓存条目会按调用方身份分区，因此一个虚拟密钥无法读取其他调用方的缓存响应。默认情况下，条目按虚拟密钥隔离（`exact_cache_scope: "key"`）。由于密钥之间默认不再共享缓存响应，如果此前多个密钥曾互相命中对方的缓存条目，升级后的缓存命中数会减少。在 `cache_params` 下设置 `exact_cache_scope: "team"`（或通过缓存设置 API），即可在同一团队的各密钥之间共享缓存响应：

```yaml
litellm_settings:
  cache: true
  cache_params:
    type: "redis"
    exact_cache_scope: "team"  # "key" (default) or "team"
```

在 `exact_cache_scope: "team"` 下，请求没有所属团队时会回退到按密钥分区。未经身份验证的调用方，或没有密钥／用户身份的调用方，不会共享一个全局缓存分区。
