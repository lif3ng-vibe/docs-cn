import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';
import Image from '@theme/IdealImage';

# 客户端侧 LLM 凭据


### 传入用户 LLM API 密钥与回退

允许终端用户传入自己的模型列表、API 地址、OpenAI API 密钥（任何 LiteLLM 支持的提供商）来发起请求。

**注意** 此功能与[虚拟密钥（virtual key）](./virtual_keys.md)无关。它适用于你想让用户传入自己真实 LLM API 密钥的场景。

:::info

**你可以将 litellm.RouterConfig 作为 `user_config` 传入，支持的完整参数列表见 https://github.com/BerriAI/litellm/blob/main/litellm/types/router.py**

:::

<Tabs>

<TabItem value="openai-py" label="OpenAI Python">

#### 步骤 1：定义用户模型列表与配置
```python
import os

user_config = {
    'model_list': [
        {
            'model_name': 'user-azure-instance',
            'litellm_params': {
                'model': 'azure/chatgpt-v-2',
                'api_key': os.getenv('AZURE_API_KEY'),
                'api_version': os.getenv('AZURE_API_VERSION'),
                'api_base': os.getenv('AZURE_API_BASE'),
                'timeout': 10,
            },
            'tpm': 240000,
            'rpm': 1800,
        },
        {
            'model_name': 'user-openai-instance',
            'litellm_params': {
                'model': '{{openai_small}}',
                'api_key': os.getenv('OPENAI_API_KEY'),
                'timeout': 10,
            },
            'tpm': 240000,
            'rpm': 1800,
        },
    ],
    'num_retries': 2,
    'allowed_fails': 3,
    'fallbacks': [
        {
            'user-azure-instance': ['user-openai-instance']
        }
    ]
}


```

#### 步骤 2：在 `extra_body` 中传入 user_config
```python
import openai
client = openai.OpenAI(
    api_key="sk-<your-litellm-api-key>",
    base_url="http://0.0.0.0:4000"
)

# send request to `user-azure-instance`
response = client.chat.completions.create(model="user-azure-instance", messages = [
    {
        "role": "user",
        "content": "this is a test request, write a short poem"
    }
], 
    extra_body={
      "user_config": user_config
    }
) # 👈 User config

print(response)
```

</TabItem>

<TabItem value="openai-js" label="OpenAI JS">

#### 步骤 1：定义用户模型列表与配置
```javascript
const os = require('os');

const userConfig = {
    model_list: [
        {
            model_name: 'user-azure-instance',
            litellm_params: {
                model: 'azure/chatgpt-v-2',
                api_key: process.env.AZURE_API_KEY,
                api_version: process.env.AZURE_API_VERSION,
                api_base: process.env.AZURE_API_BASE,
                timeout: 10,
            },
            tpm: 240000,
            rpm: 1800,
        },
        {
            model_name: 'user-openai-instance',
            litellm_params: {
                model: '{{openai_small}}',
                api_key: process.env.OPENAI_API_KEY,
                timeout: 10,
            },
            tpm: 240000,
            rpm: 1800,
        },
    ],
    num_retries: 2,
    allowed_fails: 3,
    fallbacks: [
        {
            'user-azure-instance': ['user-openai-instance']
        }
    ]
};
```

#### 步骤 2：将 `user_config` 作为参数传给 `openai.chat.completions.create`

```javascript
const { OpenAI } = require('openai');

const openai = new OpenAI({
  apiKey: "sk-<your-api-key>",
  baseURL: "http://0.0.0.0:4000"
});

async function main() {
  const chatCompletion = await openai.chat.completions.create({
    messages: [{ role: 'user', content: 'Say this is a test' }],
    model: '{{openai_small}}',
    user_config: userConfig // # 👈 User config
  });
}

main();
```

</TabItem>

</Tabs>

### 传入用户 LLM API 密钥与 API 地址

允许用户传入自己的 OpenAI API 密钥或 API 地址（任何 LiteLLM 支持的提供商）来发起请求。

具体做法如下：

#### 1. 为提供商启用可配置的客户端侧鉴权凭据

```yaml
model_list:
  - model_name: "fireworks_ai/*"
    litellm_params:
      model: "fireworks_ai/*"
      configurable_clientside_auth_params: ["api_base"]
      # OR 
      configurable_clientside_auth_params: [{"api_base": '^https://litellm.*direct\.fireworks\.ai/v1$'}] # 👈 regex
```

指定你允许用户自行配置的端点参数：

