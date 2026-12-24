---
title: "n8n Assistant"
description: "用于在自托管 n8n 实例上配置 n8n Assistant 的环境变量。"
---


用于在自托管 n8n 实例上配置 n8n Assistant 的环境变量。

这些环境变量用于在自托管实例上配置 n8n Assistant：模型、沙箱、Web 搜索、审批和 MCP 访问。分步设置请参阅[设置 n8n Assistant](/deploy/host-n8n/configure-n8n/set-up-n8n-assistant/)。

:::note
**环境变量与实例设置**

实例所有者和管理员也可以在**实例设置 > Assistant** 中设置模型、沙箱和 Web 搜索连接。沙箱连接还出现在**实例设置 > 智能体**的**共享沙箱**下，两个页面更改的是同一个连接。当你用环境变量设置其中某个连接时，环境变量优先生效，管理员无法在设置中更改该连接。

只要下列变量中任一变量有值，n8n 就会将该连接视为由环境设置：

* **模型**：`N8N_INSTANCE_AI_MODEL_API_KEY`、`N8N_INSTANCE_AI_MODEL_URL`，或模型提供商的标准 API 密钥变量。对于 Google Vertex AI 模型，它是项目 ID，`google-vertex/` 模型还需要服务账号密钥。对于 Amazon Bedrock 或 Microsoft Foundry 模型，则是该提供商全套变量的完整集合。
* **沙箱**：`N8N_SANDBOX_SERVICE_URL`，或 `daytona` 提供商下的 `DAYTONA_API_KEY`。
* **Web 搜索**：`INSTANCE_AI_BRAVE_SEARCH_API_KEY` 或 `N8N_INSTANCE_AI_SEARXNG_URL`。

开/关变量的工作方式相同。设置 `N8N_INSTANCE_AI_ENABLED`、`N8N_INSTANCE_AI_SANDBOX_ENABLED` 或 `N8N_INSTANCE_AI_MCP_ACCESS_ENABLED` 后，变量会覆盖已保存的选择，管理员无法在设置中更改。`N8N_INSTANCE_AI_PERMISSIONS` 对其列出的每个动作同样如此。
:::

更改其中任何变量后都需要重启 n8n。

## 开启或关闭 n8n Assistant

| 变量                      | 类型    | 默认值 | 说明                                                                                                                                                                                                                                                                                                                                                                      |
| ------------------------- | ------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `N8N_INSTANCE_AI_ENABLED` | Boolean | -       | n8n Assistant 是否开启。设置后它会覆盖**实例设置 > Assistant** 中的选择，管理员无法在那里更改。未设置时则以设置中的选择为准。如果没有人做过选择，n8n Assistant 在企业版套餐中为关闭，在其他所有套餐中为开启。已有 n8n Assistant 会话的企业版实例保持开启。 |

