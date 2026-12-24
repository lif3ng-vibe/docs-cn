---
title: "设置 n8n Assistant"
description: "用环境变量在自托管的 n8n 上设置 n8n Assistant。"
---


用环境变量在自托管的 n8n 上设置 n8n Assistant。

:::note
**功能可用性**

n8n Assistant 适用于：

* **n8n Cloud**：Starter、Pro
* **自托管**：Community、Registered Community、Business、Enterprise

自托管的 Business 和 Enterprise 套餐请使用 n8n 3.6.0 或更高版本。
:::

:::note
**企业就绪度有限**

n8n Assistant 的企业就绪度有限。它部分支持以下企业版能力：

* **RBAC 与项目范围限定**
* **审计事件与日志流**
* **数据驻留**
* **队列模式与多 main**
* **环境与源码管理**

其他企业版能力要么不适用于 n8n Assistant，要么它尚不支持。企业版能力完整列表请参阅 [理解功能可用性](/administer/understand-feature-availability/#enterprise-capabilities)。
:::

## n8n Assistant 需要什么

每个自托管的 n8n Assistant 部署都需要三样东西：

* **模型提供商**：Anthropic、OpenAI 或 OpenRouter 的 API 密钥，或者 Google Vertex AI、Amazon Bedrock、Microsoft Foundry 的账号。
* **沙箱（必填）**：n8n Assistant 运行代码的隔离环境。
* **搜索提供商（可选）**：让 n8n Assistant 能在网上查资料。

在自托管的 Business 和 Enterprise 套餐上，n8n Assistant 自 n8n 3.6.0 起可用。企业版上它默认关闭。实例拥有者或管理员可以在**实例设置** > **Assistant** 中[启用它](#启用-n8n-assistant)。

如何提供沙箱是主要的决策点。对自托管生产环境，n8n 建议用 Sysbox 运行器跑 n8n 沙箱服务（`n8n-sandbox`），最好部署在 Kubernetes 上。如果你能把工作流数据交给第三方，Daytona 是托管式的替代方案。[一行式安装命令](/deploy/host-n8n/install-options/one-line-setup/)和 [Docker Compose 指南](/deploy/host-n8n/install-options/install-using-docker-compose/)自动搭好的内置沙箱只用于开发和测试，它的特权运行器隔离能力很弱。

根据你的 n8n 安装方式和运行位置，从下文中[选择你的部署方式](#选择你的部署方式)。

### 开始之前

请确保具备：

* 能为 n8n 实例配置环境变量。
* 较新的 n8n 版本。请运行最新稳定版或更高。旧版本也许能用，但越新越好。自托管的 Business 和 Enterprise 套餐请用 n8n 3.6.0 或更高。从 n8n 2.x 升级前，请先阅读 [n8n 3.0 破坏性变更](/changelog/v30-breaking-changes/)。
* 能访问受支持的 LLM 提供商：Anthropic、OpenAI 或 OpenRouter 的 API 密钥，或者 Google Vertex AI、Amazon Bedrock、Microsoft Foundry 的账号。
* 已加载 `instance-ai` 和 `agents` 模块。两者默认都会加载。n8n Assistant 跑在 agents 运行时上，所以也需要 `agents` 模块。确保 `N8N_DISABLED_MODULES` 没有包含其中任何一个。

## 选择你的部署方式

| 部署方式                                                                                                                                          | 适用场景                                                                                                                   | 沙箱由谁托管 | 最适合                                                |
| ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- | ----------------- | ----------------------------------------------------- |
| [1. 在 Kubernetes 上用 Sysbox 运行 n8n 沙箱服务](#方案-1在-kubernetes-上用-sysbox-运行-n8n-沙箱服务自托管生产环境推荐) | 你在生产环境自托管，且不能把工作流数据交给第三方。                                           | 你自己            | 自托管生产环境                                        |
| [2. Daytona（托管沙箱）](#方案-2daytona托管沙箱)                                                                                  | 你想要最省事的配置、不用自己跑沙箱基础设施，而且第三方可以处理你的工作流数据。                              | Daytona           | 生产环境（可接受第三方服务时）                        |
| [3. 内置沙箱](#方案-3内置沙箱用于开发和测试)                                                                        | 你用一行式安装命令或 Docker Compose 指南安装，或者自己在跑内置沙箱。 | 你自己            | 仅开发和测试                                          |

### 方案 1：在 Kubernetes 上用 Sysbox 运行 n8n 沙箱服务（自托管生产环境推荐）

n8n 沙箱服务在你掌控的 Kubernetes 集群的 Sysbox 节点中运行沙箱。工作流数据留在你的基础设施内，运行器不需要 `privileged: true`。这是 n8n 对自托管生产环境推荐的方案。

**你需要准备**：

* 一个 Kubernetes 集群，版本 1.32 或更高。
* 一个专用于沙箱运行器的 Linux 节点池，并在其上安装 Sysbox。使用 Ubuntu worker 节点。
* 该节点池中每个节点至少 4 个 CPU 和 4 GB 内存。
* 这些节点上已加载 `br_netfilter` 内核模块。
* 一个 LLM API 密钥。

服务商注意事项：

* **GKE**：使用带 Ubuntu 节点池的 Standard 集群。不支持 Autopilot。
* **EKS**：使用 Ubuntu worker 节点，不要用默认的 Amazon Linux。
* **AKS**：默认 worker 节点即可。每个节点至少 4 个 vCPU。

**步骤**：

1. 按 n8n 沙箱服务仓库中的 [Kubernetes 快速开始](https://github.com/n8n-io/n8n-sandbox-service/blob/main/docs/quickstart-k8s.md)部署沙箱 API 和 Sysbox 运行器。
2. 用与内置沙箱相同的变量，把 n8n 指向沙箱 API：

   ```bash
   N8N_INSTANCE_AI_SANDBOX_ENABLED=true
   N8N_INSTANCE_AI_SANDBOX_PROVIDER=n8n-sandbox
   N8N_SANDBOX_SERVICE_URL=<your-sandbox-api-url>
   N8N_SANDBOX_SERVICE_API_KEY=<your-sandbox-api-key>
   ```

   | 变量                               | 说明                                                         |
   | ---------------------------------- | ------------------------------------------------------------ |
   | `N8N_INSTANCE_AI_SANDBOX_ENABLED`  | 设为 `true`。                                                |
   | `N8N_INSTANCE_AI_SANDBOX_PROVIDER` | 设为 `n8n-sandbox`。                                         |
   | `N8N_SANDBOX_SERVICE_URL`          | 沙箱 API 的 URL，n8n 必须能访问。                            |
   | `N8N_SANDBOX_SERVICE_API_KEY`      | 必须与沙箱 API 上 `SANDBOX_API_KEYS` 中的某个值一致。        |
3. 添加你的模型密钥（见[选择模型提供商](#选择模型提供商)）并重启 n8n。
4. [完成设置并检查连接](#启用-n8n-assistant)。

:::caution
有些发行版（如 Talos 和 Bottlerocket）使用不可变的根文件系统，无法运行 Sysbox。快速开始文档描述了一种使用特权运行器的回退方案。该运行器的隔离能力与[方案 3](#方案-3内置沙箱用于开发和测试)的内置沙箱一样弱：逃逸出沙箱的代码能到达节点。只在没有其他工作负载的专用节点池上使用，保持私有，并且只有在你的安全团队接受该风险时才继续。
:::

### 方案 2：Daytona（托管沙箱）

Daytona 按需创建沙箱，你不必自己托管容器。它是配置起来最简单的选项，不需要任何沙箱基础设施。

Daytona 是第三方服务。你需要自己的 Daytona 账号，n8n Assistant 发送给沙箱的工作流数据会流向 Daytona。如果你能接受这一点，它对生产环境是有效的选择。如果不能接受——例如出于数据主权要求或气隙环境——请使用[方案 1](#方案-1在-kubernetes-上用-sysbox-运行-n8n-沙箱服务自托管生产环境推荐)。

**你需要准备**：一个 Daytona 账号和 API 密钥，外加一个 LLM API 密钥。

**步骤**：

1. 在 n8n 实例上设置这些环境变量：

   ```bash
   # 启用模块并选择模型
   N8N_ENABLED_MODULES=instance-ai
   N8N_INSTANCE_AI_MODEL=anthropic/claude-sonnet-5-5
   N8N_INSTANCE_AI_MODEL_API_KEY=sk-ant-xxx

   # 沙箱，必填
   N8N_INSTANCE_AI_SANDBOX_ENABLED=true
   N8N_INSTANCE_AI_SANDBOX_PROVIDER=daytona
   N8N_INSTANCE_AI_SANDBOX_IMAGE=daytonaio/sandbox:0.5.3-slim

   # Daytona
   DAYTONA_API_URL=https://app.daytona.io/api
   DAYTONA_API_KEY=dtn_xxx

   # Web 搜索，推荐
   INSTANCE_AI_BRAVE_SEARCH_API_KEY=BSA-xxx
   ```

   | 变量                               | 说明                                                                                                                                             |
   | ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
   | `N8N_ENABLED_MODULES`              | 必须包含 `instance-ai` 才能启用模块。                                                                                                            |
   | `N8N_INSTANCE_AI_MODEL`            | 以 `provider/model` 格式选择 LLM。有默认值（`anthropic/claude-sonnet-5-5`），只有想用别的模型时才需要显式设置。                                    |
   | `N8N_INSTANCE_AI_MODEL_API_KEY`    | 所选提供商的 API 密钥。                                                                                                                          |
   | `N8N_INSTANCE_AI_SANDBOX_ENABLED`  | 设为 `true`。n8n Assistant 必须有沙箱。                                                                                                          |
   | `N8N_INSTANCE_AI_SANDBOX_PROVIDER` | 设为 `daytona`。                                                                                                                                 |
   | `N8N_INSTANCE_AI_SANDBOX_IMAGE`    | Daytona 沙箱的基础容器镜像。                                                                                                                     |
   | `DAYTONA_API_URL`                  | Daytona API 端点。                                                                                                                               |
   | `DAYTONA_API_KEY`                  | 你的 Daytona API 密钥。                                                                                                                          |
   | `INSTANCE_AI_BRAVE_SEARCH_API_KEY` | 用于 Web 搜索的 Brave Search API 密钥。该变量有意不带 `N8N_` 前缀。                                                                              |

   Docker Compose 示例：

   ```yaml
   services:
     n8n:
       image: n8nio/n8n
       environment:
         N8N_ENABLED_MODULES: instance-ai
         N8N_INSTANCE_AI_MODEL: anthropic/claude-sonnet-5-5
         N8N_INSTANCE_AI_MODEL_API_KEY: sk-ant-xxx
         N8N_INSTANCE_AI_SANDBOX_ENABLED: 'true'
         N8N_INSTANCE_AI_SANDBOX_PROVIDER: daytona
         N8N_INSTANCE_AI_SANDBOX_IMAGE: daytonaio/sandbox:0.5.3-slim
         DAYTONA_API_URL: https://app.daytona.io/api
         DAYTONA_API_KEY: dtn_xxx
         INSTANCE_AI_BRAVE_SEARCH_API_KEY: BSA-xxx
   ```
2. 重启 n8n，然后[完成设置并检查连接](#启用-n8n-assistant)。

**可选**：调整沙箱生命周期

```bash
N8N_INSTANCE_AI_SANDBOX_AUTO_STOP_MINUTES=15
N8N_INSTANCE_AI_SANDBOX_AUTO_ARCHIVE_MINUTES=60
N8N_INSTANCE_AI_SANDBOX_AUTO_DELETE_MINUTES=10080
```

:::note
默认情况下，Daytona 会在空闲 15 分钟后停止沙箱，停止一小时后归档，七天之后删除。这些设置可用上面的变量调整。
:::

### 方案 3：内置沙箱（用于开发和测试）

:::caution
内置沙箱以 `privileged: true` 和 Docker-in-Docker 运行 `sandbox-runner-1`。这属于弱隔离：逃逸出沙箱的代码能到达宿主机，因此要把该运行器视同宿主机上的 root。此方案只用于开发和测试，不要用于生产。如果仍要使用，请用一台没跑其他任何东西的专用主机或 VM，并且绝不暴露到互联网。专用 VM 能限制逃逸造成的损害，但不能消除风险。
:::

#### 已在运行沙箱

如果你用[一行式安装命令](/deploy/host-n8n/install-options/one-line-setup/)安装了 n8n，或按 [Docker Compose 指南](/deploy/host-n8n/install-options/install-using-docker-compose/)手工搭建，那么沙箱和搜索（使用内置的 SearXNG）已经在运行，只差一个模型密钥。

**你需要准备**：一个 LLM API 密钥。仅此而已。

**步骤**：

最快的做法：打开**实例设置** > **Assistant**，在那里添加你的模型密钥。更喜欢 `.env`？请用下面的步骤。

1. 把你的模型密钥加进 `.env`：

   ```bash
   N8N_INSTANCE_AI_MODEL_API_KEY=sk-ant-xxx
   ```
2. 重启 n8n。
3. [完成设置并检查连接](#启用-n8n-assistant)。

`N8N_INSTANCE_AI_MODEL` 自 n8n 3.8.0 起默认为 `anthropic/claude-sonnet-5-5`；n8n 2.48.0 到 3.7 默认为 `anthropic/claude-opus-5-5`；更早版本默认为 `anthropic/claude-opus-4-8`。只有想用别的模型时才需要显式设置（见[选择模型提供商](#选择模型提供商)）。要继续用 Claude Opus 5.5，请设 `N8N_INSTANCE_AI_MODEL=anthropic/claude-opus-5-5`。

如果你通过 `N8N_INSTANCE_AI_MODEL_URL` 走网关连接且没有设置模型，请确认网关提供 Claude Sonnet 5.5。如果不提供，请把 `N8N_INSTANCE_AI_MODEL` 设为它提供的某个模型，例如 `anthropic/claude-opus-4-8`。

更想看视频？这个[视频指南](https://go.n8n.io/RZZWq1)从头到尾演示了整个设置，从一行式安装到在编辑器中选择提供商和模型。

#### 手动自托管沙箱

如果你不是用一行式安装命令或 Docker Compose 指南配置 n8n，又想在开发或测试时自己运行内置沙箱，请用这个方案。

这意味着你要自己托管两个额外的容器：沙箱 API 和一个特权的 Docker-in-Docker 运行器，两者之间还要有双向 TLS。生产环境请改用[方案 1](#方案-1在-kubernetes-上用-sysbox-运行-n8n-沙箱服务自托管生产环境推荐)或[方案 2](#方案-2daytona托管沙箱)。

**你需要准备**：

* n8n Sandbox Service 已运行且 n8n 能访问。完整技术栈（`sandbox-certs`、`sandbox-api`、`sandbox-runner-1`）及其机密请见 [Docker Compose 指南](/deploy/host-n8n/install-options/install-using-docker-compose/)。
* 一个 LLM API 密钥。

**步骤**：

1. 搭起沙箱技术栈（见上文链接的 Docker Compose 指南）。
2. 把 n8n 指向它：

   ```bash
   N8N_INSTANCE_AI_SANDBOX_ENABLED=true
   N8N_INSTANCE_AI_SANDBOX_PROVIDER=n8n-sandbox
   N8N_SANDBOX_SERVICE_URL=http://sandbox-api:8080
   N8N_SANDBOX_SERVICE_API_KEY=my-sandbox-api-key
   ```

   | 变量                               | 说明                                                |
   | ---------------------------------- | --------------------------------------------------- |
   | `N8N_INSTANCE_AI_SANDBOX_ENABLED`  | 设为 `true`。                                       |
   | `N8N_INSTANCE_AI_SANDBOX_PROVIDER` | 设为 `n8n-sandbox`。                                |
   | `N8N_SANDBOX_SERVICE_URL`          | 沙箱 API 的 URL，n8n 必须能访问。                   |
   | `N8N_SANDBOX_SERVICE_API_KEY`      | 必须与 API 容器上的 `SANDBOX_API_KEYS` 一致。       |
3. 添加你的模型密钥（见[选择模型提供商](#选择模型提供商)）并重启 n8n。
4. [完成设置并检查连接](#启用-n8n-assistant)。

**验证**：

```bash
curl http://<sandbox-api-host>:8080/healthz
```

预期响应：`{"status":"ok"}`

**说明**：

* 把 `my-sandbox-api-key` 换成你自己的机密，并在 API 和运行器容器上设置配套的 registration-token 和 runner-key 机密。完整的变量清单及其关联方式见 [Docker Compose 指南](/deploy/host-n8n/install-options/install-using-docker-compose/)。
* `N8N_SANDBOX_SERVICE_API_KEY` 必须与沙箱 API 容器上 `SANDBOX_API_KEYS` 中的某个值一致。
* 运行器在首次使用时才拉取沙箱镜像。气隙环境请把该镜像预加载到运行器的内部 Docker。
* 主机名很重要。证书是给 `sandbox-api` 和 `sandbox-runner-<n>` 签发的，因此要么保留这些服务名，要么用匹配的 SAN 重新生成证书。

## 选择模型提供商

`N8N_INSTANCE_AI_MODEL` 使用如下格式：

```
provider/model
```

支持的提供商有：

* `anthropic`
* `openai`
* `openrouter`
* `google-vertex` 和 `google-vertex-anthropic`（见[使用 Google Vertex AI](#使用-google-vertex-ai)）
* `aws-bedrock`（见[使用 Amazon Bedrock](#使用-amazon-bedrock)）
* `azure-openai`（见[使用 Microsoft Foundry](#使用-microsoft-foundry)）

托管式提供商可以从 `anthropic/claude-sonnet-5-5` 或 `openai/gpt-5.5` 开始。

示例：

```bash
# Anthropic
N8N_INSTANCE_AI_MODEL=anthropic/claude-sonnet-5-5

# OpenAI
N8N_INSTANCE_AI_MODEL=openai/gpt-5.5

# OpenRouter
N8N_INSTANCE_AI_MODEL=openrouter/deepseek/deepseek-v4-pro
```

把 `N8N_INSTANCE_AI_MODEL_API_KEY` 设为你所选提供商的 API 密钥。

未设置 `N8N_INSTANCE_AI_MODEL_API_KEY` 时，n8n 会回退到该提供商的标准环境变量：

* `ANTHROPIC_API_KEY`
* `OPENAI_API_KEY`
* `OPENROUTER_API_KEY`

### 使用本地或自定义的 OpenAI 兼容端点

要使用本地或自定义的 OpenAI 兼容端点，请设置 `N8N_INSTANCE_AI_MODEL_URL`。

```bash
N8N_INSTANCE_AI_MODEL_URL=http://localhost:1234/v1
N8N_INSTANCE_AI_MODEL_API_KEY=optional-key
```

有些本地服务器不要求 API 密钥。

### 通过模型网关连接

如果 n8n 和模型之间有网关，请把网关 URL 设到 `N8N_INSTANCE_AI_MODEL_URL`。另外两个变量覆盖网关常见的需求，两者都自 n8n 3.6.0 起可用。

```bash
N8N_INSTANCE_AI_MODEL=openai/<model-name-on-your-gateway>
N8N_INSTANCE_AI_MODEL_URL=https://<your-gateway-host>/v1
N8N_INSTANCE_AI_MODEL_API_KEY=<your-gateway-key>

# 网关接受或路由请求所需的请求头
N8N_INSTANCE_AI_MODEL_HEADERS='{"x-team":"platform","x-env":"prod"}'

# 网关不提供 Responses API 时改用 Chat Completions
N8N_INSTANCE_AI_MODEL_API_FORMAT=chat
```

| 变量                               | 说明                                                                                                                                                                                                                                                                                                             |
| ---------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `N8N_INSTANCE_AI_MODEL_HEADERS`    | 每次模型请求附带的额外 HTTP 请求头，形式为请求头名和值的 JSON 对象。对 Google Vertex AI、Amazon Bedrock、Microsoft Foundry、OpenRouter 模型，以及在**实例设置 > Assistant** 中保存的模型连接，n8n 不发送这些请求头。非 JSON 对象的值会被 n8n 忽略。                                                                |
| `N8N_INSTANCE_AI_MODEL_API_FORMAT` | 自定义端点上 `openai/` 模型使用的 API 格式。`auto`（默认）先尝试 Responses API 再退回 Chat Completions；`responses` 只用 Responses API；`chat` 只用 Chat Completions。                                                                                                                                            |

请求标签和流式超时请参阅 [自定义端点与模型网关](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/n8n-assistant/#自定义端点与模型网关)。输出 token 上限请参阅 [Model](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/n8n-assistant/#模型)。

### 使用 Google Vertex AI

要让 n8n Assistant 使用 Google Vertex AI 上的模型，请在 `N8N_INSTANCE_AI_MODEL` 中使用以下提供商之一：

* `google-vertex`：Gemini 和 Claude 模型。需要服务账号密钥。
* `google-vertex-anthropic`：Claude 模型。可以用服务账号密钥，也可以用宿主机的应用默认凭据（ADC）。

```bash
# Vertex AI 上使用服务账号密钥的 Gemini
N8N_INSTANCE_AI_MODEL=google-vertex/gemini-4-neon
N8N_INSTANCE_AI_VERTEX_PROJECT_ID=<your-project-id>
N8N_INSTANCE_AI_VERTEX_LOCATION=global
N8N_INSTANCE_AI_VERTEX_SERVICE_ACCOUNT_JSON='<service-account-key-json>'
```

```bash
# Vertex AI 上使用应用默认凭据（ADC）的 Claude
N8N_INSTANCE_AI_MODEL=google-vertex-anthropic/claude-opus-5-5
N8N_INSTANCE_AI_VERTEX_PROJECT_ID=<your-project-id>
N8N_INSTANCE_AI_VERTEX_LOCATION=us-east5
```

| 变量                                          | 说明                                                                             |
| --------------------------------------------- | -------------------------------------------------------------------------------- |
| `N8N_INSTANCE_AI_VERTEX_PROJECT_ID`           | Google Cloud 项目 ID。                                                           |
| `N8N_INSTANCE_AI_VERTEX_LOCATION`             | Google Cloud 位置，例如 `global` 或 `us-east5`。默认为 `global`。                |
| `N8N_INSTANCE_AI_VERTEX_SERVICE_ACCOUNT_JSON` | 服务账号密钥，JSON 对象形式。`google-vertex/` 模型必填。                          |

Vertex AI 不需要 `N8N_INSTANCE_AI_MODEL_API_KEY`。这些变量未设置时 n8n 的回退行为，请参阅 [Google Vertex AI](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/n8n-assistant/#google-vertex-ai)。

### 使用 Amazon Bedrock

:::note
**功能可用性**

Amazon Bedrock 作为 n8n Assistant 的模型提供商自 n8n 3.7.0 起可用。
:::

要让 n8n Assistant 使用 Amazon Bedrock 上的模型，请使用 `aws-bedrock` 提供商。提供商之后填写模型 ID、推理配置文件 ID 或 ARN。

```bash
# 用访问密钥登录
N8N_INSTANCE_AI_MODEL=aws-bedrock/<inference-profile-id>
N8N_INSTANCE_AI_BEDROCK_REGION=us-east-1
N8N_INSTANCE_AI_BEDROCK_ACCESS_KEY_ID=<your-access-key-id>
N8N_INSTANCE_AI_BEDROCK_SECRET_ACCESS_KEY=<your-secret-access-key>
```

```bash
# 用宿主机的 AWS 身份扮演 IAM 角色
N8N_AWS_SYSTEM_CREDENTIALS_ACCESS_ENABLED=true
N8N_INSTANCE_AI_MODEL=aws-bedrock/<inference-profile-id>
N8N_INSTANCE_AI_BEDROCK_REGION=us-east-1
N8N_INSTANCE_AI_BEDROCK_ROLE_ARN=arn:aws:iam::123456789012:role/n8n-bedrock
N8N_INSTANCE_AI_BEDROCK_EXTERNAL_ID=<your-external-id>
```

访问密钥 ID 和秘密访问密钥要么一起设置，要么都不设置。都不设置时，n8n 使用宿主机的 AWS 身份，例如服务账号的 IAM 角色、ECS 任务角色或 EC2 实例角色。这需要把 `N8N_AWS_SYSTEM_CREDENTIALS_ACCESS_ENABLED` 设为 `true`。

临时密钥、VPC 端点等自定义端点以及其他选项，请参阅 [Amazon Bedrock](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/n8n-assistant/#amazon-bedrock)。

### 使用 Microsoft Foundry

:::note
**功能可用性**

Microsoft Foundry 作为 n8n Assistant 的模型提供商自 n8n 3.7.0 起可用。
:::

要让 n8n Assistant 使用 Microsoft Foundry 上的模型，请使用 `azure-openai` 提供商并填写你的部署名称，同时把 `N8N_INSTANCE_AI_MODEL_URL` 设为你的 Foundry 端点。

```bash
# 用 API 密钥登录
N8N_INSTANCE_AI_MODEL=azure-openai/<deployment-name>
N8N_INSTANCE_AI_MODEL_URL=https://<your-resource>.services.ai.azure.com/openai/v1
N8N_INSTANCE_AI_MODEL_API_KEY=<your-api-key>
```

```bash
# 用 Microsoft Entra ID 应用注册登录
N8N_INSTANCE_AI_MODEL=azure-openai/<deployment-name>
N8N_INSTANCE_AI_MODEL_URL=https://<your-resource>.services.ai.azure.com/openai/v1
N8N_INSTANCE_AI_FOUNDRY_TENANT_ID=<directory-tenant-id>
N8N_INSTANCE_AI_FOUNDRY_CLIENT_ID=<application-client-id>
N8N_INSTANCE_AI_FOUNDRY_CLIENT_SECRET=<client-secret>
```

API 密钥和应用注册二选一，不要同时使用。

n8n 不会查询部署运行的是哪个模型，而是读取部署名称：

* 以 `claude-` 开头的名称（例如 `claude-opus-5-5`）会作为对应的 Claude 模型运行。
* 名称不同的 Claude 部署需要加 `anthropic/` 前缀，例如 `azure-openai/anthropic/opus-prod`。它以不带扩展思考（extended thinking）的方式运行。
* 非 Claude 的部署，名称如果像 OpenAI 模型名（例如以 `gpt-` 或 `o4` 开头）就用 Responses API，其他名称用 Chat Completions。要改变这一点，请设置 `N8N_INSTANCE_AI_MODEL_API_FORMAT`。

每个变量的详情请参阅 [Microsoft Foundry](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/n8n-assistant/#microsoft-foundry)。

## 启用 n8n Assistant

配置好沙箱和模型提供商后，如果改过环境变量请重启 n8n。然后完成以下步骤：

1. 以实例拥有者或管理员身份登录。打开**实例设置** > **Assistant**。如果 n8n Assistant 是关闭的，选择 **Enable n8n Assistant**。
2. 完成出现的设置提示。不需要 Web 搜索时，选择 **Disable web search** 并保存你的选择。
3. 在项目中打开 n8n Assistant，发一条消息检查连接。

你可以用 `N8N_INSTANCE_AI_ENABLED` 环境变量覆盖 UI 开关。设为 `true` 启用 n8n Assistant，设为 `false` 禁用，然后重启 n8n。想恢复使用 UI 开关，移除该变量并重启 n8n。

## 启用 Web 搜索

Web 搜索让 n8n Assistant 能在网上查资料。它是可选项，没有它 n8n Assistant 的其余功能照常工作。

如果你用过[一行式安装](/deploy/host-n8n/install-options/one-line-setup/)或 [Docker Compose 指南](/deploy/host-n8n/install-options/install-using-docker-compose/)，SearXNG 已经内置并在运行，无需任何设置——除非你想改用 Brave Search。

```bash
# Brave Search
INSTANCE_AI_BRAVE_SEARCH_API_KEY=BSA-xxx

# SearXNG
N8N_INSTANCE_AI_SEARXNG_URL=http://searxng:8080
```

:::note
`INSTANCE_AI_BRAVE_SEARCH_API_KEY` 有意不带 `N8N_` 前缀。请完全按所示写法使用该变量。
:::

两者都配置时，Brave Search 优先于 SearXNG。包括 SearXNG 在内的免费或免认证提供商可能触发速率限制，想要更稳定请用 Brave Search。

设置了任一变量后，n8n 会使用它，而不是实例管理员在**实例设置 > Assistant** 中选择的搜索凭据。

## 启用实例上下文

:::note
**功能可用性**

自 n8n 3.5.0 起，实例上下文默认开启，n8n 不再使用 `114_instance_activity_context` 标志。要关闭实例上下文，把 `N8N_ACTIVITY_LOG_ENABLED` 设为 `false`。本节的标志操作说明适用于更早的版本。
:::

:::note
**功能可用性**

这里记录的共享实例上下文标志和活动日志保留设置自 n8n 2.41.0 起可用。
:::

:::note
**预览状态**

实例上下文处于预览（Preview）阶段，未来版本可能变化。n8n 尚未为所有实例启用实例上下文。生产工作请勿依赖实例上下文。
:::

实例上下文给 n8n Assistant 一段简短摘要，说明你是在哪个项目里开启会话的，包括工作流、近期变更和执行结果。它是可选项，没有它 n8n Assistant 的其余功能照常工作。参见 [n8n Assistant 对你的实例了解多少](/build/ways-of-building-workflows/n8n-assistant/#what-n8n-assistant-knows-about-your-instance)。

它由 `114_instance_activity_context` PostHog 标志控制。n8n 按实例而不是按用户评估该标志。同一个标志控制活动记录、n8n Assistant 中的实例上下文，以及 [n8n MCP 服务器](/connect/connect-to-n8n-mcp-server/mcp-server-tools-reference/#instance-context)上的实例上下文工具。

在自托管实例上，设置 `N8N_FEATURE_FLAG_OVERRIDES` 可以覆盖 PostHog 的值。例如，把下面这行加进你的 `.env` 文件。JSON 对象中的其他条目要原样保留。

```bash
N8N_FEATURE_FLAG_OVERRIDES='{"114_instance_activity_context":true}'
```

重启 n8n 使更改生效。

| `N8N_FEATURE_FLAG_OVERRIDES` 取值         | 结果                                                 |
| ----------------------------------------- | ---------------------------------------------------- |
| `{"114_instance_activity_context":true}`  | 开启，无论 PostHog 返回什么                          |
| `{"114_instance_activity_context":false}` | 关闭，即使 PostHog 返回 `true`                       |
| 不覆盖该标志                              | 仅当 PostHog 返回 `true` 时开启，否则关闭            |
| 无效的 JSON 或无效的覆盖数据              | n8n 忽略覆盖，使用 PostHog 的值                      |

PostHog 标志求值失败时，除非有有效的覆盖把它打开，否则该功能处于关闭状态。

一个标志控制两半。标志关闭时，n8n 不写活动条目，n8n Assistant 也不读实例上下文。

活动日志记录发生了什么变更，以及你在其中添加或移除了哪些节点类型。它从不记录参数值。它报告的是一次保存中变了什么，而不是项目现在用着什么。节点类型统计报告的是当前使用情况，它需要自己的标志。

关闭标志会停止新的活动记录和新的实例上下文读取。活动日志工具不可用。此前记录的条目仍受这些保留设置约束：

| 变量                              | 默认值  | 说明                                                                            |
| --------------------------------- | ------- | ------------------------------------------------------------------------------- |
| `N8N_ACTIVITY_LOG_RETENTION_DAYS` | `0`     | 活动条目保留天数。`0` 表示不按时间清理。                                        |
| `N8N_ACTIVITY_LOG_MAX_ENTRIES`    | `1000`  | 所有项目合计的活动条目上限。`0` 表示不按数量清理。                              |

默认情况下，n8n 在整个实例上保留最新的 1,000 条活动条目，不按时间删除条目。只要日志不超过这个上限，条目可以无限期保留。

清理每小时运行一次，标志关闭时也会继续。修改这些环境变量后请重启 n8n。

## 启用节点类型统计

:::note
**功能可用性**

节点类型统计自 n8n 2.39.0 起可用。用下面的功能标志或环境变量启用它。
:::

节点类型统计让 n8n Assistant 能询问项目中每种节点类型各有多少工作流在用，从而无需逐个读取工作流就能遵循你的惯例。它独立于实例上下文，有自己的标志。

它由 `109_instance_ai_node_usage` PostHog 标志控制。在自托管实例上，`N8N_INSTANCE_AI_NODE_USAGE_ENABLED` 可以强制启用：

```bash
N8N_INSTANCE_AI_NODE_USAGE_ENABLED=true
```

| 变量                                 | 默认值  | 说明                                                                            |
| ------------------------------------ | ------- | ------------------------------------------------------------------------------- |
| `N8N_INSTANCE_AI_NODE_USAGE_ENABLED` | `false` | 设为 `true` 即开启节点类型统计，不管 PostHog 标志返回什么。                     |

这个变量只能用来开启节点类型统计。设为 `false` 或不设置都会把决定权交回 PostHog 标志，因此它不能用来关闭该功能。

节点类型统计只报告节点类型的数量，绝不报告参数值。

## 启用智能体

无论是否使用 n8n Assistant，你都可以[在实例上构建和运行智能体](/build/build-and-manage-agents/)。智能体处于预览（Preview）阶段，自 n8n 2.32.3 起可用。

:::note
**功能可用性**

在所有自托管套餐上（包括企业版），智能体默认开启。
:::

只装 `agents` 模块就能手动构建智能体：你自己选模型、写指令、挂工具和技能。n8n Assistant（`instance-ai`）是可选的，它增加 AI 辅助构建：你描述一个智能体，n8n 替你搭好骨架。

n8n Assistant 本身就跑在 agents 运行时上，因此需要加载 `agents` 模块。你仍可以在**设置 > Agents** 中关闭智能体并继续使用 n8n Assistant，但不要卸载 `agents` 模块。

修改实例设置：

1. 以实例拥有者或管理员身份登录。
2. 打开**实例设置 > Agents**。
3. 打开或关闭 **Enable Agents**。

n8n 会跨重启和许可证变更保存这个选择。该设置独立于**实例设置 > Assistant**。关闭智能体会阻止新的运行，并取消排队中等待未来运行的消息。进行中的运行可以跑完。详情见 [启用或禁用智能体](/build/build-and-manage-agents/#enable-or-disable-agents)。

`agents` 模块默认加载。如果你用 `N8N_DISABLED_MODULES` 禁用过它，请从该列表中移除 `agents` 并重启 n8n，以恢复设置页面和 n8n Assistant。模块环境变量不会覆盖已保存的智能体设置。

### 共享沙箱与可选功能

通过**实例设置 > Agents > Shared sandbox** [配置沙箱连接](/build/build-and-manage-agents/#configure-the-shared-sandbox)。智能体和 n8n Assistant 使用同一条连接，改动会同时影响两者。任一功能关闭时你也可以配置它。

共享沙箱编辑器需要 `instance-ai` 模块，它默认也会加载。如果你用 `N8N_DISABLED_MODULES` 排除了它，请从该列表移除并重启 n8n。你可以让 n8n Assistant 在**实例设置 > Assistant** 中保持关闭，也可以用环境变量配置沙箱。

启用共享沙箱也会启用智能体知识库。基于环境的配置可使用以下可选设置：

```bash
# 用你现有的 Daytona 连接启用智能体知识库
N8N_AGENTS_AI_SANDBOX_ENABLED=true
N8N_INSTANCE_AI_SANDBOX_PROVIDER=daytona

# 让渠道能够访问你的实例
N8N_WEBHOOK_URL=https://<your-public-hostname>
```

| 变量                                    | 说明                                                                                                                                                                                                                                                               |
| --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `N8N_AGENTS_AI_SANDBOX_ENABLED`         | 在共享沙箱尚未启用时，设为 `true` 可启用知识库。需要已配置的沙箱。默认：`false`。                                                                                                                                                                                  |
| `N8N_INSTANCE_AI_SANDBOX_PROVIDER`      | 智能体和 n8n Assistant 的共享沙箱提供商。用 `n8n-sandbox` 或 `daytona`。默认：`n8n-sandbox`。                                                                                                                                                                      |
| `N8N_WEBHOOK_URL`                       | 实例的公网安全 URL。把智能体连接到 Slack、Telegram、Linear 等渠道时必填。自 n8n 2.30.0 起可用；更早版本请用 `WEBHOOK_URL`。                                                                                                                                        |
| `N8N_AGENTS_WEBHOOK_CHANNEL_RATE_LIMIT` | 一个 IP 地址在五分钟内能向智能体 [API 渠道](/build/build-and-manage-agents/api/)发送的最大请求数。每个 main 实例单独计算。设为 `0` 关闭限制。默认：`300`。自 n8n 2.49.0 起可用。                                                                                   |

:::note
**功能可用性**

在自托管的 n8n 上，知识库需要已配置的沙箱。没有沙箱时智能体的其余功能仍可工作。沙箱选项见[选择你的部署方式](#选择你的部署方式)。
:::

:::note
**预览状态**

自托管上，知识库处于预览（Preview）阶段。
:::

完整部署示例见 [安装选项](/deploy/host-n8n/install-options/)。创建你的第一个智能体见 [构建和管理智能体](/build/build-and-manage-agents/)。

## 禁用 n8n Assistant

要关闭 n8n Assistant，使用**实例设置 > Assistant**。要卸载它的模块，把 `instance-ai` 加进 `N8N_DISABLED_MODULES` 并重启 n8n：

```bash
N8N_DISABLED_MODULES=instance-ai
```

卸载 `instance-ai` 还会把共享沙箱编辑器从**实例设置 > Agents**中移除。你仍可以用环境变量配置沙箱。

把 `agents` 加进 `N8N_DISABLED_MODULES` 也会让 n8n Assistant 停止工作，因为它跑在 agents 运行时上。只想关闭智能体时，请改用**设置 > Agents**。

## 故障排查

如果 n8n Assistant 不出现或不能正常工作，请检查以下问题。

**一般情况**

* n8n Assistant 在**实例设置** > **Assistant** 中已开启，且 `N8N_INSTANCE_AI_ENABLED` 没有被设为 `false`。企业版上 n8n Assistant 默认关闭。
* `N8N_DISABLED_MODULES` 不包含 `instance-ai` 或 `agents`。n8n Assistant 两个模块都需要。缺少 `agents` 时，n8n 日志会显示 `The Assistant agent needs the agents module, so it is not registered`。
* 设置了 `N8N_INSTANCE_AI_MODEL` 时，模型值使用 `provider/model` 格式。
* API 密钥对所选提供商有效。
* `N8N_INSTANCE_AI_SANDBOX_ENABLED` 已设为 `true`。

**n8n 沙箱服务（方案 1 和 3）**

* `N8N_SANDBOX_SERVICE_API_KEY` 与 API 容器上的 `SANDBOX_API_KEYS` 一致。
* 沙箱健康检查返回 `{"status":"ok"}`。
* n8n 容器能访问 `N8N_SANDBOX_SERVICE_URL`。

**Daytona（方案 2）**

* `DAYTONA_API_URL` 和 `DAYTONA_API_KEY` 已设置。
* 你的 Daytona 账号有创建新沙箱的余量。

**Web 搜索**

* `INSTANCE_AI_BRAVE_SEARCH_API_KEY` 或 `N8N_INSTANCE_AI_SEARXNG_URL` 至少设置了其一。
* 都没设置是正常的。Web 搜索是可选的，n8n Assistant 的其余功能仍可工作。

**实例上下文**

* 自 n8n 3.5.0 起，`N8N_ACTIVITY_LOG_ENABLED` 没有被设为 `false`。
* 更早版本上，`114_instance_activity_context` 标志对你的实例是开启的。把 `N8N_FEATURE_FLAG_OVERRIDES` 设为 `{"114_instance_activity_context":true}` 可强制开启。
* 项目里还没有任何变更。活动日志只记录标志开启之后的变更。
* 项目是空的，也没有运行过任何东西。n8n Assistant 会报告没有内容，而不是给出空摘要。

**节点类型统计**

* `109_instance_ai_node_usage` 标志已开启，或 `N8N_INSTANCE_AI_NODE_USAGE_ENABLED` 的值为 `true`。
* 把变量设为 `false` 并不能让该功能保持关闭，它会把决定权交回标志。
* 它独立于实例上下文。开启实例上下文并不会开启节点类型统计。

## 相关资源

* [配置 n8n](/deploy/host-n8n/configure-n8n/)
* [n8n Assistant 环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/n8n-assistant/)
* [设置应用](/deploy/host-n8n/configure-n8n/set-up-apps/)