- api_base（支持正则表达式）
- base_url
- model_id，参见[让客户端选择部署的 `model_id`](#让客户端选择部署的-model_id)

若不做上述声明，也没有在代理全局开启 `general_settings.allow_client_side_credentials: true`，请求体中设置了 `api_base` 或 `base_url` 的请求会被拒绝，并返回 `Rejected Request: api_base is not allowed in request body`。

`api_key` 无需列入其中。请求体中的 `api_key` 在任何部署上都会被接受，无论该部署是不是通配路由，且只会在该次请求中替换部署已配置的密钥。请求体中作为 `api_key` 传入的 JSON 对象，或被转发的 `x-api-key` 请求头（例如一份凭据文档），会被拒绝，除非设置了 `general_settings.allow_client_side_credentials: true` <SinceVersion v="1.114.0" />。若想把用户的密钥以提供商请求头的形式发送（例如 Anthropic 的 `x-api-key`），参见[透传 LLM 提供商鉴权请求头](./forward_client_headers.md#转发-llm-提供商认证请求头)。

（各提供商特有的鉴权参数请查阅[提供商文档](../providers/)，例如 `vertex_project`）


#### 2. 测试一下

```python
import openai
client = openai.OpenAI(
    api_key="sk-<your-litellm-api-key>",
    base_url="http://0.0.0.0:4000"
)

# request sent to model set on litellm proxy, `litellm --model`
response = client.chat.completions.create(model="{{openai_small}}", messages = [
    {
        "role": "user",
        "content": "this is a test request, write a short poem"
    }
], 
    extra_body={"api_key": "my-bad-key", "api_base": "https://litellm-dev.direct.fireworks.ai/v1"}) # 👈 clientside credentials

print(response)
```

更多示例：
<Tabs>
<TabItem value="openai-py" label="Azure 凭据">

通过 OpenAI 客户端的 `extra_body` 参数传入 litellm_params（例如 api_key、api_base 等）。

```python
import openai
client = openai.OpenAI(
    api_key="sk-<your-litellm-api-key>",
    base_url="http://0.0.0.0:4000"
)

# request sent to model set on litellm proxy, `litellm --model`
response = client.chat.completions.create(model="{{openai_small}}", messages = [
    {
        "role": "user",
        "content": "this is a test request, write a short poem"
    }
], 
    extra_body={
      "api_key": "my-azure-key",
      "api_base": "my-azure-base",
      "api_version": "my-azure-version"
    }) # 👈 User Key

print(response)
```


</TabItem>
<TabItem value="openai-js" label="OpenAI JS">

在 JS 中，OpenAI 客户端支持照常在 `create(..)` 请求体里传参。

```javascript
const { OpenAI } = require('openai');

const openai = new OpenAI({
  apiKey: "sk-<your-api-key>",
  baseURL: "http://0.0.0.0:4000"
});

async function main() {
  const chatCompletion = await openai.chat.completions.create({
    messages: [{ role: 'user', content: 'Say this is a test' }],
    model: '{{openai_small}}',
    api_key: "my-bad-key" // 👈 User Key
  });
}

main();
```
</TabItem>
</Tabs>

### 让客户端选择部署的 `model_id`

<SinceVersion v="1.109.0" />

如果某个部署设置了 `model_id`（例如 SageMaker 推理组件、Bedrock 模型 ID 或 ARN），LiteLLM 会使用该部署上的值，并忽略请求体中的任何 `model_id`，除非该部署按下文说明做了声明。通过在 `extra_headers` 中设置 `X-Amzn-SageMaker-Inference-Component` 请求头的 SageMaker 部署也以同样方式固定。该规则同时适用于代理请求和 SDK 的 `Router` 调用。

要让客户端自行选择某个部署上的值，在该部署的 `configurable_clientside_auth_params` 中列出 `model_id`：

```yaml
model_list:
  - model_name: my-sagemaker
    litellm_params:
      model: sagemaker_chat/<your-endpoint-name>
      model_id: <default-inference-component>
      configurable_clientside_auth_params: ["model_id"]
```

向 `my-sagemaker` 发送请求时，如果请求体里带有 `"model_id": "<other-inference-component>"`，就会被路由到该组件；不带 `model_id` 的请求则路由到 `<default-inference-component>`。`general_settings.allow_client_side_credentials: true` 并不构成声明，因此已固定的 `model_id` 依然保持不变。既未设置 `model_id` 也未设置 SageMaker 请求头的部署，仍会使用请求中的 `model_id`。在 1.109.0 之前，请求体中的 `model_id` 会优先于部署上的值。SageMaker 示例参见[在部署上固定推理组件](../providers/aws_sagemaker.md#%E4%BB%A5%E5%8F%82%E6%95%B0%E5%BD%A2%E5%BC%8F%E4%BC%A0%E9%80%92%E5%87%AD%E8%AF%81---completion)。

### 传入提供商特有参数（如区域、项目 ID 等）

在客户端一侧指定请求 Vertex AI 时使用的区域、项目 ID 等参数。

`vertex_location`、`vertex_project`、`vertex_ai_location` 和 `vertex_ai_project` 会覆盖部署上设置的区域和项目，因此默认情况下，代理会拒绝请求体中的这些参数，并返回 `Rejected Request: vertex_location is not allowed in request body`。要让用户自行指定，可以在部署的 `configurable_clientside_auth_params` 中列出它们，或者在代理全局开启 `general_settings.allow_client_side_credentials: true`。

```yaml
model_list:
  - model_name: gemini-2.5-flash
    litellm_params:
      model: vertex_ai/gemini-2.5-flash
      vertex_project: my-project
      vertex_location: europe-west4
      configurable_clientside_auth_params: ["vertex_location"] # 👈 lets the request pick the region
```

当多个部署共用一个模型名时，每一个部署都必须列出该参数，因为决定由哪个部署来服务请求的是路由器，而不是请求本身。`model_group_alias` 把该名称路由到的模型组，以及请求或路由器的 `fallbacks` 可能把它切换到的每一个回退目标，也同样如此，因为它们服务的都是同一个请求。只有 Vertex AI、Gemini 和 GDC 部署会读取这四个参数，所以部署全部使用其他提供商的模型组无需为它们做声明。

这条逐部署规则覆盖 `configurable_clientside_auth_params` 的每一项，包括 `api_base`，因此只有部分部署列出 `api_base` 的模型组现在会拒绝它。对于在 URL 中点名模型的路径，例如 `/v1beta/models/<model>:generateContent` 和 Azure 的 `/openai/deployments/<model>/chat/completions`，代理会检查该模型的各个部署。点名超过 100 个回退模型的请求会被拒绝。

:::info

自 <SinceVersion v="1.111.0" /> 起，代理会在没有声明时拒绝这些参数，并为每一项声明检查每个部署。更早的版本会接受任何请求体中的 Vertex 参数，并且整个模型组只读取某一个部署的声明，因此如果你的用户会发送这些参数，请在升级前把声明加到每个部署上。

:::

代理会以同样的方式拒绝请求体中的 `aws_access_key_id`、`aws_secret_access_key` 和 `aws_session_token`，报 `Rejected Request: aws_access_key_id is not allowed in request body`，前提是请求可达的某个部署使用 Bedrock、SageMaker、AWS Polly 或 AWS Textract，或者请求没有指定模型。`aws_region_name` 只有在这种部署自己设置了 `aws_region_name` 或某个 `litellm_credential_name` 时才会被拒绝。两者都不设置的部署仍会从请求中获取区域。启用方式相同：在每个部署的 `configurable_clientside_auth_params` 中列出该参数，或者设置 `general_settings.allow_client_side_credentials: true`。 <SinceVersion v="1.117.0" />

```yaml
model_list:
  - model_name: bedrock-claude
    litellm_params:
      model: bedrock/anthropic.claude-haiku-5-5
      aws_region_name: us-east-1
      configurable_clientside_auth_params: ["aws_region_name"] # 👈 lets the request pick the region
```

凡是在代理请求体中传入的值，LiteLLM 都会对照已映射的 openai / litellm 鉴权参数进行检查。

未被映射的参数将被视为提供商特有参数，并原样透传给提供商，进入 LLM API 的请求体。

```python
import openai
client = openai.OpenAI(
    api_key="sk-<your-litellm-api-key>",
    base_url="http://0.0.0.0:4000"
)

# request sent to model set on litellm proxy, `litellm --model`
response = client.chat.completions.create(
    model="gemini-2.5-flash",
    messages = [
        {
            "role": "user",
            "content": "this is a test request, write a short poem"
        }
    ],
    extra_body={ # pass any additional litellm_params here
        "vertex_location": "us-central1"
    }
)

print(response)
```

### 已存储的凭据（`litellm_credential_name`）

`litellm_credential_name` 按名称选择一个[可复用的提供商凭据](./model_management.md#可复用的提供商凭据)，因此默认情况下，代理会拒绝请求体中的这个参数。客户端 `user_config` 里给出的名称同样如此。发送它的密钥会得到 HTTP 401：

```
Rejected Request: litellm_credential_name is not allowed in request body. Clientside passthrough of a stored credential requires `general_settings.allow_client_side_credentials = true` in your proxy config.yaml. This proxy-wide setting also permits other credential and endpoint overrides.
```

代理管理密钥和主密钥仍然可以按名称指定已存储的凭据。把 `litellm_credential_name` 列入部署的 `configurable_clientside_auth_params` 并不会放行它。要让每个密钥都能指定，请设置 `general_settings.allow_client_side_credentials: true`，这也会对本页的其他凭据与端点字段对所有密钥放行。更推荐的做法是用 `litellm_credential_name` 把凭据挂到某个部署的 `litellm_params` 上，让客户端调用那个模型。
