---
keywords: [codex subscription, codex subscription through litellm]
title: 在 Codex 中使用你的 ChatGPT 订阅
sidebar_label: ChatGPT 订阅
description: 用你的 ChatGPT 订阅把 Codex 接入 LiteLLM：配置模型、创建虚拟密钥，然后开始使用 CLI 或桌面应用。
---

# 在 Codex 中使用你的 ChatGPT 订阅

用你自己的 ChatGPT 登录态，让 Codex 的请求经由 LiteLLM 发送。LiteLLM 负责控制模型访问并记录 Token 用量；登录与刷新仍由 Codex 自己完成。

## 前提条件

- 已安装 Codex CLI 或桌面应用，并有能使用你所选模型的 ChatGPT 账号。
- 一个运行中的 [LiteLLM 代理](../proxy/docker_quick_start.md) <SinceVersion v="1.109.0" />，使用 PostgreSQL 以支持虚拟密钥与日志。

## 第 1 步：配置代理

把下面两条条目加进代理的 `model_list` 并重启代理。如果管理员已经配置过，可跳过这一步。

```yaml title="config.yaml" keep-model-ids
model_list:
  - model_name: "gpt-*"
    litellm_params:
      model: "chatgpt/gpt-*"
    model_info:
      mode: responses

  - model_name: "codex-*"
    litellm_params:
      model: "chatgpt/codex-*"
    model_info:
      mode: responses
```

`gpt-*` 把 GPT 模型经由 ChatGPT 路由，包括供 Codex 图像生成工具使用的 `gpt-image-2`。`codex-*` 还会承接 `codex-auto-review` 这类 Codex 请求（用于执行审批检查）。你不需要为每个模型单独建条目，不需要 OpenAI API 密钥，也不用在代理上放 ChatGPT 认证文件。你的订阅决定了能用哪些模型。