在设置中操作的步骤请参阅[启用 n8n Assistant](/deploy/host-n8n/configure-n8n/set-up-n8n-assistant/#enable-n8n-assistant)。如果要卸载 n8n Assistant 模块，请参阅[禁用 n8n Assistant](/deploy/host-n8n/configure-n8n/set-up-n8n-assistant/#disable-n8n-assistant)。

## 模型

这些变量用于选择 n8n Assistant 使用的模型。支持的提供商和示例请参阅[选择模型提供商](/deploy/host-n8n/configure-n8n/set-up-n8n-assistant/#choose-a-model-provider)。

| 变量                                   | 类型                                                                    | 默认值                      | 说明                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| -------------------------------------- | ----------------------------------------------------------------------- | --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `N8N_INSTANCE_AI_MODEL`                | String                                                                  | `anthropic/claude-opus-5-5` | 主模型，`provider/model` 格式，例如 `openai/gpt-5.5`。设置了 `N8N_INSTANCE_AI_MODEL_URL` 时，也可以改用不带提供商前缀的模型名。                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `N8N_INSTANCE_AI_MODEL_API_KEY`        | String                                                                  | -                           | 模型提供商、自定义端点或 Microsoft Foundry 端点的 API 密钥。未设置时，n8n 会使用提供商的标准变量：`ANTHROPIC_API_KEY`、`OPENAI_API_KEY` 或 `OPENROUTER_API_KEY`。                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `N8N_INSTANCE_AI_UTILITY_MODEL`        | String                                                                  | -                           | 用于后台任务的较小模型，例如会话记忆、会话标题和工作流验证的测试数据。使用与 `N8N_INSTANCE_AI_MODEL` 相同的 `provider/model` 格式，例如 `anthropic/claude-haiku-5-5`。它与主模型使用相同的提供商和 API 密钥，因此请设置该提供商提供的模型。未设置时，n8n 对 Anthropic 使用 `claude-haiku-5-5`，对 OpenAI 使用 `gpt-6-luna`。使用其他提供商或自定义端点时，则使用主模型。                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `N8N_INSTANCE_AI_APPROVAL_JUDGE_MODEL` | String                                                                  | -                           | 在**替我审批**审批模式下检查动作的模型，使用与 `N8N_INSTANCE_AI_MODEL` 相同的 `provider/model` 格式。它与主模型使用相同的提供商和 API 密钥，因此请设置该提供商提供的快速模型。未设置或 n8n 无法使用该模型时，n8n 会使用与后台任务相同的模型。                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `N8N_INSTANCE_AI_REASONING_EFFORT`     | Enum string: `none`, `minimal`, `low`, `medium`, `high`, `xhigh`, `max` | -                           | n8n Assistant 要求模型进行多少推理。Anthropic、Google Vertex AI 和 Amazon Bedrock 上的 Claude 模型以及 OpenRouter 模型接受 `low`、`medium`、`high`、`xhigh` 和 `max`。Gemini 模型以及自定义端点上不带提供商前缀的模型名接受所有取值。未设置时，Anthropic、Google Vertex AI 和 Amazon Bedrock 上的 Claude 模型使用 `medium`，OpenRouter 和 Gemini 模型则不指定推理力度。在 Microsoft Foundry 上，名称以 `claude-` 开头的部署接受 `low` 到 `max`，未设置时使用 `medium`；带 `anthropic/` 前缀的 Claude 部署会忽略此变量；其他任何 Foundry 部署接受所有取值。n8n 对 `openai/` 模型忽略此变量，并忽略模型不接受的取值。 |
| `N8N_INSTANCE_AI_MAX_OUTPUT_TOKENS`    | Number                                                                  | `0`                         | 对主模型的每次请求允许的最大输出 token 数（含思考 token）。设为 `0` 由 n8n 自行选择上限。当该值超过模型上限时，n8n 会为它能按名称识别的 Claude 模型自动调低；其他端点可能会拒绝请求。自 n8n 3.6.0 起可用。                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |

## 自定义端点与模型网关

当 n8n Assistant 通过本地服务器或网关（而非提供商自身的 API）访问模型时，使用这些变量。参阅[使用本地或自定义的 OpenAI 兼容端点](/deploy/host-n8n/configure-n8n/set-up-n8n-assistant/#use-a-local-or-custom-openai-compatible-endpoint)。

| 变量                                          | 类型                                     | 默认值  | 说明                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| --------------------------------------------- | ---------------------------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `N8N_INSTANCE_AI_MODEL_URL`                   | String                                   | -       | OpenAI 兼容端点的基础 URL，例如 `http://localhost:1234/v1`。设置后 n8n 会将模型请求发送到此 URL。对于 `azure-openai/` 模型，请将其设置为 Microsoft Foundry 端点，例如 `https://my-resource.services.ai.azure.com/openai/v1`。                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `N8N_INSTANCE_AI_MODEL_HEADERS`               | String                                   | -       | n8n 随每个模型请求发送的额外 HTTP 头，为包含头名称与值的 JSON 对象，例如 `{"x-team":"platform","x-env":"prod"}`。当网关需要特定头才能接受或路由请求时使用。对于 Google Vertex AI、Amazon Bedrock、Microsoft Foundry 或 OpenRouter 模型，以及保存在**实例设置 > Assistant** 中的模型连接，n8n 不会发送这些头。n8n 会忽略不是 JSON 对象的值，以及不是有效 HTTP 头的条目。自 n8n 3.6.0 起可用。                                                                                                                                                                                                                                                                                                    |
| `N8N_INSTANCE_AI_MODEL_API_FORMAT`            | Enum string: `auto`, `responses`, `chat` | `auto`  | 自定义端点上 `openai/` 模型使用的 API 格式。`auto` 先尝试 Responses API，再尝试 Chat Completions；`responses` 仅使用 Responses API；`chat` 使用 Chat Completions。对于保存在**实例设置 > Assistant** 中的模型连接，`auto` 使用随连接保存的 API 格式，`responses` 或 `chat` 则替换该格式。不带提供商前缀的模型名始终使用 Chat Completions。对于 Microsoft Foundry 上的 `azure-openai/` 模型，当部署名看起来像 OpenAI 模型名（如 `gpt-` 或 `o4` 开头）时，`auto` 使用 Responses API，其他名称则使用 Chat Completions。Claude 部署会忽略此变量。自 n8n 3.6.0 起可用。 |
| `N8N_INSTANCE_AI_MODEL_REQUEST_LABELS`        | Boolean                                  | `false` | n8n 是否在模型调用中附加请求标签，以便你在网关上归因用量。为 `true` 时，每个请求都会携带 `x-n8n-feature`、`x-n8n-version`、`x-n8n-run-id`、`x-n8n-thread-id` 和 `x-n8n-function-id` 头。最后一个头标识发起调用的 n8n Assistant 组成部分。                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `N8N_AI_MODEL_STREAM_IDLE_TIMEOUT_MS`         | Number                                   | -       | 模型响应开始后允许保持静默的最长时间（毫秒），超过后运行将以停滞（stall）错误失败。当代理或网关缓冲响应时请调高。设为 `0` 可关闭停滞检测。未设置时 n8n 使用 90 秒。                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `N8N_AI_MODEL_STREAM_FIRST_OUTPUT_TIMEOUT_MS` | Number                                   | -       | n8n 等待模型响应首次输出的最长时间（毫秒）。对于需要花数分钟处理提示词才作答的慢模型请调高。当空闲超时更长时，n8n 使用空闲超时，并忽略 `0` 和负值。未设置时 n8n 使用三分钟。                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |

这两个流式超时变量并非 n8n Assistant 专用，它们同样适用于智能体。

## Google Vertex AI

配合 `google-vertex/` 或 `google-vertex-anthropic/` 模型使用这些变量。参阅[使用 Google Vertex AI](/deploy/host-n8n/configure-n8n/set-up-n8n-assistant/#use-google-vertex-ai)。

| 变量                                          | 类型   | 默认值  | 说明                                                                                                                                                                           |
| --------------------------------------------- | ------ | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `N8N_INSTANCE_AI_VERTEX_PROJECT_ID`           | String | -       | Google Cloud 项目 ID。未设置时，n8n 依次使用 `GOOGLE_VERTEX_PROJECT`，然后是 `N8N_INSTANCE_AI_VERTEX_SERVICE_ACCOUNT_JSON` 中的 `project_id`。                                  |
| `N8N_INSTANCE_AI_VERTEX_LOCATION`             | String | -       | Google Cloud 区域（location），例如 `global` 或 `us-east5`。未设置时，n8n 依次使用 `GOOGLE_VERTEX_LOCATION`，然后是 `global`。                                                  |
| `N8N_INSTANCE_AI_VERTEX_SERVICE_ACCOUNT_JSON` | String | -       | 服务账号密钥，为 JSON 对象。`google-vertex/` 模型必填。主机已配置应用默认凭据（Application Default Credentials）时，`google-vertex-anthropic/` 模型可选。                       |

## Amazon Bedrock

:::note
**功能可用性**

Amazon Bedrock 作为 n8n Assistant 的模型提供商自 n8n 3.7.0 起可用。
:::

配合 `aws-bedrock/` 模型使用这些变量。参阅[使用 Amazon Bedrock](/deploy/host-n8n/configure-n8n/set-up-n8n-assistant/#use-amazon-bedrock)。

设置 `N8N_INSTANCE_AI_BEDROCK_REGION` 且其余变量完整时，n8n 会从环境连接 Amazon Bedrock。变量不完整时，n8n 会记录警告并使用**实例设置 > Assistant** 中的模型连接。

| 变量                                        | 类型   | 默认值        | 说明                                                                                                                                                                                                                                                                                    |
| ------------------------------------------- | ------ | ------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `N8N_INSTANCE_AI_BEDROCK_REGION`            | String | -             | Amazon Bedrock 的 AWS 区域，例如 `us-east-1`。必填。                                                                                                                                                                                                                                    |
| `N8N_INSTANCE_AI_BEDROCK_ACCESS_KEY_ID`     | String | -             | AWS 访问密钥 ID。请与 `N8N_INSTANCE_AI_BEDROCK_SECRET_ACCESS_KEY` 一起设置。两者都未设置时，n8n 会使用主机的 AWS 身份，此时需要将 `N8N_AWS_SYSTEM_CREDENTIALS_ACCESS_ENABLED` 设为 `true`。                                                                                              |
| `N8N_INSTANCE_AI_BEDROCK_SECRET_ACCESS_KEY` | String | -             | 与 `N8N_INSTANCE_AI_BEDROCK_ACCESS_KEY_ID` 配套的 AWS 私有访问密钥。                                                                                                                                                                                                                    |
| `N8N_INSTANCE_AI_BEDROCK_SESSION_TOKEN`     | String | -             | AWS 会话令牌，用于临时访问密钥。                                                                                                                                                                                                                                                        |
| `N8N_INSTANCE_AI_BEDROCK_ROLE_ARN`          | String | -             | n8n 调用 Amazon Bedrock 时要代入（assume）的 IAM 角色 ARN，例如 `arn:aws:iam::123456789012:role/n8n-bedrock`。n8n 使用访问密钥代入该角色；密钥未设置时则使用主机的 AWS 身份。使用角色还需要 `N8N_INSTANCE_AI_BEDROCK_EXTERNAL_ID`。                                                     |
| `N8N_INSTANCE_AI_BEDROCK_EXTERNAL_ID`       | String | -             | n8n 代入 `N8N_INSTANCE_AI_BEDROCK_ROLE_ARN` 中的角色时发送的外部 ID。使用角色时必填。                                                                                                                                                                                                   |
| `N8N_INSTANCE_AI_BEDROCK_ROLE_SESSION_NAME` | String | `n8n-session` | n8n 代入角色时使用的会话名称。                                                                                                                                                                                                                                                          |
| `N8N_INSTANCE_AI_BEDROCK_ENDPOINT`          | String | -             | n8n 用来替代默认端点的 Bedrock 运行时端点，例如 VPC 端点（PrivateLink）。n8n 会将 `{region}` 替换为区域。URL 必须使用 `http` 或 `https`，且不能包含用户名或密码。                                                                                                                        |

## Microsoft Foundry

:::note
**功能可用性**

Microsoft Foundry 作为 n8n Assistant 的模型提供商自 n8n 3.7.0 起可用。
:::

配合 `azure-openai/` 模型使用这些变量。参阅[使用 Microsoft Foundry](/deploy/host-n8n/configure-n8n/set-up-n8n-assistant/#use-microsoft-foundry)。

使用 API 密钥登录时，设置 `N8N_INSTANCE_AI_MODEL_URL` 和 `N8N_INSTANCE_AI_MODEL_API_KEY`。使用 Microsoft Entra ID 应用注册登录时，设置 `N8N_INSTANCE_AI_MODEL_URL` 和下面三个变量，并将 API 密钥留空。如果只设置三个变量中的一部分，或者同时设置了 API 密钥，n8n 会记录警告并使用**实例设置 > Assistant** 中的模型连接。完整的 API 密钥或应用注册登录优先于保存在那里的模型连接。

| 变量                                    | 类型   | 默认值  | 说明                                                                                                 |
| --------------------------------------- | ------ | ------- | ---------------------------------------------------------------------------------------------------- |
| `N8N_INSTANCE_AI_FOUNDRY_TENANT_ID`     | String | -       | 登录 Microsoft Foundry 的 Microsoft Entra ID 应用注册的目录（租户）ID。                              |
| `N8N_INSTANCE_AI_FOUNDRY_CLIENT_ID`     | String | -       | 应用注册的应用程序（客户端）ID。                                                                     |
| `N8N_INSTANCE_AI_FOUNDRY_CLIENT_SECRET` | String | -       | 应用注册的客户端密钥。                                                                               |

## 沙箱

n8n Assistant 需要沙箱来运行代码和构建工作流。沙箱选项请参阅[选择你的部署方式](/deploy/host-n8n/configure-n8n/set-up-n8n-assistant/#pick-your-setup)。

| 变量                                           | 类型                                  | 默认值                    | 说明                                                                                                                                                                                                                                                         |
| ---------------------------------------------- | ------------------------------------- | ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `N8N_INSTANCE_AI_SANDBOX_ENABLED`              | Boolean                               | `false`                   | n8n Assistant 能否在沙箱中运行命令和代码。设置后它会覆盖**实例设置 > Assistant** 中的选择，管理员无法在那里更改。未设置时以设置中的选择为准；若没有设置，沙箱为关闭。                                                                                       |
| `N8N_INSTANCE_AI_SANDBOX_PROVIDER`             | Enum string: `n8n-sandbox`, `daytona` | `n8n-sandbox`             | 沙箱提供商。`n8n-sandbox` 使用 n8n 沙箱服务，`daytona` 使用 Daytona。当环境未设置沙箱连接时，则应用保存在**实例设置 > Assistant** 中的提供商。                                                                                                              |
| `N8N_SANDBOX_SERVICE_URL`                      | String                                | -                         | n8n 沙箱服务 API 的 URL，需可从 n8n 访问。`n8n-sandbox` 提供商必填。                                                                                                                                                                                         |
| `N8N_SANDBOX_SERVICE_API_KEY`                  | String                                | -                         | n8n 沙箱服务的 API 密钥。必须与沙箱 API 上 `SANDBOX_API_KEYS` 中的某个值匹配。                                                                                                                                                                               |
| `DAYTONA_API_URL`                              | String                                | -                         | Daytona API URL，例如 `https://app.daytona.io/api`。未设置时，n8n 使用 Daytona 托管服务的 URL。                                                                                                                                                              |
| `DAYTONA_API_KEY`                              | String                                | -                         | Daytona API 密钥。`daytona` 提供商必填。                                                                                                                                                                                                                     |
| `N8N_INSTANCE_AI_SANDBOX_IMAGE`                | String                                | `daytonaio/sandbox:0.5.0` | Daytona 沙箱的基础容器镜像。                                                                                                                                                                                                                                 |
| `N8N_INSTANCE_AI_SANDBOX_TIMEOUT`              | Number                                | `300000`                  | n8n Assistant 在沙箱中运行命令的默认时限（毫秒）。                                                                                                                                                                                                           |
| `N8N_INSTANCE_AI_SANDBOX_AUTO_STOP_MINUTES`    | Number                                | `15`                      | 空闲 Daytona 沙箱在 Daytona 将其停止前等待的分钟数。设为 `0` 可让沙箱持续运行。                                                                                                                                                                              |
| `N8N_INSTANCE_AI_SANDBOX_AUTO_ARCHIVE_MINUTES` | Number                                | `60`                      | 已停止的 Daytona 沙箱在 Daytona 将其归档前等待的分钟数。设为 `0` 使用 Daytona 的最长间隔。                                                                                                                                                                    |
| `N8N_INSTANCE_AI_SANDBOX_AUTO_DELETE_MINUTES`  | Number                                | `10080`                   | 已停止的 Daytona 沙箱在 Daytona 将其删除前等待的分钟数。设为 `0` 表示沙箱停止时即删除；设为负数则保留已停止的沙箱。                                                                                                                                          |

## Web 搜索与 Web 访问

Web 搜索为可选项。参阅[启用 Web 搜索](/deploy/host-n8n/configure-n8n/set-up-n8n-assistant/#enable-web-search)。

| 变量                                              | 类型    | 默认值  | 说明                                                                                                                                                                                                                                                                                                                                                                     |
| ------------------------------------------------- | ------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `INSTANCE_AI_BRAVE_SEARCH_API_KEY`                | String  | -       | Brave Search API 密钥。此变量不使用 `N8N_` 前缀。同时设置 `N8N_INSTANCE_AI_SEARXNG_URL` 时，Brave Search 优先生效。                                                                                                                                                                                                                                                      |
| `N8N_INSTANCE_AI_SEARXNG_URL`                     | String  | -       | SearXNG 实例的 URL，例如 `http://searxng:8080`。SearXNG 无需 API 密钥。                                                                                                                                                                                                                                                                                                  |
| `N8N_INSTANCE_AI_DEFAULT_TRUSTED_DOMAINS_ENABLED` | Boolean | `true`  | n8n Assistant 能否在未先询问用户的情况下，从 n8n 内置的约 150 个文档站点列表抓取页面。设为 `false` 可让这些站点与其他站点一样遵循**抓取 URL** 权限。该权限在**实例设置 > Assistant** 中设置，或通过 `N8N_INSTANCE_AI_PERMISSIONS` 中的 `fetchUrl` 设置。自 n8n 3.7.0 起可用。                                |
| `N8N_INSTANCE_AI_TRUSTED_DOMAINS`                 | String  | -       | 允许 n8n Assistant 在未先询问用户的情况下抓取页面的额外域名列表（逗号分隔），例如 `docs.example.com,wiki.example.com`。每个域名都包含其子域名。若只想使用你自己的列表，请同时将 `N8N_INSTANCE_AI_DEFAULT_TRUSTED_DOMAINS_ENABLED` 设为 `false`。自 n8n 3.7.0 起可用。                                       |

## 审批与 MCP 访问

:::note
**功能可用性**

`N8N_INSTANCE_AI_PERMISSIONS` 和 `N8N_INSTANCE_AI_MCP_ACCESS_ENABLED` 自 n8n 3.7.0 起可用。
:::

这些变量设置 n8n Assistant 动作的审批模式，以及用户能否将 n8n Assistant 连接到 [MCP 注册表](/build/integrate-ai/mcp-servers/)中的服务器。审批对用户呈现的样子请参阅[审查 AI 生成的变更](/build/ways-of-building-workflows/n8n-assistant/#review-ai-generated-changes)。

| 变量                                 | 类型    | 默认值  | 说明                                                                                                                                                                                                                                                                                                                                                                    |
| ------------------------------------ | ------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `N8N_INSTANCE_AI_PERMISSIONS`        | String  | -       | n8n Assistant 动作的审批设置，以逗号分隔的 `action=mode` 对表示，例如 `fetchUrl=blocked,webSearch=blocked`。你列出的每个动作都会覆盖**实例设置 > Assistant** 中**权限**下的对应选择，管理员无法在那里更改。未列出的动作保持已保存的选择。模式与动作见下文。                                                |
| `N8N_INSTANCE_AI_MCP_ACCESS_ENABLED` | Boolean | `true`  | 用户能否将 n8n Assistant 连接到 MCP 注册表中的服务器。设置后它会覆盖**实例设置 > Assistant** 中的**允许用户连接 MCP 服务器**，管理员无法在那里更改。它与控制 n8n 自身 MCP 服务器的 `N8N_MCP_ACCESS_ENABLED` 相互独立。                                                                                    |

### 用 N8N\_INSTANCE\_AI\_PERMISSIONS 设置审批

```bash
# 屏蔽 Web 访问，并允许 n8n Assistant 无需询问即可创建工作流
N8N_INSTANCE_AI_PERMISSIONS=fetchUrl=blocked,webSearch=blocked,createWorkflow=always_allow
```

每种模式对应**实例设置 > Assistant** 中**权限**下的一个选项：

| 模式               | 设置中的选项           | 结果                                                                                                                                                                                                                                                                                                              |
| ------------------ | ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `require_approval` | **先询问**             | n8n Assistant 在运行动作前先请求批准。由用户批准；当用户选择**替我审批**[审批模式](/build/ways-of-building-workflows/n8n-assistant/#choose-an-approval-mode-for-n8n-assistant)时，n8n Assistant 也会自行批准常规动作。                                                                       |
| `always_allow`     | **允许**               | n8n Assistant 无需询问直接运行动作。                                                                                                                                                                                                                                                                             |
| `blocked`          | **阻止**               | n8n Assistant 无法运行动作。                                                                                                                                                                                                                                                                                     |

n8n 对该列表应用以下规则：

* `createPreference` 只接受 `always_allow` 和 `blocked`。
* `runWorkflow=blocked` 同时会阻止 `executeNode`，除非你自己列出了 `executeNode`。
* n8n 会忽略包含未知动作或未知模式的对，以及同一动作的第二组对。它会记录一条列出已知动作的警告。

在没有已保存选择且此变量中没有对应项时，所有动作都使用 `require_approval`，但 `mcpRead` 和 `createPreference` 例外，它们使用 `always_allow`。

以下是所有动作，以及各自在设置中的名称：

| 动作                     | 设置中的名称                                  |
| ------------------------ | --------------------------------------------- |
| `createWorkflow`         | **创建工作流**                                |
| `updateWorkflow`         | **更新工作流**                                |
| `runWorkflow`            | **运行工作流**                                |
| `publishWorkflow`        | **激活工作流**                                |
| `deleteWorkflow`         | **删除工作流**                                |
| `restoreWorkflowVersion` | **恢复工作流版本**                            |
| `tagWorkflow`            | **为工作流加标签**                            |
| `moveWorkflowToFolder`   | **将工作流移动到文件夹**                      |
| `executeNode`            | **执行节点**                                  |
| `cleanupTestExecutions`  | **清理测试执行**                              |
| `createFolder`           | **创建文件夹**                                |
| `deleteFolder`           | **删除文件夹**                                |
| `createDataTable`        | **创建数据表**                                |
| `deleteDataTable`        | **删除数据表**                                |
| `mutateDataTableSchema`  | **修改数据表结构**                            |
| `mutateDataTableRows`    | **修改数据表行**                              |
| `createCredential`       | **从浏览器会话创建凭据**                      |
| `deleteCredential`       | **删除凭据**                                  |
| `fetchUrl`               | **抓取 URL**                                  |
| `webSearch`              | **搜索网页**                                  |
| `createPreference`       | **从聊天保存偏好**                            |
| `createSkill`            | **创建技能**                                  |
| `updateSkill`            | **更新技能**                                  |
| `deleteSkill`            | **删除技能**                                  |
| `mcpRead`                | **使用只读工具**                              |
| `mcpWrite`               | **使用写入和删除工具**                        |
| `deleteMcpServer`        | **删除 MCP 服务器**                           |

## 实例上下文与建议

这些功能的作用及开启方法请参阅[启用实例上下文](/deploy/host-n8n/configure-n8n/set-up-n8n-assistant/#enable-instance-context)和[启用节点类型统计](/deploy/host-n8n/configure-n8n/set-up-n8n-assistant/#enable-node-type-counting)。

| 变量                                           | 类型    | 默认值  | 说明                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| ---------------------------------------------- | ------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `N8N_ACTIVITY_LOG_ENABLED`                     | Boolean | `true`  | n8n 是否在活动日志中记录工作流和凭据的近期变更。自 n8n 3.5.0 起，仅此变量即可开启或关闭实例上下文。更早的版本还需要[启用实例上下文](/deploy/host-n8n/configure-n8n/set-up-n8n-assistant/#enable-instance-context)中的功能标志。设为 `false` 即停止记录，此后 n8n Assistant 和 MCP 客户端将无法读取近期活动。已有条目会保留到清理时才移除。 |
| `N8N_ACTIVITY_LOG_RETENTION_DAYS`              | Number  | `0`     | 活动条目的保留天数。设为 `0` 可关闭基于时间的清理。                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `N8N_ACTIVITY_LOG_MAX_ENTRIES`                 | Number  | `1000`  | 所有项目合计的活动条目最大数量。设为 `0` 可关闭基于数量的清理。                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `N8N_INSTANCE_AI_NODE_USAGE_ENABLED`           | Boolean | `false` | 设为 `true` 可开启节点类型统计，无论功能标志返回什么。`false` 不会将其关闭，而是把决定权交回功能标志。                                                                                                                                                                                                                                                                                                                                                                                      |
| `N8N_INSTANCE_AI_WORKFLOW_SUGGESTIONS_ENABLED` | Boolean | `true`  | 工作流建议、自愈排查和结果审查是否开启。自 n8n 3.5.0 起默认为 `true`（更早版本为 `false`）。设为 `false` 可将其关闭。参阅[自愈工作流](/build/manage-workflows/self-healing-workflows/)。                                                                                                                                                                                                                |

## 相关资源

* [环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/)
* [设置 n8n Assistant](/deploy/host-n8n/configure-n8n/set-up-n8n-assistant/)

