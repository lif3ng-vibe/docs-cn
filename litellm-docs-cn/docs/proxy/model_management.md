---
keywords: [add models to gateway, manage gateway models, model onboarding]
---

import Image from '@theme/IdealImage';

# 模型管理

打开 `STORE_MODEL_IN_DB` 后，模型不再存放在静态的 `config.yaml` 里，而是进入数据库。这意味着上线后的日常调整都可以直接在管理界面（Admin UI）完成：新增模型、修改价格、轮换提供商密钥、下线某个部署，全程无需改配置文件，也无需重启代理。

本页介绍这些日常运维操作。如果你要添加第一个模型，请先从[快速上手](./docker_quick_start.md)开始，它会带你完成启动、接入提供商和发起第一个请求。等网关跑起来、想要管理已有模型时，再回到本页。

## 模型列表

想在应用里不改名字的情况下跟进某个模型系列，可以使用[最新模型别名（latest model alias）](https://docs.litellm.ai/docs/model_latest_aliases)，例如 `openai/gpt-luna-latest`。

进入 **Models + Endpoints**，打开 **All Models** 标签页，即可看到网关当前服务的所有模型。每一行都展示对外模型名、底层提供商与 litellm 模型，以及每个 Token 的输入与输出成本——LiteLLM 会自动从[模型成本表](https://github.com/BerriAI/litellm/blob/main/model_prices_and_context_window.json)映射这些价格。

每个模型上的徽标标明它的来源：通过 UI 或 API 添加的模型带 database 徽标，从 `config.yaml` 加载的模型则标记为 config。这个区分很重要，因为 config 模型无法在 UI 中编辑（见下文[数据库模型与 config.yaml 模型](#数据库模型与-configyaml-模型)）。列表太长时，可以用搜索框和提供商筛选器快速定位你关心的模型。

<Image img={require('../../img/ui_models_table.png')} alt="管理界面的 All Models 列表" />

## 查看与编辑模型

在列表中点击某个 Model ID 即可进入其详情页。**Overview** 标签页汇总了模型的设置与提供商信息，**Raw JSON** 标签页则展示完整的存储定义，方便你确认网关里到底保存了什么。

点击 **Edit Settings** 即可直接修改该模型。你可以更新客户端调用的对外模型名、请求实际路由到的 litellm 模型名，也可以在需要覆盖自动映射价格时调整每 1M Token 的输入与输出成本。保存之后，更改立即对新的请求生效。

详情页还提供两个操作。**Test Connection** 会用已存储的凭据向提供商重新验证该模型，让你在客户端真正调用之前确认密钥仍然有效、新改的设置没有问题。**Delete Model** 则把模型从网关移除；对数据库模型而言，这一步会直接删除存储的定义。

<Image img={require('../../img/ui_model_detail.png')} alt="模型详情页：Edit Settings、Test Connection 与 Delete Model" />

## 可复用的提供商凭据

多数部署中，同一个提供商账户背后挂着好几个模型。与其把同一个 API 密钥反复粘贴到每个模型里，不如创建一份命名凭据（credential），一次创建、处处复用。

打开 **LLM Credentials** 标签页并点击 **Add Credential**。选择提供商、填入 API 密钥，再给凭据起个名字。表单字段会随所选提供商变化，例如选择 Vertex AI 后，出现的是 `Vertex Project`、`Vertex Location` 和 `Vertex Credentials`，而不是单个密钥输入框。

<Image
  img={require('../../img/ui_add_credential.png')}
  dark={require('../../img/ui_add_credential_dark.png')}
  alt="Add New Credential 弹窗，提供商选择 OpenAI"
/>

保存之后，凡是在添加或编辑模型的地方都可以使用这份凭据。在 Add Model 表单里，从 **Existing Credentials** 下拉框选中它即可，无需再手动输入密钥。反过来也可以：在模型详情页点击 **Re-use Credentials** 按钮，把某个已配置模型的凭据沉淀为命名凭据，供后续模型使用。挂接了命名凭据的模型会在 Usage 页面打上 `Credential: <name>` 标记，因此无需任何额外配置就能按凭据筛选花费，参见[凭据用量统计](./credential_usage_tracking.md)。

### 从环境变量或密钥管理器读取凭据值

凭据字段里可以放一个引用来代替密钥本身。把值填成 `os.environ/<NAME>`，网关在加载该凭据时会查找这个名字：先查你配置的[密钥管理器（secret manager）](../secret_managers/overview.md)（前提是已配置且允许读取该名字），再查网关自身的环境变量。这与模型自身字段携带 `os.environ/` 引用时的查找逻辑相同。

```bash
curl -X POST 'http://0.0.0.0:4000/credentials' \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY" \
  -H 'Content-Type: application/json' \
  -d '{
    "credential_name": "bedrock-prod",
    "credential_values": {
      "aws_access_key_id": "os.environ/BEDROCK_ACCESS_KEY_ID",
      "aws_secret_access_key": "os.environ/BEDROCK_SECRET_ACCESS_KEY",
      "aws_region_name": "us-west-2"
    },
    "credential_info": {"custom_llm_provider": "bedrock"}
  }'
```

数据库和凭据端点保存的只是引用，绝不保存它指向的密钥。网关每次从数据库重新加载模型与凭据时都会重新解析引用，因此只要密钥管理器自身的缓存过期，轮换后的密钥无需重启即可生效。对 HashiCorp Vault 来说，这个缓存时长为 `HCP_VAULT_REFRESH_INTERVAL` 秒（默认 86400），如果你的轮换频率高于这个间隔，请调低该值。

只有代理管理员才能在凭据上保存 `os.environ/` 引用，或编辑带有此类引用的凭据。网关每次重新加载凭据时都会重新读取各个名字，方式与读取模型字段相同。当某个名字从密钥管理器中被移除，或管理器无法访问时，一旦网关缓存的副本过期（对 HashiCorp Vault 来说是 `HCP_VAULT_REFRESH_INTERVAL` 秒），凭据就会停止发送该密钥。读取失败时，如果存在同名环境变量，网关会改用它，这与模型字段的处理一致。无法读取的名字会按原样发送，从而被提供商拒绝。每种情况下网关日志都会写明凭据与引用。

在 URL 中指定项目与位置的 Vertex AI 透传请求，会继续使用模型加载时读到的值。要应用轮换后的密钥，请重启网关或重新保存该模型。

## 工作负载身份凭据

使用来自网关运行时的 OIDC token 向模型提供商做身份验证，无需静态的提供商密钥。这类凭据应放在模型的 `litellm_params` 上。要让调用方向网关做身份验证，见 [JWT (OIDC)](./token_auth.md)。

支持 OIDC 引用的凭据字段包括 [Amazon Bedrock](../providers/bedrock.md) 的 `aws_web_identity_token` 和 [Azure OpenAI](../providers/azure/azure.md) 的 `azure_ad_token`。引用的形式为 `oidc/<source>/<audience>`；对不使用 audience 的来源可省略该部分。

| 运行时或 Token 来源 | 引用格式 | 支持自定义 audience |
| --- | --- | --- |
| Google Cloud Run | `oidc/google/<audience>` | 是 |
| GitHub Actions | `oidc/github/<audience>` | 是 |
| CircleCI | `oidc/circleci/` 或 `oidc/circleci_v2/` | 否 |
| Azure Kubernetes Service | `oidc/azure/` | 否 |
| Azure AD | `oidc/azure/<audience>` | 是 |
| Token 文件 | `oidc/file//var/run/secrets/token` | 否 |
| 含 token 的环境变量 | `oidc/env/TOKEN_VARIABLE` | 否 |
| 含 token 文件路径的环境变量 | `oidc/env_path/TOKEN_PATH_VARIABLE` | 否 |

使用引用前，先配置好提供商的信任关系与权限。例如 Bedrock 需要一个信任该 token 签发方的 IAM 角色，而 Azure OpenAI 需要一个带联合凭据（federated credential）且有权访问目标资源的应用。对 Bedrock，在 `aws_web_identity_token` 之外还要设置 `aws_role_name` 和 `aws_session_name`。对 Azure OpenAI，为负责交换 token 的应用设置 `AZURE_CLIENT_ID` 和 `AZURE_TENANT_ID`。若运行时来源可用，优先使用它，例如 `oidc/azure/`。

对 `oidc/file/`，解析出的绝对路径（包括符号链接解析后的路径）必须位于 `/var/run/secrets` 或 `/run/secrets` 之内。要使用其他凭据目录，可把 `LITELLM_OIDC_ALLOWED_CREDENTIAL_DIRS` 设为逗号分隔的绝对目录列表；该设置会覆盖默认值。

### 将 OIDC 用作模型的 `api_key`

<SinceVersion v="1.109.0" />

模型的 `api_key` 接受 `oidc/file/<absolute path>`、`oidc/env/<VARIABLE_NAME>` 和 `oidc/google/<audience>`；对该字段而言，其他来源一律返回 401。代理在每次调用时解析引用，因此 token 轮换后无需重启即可生效。

```yaml
model_list:
  - model_name: vllm-model
    litellm_params:
      model: hosted_vllm/my-model
      api_base: https://vllm.example.com/v1
      api_key: oidc/google/https://vllm.example.com
```

对 `oidc/google/`，LiteLLM 会针对所配置的 audience 从 Google Cloud 元数据服务器获取 ID token，并作为 bearer token 发送。缓存会保留到过期前一分钟，最长 59 分钟。启动时读取模型详情时也会解析该 token。

`GCE_METADATA_HOST` 会覆盖 `metadata.google.internal`，请填不带协议（scheme）的 host 或 host:port。`GCE_METADATA_TIMEOUT` 设置模型 `api_key` 解析的单次读取超时，未设置或为非正数时默认 3 秒。超时、连接失败或元数据服务器返回 5xx 时会返回可重试的 503；请求被拒绝或 token 为空则返回 401。解析失败时不会向上游发送任何请求。Google 的客户端库也会读取这些变量，因此它们可能影响同一进程内的 Vertex AI 和 Google Cloud Storage。`GCE_METADATA_HOST` 作用于所有 `oidc/google/` 引用，包括 Bedrock 的 `aws_web_identity_token`；LiteLLM 对 `GCE_METADATA_TIMEOUT` 的处理则只作用于模型 `api_key` 的解析。

只有管理员在模型上配置的引用才会被解析。来自客户端请求或团队凭据的引用会被拒绝；解析出的 token 只会发送到模型配置的 `api_base` 或其提供商的默认端点。透传（passthrough）路由不支持 `oidc/google/` 凭据。

## 数据库模型与 config.yaml 模型

把模型存进数据库，正是实现 UI 化管理的前提。开启方式：设置环境变量 `STORE_MODEL_IN_DB="True"`，或在配置中写入 `general_settings.store_model_in_db: true`。也可以在运行时从 UI 的 **Models + Endpoints** 设置中直接切换，这对云上部署格外省事——改配置就意味着走一遍完整发布流程。但只有当 `config.yaml` 中没有声明 `store_model_in_db` 时，这个开关才会生效；如果文件里已声明，则以文件取值为准，保存开关会返回 400，此时请直接改配置文件（v1.103.0 之前是 UI 取值覆盖配置取值）。

启用之后，凡是经 UI 或 API 添加的模型都会持久化到数据库，重启或增加代理实例都不会丢失。这些模型的提供商凭据落库时用 `LITELLM_SALT_KEY` 加密（未设置盐密钥时回退到 `LITELLM_MASTER_KEY`）；务必保管好该值，且一旦有模型入库就不要再改，因为用旧值加密的凭据无法用新值解密。

数据库存储并不取代你的 `config.yaml`。在文件里定义的模型照常工作，并与数据库模型一起展示。唯一的区别是 config 模型的所有权归文件，无法在 UI 里编辑或删除；要改就在配置里改，然后重新加载。配置文件格式本身见 [Config.yaml](./configs.md)。

设置项在这里的表现与模型不同。对 `general_settings`、`router_settings`、`litellm_settings` 和 `environment_variables` 而言，`config.yaml` 中声明的键归文件所有，优先于存入 `LiteLLM_Config` 的任何值，UI 与 `/config/update` 都会拒绝修改并返回 400。文件未声明的键归数据库所有，UI 设置的正是这些键。v1.103.0 之前恰好相反：数据库值优先于 YAML。参见 [config.yaml 与数据库设置](./configs.md#configyaml-与数据库设置)。

### 为模型选定唯一事实来源

生产部署应当为模型定义选定一个主要事实来源：

| 方案 | 存储位置 | 模型变更需要重启吗？ | 适用场景 |
| --- | --- | --- | --- |
| `config.yaml` | 配置文件 | 需要。修改文件后重新加载或重启代理进程。 | GitOps 工作流，模型变更随应用一同部署。 |
| Admin UI、管理 API 或 Terraform | LiteLLM 数据库 | 不需要。写入成功后，更改即对新的请求生效。 | 日常运维、频繁的模型变更和集中式自动化。 |

LiteLLM 允许同时加载文件来源和数据库来源的模型，但把两者都当作模型管理体系会造成双重事实来源。从 `config.yaml` 加载的模型始终归该文件所有，无法通过 UI 编辑或删除。模型定义请只放在一个体系里；管理 API 未覆盖的基础设施设置，则继续用 `config.yaml` 或环境变量管理。

[LiteLLM Terraform provider](https://github.com/BerriAI/terraform-provider-litellm) 调用的正是 Admin UI 所用的同一套管理 API。资源直接持久化在 LiteLLM 数据库中，因此无需另写 REST 客户端，模型变更也不必重启代理。

## 自动化（API）

同样的操作也可以通过 HTTP 完成，这正是 CI/CD 或批量脚本化变更所需要的。这些端点要求开启 `store_model_in_db`；未开启时 `POST /model/new` 会失败，因为模型无处持久化。

添加模型：

```bash
curl -X POST "http://0.0.0.0:4000/model/new" \
    -H "Authorization: Bearer $LITELLM_MASTER_KEY" \
    -H "Content-Type: application/json" \
    -d '{
      "model_name": "azure-{{openai_large}}",
      "litellm_params": {
        "model": "azure/{{openai_large}}",
        "api_key": "os.environ/AZURE_API_KEY",
        "api_base": "https://my-endpoint.openai.azure.com/"
      }
    }'
```

其余操作：

| 操作 | 路由 | 说明 |
| --- | --- | --- |
| 列出模型 | `GET /model/info` | 返回完整模型列表，API 密钥已打码 |
| 更新模型 | `PATCH /model/{model_id}/update` | 修改现有模型的 `litellm_params` 或 `model_info`。相比旧版 `POST /model/update`，优先使用这条路由 |
| 删除模型 | `POST /model/delete` | 请求体为 `{"id": "<model_id>"}`，仅管理员可用。注意这是 POST，没有 DELETE 动词的路由 |

创建或更新模型时可以附加任意的 `model_info` 字段，它们会原样透传给 `GET /model/info`，与映射出的成本和上下文数据并列返回。这正是给模型标注自定义元数据的机制：标注负责团队、描述或版本号等信息，之后再用程序读回。

<SinceVersion v="1.115.0" /> 旧版 `POST /model/update` 会保留你省略的已存储 `litellm_params`。要移除诸如 `guardrails` 之类的额外参数，请把它以 `null` 传入。对于已声明的参数，例如 `use_in_pass_through`，`null` 会恢复为非空（non-null）默认值；若不存在非空默认值，则保留已存储的值。尤其要注意，`null` 不会清除已存储的凭据。要按名称移除参数，请在 PATCH 路由上使用 `litellm_params_to_remove`。

## 拒绝对非对话模型的对话调用

<SinceVersion v="1.109.0" />

`model_info.mode` 与 `model_info.supported_endpoints` 默认只作参考。要让代理对对话类请求强制执行这份列表，可在部署上设置 `enforce_supported_endpoints: true`，同时 `supported_endpoints` 列表中不含任何对话端点。此后代理遇到对话类请求会直接跳过该部署，不会调用其提供商；而列表中实际列出的路由（如 `/v1/embeddings`）照常工作。检查只针对对话类请求，因此嵌入、图片、音频及其他非对话请求无论列表写了什么都会到达该部署。单独设置这个标志不会有任何效果。当 `supported_endpoints` 缺失或不是字符串列表时，部署不受限制，代理会在加载该部署时记录一条点名警告。

```yaml
model_list:
  - model_name: my-embeddings
    litellm_params:
      model: openai/text-embedding-3-small
      api_key: os.environ/OPENAI_API_KEY
    model_info:
      mode: embedding
      supported_endpoints: ["/v1/embeddings"]
      enforce_supported_endpoints: true
```

同样的 `model_info` 字段也可以通过 `POST /model/new` 和 `PATCH /model/{model_id}/update` 设置，更改无需重启即对新的请求生效。当该模型名下的所有部署都无法承接请求、又没有回退兜底时，对 `my-embeddings` 发起的对话调用会返回：

```json
{
  "error": {
    "message": "/v1/chat/completions is not supported by model=my-embeddings. Supported endpoints: /v1/embeddings\n\nLiteLLM: model group 'my-embeddings' failed with the error above. No fallback was attempted.",
    "type": "invalid_request_error",
    "param": "model",
    "code": "400"
  }
}
```

这项检查覆盖 `/v1/chat/completions`、`/v1/completions`、`/v1/responses`（包括其 WebSocket 模式与 `/v1/responses/compact`）、去掉 `/v1` 前缀的同一路由以及 Azure 风格的 `/openai/deployments/<name>/` 路径、`/v1/messages`（以 Anthropic 错误格式应答）、Gemini 的 `generateContent` 与 `streamGenerateContent` 路由，以及 `/v1beta/interactions`。在 Responses WebSocket 上，代理会发送一个 `error` 事件并以 1008 码关闭套接字。只要 `supported_endpoints` 列表包含上述任一端点——无论是否带 `/v1`、`/v1beta` 或 `/openai` 前缀——即视为具备对话能力，且永远不会被强制执行。匹配条目时忽略大小写、末尾斜杠，也接受完整的 Gemini 路径，如 `/v1beta/models/<model>:generateContent`。列表中的 Azure 部署路径（如 `/openai/deployments/<name>/chat/completions`）不算数，请改列 `/v1/chat/completions`。无论请求是通过 `model_info.id` 还是 `litellm_params.model` 指名部署，或是经由别名或通配路由到达，检查方式都相同。

该标志按部署逐个读取。当一个模型名下有多个部署时，对话类请求只会发给其中未受限制的那些；只有当该名字下的所有部署都受限制时才会返回 400。不设置标志时，`mode` 与 `supported_endpoints` 保持其参考性质；无论是否设置标志，`mode` 都不参与这项检查。

若模型配置了回退机制，代理会直接转向回退，不会调用受限部署的提供商。这涵盖路由器的 `fallbacks` 与 `default_fallbacks`、密钥与团队的 `router_settings` 回退，以及请求体中的 `fallbacks`；链条经过另一个受限模型时也会继续走下去，直到某个能服务对话的模型应答为止。由于 `default_fallbacks` 作用于所有模型，把代理的 `default_fallbacks` 设为某个对话模型后，这类请求就会由该模型应答，而不是返回 400。链条最终只落到受限模型或绕回受限模型时，仍保持 400；请求中带 `disable_fallbacks: true` 或 `fallbacks: []` 时同样如此。

## 新增模型时强制要求 rpm 与 tpm

默认情况下 `rpm` 与 `tpm` 在模型上是可选的，因此一批部署里可能有的受速率限制约束、有的却毫无上限。在 `general_settings` 中设置 `enforce_rpm_tpm_on_model_add` 即可强制要求二者 <SinceVersion v="1.100.0" />。

```yaml
general_settings:
  enforce_rpm_tpm_on_model_add: true
```

设为 `true` 后，除非 `litellm_params` 把 `rpm` 和 `tpm` 都设置为正值，否则 `POST /model/new` 会返回 `400`。在 Admin UI 的 Add Model 表单中，可在 Advanced Settings 下的 LiteLLM Params 字段里填写，例如 `{"rpm": 100, "tpm": 100000}`。检查只针对经 API 或 Admin UI 添加的模型，因此 `config.yaml` 的 `model_list` 中的模型即使没有 `rpm` 或 `tpm` 也照常加载。

该设置也接受与 [`enforce_project_model_quota`](project_management#%E6%8C%89%E6%8F%90%E4%BE%9B%E5%95%86%E4%B8%8E%E6%8C%89%E6%A8%A1%E5%9E%8B%E7%9A%84%E8%A6%81%E6%B1%82) 相同的 `default`、`providers` 和 `models` 映射，优先级规则也一致 <SinceVersion v="1.109.0" />。低于 1.109.0 的代理会把整个映射当作 `true`，对每个新模型都要求两项限额。新模型按 `model_name` 与 `models` 条目匹配（团队模型则按它调用的模型匹配），并按 `litellm_params` 中的提供商与 `providers` 条目匹配。

```yaml
general_settings:
  enforce_rpm_tpm_on_model_add:
    providers:
      vertex_ai: [rpm, tpm]
      runwayml: []
    models:
      "veo-*": [rpm]
```

采用这份映射后，`runwayml/gen4.5` 模型可以不带任何限额添加；`model_name` 以 `veo-` 开头的模型只需 `rpm`；Vertex AI 上的 Gemini 模型则两者都要。通过 `POST /model/update` 或 `PATCH /model/{id}/update` 更新模型时，只检查新名称与新提供商所要求、而旧名称与旧提供商不要求的限额，因此以豁免方式添加的模型若不设置限额，就无法迁移到要求限额的提供商。模型已经需要的限额不会被再次检查，所以更新可以调低或将 `rpm`、`tpm` 归零，也可以在 `PATCH /model/{id}/update` 上用 `litellm_params_to_remove` 移除它们；在 `true` 模式下，更新永远不会因这项检查而失败。映射格式有误时，模型的新增与更新会返回 `500`，错误信息中会点名 `general_settings.enforce_rpm_tpm_on_model_add`。