如果代理自己配置了 ChatGPT 登录（例如通过 [ChatGPT 提供商指南](../providers/chatgpt.md)设置），那么 `/v1` 上未带 ChatGPT 登录态的 ChatGPT 模型请求就会使用它。任何被允许使用 ChatGPT 模型的密钥（例如通过 [`chatgpt-native` 访问组](#restrict-a-key-with-an-access-group)）都能只凭自己的 LiteLLM 密钥使用这个共享账号。因此，如果你的用户各有自己的订阅，请不要设置代理的 ChatGPT 登录。

## 第 2 步：创建并保存虚拟密钥

在代理仪表板中打开 **Virtual Keys → + Create New Key**，输入名称，在 **Models** 下同时勾选 `gpt-*` 和 `codex-*`，然后创建密钥。如果已有密钥，请先允许这两个模式再用于后续步骤。

把密钥保存到 `~/.codex/.env`。桌面应用与 CLI 都会读取这个文件；没有就新建，已存在则替换其中的密钥。

```dotenv title="~/.codex/.env"
LITELLM_API_KEY=sk-<your-litellm-virtual-key>
```

把占位符换成你的密钥，并执行 `chmod 600 ~/.codex/.env` 保持文件私有。

## 第 3 步：接入 Codex

打开 `~/.codex/config.toml`，或在应用中使用 **Settings → Configuration → Open config.toml**。保留你原有的模型与推理设置；把 `model_provider` 更新到任何 `[table]` 标题之上，然后添加这个提供商：

```toml title="~/.codex/config.toml"
model_provider = "litellm_subscription"

[model_providers.litellm_subscription]
name = "LiteLLM subscription"
base_url = "http://localhost:4000/v1"
wire_api = "responses"
supports_websockets = false
requires_openai_auth = true
env_http_headers = { "x-litellm-api-key" = "LITELLM_API_KEY" }
```

把 `http://localhost:4000` 换成你的代理 URL。保持 `env_key` 不设置，让 Codex 使用你的 ChatGPT 登录态。

保存文件并**重启 Codex**。按需用 ChatGPT 登录，然后新建对话并选择你的模型。

### 或用 `lite` 启动 CLI {#lite-cli}

[`lite` CLI](../proxy/management_cli.md) 每次启动 Codex CLI 时都可以自动配置这个提供商 <SinceVersion v="1.109.0" />，因此可以省去 `~/.codex/.env` 和上面对 `config.toml` 的修改。使用第 2 步的虚拟密钥：

```bash
export LITELLM_PROXY_URL=http://localhost:4000
export LITELLM_PROXY_API_KEY=sk-<your-litellm-virtual-key>
lite codex --subscription -m gpt-<model>
```

`lite` 会打印 `(keeping your ChatGPT login)` 并启动 Codex；Codex 保留你的 ChatGPT 登录态，并通过 `x-litellm-api-key` 请求头发送你的 LiteLLM 密钥。

要把这种方式设为默认，运行 `lite config set codex_subscription true`。若只想在单次会话中把 LiteLLM 密钥作为 Codex 的 API 密钥发送，可传 `--no-subscription`。

## 第 4 步：验证请求

发送：**请一字不差地回复 Hello，不要使用任何工具。**

你应该会收到 `Hello`。在 LiteLLM 仪表板中打开 **Logs**，能找到这条成功请求，并看到模型、虚拟密钥和输入/输出 Token 数。

想让 LiteLLM 为每一轮自动挑选 ChatGPT 模型，见 [Auto Router 与 Codex 及你的 ChatGPT 订阅](./codex_chatgpt_auto_router.md)。

## 第 5 步：添加付费回退（可选）

订阅额度用完时仍想继续工作，可以添加一个走 API 的部署作为回退。**API 用量会单独计费**。回退也可能在其他请求失败时触发，而不只是配额错误。

两个部署都用同一个 `gpt-*` 通配名。`order: 1` 先试 ChatGPT；`order: 2` 经 OpenAI API 使用同一模型。把下面的内容合并进代理的 `config.yaml`，保留你原有的模型与设置：

```yaml title="config.yaml" keep-model-ids
model_list:
  - model_name: "gpt-*"
    litellm_params:
      model: "chatgpt/gpt-*"
      order: 1
    model_info:
      mode: responses

  - model_name: "gpt-*"
    litellm_params:
      model: "openai/gpt-*"
      api_key: os.environ/OPENAI_API_KEY
      order: 2
    model_info:
      mode: responses

  - model_name: "codex-*"
    litellm_params:
      model: "chatgpt/codex-*"
    model_info:
      mode: responses
```

在**代理的环境**中设置 `OPENAI_API_KEY` 并重启代理。Codex 配置、`codex-*` 部署以及虚拟密钥对两个模式的访问权限都保持不变。

Luna 会回退到 API Luna；Astra 会回退到 API Astra。模型必须同时对你的订阅和 API 账号可用。查看 **Logs** 可确认由哪个部署处理了请求及其 API 成本。更多选项见[部署排序](../proxy/load_balancing.md#deployment-ordering-priority)。

## 在 Codex 中选用其他 LiteLLM 模型（可选） {#native-mixed-models}

在 LiteLLM 原生 Codex 路由上，Codex CLI 的 `/model` 选择器除 ChatGPT 模型外，还会列出你的密钥可用的其他 LiteLLM 模型 <SinceVersion v="1.110.0" />。把第 3 步中 `[model_providers.litellm_subscription]` 块的 `base_url` 改为原生路由，块内其余保持不变。`lite codex --subscription` 总是让 Codex 指向 `/v1`，所以要得到选择器，请使用下面这段 `config.toml`，并像[第 2 步](#step-2-create-and-save-a-virtual-key)那样把密钥放进 `~/.codex/.env`：

```toml title="~/.codex/config.toml"
model_provider = "litellm_subscription"

[model_providers.litellm_subscription]
name = "LiteLLM subscription"
base_url = "http://localhost:4000/backend-api/codex"
wire_api = "responses"
supports_websockets = false
requires_openai_auth = true
env_http_headers = { "x-litellm-api-key" = "LITELLM_API_KEY" }
```

把每个其他模型按其确切名称加到代理上。将下面内容合并进代理的 `config.yaml`，其余模型与设置保持原样：

```yaml title="config.yaml"
model_list:
  - model_name: "{{anthropic}}"
    litellm_params:
      model: "anthropic/{{anthropic}}"
      api_key: os.environ/ANTHROPIC_API_KEY
```

在**代理的环境**中设置 `ANTHROPIC_API_KEY` 并重启代理。然后在虚拟密钥上，与 `gpt-*`、`codex-*` 并列允许 `{{anthropic}}`。

重启 Codex CLI。`/model` 会先列出 ChatGPT 模型，再列出你的密钥可用的其他对话模型（如 `{{anthropic}}`）。ChatGPT 模型仍跑在你的订阅上，但在这条路由上会绕过路由别名与回退机制，因此第 5 步的付费回退对它不生效。LiteLLM 模型则经你的 LiteLLM 密钥走 LiteLLM 的 `/v1/responses`，密钥的路由、预算、防护栏和日志全部生效。请求到达其他提供商之前，代理会剥掉你的 ChatGPT 登录态与账号请求头。

只有当一个名称确实由某个非 ChatGPT 部署以该确切 `model_name` 提供、且你的 ChatGPT 账号没有列出它时，这个名称才会交给 LiteLLM。指向这类部署的 `model_group_alias` 或团队的公开模型名也算数。而以下名称都留在订阅上：Codex 自带目录中的名称、出现在 LiteLLM 模型成本表 `chatgpt/` 下的名称、只能被 `gpt-*` 这类通配匹配的名称，以及 ChatGPT 已为你的账号列出的名称——因此 OpenAI 以后新增的模型仍会走你的订阅。代理会从 Codex 拉取的目录（或经你的登录态从 OpenAI 获取）读取你账号的模型列表，每个密钥每分钟最多 5 次；除非代理启用了 Redis 缓存，否则每个代理 worker 都各自计算这些读取次数。如果因为 OpenAI 故障、客户端不是 Codex 或密钥的 5 次读取已用完而拿不到列表，请求就留在订阅上。代理会记住失败的读取 60 秒。

请把 [Auto Router](./codex_chatgpt_auto_router.md) 以及任何回退到 ChatGPT 模型的 LiteLLM 模型留在 `/v1` 上。它们也会出现在这条路由的 `/model` 里，但 LiteLLM 在没有你的 ChatGPT 登录态的情况下服务它们。ChatGPT 档位的请求会以 400 失败并提示需要登录，回退到 ChatGPT 模型的请求同样会失败（Codex 可能把它呈现为 429 重试上限错误）。如果代理自己有 ChatGPT 登录，这两类都会改跑在代理的登录上。

只有允许调用 `/v1/responses` 的密钥才能访问这些 LiteLLM 模型。如果密钥的 `allowed_routes` 只覆盖原生路由（或代理的 `general_settings.allowed_routes`、`admin_only_routes` 不让该密钥访问 `/v1/responses`），Codex 看到的 ChatGPT 目录就与原来一样，所有请求都会走订阅。用 JWT 而非虚拟密钥登录的调用者，也需要有允许该模型调用 `/v1/responses` 的 JWT 权限。

当会话从 LiteLLM 模型切回 ChatGPT 模型时，代理只会丢弃该 LiteLLM 模型生成的推理条目（OpenAI 会拒绝它们），然后把请求转给 OpenAI。消息与工具调用都会保留。

如果你在 `/model` 选择器中选择的模型，其目录条目没有指定推理投入级别，Codex 实际会发送 `none` 推理投入。只要 `litellm_settings` 下配置了 `drop_params: true`（或该模型的每个部署都配置了），代理就会为不支持 `none` 的模型丢弃该参数，由提供商应用自己的默认值。成本表条目或 `model_info` 指定了 `supports_none_reasoning_effort: true` 的模型会保留该参数。若没有 `drop_params`，该参数会原样传给提供商，不支持 `none` 的提供商会直接拒绝请求。

Codex 还会在每一轮附带它的 ChatGPT app 工具。在 LiteLLM 模型上，它们会增加该轮的提示词 Token，有些提供商会拒绝它们或返回空响应（例如 Fireworks 可能报 `Grammar verification failed` 错误）。要关闭它们，在 `config.toml` 的 `[features]` 表中加 `apps = false`（还没有这张表就新建一张）。这也会同时关闭 GPT 模型上的 ChatGPT apps：

```toml title="~/.codex/config.toml"
[features]
apps = false
```

更改密钥可用的 LiteLLM 模型后，Codex 可能要过大约 5 分钟才反映这一变化，因为它的后台服务器会持有已保存的列表这么久，单纯退出并重启 Codex 也快不了。想更快看到变化，可以先等一分钟让代理完成更新，然后运行 `codex app-server daemon restart` 并重启 Codex，或者直接用 `codex --no-daemon` 启动 Codex。

0.166.0-alpha.1 之前的 Codex 会在目录超过 1 MiB 时丢弃整个模型目录，因此代理只列出放得下的模型，并记录一条警告说明排除了多少个。较新的 Codex 版本能看到完整目录 <SinceVersion v="1.111.0" />，较旧的代理会按每个 Codex 版本对目录做裁剪。

要控制 Codex 先列出哪些 LiteLLM 模型，可在这些模型的部署上设置 `model_info.codex_priority` <SinceVersion v="1.117.0" />。它只影响 LiteLLM 提供给 Codex 的目录中模型的顺序，`/v1/models` 的其他客户端看到的顺序与之前相同。

```yaml title="config.yaml"
model_list:
  - model_name: claude-sonnet-4-5
    litellm_params:
      model: anthropic/claude-sonnet-4-5
      api_key: os.environ/ANTHROPIC_API_KEY
    model_info:
      codex_priority: 1
```

模型按 `codex_priority` 从小到大列出，数值相同的按其在 `/v1/models` 中出现的顺序排列，没有 `codex_priority` 的模型按同一顺序排在最后。同名模型有多个部署时，取这些部署中的最小值。该值必须是整数，其他类型 LiteLLM 会记录警告并直接忽略。当目录需要裁剪以适配较旧的 Codex 时，带 `codex_priority` 的模型优先保留。

### 用访问组限制密钥

带模型白名单的密钥，需要一条规则来覆盖 OpenAI 陆续新增的 ChatGPT 模型。把订阅通配名放进一个以 `chatgpt/` 名称构成的[模型访问组](../proxy/model_access_groups.md)：

```yaml title="config.yaml" keep-model-ids
model_list:
  - model_name: "chatgpt/gpt-*"
    litellm_params:
      model: "chatgpt/gpt-*"
    model_info:
      access_groups: ["chatgpt-native"]

  - model_name: "chatgpt/codex-*"
    litellm_params:
      model: "chatgpt/codex-*"
    model_info:
      access_groups: ["chatgpt-native"]
```

然后在密钥上，与其他应可访问的模型（如 `{{anthropic}}`）并列授予 `chatgpt-native`。密钥只有在带有 [LiteLLM 企业版](../enterprise.md)许可的代理上才能持有通配模型的访问组，否则创建密钥时会收到 403。没有许可时，可以不用 `chatgpt-native`，改为直接授予两个 `chatgpt/` 通配名。如果密钥属于一个有自己的模型列表的团队，请给团队授予与密钥相同的组或通配名，因为原生路由还会用团队来校验 `chatgpt/` 名称。在原生路由上，只以 `chatgpt/` 形式持有名称的密钥会按该形式校验，因此只要密钥可以调用 `chatgpt/{{chatgpt}}`，对 `{{chatgpt}}` 的请求就会被放行。在 `/v1` 上，这些条目只匹配针对 `chatgpt/` 名称的请求，因此普通 `gpt-` 或 `codex-` 请求仍按原来的路径走。第 3 步中 Codex 走的是 `/v1` 路由、请求的是普通名称，所以那里只有 `chatgpt-native` 的密钥会收到 403，仍需配上 `gpt-*` 和 `codex-*`。

## 限制

模型访问与配额由你的 ChatGPT 套餐决定。达到上限后想继续使用，请配置[可选的付费回退](#step-5-add-a-paid-fallback-optional)。ChatGPT 请求在 LiteLLM 中记录的成本为 0 美元，请用请求或 Token 速率限制来约束用量。

<details>
<summary>凭据如何处理</summary>

你的 LiteLLM 密钥用于网关访问授权；ChatGPT 登录态用于 OpenAI 使用授权，且优先于已保存的网关登录。登录与刷新由 Codex 负责；LiteLLM 只为该请求转发登录态，并在日志回调中隐去凭据请求头。网关密钥与 Cookie 会在转发前移除。

显式选择的 ChatGPT workspace 会保留给 OpenAI 校验。网关身份与 ChatGPT 身份各自独立认证。托管式推广参见 [OpenAI 的网关指南](https://learn.chatgpt.com/docs/enterprise/sign-in-with-chatgpt-through-a-gateway)。

</details>

<details>
<summary>Pi 与原生 Codex 的兼容性</summary>

### Pi {#pi}

在 Pi 中运行 `/login` 并选择内置的 OpenAI Codex 提供商。在启动 Pi 的那个终端里导出你的密钥：

```bash
export LITELLM_API_KEY="sk-<your-litellm-virtual-key>"
```

把下面的覆盖配置加到 `~/.pi/agent/models.json`：

```json title="~/.pi/agent/models.json"
{
  "providers": {
    "openai-codex": {
      "baseUrl": "http://localhost:4000/backend-api/codex",
      "headers": {
        "x-litellm-api-key": "LITELLM_API_KEY"
      }
    }
  }
}
```

替换代理 URL，从该终端重启 Pi，并选择你的订阅和 LiteLLM 密钥都允许的模型。请求头的值填写的是环境变量名；保留 Pi 内置的订阅登录态。

Codex 也可以使用这条原生路由。在这条路由上，ChatGPT 模型保留其上游名称，完全不需要 `model_list` 条目，同样绕过路由别名与回退。密钥需要允许所请求的模型。要在这条路由的 Codex 中选择其他 LiteLLM 模型，见[在 Codex 中选用其他 LiteLLM 模型](#native-mixed-models)。支持 HTTP/SSE，不支持原生 WebSockets。

</details>

## 故障排查

| 问题 | 解决办法 |
|---|---|
| 网关拒绝该密钥 | 检查 `~/.codex/.env` 中的 `LITELLM_API_KEY` 并重启 Codex。 |
| 模型访问被拒 | 在密钥上允许 `gpt-*` 与 `codex-*`，并选择订阅支持的模型。 |
| OpenAI 拒绝登录或模型 | 重新用 ChatGPT 登录，并选择套餐支持的模型。 |
| LiteLLM 中看不到请求 | 检查 `model_provider` 与 `base_url`，然后新建 Codex 对话。 |
| Codex 提示某个 LiteLLM 模型"is not supported when using Codex with a ChatGPT account" | 代理把它转给了 ChatGPT。请确认密钥允许 `/v1/responses`、代理按确切名称列出了该模型，且它不在 LiteLLM 成本表 `chatgpt/` 之下；然后过一分钟再试。 |
| `/model` 中缺少某个 LiteLLM 模型 | 确认 `base_url` 以 `/backend-api/codex` 结尾、密钥允许该模型和 `/v1/responses`、代理按确切名称列出该模型。Codex 自带目录中的名称，以及出现在 LiteLLM 成本表 `chatgpt/` 下的名称，都会留在 ChatGPT 上，因此需要给部署换个名称。0.166.0-alpha.1 之前的 Codex，还应查看代理日志中有关于目录剔除模型的警告。 |

网关托管账号请参见 [ChatGPT 提供商指南](../providers/chatgpt.md)。
