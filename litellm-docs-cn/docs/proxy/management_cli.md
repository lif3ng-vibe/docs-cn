---
keywords: [cli, lite, lite cli, litellm cli, command line, terminal, lite claude, lite codex, lite opencode, lite login, coding agent cli]
description: 使用 lite CLI 在 LiteLLM 网关上管理模型、密钥、团队、用户和凭据，并通过它运行 Claude Code、Codex 或 OpenCode。
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# lite CLI

`lite` CLI 是一个命令行工具，用于管理 LiteLLM 代理服务器，并通过它运行编程智能体（coding agent）。它能管理模型、凭据、API 密钥、团队和用户，向代理发起对话补全和 HTTP 请求，迁移静态凭据加密，还能启动编程智能体（Claude Code、Codex、OpenCode），让它们的 LLM 流量全部经由代理路由。

| 功能 | 你能做什么 | 试试 |
|---|---|---|
| [编程智能体](#通过代理运行编程智能体) | 通过代理运行 Claude Code、Codex、OpenCode 或 Copilot CLI | `lite claude` |
| [登录](#通过-cli-认证) | 使用 SSO 登录，或使用虚拟密钥 | `lite login` |
| [模型管理](#模型管理) | 列出、添加、更新和删除模型 | `lite models list` |
| [凭据管理](#凭据管理) | 管理提供商凭据 | `lite credentials list` |
| [密钥管理](#密钥管理) | 生成、列出、删除和导入 API 密钥 | `lite keys list` |
| [团队管理](#团队管理) | 列出所属团队和可加入的团队，并把你的密钥分配给某个团队 | `lite teams available` |
| [用户管理](#用户管理) | 创建、列出和删除用户 | `lite users list` |
| [对话补全](#对话补全) | 运行对话补全 | `lite chat <model>` |
| [HTTP 请求](#通用-http-请求) | 向代理服务器发起自定义 HTTP 请求 | `lite http request` |
| [加密迁移](#加密迁移) | 将静态凭据重新加密为 AES-256-GCM | `lite encryption migrate --check` |

`lite` 连接的是一个已经在运行的网关，它自己不会启动网关。要启动网关，请参阅[快速上手（Docker）](./docker_quick_start)或[快速上手（litellm CLI）](./quick_start)。

## 快速上手

1. **安装 CLI**

   `lite` 客户端是一个轻量的本地安装：它指向一个 LiteLLM 代理，并通过它运行你的编程智能体，完全不会引入代理服务器运行时。一行安装脚本只需要 `curl`；缺少 [uv](https://github.com/astral-sh/uv) 时会自动引导安装，并让 uv 为你准备一个兼容的 Python 版本：

   ```shell
   curl -fsSL https://raw.githubusercontent.com/BerriAI/litellm/main/litellm/scripts/install-cli.sh | sh
   ```

   已经装好 uv，更想自己动手？直接安装该包：

   ```shell
   uv tool install 'litellm[cli]'
   ```

   以上任一方式都会给你 `lite` 命令。通过 `litellm[proxy]` 安装的代理服务器也自带它，但那个 extra 不包含 `keyring`，因此凭据会保存在文件里，而不是操作系统的钥匙串。先在终端里输入试试：

   ```shell
   lite
   ```

2. **连接到你的网关**

   <Tabs>
   <TabItem value="self" label="我自己运行网关" default>

   ```bash
   export LITELLM_PROXY_URL=http://localhost:4000
   export LITELLM_PROXY_API_KEY=sk-<your-litellm-api-key>   # your master key or a virtual key
   ```

   还没有网关？用 [Docker 快速上手](./docker_quick_start) 启动一个。

   </TabItem>
   <TabItem value="company" label="公司运行网关">

   ```bash
   lite config set base_url https://litellm.example.com
   lite login        # sign in with SSO
   ```

   没有 SSO？用 `export LITELLM_PROXY_API_KEY=sk-your-key` 代替 `lite login`。

   </TabItem>
   </Tabs>

3. **发起第一个请求（列出模型）**

   ```bash
   lite models list
   ```

   你会看到自己能使用的模型。

4. **故障排查**

   - **`localhost:4000` 连接被拒绝**：本地网关没有在运行，或者你用的是公司网关但没有保存它的 URL。
   - **响应的是错误的网关**：shell 里的 `LITELLM_PROXY_URL` 会覆盖已保存的 URL，请把它取消设置。
   - **SSO 登录失败**：需要管理员开启 CLI 登录。参见[通过 CLI 认证](#通过-cli-认证)。

## 通过 CLI 认证

你可以用 CLI 完成对 LiteLLM 网关的认证。如果想让大量开发者自助访问 LiteLLM 网关，这个功能非常合适。

:::info

想深入了解，请参阅 [CLI 登录](./cli_sso)。

:::

### 前置条件

:::warning[Beta 功能 - 需要设置环境变量]

CLI 登录目前处于 beta 阶段。你必须在**启动 LiteLLM 代理时**设置以下环境变量：

```bash
export EXPERIMENTAL_UI_LOGIN="True"
litellm --config config.yaml
```

或者把它加进代理的启动命令：

```bash
EXPERIMENTAL_UI_LOGIN="True" litellm --config config.yaml
```

:::

### 步骤

1. **设置代理 URL**

   ```bash
   export LITELLM_PROXY_URL=http://localhost:4000
   ```

   *（替换为你的实际代理 URL）*

2. **登录**

   ```bash
   lite login
   ```

   这一步会打开浏览器窗口进行认证。如果你已把 LiteLLM 代理接入 SSO 提供商，就可以用 SSO 凭据登录。登录后即可用 CLI 向 LiteLLM 网关发起请求。

   如果想改用 OAuth 授权码加 PKCE 的方式通过系统浏览器登录，请运行 `lite login --pkce`。这种凭据会通过刷新令牌（refresh token）自动续期，`lite auth print-token` 可以把它交给 Claude Code、OpenCode 或任何 OpenAI 兼容客户端。参见[使用 PKCE 的浏览器登录](./cli_sso#使用-pkce-进行浏览器登录)

3. **验证认证**

   ```bash
   lite models list
   ```

   这会列出你能使用的所有模型。

## 通过代理运行编程智能体

启动编程智能体，让它所有 LLM 流量都经由你的 LiteLLM 代理路由。每个受支持的智能体都有专属命令，只需记住智能体的名字：

```bash
lite claude
lite codex
lite opencode
lite copilot
```

智能体名之后的内容会原样转发给智能体，它自己的参数照常生效：

```bash
lite claude --resume
lite codex exec "summarize the repo"
```

每条命令都会先解析你的 LiteLLM 密钥（本地没有存储且当前处于终端环境时通过 SSO 登录；否则读取 `LITELLM_PROXY_API_KEY` 或 `--api-key`），再向代理校验该密钥，让无效凭据立刻报错，而不是深入到智能体内部才失败；然后导出智能体读取的环境变量，最后把自身替换为智能体进程。

环境变量按智能体分别设置。Claude Code 拿到 `ANTHROPIC_BASE_URL`（代理根地址，它会在此基础上拼接 `/v1/messages`）和 `ANTHROPIC_AUTH_TOKEN`，同时清掉可能残留的 `ANTHROPIC_API_KEY`，确保代理令牌优先生效。Codex 和 OpenCode 拿到 `OPENAI_BASE_URL`（代理地址加 `/v1`）和 `OPENAI_API_KEY`。Codex 会忽略 `OPENAI_BASE_URL`，因此还会额外通过 `-c` 配置覆盖传入的自定义提供商把它指向代理（采用 HTTP/SSE Responses 传输，因为代理不支持 Responses 的 WebSocket 协议）。

GitHub Copilot CLI 会把代理作为它的自定义模型提供商，因此无需任何 GitHub 登录。启动之前，`lite copilot` 会从 `/v1/models` 拉取你的密钥能看到的对话模型，并按列表给出的上下文窗口和输出上限，把其中最多 50 个写入 Copilot CLI 主目录（`~/.copilot`，或 `COPILOT_HOME`）下的 `litellm-providers-<hash>.json` 文件，然后把 `COPILOT_PROVIDERS_CONFIG` 指向它。`/model` 选择器随后会以 `litellm/<model>` 的形式列出它们，因此你可以在会话中途切换模型。文件之所以止步于 50 个模型，是因为 Copilot CLI 在每个请求中都会重复整份列表；当你的密钥能看到更多模型时，`lite copilot` 会说明这一点，而 `--model` 仍然可以从其中任何一个启动。第 50 个之后的模型会在已保存的 Copilot CLI 会话运行于其上时被加入（因此 `/resume` 继续可用），或者在自定义智能体（位于 Copilot CLI 主目录，或你仓库中的 `.github/agents`、`.claude/agents`）或 Copilot CLI 的 `settings.json` 以 `litellm/<model>` 的形式点名它时被加入。另一个终端在你启动之后才在此类模型上开始的会话，需要重新启动一次 `lite copilot` 才能被你恢复。输出上限只是告诉 Copilot CLI 何时总结一个较长的会话，并不会作为 `max_tokens` 发送。文件里不保存任何密钥（Copilot CLI 通过 `printenv COPILOT_PROVIDER_API_KEY` 读取密钥，而它是包装器仅为本次会话导出的），超过一周的生成文件会在下次启动时被清除。请求会发往代理的 `/v1/chat/completions`。

没有模型时，Copilot CLI 无法在自定义提供商上启动，因此除非你传入 `--model my-proxy-model` 或导出 `COPILOT_MODEL`，否则 `lite copilot` 会从列表中的第一个对话模型启动。你可以直接写代理自己的模型名；当列表里没有它时（例如通配路由背后的模型），包装器会把它转换为 `litellm/my-proxy-model` 并加入文件。`--model auto` 或 `COPILOT_MODEL=auto` 会从列表中的第一个对话模型启动，除非代理列出了一个名为 `auto` 的模型。当代理什么都没列出时，`lite copilot` 会说明它忽略了 `auto`；如果代理在服务一个它没有列出的 `auto`（例如隐藏的别名），可以用 `--model litellm/auto` 从它启动。在下文所述的环境提供商上，Copilot CLI 会拒绝把 `auto` 用作模型名，因此名为 `auto` 的代理模型在那里需要另取一个名字。

一旦指定了 providers 文件，Copilot CLI 就会忽略所有 `COPILOT_PROVIDER_*` 变量。因此当你自己导出其中一个时（`COPILOT_PROVIDER_API_KEY_COMMAND` 除外），例如为了在 `/v1/messages` 上运行而设置 `COPILOT_PROVIDER_TYPE=anthropic`，或为了 `/v1/responses` 而设置 `COPILOT_PROVIDER_WIRE_API=responses`，`lite copilot` 就不会写任何文件，而是让 Copilot CLI 留在环境提供商上：它会导出 `COPILOT_PROVIDER_BASE_URL`、`COPILOT_PROVIDER_TYPE`，并把你的密钥同时作为 `COPILOT_PROVIDER_API_KEY` 和 `COPILOT_PROVIDER_BEARER_TOKEN` 导出，`/model` 选择器不会列出任何代理模型，`COPILOT_MODEL` 和 `--model` 则按原样使用代理的模型名。在 Windows 上、在低于 1.0.113 的 Copilot CLI 上、或在无法读取 `copilot --version` 时启动，同样会留在环境提供商上。你的环境中已有的 `COPILOT_PROVIDER_API_KEY_COMMAND` 或 `COPILOT_PROVIDERS_CONFIG` 会在本次启动时被丢弃，因为 Copilot CLI 会用其中任何一个取代代理。当模型列表无法拉取，或者使用 `--skip-verify` 时，请自行设置 `COPILOT_MODEL` 或传入 `--model`。

`--skip-verify` 会跳过启动前的密钥校验，在离线或非标准认证场景下很有用。这个参数属于包装器本身，所以要放在智能体自己的参数之前：

```bash
lite claude --skip-verify --resume
```

要固定模型，可以传入智能体自己的模型参数（`lite claude --model my-proxy-model`、`lite codex -m my-proxy-model` 或 `lite copilot --model my-proxy-model`），也可以导出智能体读取的环境变量（Claude Code 对应 `ANTHROPIC_MODEL` / `ANTHROPIC_SMALL_FAST_MODEL`，Copilot CLI 对应 `COPILOT_MODEL`）；你已经设置好的值，包装器不会改动。智能体请求的模型必须存在于代理上，因为请求会落到代理的 `/v1/messages`（Anthropic）或 `/v1/chat/completions` 与 `/v1/responses`（OpenAI）端点上。

要在不依赖 Docker 或数据库的情况下对接一个零配置的本地代理，可以给 `lite claude`、`lite codex`、`lite opencode`、`lite copilot` 或 `lite up` 传入 `--local`（以及可选的 `--local-port <port>`）。`lite` 会连接到一个已在运行的 `litellm --local` 实例，或在已安装 `litellm[proxy]` 时自动拉起一个，并且在没有传入 `--model` 时打开交互式模型选择器。参见[本地快速上手](./local_quick_start.md)。

### 连接 Claude 订阅

<SinceVersion v="1.117.0" />

代理管理员可以用一条命令把一个 Claude 订阅作为模型添加到代理上。Claude Code 必须安装在你运行该命令的计算机上。

```bash
lite claude connect
```

它会运行官方的 `claude setup-token`，通过浏览器为你完成登录，把令牌作为名为 `claude-subscription` 的 `claude_subscription` 凭据存储到代理上，并在其上添加三个模型：`claude-subscription-haiku`、`claude-subscription-sonnet` 和 `claude-subscription-opus`。当它无法读取令牌时，会请你手动粘贴。传入 `--paste` 可以跳过登录，直接粘贴在另一台计算机上用 `claude setup-token` 生成的令牌。

`connect` 和 `reconnect` 需要 `https://` 的代理 URL，因为这份令牌等同于密码。纯 `http://` 只适用于运行在同一台计算机上的代理。

```bash
lite claude connect work --model claude-sonnet-5-6   # 自定义名称，并以它本身添加一个模型
lite claude status                                   # 列出订阅、其模型和到期时间
lite claude reconnect work                           # 更换令牌，保留模型
lite claude disconnect work                          # 移除该凭据及其模型
```

`--model NAME` 会添加名为 NAME 的 Claude 模型，并以该名称替代那三个默认模型；`--model NAME=CLAUDE_MODEL` 则会在 NAME 下添加另一个 Claude 模型，例如 `--model fast=claude-haiku-5-5`。要添加多个模型，重复传入该参数即可。再用另一个名称连接第二个账号，即可让它们共享同一批模型名，路由器会像对待其他部署一样在它们之间做负载均衡。

这份令牌有效期为一年，因此请在 `status` 显示的到期时间之前运行 `reconnect`。`disconnect` 不会在 Anthropic 侧吊销令牌，请到你的 Claude 账户中吊销它。

把客户端指向其中一个模型即可，例如 `lite claude --model claude-subscription-sonnet`。要把这些子命令中的某个词作为提示词传给 Claude Code，先加一个 `--`，例如 `lite claude -- status`。想让 Claude Code 跑在你自己的订阅上而不在代理上存储令牌，参见[经网关使用 Claude 订阅](https://docs.litellm.ai/docs/tutorials/claude_code_gateway#claude-subscription)。

### `lite login` 的凭据

`lite login` 签发的令牌是一种短期的会话级智能体凭据，不是受管的虚拟密钥（virtual key）。它的作用域限于你认证时所用的用户和团队，继承该用户与团队的模型和预算，并在代理上受到与同团队虚拟密钥完全相同的约束，包括防护栏（guardrails）、路由、日志与花费追踪。花费会记入共享的团队与用户预算，因此同时运行多个智能体（或多次登录）并不会让每个会话各自拥有独立预算；它们消耗的是同一份团队和用户额度，也没有单独的会话级上限。

这种凭据按设计就是短期的（默认 24 小时，可通过 `LITELLM_CLI_JWT_EXPIRATION_HOURS` 配置），需要重新运行 `lite login` 才能刷新。用户或团队设置的变更会反映到这份凭据上，无需重新登录 <SinceVersion v="1.103.0" />。它不会出现在密钥界面（Keys UI）中，也无法在会话中途轮换（管理员可以按照[以管理员身份结束用户会话](./cli_sso#以管理员身份结束用户会话)中的方式将其结束）。`lite claude`、`lite codex`、`lite opencode` 和 `lite copilot` 在默认部署上都能使用它。如果你确实需要长期有效、可轮换、且能在密钥界面中看到的密钥，请在仪表板（dashboard）中创建专用虚拟密钥，然后通过 `--api-key` 或 `LITELLM_PROXY_API_KEY` 传入。

`lite login` 把凭据保存在操作系统钥匙串（macOS Keychain、Windows 凭据管理器或 Linux Secret Service）中，服务名为 `litellm-cli`，账户名为 `credential`。`~/.litellm/token.json` 里只存放非机密的那一半：网关 URL、你的用户 ID、邮箱和角色、认证头名称，以及登录时间戳。该文件以 `0600` 权限创建于 `0700` 权限的目录中。访问钥匙串需要 `keyring` 包，它随 `cli` extra 一起安装，所以想用钥匙串存储的话，请用 `pip install 'litellm[cli]'` 安装，而不是裸装 `pip install litellm` 或 `pip install 'litellm[proxy]'`。通过 `litellm.get_litellm_gateway_api_key()` 读回凭据的代码出于同样的原因也需要 `keyring`：没有它，即使 `lite login` 已经把凭据存入钥匙串，这个调用也看不到钥匙串条目，只会返回 `None`。

没有钥匙串的机器（比如无头 Linux 服务器）会把凭据保存在同一个仅所有者可读的文件里；缺少 `keyring` 的安装，以及把 `LITELLM_CLI_DISABLE_KEYRING` 设为 `1`、`true`、`yes` 或 `on`（彻底关闭钥匙串存储）的 shell 同样如此。无论凭据最终落在哪里，`lite login` 都会打印出它的存放位置。旧版 `lite` 以明文写入 `token.json` 的凭据仍然有效：下一条读取它的命令会把它移入钥匙串并从文件中清除。

`lite login --pkce` 签发的凭据还附带一个刷新令牌：CLI 会在下次使用时续期密钥，`lite auth print-token` 把当前密钥交给其他工具，`lite logout` 则会在代理上吊销刷新令牌。每把续期后的密钥和换取它的刷新令牌都会和之前一样存入钥匙串。参见[使用 PKCE 的浏览器登录](./cli_sso#使用-pkce-进行浏览器登录)

登录时认证到某个团队，或之后想把已存储的密钥转移到其他团队时，使用 `lite teams assign-key`（参见[团队管理](#团队管理)）。查看或清除已存储的凭据：

```bash
lite whoami             # 显示已认证的用户和令牌存在时长
lite auth print-token   # 打印当前密钥，必要时先续期 --pkce 凭据
lite logout             # 清除钥匙串条目和令牌文件，并吊销 --pkce 刷新令牌
```

`lite logout` 会同时清空这两处存储。当钥匙串拒绝释放条目，或无法访问以进行确认时，它会发出警告并告诉你该怎么处理，而不是假装登出成功。

## 主要命令

### 模型管理

- 在代理上列出、添加、更新、获取和删除模型。
- 示例：

  ```bash
  lite models list
  lite models add {{openai_large}} --param model=openai/{{openai_large}} --param api_key=sk-123
  lite models update <model-id> -p api_key=sk-456 -i id=<model-id>
  lite models delete <model-id>
  ```

  [所用 API（OpenAPI）](https://docs.litellm.ai/api-reference/#tag/model~20management)

### 凭据管理

- 列出、创建、获取和删除 LLM 提供商的凭据。凭据名称不可更改，因此 `update` 只能设置或清除显示名称。
- 示例：

  ```bash
  lite credentials list
  lite credentials create azure-prod \
    --info='{"custom_llm_provider": "azure"}' \
    --values='{"api_key": "sk-123", "api_base": "https://prod.azure.openai.com"}' \
    --display-name="Azure (prod)"
  lite credentials update azure-prod --display-name="Azure EU (prod)"
  lite credentials update azure-prod --clear-display-name
  lite credentials get azure-cred
  lite credentials delete azure-cred
  ```

  [所用 API（OpenAPI）](https://docs.litellm.ai/api-reference/#tag/credential~20management)

### 密钥管理

- 列出、生成、删除和导入 API 密钥。要查询单个密钥，可用 `--key-alias` 或 `--key-hash` 过滤 `lite keys list` 的结果。
- 示例：

  ```bash
  lite keys list
  lite keys generate \
    --models={{openai_large}} \
    --spend=100 \
    --duration=24h \
    --key-alias=my-key
  lite keys list --key-alias my-key
  lite keys delete --keys sk-key1,sk-key2 --key-aliases alias1,alias2
  ```

  `lite keys import` 把密钥从另一个 LiteLLM 实例复制到当前实例。加上 `--dry-run` 可以只预览不写入，加上 `--created-since`（`YYYY-MM-DD` 或 `YYYY-MM-DD_HH:MM`）可按创建日期限制导入范围：

  ```bash
  lite keys import \
    --source-base-url https://old-proxy.example.com \
    --source-api-key sk-source-admin \
    --created-since 2026-01-01
  ```

  [所用 API（OpenAPI）](https://docs.litellm.ai/api-reference/#tag/key~20management)

### 用户管理

- 列出、创建、查看信息和删除用户。
- 示例：

  ```bash
  lite users list
  lite users create \
    --email=user@example.com \
    --role=internal_user \
    --alias="Alice" \
    --team=team1 \
    --max-budget=100.0
  lite users get --id <user-id>
  lite users delete <user-id>
  ```

  [所用 API（OpenAPI）](https://docs.litellm.ai/api-reference/#tag/Internal~20User~20management)

### 团队管理

- 列出你所属的团队和可加入的团队，并把当前的 CLI 密钥分配给某个团队。
- 示例：

  ```bash
  lite teams list
  lite teams available
  lite teams assign-key --team-id team123
  ```

  不带 `--team-id` 运行 `lite teams assign-key` 时，会交互式提示你选择一个团队。

  [所用 API（OpenAPI）](https://docs.litellm.ai/api-reference/#tag/team~20management)

### 对话补全

- 与代理服务器上的某个模型开启交互式流式对话。省略模型名则会交互式选择。
- 不传 `--temperature` 时，`lite chat` 会发送 0.7 的 temperature，而只接受 1 的推理模型会拒绝该请求，因此示例中都传了 `--temperature 1`。
- 示例：

  ```bash
  lite chat {{openai_large}} --temperature 1
  lite chat {{openai_large}} --temperature 1 --system "You are a helpful coding assistant"
  ```

  [所用 API（OpenAPI）](https://docs.litellm.ai/api-reference/#tag/chat~2Fcompletions)

### 通用 HTTP 请求

- 直接向代理服务器发起 HTTP 请求。
- 示例：

  ```bash
  lite http request \
    POST /chat/completions \
    --json '{"model": "{{openai_large}}", "messages": [{"role": "user", "content": "Hello"}]}'
  ```

  [全部 API（OpenAPI）](https://docs.litellm.ai/api-reference/#tag/)

### 加密迁移

- 把静态凭据重新加密为 AES-256-GCM（`v2:gcm:`）格式。这是管理员操作；需先用 `general_settings.encryption_algorithm: aes-256-gcm` 启动代理。迁移是幂等且可恢复的，中断后重新运行是安全的。
- 示例：

  ```bash
  lite encryption migrate --check    # 只读的残余扫描，不写入
  lite encryption migrate --dry-run  # 执行扫描但不写入更改
  lite encryption migrate            # 执行迁移
  ```

  `--check` 会报告还剩多少旧格式数据；残余数量为 `0` 表示已全部迁移到新格式。

## 环境变量

- `LITELLM_PROXY_URL`：代理服务器的基础 URL
- `LITELLM_PROXY_API_KEY`：用于认证的 API 密钥

## 示例

1. **列出所有模型**：

   ```bash
   lite models list
   ```

2. **添加新模型**：

   ```bash
   lite models add {{openai_large}} --param model=openai/{{openai_large}} --param api_key=sk-123
   ```

3. **创建凭据**：

   ```bash
   lite credentials create azure-prod \
     --info='{"custom_llm_provider": "azure"}' \
     --values='{"api_key": "sk-123", "api_base": "https://prod.azure.openai.com"}'
   ```

4. **生成 API 密钥**：

   ```bash
   lite keys generate \
     --models={{openai_large}} \
     --spend=100 \
     --duration=24h \
     --key-alias=my-key
   ```

5. **交互式对话**：

   ```bash
   lite chat {{openai_large}} \
     --temperature 1 \
     --system "You are a helpful coding assistant"
   ```

6. **自定义 HTTP 请求**：

   ```bash
   lite http request \
     POST /chat/completions \
     --json '{"model": "{{openai_large}}", "messages": [{"role": "user", "content": "Hello"}]}'
   ```

## 错误处理

CLI 会对以下情况显示错误信息：

- 服务器无法访问
- 认证失败
- 参数或 JSON 无效
- 模型或凭据不存在
- 其他任何操作失败

使用 `--debug` 参数可获得详细的调试输出。

完整的命令参考和高级用法请参阅 [CLI README](https://github.com/BerriAI/litellm/blob/main/litellm/proxy/client/cli/README.md)。
