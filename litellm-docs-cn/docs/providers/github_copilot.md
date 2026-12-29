---
title: "LiteLLM 接入 GitHub Copilot：网关配置"
sidebar_label: "GitHub Copilot"
description: "通过 LiteLLM AI 网关或 Python SDK 使用 GitHub Copilot 模型，每位用户消耗各自的 Copilot 套餐，支持对话补全、Responses 与嵌入。"
---

import Image from '@theme/IdealImage';
import ThemedVideo from '@site/src/components/ThemedVideo';
import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# GitHub Copilot

通过 LiteLLM 网关或 Python SDK 使用 [GitHub Copilot](https://docs.github.com/en/copilot) 的模型。LiteLLM 支持对话补全（Chat Completions）、Responses、嵌入（Embeddings）与 Anthropic Messages。

个人 Copilot 套餐请选择每用户 GitHub OAuth，由组织付费的后端服务请选择 [GitHub App 认证](#github-app-认证)。你能用哪些模型由 GitHub Copilot 套餐决定，且每个模型只支持特定端点。参见[支持的端点与模型](#支持的端点与模型)。

:::tip

LiteLLM 也能使用 Claude 与 ChatGPT（Codex）订阅。三种订阅的对比见 [Claude、Codex 与 Copilot 订阅](https://docs.litellm.ai/docs/subscriptions)。

:::

## 设置网关

管理员只需一次性添加模型和一份 **Per-user GitHub OAuth** 凭证，之后每位用户在发请求前，从仪表板连接自己的 GitHub 账号即可。

### 1. 管理员：创建凭证

在 LiteLLM 仪表板中打开 **Models + Endpoints** > **LLM Credentials**，点击 **Add Credential**。提供商选择 **GitHub Copilot**，**Credential Name** 填 `github-copilot`。这条仪表板流程在 **Auth Type** 下选择 **Per-user GitHub OAuth**。服务类应用则改选 [GitHub App](#github-app-认证)。最后点击 **Add Credential**。

用户在 github.com 上登录时，**GitHub host** 留空即可。如果用的是带数据驻留的 GitHub Enterprise Cloud，则填入你的 `SUBDOMAIN.ghe.com` 主机名（例如 `octocorp.ghe.com`）。此后 LiteLLM 会把登录请求发往 `https://SUBDOMAIN.ghe.com`，把用户查询发往 `https://api.SUBDOMAIN.ghe.com`，而模型请求只发往 `https://copilot-api.SUBDOMAIN.ghe.com`。每份凭证都有自己的主机名，因此同一个网关可以同时服务 github.com 凭证和 GHE.com 凭证。GitHub Enterprise Server 的主机名不被接受，因为 Copilot 不提供 GitHub Enterprise Server 版。修改凭证的主机名会清掉它上面的全部用户连接，用户需要在新主机名上重新连接。

<div className="docs-screenshot">
  <Image img={require('../../img/github_copilot_credential.png')} dark={require('../../img/github_copilot_credential_dark.png')} alt="在 LiteLLM 中创建每用户 GitHub OAuth 凭证" width={656} height={585} />
</div>

### 2. 管理员：添加模型

打开 **Add Model**，提供商选择 **GitHub Copilot**，在 **LiteLLM Model Name(s)** 下挑一个模型（例如 `github_copilot/claude-sonnet-5.5`）。在 **Model Mappings** 下，把 **Public Model Name** 设为用户请求时使用的名称（例如 `claude-copilot`）。在 **Existing Credentials** 下选择 `github-copilot`，然后点击 **Add Model**。

<div className="docs-screenshot">
  <Image img={require('../../img/github_copilot_add_model.png')} dark={require('../../img/github_copilot_add_model_dark.png')} alt="在 LiteLLM 中用已保存的凭证添加 GitHub Copilot 模型" width={1096} height={935} />
</div>

:::note

Claude Code 和 Claude Desktop 只接受以 `claude-` 或 `anth-` 开头的模型名称，因此要从这两个应用里使用模型，请给它取一个 `claude-copilot` 开头的公开名称。其他应用可以用任意名称。

:::

<details>
<summary>用 config.yaml 添加模型</summary>

如果你用 `config.yaml` 管理模型，请先在仪表板创建凭证，再让模型引用它：

```yaml showLineNumbers keep-model-ids title="config.yaml"
model_list:
  - model_name: claude-copilot
    litellm_params:
      model: github_copilot/claude-sonnet-5.5
      litellm_credential_name: github-copilot
```

</details>

### 3. 用户：连接你的 GitHub 账号

登录 LiteLLM 仪表板，打开 **Models + Endpoints** > **LLM Credentials**。在 **Your connections** 下找到 `github-copilot`，点击 **Connect**。

<div className="docs-screenshot">
  <Image img={require('../../img/github_copilot_llm_credentials.png')} dark={require('../../img/github_copilot_llm_credentials_dark.png')} alt="在 LiteLLM 的 Your connections 中连接 GitHub 账号" width={1096} height={418} />
</div>

LiteLLM 会给出一个 GitHub 验证码。打开它显示的链接（github.com 用 https://github.com/login/device，GHE.com 凭证用 https://SUBDOMAIN.ghe.com/login/device），输入验证码，然后用带 Copilot 套餐的那个 GitHub 账号批准该请求。

<div className="docs-screenshot">
  <Image img={require('../../img/github_copilot_connect.png')} dark={require('../../img/github_copilot_connect_dark.png')} alt="LiteLLM 中的 GitHub 验证码与登录链接" width={504} height={338} />
</div>

GitHub 批准后，状态会变成 **Connected** 并显示你的 GitHub 用户名。此后你通过这份凭证对该模型发起的所有请求，用的都是你自己的 Copilot 权限。如果你还没连接，或者 GitHub 之后拒绝了已保存的连接，请求会返回 401，并提示你回到本页重新连接。

下面这段录屏演示了仪表板里第 1 到第 3 步的完整过程，从创建凭证一直到出现 GitHub 验证码。

<ThemedVideo
  src={require('../../img/github_copilot_setup_flow.mp4')}
  dark={require('../../img/github_copilot_setup_flow_dark.mp4')}
  poster={require('../../img/github_copilot_setup_flow_poster.png')}
  darkPoster={require('../../img/github_copilot_setup_flow_poster_dark.png')}
  title="演示：创建 GitHub Copilot 凭证、添加模型、连接 GitHub 账号"
/>

### 4. 用户：发送请求

把你的应用指向网关，并按组织配置的方式登录。请求必须来自连接了 GitHub 的那个 LiteLLM 用户。对 Claude Code，把 `ANTHROPIC_BASE_URL` 设为网关地址，把 `ANTHROPIC_MODEL` 设为 `claude-copilot`。对任何使用 OpenAI API 的应用，把 base URL 设为 `https://litellm.example.com/v1`（即你网关的地址），模型设为 `claude-copilot`。

```python showLineNumbers title="发送对话请求"
from openai import OpenAI

client = OpenAI(
    base_url="https://litellm.example.com/v1",
    api_key="<your LiteLLM sign-in token>",
)

response = client.chat.completions.create(
    model="claude-copilot",
    messages=[{"role": "user", "content": "Write a Python hello world"}],
)
print(response.choices[0].message.content)
```

## GitHub App 认证

<SinceVersion v="1.111.0" />

设置 `github_copilot_auth_type: github_app`，即可用 GitHub App 安装来认证后端服务。LiteLLM 会在没有用户登录的情况下创建并刷新安装令牌（installation token）。它适用于对话补全、Responses、嵌入以及异步 Anthropic Messages API，具体以各模型的端点支持情况为准。

创建一个 App，把 **Copilot Requests** 组织权限设为 **Read-only**，并把它安装到将要承担用量的组织。该组织必须允许来自 App 安装的 Copilot 请求。资格与策略要求见 [GitHub 的 server-to-server 配置](https://docs.github.com/en/copilot/how-tos/copilot-sdk/auth/server-to-server-tokens#other-services-and-ci-systems)。

### 仪表板配置

打开 **Models + Endpoints** > **LLM Credentials** > **Add Credential**。选择 **Github Copilot**，在 **Auth Type** 下选 **GitHub App**，然后填入凭证名称、App client ID 和安装 ID。github.com 场景 **GitHub host** 留空。

在 **Private key (PEM)** 下点击 **Click to Upload**，选择从 GitHub App 的 **Credentials** > **Key pairs** 设置里下载的 PEM 文件，然后点击 **Add Credential**。每个字段旁的信息图标会说明该值的来源。

<div className="docs-screenshot">
  <Image img={require('../../img/github-copilot-app-after.jpg')} alt="在 LiteLLM 现有凭证表单中上传 GitHub App PEM" width={1280} height={842} />
</div>

它与 Vertex AI 服务账号凭证使用同一套文件上传和加密存储流程。需要已配置的 LiteLLM 数据库，不需要 PEM 挂载，也不需要企业版密钥管理器集成。仪表板和凭证 API 要使用 HTTPS。浏览器读取所选文件并提交，LiteLLM 在存储前先加密 PEM。凭证回读时是脱敏的，表单只显示已提供密钥的状态，不显示保存的 PEM。

已有代理加密密钥保护存储的凭证。`LITELLM_SALT_KEY` 要保持稳定、高熵、在多个 worker 间一致，并与数据库和备份分开保管。未配置 salt key 时，LiteLLM 会退回使用主密钥。请遵循你的部署的凭证加密与备份流程。静态加密防不住已被攻破的运行中代理——它必须持有私钥来签发 JWT。

打开 **Add Model**，选择 **Github Copilot**，挑一个可用模型，设置它的公开模型名，并在 **Existing Credentials** 下选中已保存的 App 凭证，点击 **Add Model**。应用用各自的 LiteLLM 虚拟密钥（virtual key）调用这个别名，不需要任何个人 GitHub 连接。

这样添加的模型只保存凭证名称。删除 App 凭证前，先删除或改绑对应模型，因为缺失凭证的 GitHub Copilot 模型会改用代理共享的 GitHub Copilot 设备登录。

为每个 App 单独创建一份命名凭证，再把各应用的模型部署挂到对应的凭证上。轮换密钥时，先编辑凭证上传新密钥，再去 GitHub 撤销旧密钥。上传密钥字段保持不变就会保留已保存的密钥。

对于通过 API 创建的数据库凭证，表单会显示 GitHub Copilot 的名称和标志。你可以直接编辑它的设置而无需再上传 PEM，已保存的密钥或密钥引用（secret reference）保持原位。上传 PEM 会替换现有的私钥密钥引用。仪表板只提供文件上传，没有密钥引用输入框。

<div className="docs-screenshot">
  <Image img={require('../../img/github-copilot-app-edit.jpg')} alt="编辑 GitHub App 凭证时保留已存密钥，并可通过上传 PEM 替换" />
</div>

### 凭证 API

管理员可以调用 `POST /credentials`，把 PEM 放在 `github_copilot_app_private_key` 里。该端点会先校验这是一把未加密、至少 2048 位且不超过 16 KiB 的 RSA 私钥，再通过 LiteLLM 的凭证加密保存。私钥只接受出现在命名凭证中，不接受出现在推理请求体里。

```python title="创建加密的 App 凭证"
import os
from pathlib import Path
import httpx

response = httpx.post(
    os.environ["LITELLM_URL"] + "/credentials",
    headers={"Authorization": "Bearer " + os.environ["LITELLM_MASTER_KEY"]},
    json={
        "credential_name": "copilot-service-a",
        "credential_values": {
            "github_copilot_auth_type": "github_app",
            "github_copilot_app_id": os.environ["COPILOT_SERVICE_A_CLIENT_ID"],
            "github_copilot_app_installation_id": os.environ["COPILOT_SERVICE_A_INSTALLATION_ID"],
            "github_copilot_app_private_key": Path(os.environ["COPILOT_PEM_FILE"]).read_text(),
        },
        "credential_info": {"custom_llm_provider": "github_copilot"},
    },
    timeout=30,
)
response.raise_for_status()
```

`COPILOT_PEM_FILE` 由这段管理员脚本读取，代理并不读它。通过 `POST /model/new` 或 YAML 给部署挂上 `litellm_credential_name: copilot-service-a`。轮换时用 `PATCH /credentials/copilot-service-a`，在 `credential_values` 里带上新的 `github_copilot_app_private_key`，并传 `credential_info: {}`。不要记录请求体。

如果凭证使用的是私钥密钥引用，PATCH 请求体里还要带 `credential_values_to_delete: ["github_copilot_app_private_key_ref"]`。仪表板会自动处理这一替换。

### 服务端托管的配置与 SDK 密钥

对完全用 YAML 或 SDK 管理的部署，密钥引用仍然可用；仪表板则只用 PEM 上传。把 App 的 RSA PEM 私钥放进密钥管理器，或以只读方式挂载进代理容器。示例用的是挂载在 `/run/secrets/copilot-service-a.pem` 的密钥，只有代理的服务账号应该能读它。PEM 内容不要写进 YAML，也不要放进推理请求。上传的密钥请走凭证 API 保存，这样才会被加密。

```yaml showLineNumbers keep-model-ids title="config.yaml"
credential_list:
  - credential_name: copilot-service-a
    credential_values:
      github_copilot_auth_type: github_app
      github_copilot_app_id: os.environ/COPILOT_SERVICE_A_CLIENT_ID
      github_copilot_app_installation_id: os.environ/COPILOT_SERVICE_A_INSTALLATION_ID
      github_copilot_app_private_key_ref: oidc/file//run/secrets/copilot-service-a.pem
    credential_info:
      custom_llm_provider: github_copilot
  - credential_name: copilot-service-b
    credential_values:
      github_copilot_auth_type: github_app
      github_copilot_app_id: os.environ/COPILOT_SERVICE_B_CLIENT_ID
      github_copilot_app_installation_id: os.environ/COPILOT_SERVICE_B_INSTALLATION_ID
      github_copilot_app_private_key_ref: oidc/file//run/secrets/copilot-service-b.pem
    credential_info:
      custom_llm_provider: github_copilot

model_list:
  - model_name: service-a-copilot
    litellm_params:
      model: github_copilot/claude-sonnet-5.5
      litellm_credential_name: copilot-service-a
      github_copilot_auth_type: github_app
      rpm: 30
      tpm: 30000
  - model_name: service-b-copilot
    litellm_params:
      model: github_copilot/claude-sonnet-5.5
      litellm_credential_name: copilot-service-b
      github_copilot_auth_type: github_app
      rpm: 10
      tpm: 10000

general_settings:
  master_key: os.environ/LITELLM_MASTER_KEY
```

`github_copilot_app_id` 接受 App 的 client ID（GitHub 推荐签 JWT 时用它），也接受数字形式的 App ID（数字或字符串均可）。安装 ID 填目标组织的安装 ID，不是组织 ID。这些值要在启动代理前放进环境变量。

在每个部署及其凭证上都设置 `github_copilot_auth_type: github_app` 后，一旦命名凭证被删除或加载失败，该部署会拒绝调用。不设置的话，缺失凭证的 GitHub Copilot 部署会改用代理共享的 GitHub Copilot 设备登录，和其他 GitHub Copilot 部署一样。

`github_copilot_app_private_key_ref` 是一个密钥引用。它接受 `LITELLM_OIDC_ALLOWED_CREDENTIAL_DIRS` 范围内的 `oidc/file/` 路径（标准容器密钥目录默认允许，包括 `/run/secrets`）、`os.environ/VARIABLE_NAME`，或你配置的 LiteLLM 密钥管理器里的密钥名。在认证真正执行前，引用始终保持为引用。这个引用字段绝不接受内联 PEM。采用这种引用式配置时，要在每个 worker 上备好密钥，并让私钥远离客户端应用。内置的外部密钥管理器集成仍按其现有的企业版授权执行。

用 LiteLLM 虚拟密钥调用公开别名。把每个应用的密钥限制在它自己的模型别名上，并给各团队或各密钥分配独立预算以便追踪用量。App ID 和私钥引用应放在管理员掌握的配置里。请求体不能选择或替换这些值，App 部署也会拒绝客户端传来的 API 密钥和端点覆盖。

每个部署保留 LiteLLM 原有的限流冷却与监控行为。跑多个代理 worker 时要配置共享 Redis，让路由计数器共享。上面的 `rpm` 和 `tpm` 只是网关限值示例，不是 GitHub 配额。分开的 App 隔离的是凭证，并不保证组织级 Copilot 配额也分开。GitHub 把账单算在安装所在的组织头上，请以 GitHub 账单报告为计费依据，用 LiteLLM 用量记录把请求归到你的各个应用。

### Python SDK

如果使用不带代理附加依赖的 SDK，需要连同 LiteLLM 一起安装 JWT 签名依赖。

```bash
pip install litellm PyJWT cryptography
```

```python showLineNumbers keep-model-ids
import os
from litellm import completion

response = completion(
    model="github_copilot/claude-sonnet-5.5",
    messages=[{"role": "user", "content": "Reply with OK"}],
    github_copilot_auth_type="github_app",
    github_copilot_app_id=os.environ["COPILOT_SERVICE_A_CLIENT_ID"],
    github_copilot_app_installation_id=os.environ["COPILOT_SERVICE_A_INSTALLATION_ID"],
    github_copilot_app_private_key_ref="oidc/file//run/secrets/copilot-service-a.pem",
)
print(response.choices[0].message.content)
```

同样的认证字段也可以传给 `acompletion`、`responses`、`aresponses`、`embedding`、`aembedding` 或 `anthropic.messages.acreate`。没有进程级的 App 凭证默认值，因此一个服务可以并发传入多套不同的 App 配置。

### 令牌生命周期与轮换

LiteLLM 签发短效的 RS256 JWT，创建安装令牌时只请求 `organization_copilot_requests: read` 权限。GitHub 的令牌端点和 Copilot 端点都取自校验过的 GitHub 主机。认证请求使用 LiteLLM 的 `ssl_verify` 与 CA 证书包设置（例如 `SSL_VERIFY`、`SSL_CERT_FILE`），且不跟随重定向。出站的模型请求会固定带上安装持有令牌（bearer token）和 Copilot SDK integration ID。

每个 worker 维护一个有界的内存令牌缓存，并在 worker 内部协调并发的刷新。剩余有效期不足两分钟时，下一个请求会触发刷新。刷新同时检查墙钟过期时间和已流逝时间。刷新失败返回脱敏后的错误，绝不回退到存储的用户凭证或已过期令牌。短暂的失败冷却限制了反复铸造令牌的尝试，GitHub 的限流响应会产生可重试的限流错误。当 GitHub 以 HTTP 401、403 或 404 拒绝安装令牌请求时，调用返回 401，路由器把该部署置入冷却，Prometheus 把它计为一次部署失败。

缓存按主机、App、安装、密钥引用和上传密钥内容区分。worker 一加载更新后的凭证，上传替换密钥就会改变缓存标识。命中缓存的令牌不会重新读取密钥引用，因此轮换过的挂载密钥或密钥管理器值，要等到下一次令牌刷新（约一小时内）或 worker 重启后才生效。密钥管理器自身的缓存可能进一步延迟生效，请留意后端的缓存设置。先发布替换密钥，再撤销旧密钥。要立即终止现存安装令牌，请用 GitHub 的撤销机制并重启 worker，不要只靠删除私钥。

上传的私钥在凭证数据库中加密保存，加载后驻留于进程内存。密钥引用走各自原有的后端。这条认证流程不会把安装令牌写进 LiteLLM 的磁盘令牌库、数据库或 Redis。生产环境保持关闭 debug 日志，并控制对进程内存、挂载密钥以及你配置的任何第三方日志回调的访问。

默认主机是 `github.com`。`github_copilot_host` 也接受该提供商现有的 `SUBDOMAIN.ghe.com` 主机格式。GitHub Enterprise Server 以及任意的令牌或模型 URL 都会被拒绝。本功能的实测验证基于 github.com，上线前请确认你的数据驻留部署支持 App 认证的 Copilot。

## 用于设备登录的自定义 GitHub App

如果组织不允许默认的 Copilot 登录应用，就把 `GITHUB_COPILOT_CLIENT_ID` 设为你自己 GitHub App 的 client ID。只有当 App 的 **Copilot Requests** 组织权限设为 **Read-only** 时，Copilot 才会受理自定义 App 的登录。没有这个权限，所有模型调用都会失败，连编辑器里能用的模型也不例外。

**1. 打开你组织的 GitHub Apps 页面** `https://github.com/organizations/<your-org>/settings/apps`，在该 App 上点击 **Edit**。

<div className="docs-screenshot">
  <Image img={require('../../img/github_copilot_custom_app_step1.png')} alt="在 GitHub App 上点击 Edit" />
</div>

**2. 点击 Permissions & events。**

<div className="docs-screenshot">
  <Image img={require('../../img/github_copilot_custom_app_step2.png')} alt="打开 Permissions and events" />
</div>

**3. 展开 Organization permissions，把 Copilot Requests 的 Access 设为 Read-only。**

<div className="docs-screenshot">
  <Image img={require('../../img/github_copilot_custom_app_step3.png')} alt="把 Copilot Requests 设为 Read-only" />
</div>

**4. 点击 Save changes。**

<div className="docs-screenshot">
  <Image img={require('../../img/github_copilot_custom_app_step4.png')} alt="点击 Save changes" />
</div>

**5. 在安装上接受新权限。** GitHub 会请组织所有者在 App 的安装上批准该权限。在他们批准之前，请求会持续失败。

Copilot 还会检查请求来自哪个客户端。自定义 App 要发送 `copilot-integration-id: copilot-developer-cli`。仍发送 `vscode-chat` 的版本上，把它加到每个 GitHub Copilot 模型：

```yaml keep-model-ids
model_list:
  - model_name: claude-sonnet
    litellm_params:
      model: github_copilot/claude-sonnet-5
      extra_headers:
        copilot-integration-id: copilot-developer-cli
```

在把 Copilot 会话存进 `api-key.json` 的版本上，LiteLLM 会保留该会话最长 24 小时。想立即使用新权限，请删掉 `access-token` 文件旁边的那个文件。有些模型（例如 `claude-opus-4.8`）根本不对自定义 App 开放。

## 支持的端点与模型

配置模型时使用 `github_copilot/` 前缀。请求网关时用公开模型名。

| 端点 | 示例模型 |
|-------|-------|
| `/v1/chat/completions` | `github_copilot/claude-sonnet-5.5` |
| `/v1/messages` | `github_copilot/claude-sonnet-5.5` |
| `/v1/responses` | `github_copilot/gpt-5.3-codex` 或 `github_copilot/gpt-5.5` |
| `/v1/embeddings` | `github_copilot/text-embedding-3-small` |

上表示例来自 LiteLLM 的模型目录。能用哪些模型由 GitHub 决定。不在你套餐内的模型会返回 GitHub 的报错，即使网关已配置了它。

要开放 Responses 或嵌入，只需用同一份 `github-copilot` 凭证为对应端点再加一个模型（例如 `github_copilot/gpt-5.3-codex` 或 `github_copilot/text-embedding-3-small`）。

## 客户端请求头

<SinceVersion v="1.116.0" />

LiteLLM 用一组客户端请求头向 Copilot 表明身份。在网关或 SDK 进程里设置这些环境变量即可修改，LiteLLM 每次请求都会读取。未设置的变量沿用默认值；设为空字符串的变量则从请求中省去对应请求头。LiteLLM 忽略值前后的空格与换行，所以只含空白字符的值同样会省去该请求头。

| 变量 | 请求头 | 默认值 |
|-------|-------|-------|
| `GITHUB_COPILOT_INTEGRATION_ID` | `copilot-integration-id` | `vscode-chat`，当 `GITHUB_COPILOT_CLIENT_ID` 指向你自己的 GitHub App 时为 `copilot-developer-cli` |
| `GITHUB_COPILOT_EDITOR_VERSION` | `editor-version` | `vscode/1.95.0` |
| `GITHUB_COPILOT_EDITOR_PLUGIN_VERSION` | `editor-plugin-version` | `copilot-chat/0.26.7` |
| `GITHUB_COPILOT_USER_AGENT` | `user-agent` | `GitHubCopilotChat/0.26.7` |
| `GITHUB_COPILOT_OPENAI_INTENT` | `openai-intent` | `conversation-panel` |
| `GITHUB_COPILOT_API_VERSION` | `x-github-api-version` | `2025-04-01` |
| `GITHUB_COPILOT_USER_AGENT_LIBRARY_VERSION` | `x-vscode-user-agent-library-version` | `electron-fetch` |

例如，在启动网关或 SDK 应用之前设置：

```bash
export GITHUB_COPILOT_EDITOR_VERSION=vscode/1.105.0
export GITHUB_COPILOT_USER_AGENT_LIBRARY_VERSION=
```

之后每个 Copilot 请求都会带上 `editor-version: vscode/1.105.0`，并且不带 `x-vscode-user-agent-library-version` 请求头，其余客户端请求头保持默认。

置空的 `GITHUB_COPILOT_USER_AGENT` 会让 LiteLLM 省去自己的值，请求于是带上 HTTP 客户端自己的 `User-Agent`，其中仍会标明 LiteLLM 或 OpenAI Python SDK。在对话补全、Responses 和 Anthropic Messages 上，请求的 `extra_headers` 对该请求仍然优先于这些值。嵌入则忽略 `headers` 和 `extra_headers`，所以这些变量在那里始终生效。Anthropic Messages 总是发送自己的 `openai-intent` 和 `x-github-api-version`，GitHub App 部署也总是以 `copilot-developer-cli` 作为 `copilot-integration-id`，如[请求头](#认证细节)所述。这些变量只覆盖发往 Copilot API 的请求，GitHub 登录和 Copilot 套餐查询仍发送各自固定的请求头。

当 `GITHUB_COPILOT_CLIENT_ID` 指向你自己的 GitHub App 时，不要设置 `GITHUB_COPILOT_INTEGRATION_ID`。Copilot 只以 `copilot-developer-cli` 受理该 App 的登录，用其他任何值发起的调用都会被拒绝。

## 最新模型别名

<SinceVersion v="1.109.0" />

`github_copilot/<family>-latest` 名称会跟随模型家族迁移到更新的模型，你的应用因此只需持有一个模型字符串。用法和其他 GitHub Copilot 模型名一样。LiteLLM 发给 GitHub Copilot 的是当前目标模型，并按该模型的价格计费。别名的工作机制以及各提供商的完整列表见 [Latest model aliases](https://docs.litellm.ai/docs/model_latest_aliases)。

| 别名 | 模型家族 |
| --- | --- |
| `github_copilot/gpt-luna-latest` | GPT Luna |
| `github_copilot/gpt-sol-latest` | GPT Sol |
| `github_copilot/gpt-terra-latest` | GPT Terra |
| `github_copilot/gpt-astra-latest` | GPT Astra |
| `github_copilot/claude-opus-latest` | Claude Opus |
| `github_copilot/claude-sonnet-latest` | Claude Sonnet |
| `github_copilot/claude-haiku-latest` | Claude Haiku |
| `github_copilot/claude-fable-latest` | Claude Fable |
| `github_copilot/grok-latest` | Grok |
| `github_copilot/kimi-latest` | Kimi |

## 通过 LiteLLM Python SDK 使用

默认情况下，直接 SDK 调用跑在你自己的进程里，用一个 GitHub 账号登录。后端服务请改用下面的 GitHub App 配置。第一次调用会在你的终端里启动 GitHub 设备流程，LiteLLM 把 GitHub 访问令牌保存到 `~/.config/litellm/github_copilot/access-token`，之后的调用重复使用。在网关上，没有 **Per-user GitHub OAuth** 或 GitHub App 凭证的模型使用的就是这种共享登录，从网关所在主机读取。直接 SDK 调用要用完整模型名，包括 `github_copilot/` 前缀。

<Tabs>
<TabItem value="chat" label="对话补全">

```python showLineNumbers keep-model-ids title="对话补全"
from litellm import completion

response = completion(
    model="github_copilot/claude-sonnet-5.5",
    messages=[{"role": "user", "content": "Write a Python hello world"}],
)
print(response.choices[0].message.content)
```

</TabItem>
<TabItem value="streaming" label="流式">

```python showLineNumbers keep-model-ids title="流式返回对话响应"
from litellm import completion

stream = completion(
    model="github_copilot/claude-sonnet-5.5",
    messages=[{"role": "user", "content": "Write a Python hello world"}],
    stream=True,
)

for chunk in stream:
    if chunk.choices[0].delta.content is not None:
        print(chunk.choices[0].delta.content, end="")
```

</TabItem>
<TabItem value="responses" label="Responses">

```python showLineNumbers keep-model-ids title="Responses"
import asyncio

import litellm


async def main():
    response = await litellm.aresponses(
        model="github_copilot/gpt-5.3-codex",
        input="Write a Python hello world",
        max_output_tokens=500,
    )
    print(response)


asyncio.run(main())
```

</TabItem>
<TabItem value="messages" label="Anthropic Messages">

```python showLineNumbers keep-model-ids title="Anthropic Messages"
import asyncio

import litellm


async def main():
    response = await litellm.anthropic.messages.acreate(
        model="github_copilot/claude-sonnet-5.5",
        messages=[{"role": "user", "content": "Write a Python hello world"}],
        max_tokens=500,
    )
    print(response)


asyncio.run(main())
```

</TabItem>
<TabItem value="embeddings" label="嵌入">

```python showLineNumbers title="嵌入"
import litellm

response = litellm.embedding(
    model="github_copilot/text-embedding-3-small",
    input=["good morning from LiteLLM"],
)
print(response)
```

</TabItem>
</Tabs>

### GitHub Enterprise Cloud（GHE.com）上的共享登录

如果你的 Copilot 套餐来自带数据驻留的 GitHub Enterprise Cloud 租户，就把共享登录指向该租户。首次调用前设置好这两个变量，之后保持设置，因为 LiteLLM 每次调用都会从 `GITHUB_COPILOT_ACCESS_TOKEN_URL` 读取租户。如果该变量未设置，或指定的既不是 github.com 也不是 GHE.com 主机，LiteLLM 改从 `GITHUB_COPILOT_API_KEY_URL` 读取租户；两者都没有时用 github.com。

<SinceVersion v="1.113.0" />

```bash
export GITHUB_COPILOT_DEVICE_CODE_URL="https://SUBDOMAIN.ghe.com/login/device/code"
export GITHUB_COPILOT_ACCESS_TOKEN_URL="https://SUBDOMAIN.ghe.com/login/oauth/access_token"
```

之后 LiteLLM 在 `https://SUBDOMAIN.ghe.com` 上登录，在 `https://api.SUBDOMAIN.ghe.com/copilot_internal/user` 查询你的 Copilot API，并把模型请求发到 `https://copilot-api.SUBDOMAIN.ghe.com`。查询失败或查到的主机不在你的租户内时，设了 `GITHUB_COPILOT_API_BASE` 就用它，否则用 `https://copilot-api.SUBDOMAIN.ghe.com`，因此除非你主动设置该变量，请求不会离开你的租户。旧式做法把 `GITHUB_COPILOT_API_KEY_URL` 设为 `https://api.SUBDOMAIN.ghe.com/copilot_internal/v2/token` 也会选中同一租户，只是 LiteLLM 已不再调用那个 URL。

要在网关上使用这种登录，你需要先用上面的变量在网关之外登录一次，因为网关自身无法运行设备流程。

```bash
python -c "from litellm.llms.github_copilot.authenticator import Authenticator; Authenticator().get_access_token()"
```

然后带着同样两个变量启动网关：`GITHUB_COPILOT_TOKEN_DIR` 指向保存了 `access-token` 文件的目录，并使用一个没有凭证的模型。

```yaml showLineNumbers keep-model-ids title="config.yaml"
model_list:
  - model_name: claude-copilot
    litellm_params:
      model: github_copilot/claude-sonnet-5.5
```

此后请求 `claude-copilot` 就会从 `https://copilot-api.SUBDOMAIN.ghe.com` 返回模型回答。

## 环境变量

令牌文件相关设置和 `GITHUB_COPILOT_API_BASE` 只对共享登录生效（直接 Python SDK 调用，以及没有 **Per-user GitHub OAuth** 凭证的网关模型用的就是它）。每用户凭证会忽略它们。`GITHUB_COPILOT_TOKEN_DIR` 必须用绝对路径。在网关上，`GITHUB_COPILOT_DEVICE_CODE_URL` 和 `GITHUB_COPILOT_ACCESS_TOKEN_URL` 只对没有 **GitHub host** 或主机为 `github.com` 的凭证生效；带 GHE.com 主机的凭证始终使用由该主机派生的 URL。

LiteLLM 只是把 GitHub OAuth 令牌当作 Bearer 令牌转发给 Copilot API。必要时把 `GITHUB_COPILOT_CLIENT_ID` 设为你自己 GitHub App 的 client ID，并给该 App 启用设备流程。

| 变量 | 默认值 | 用途 |
|-------|-------|-------|
| `GITHUB_COPILOT_TOKEN_DIR` | `~/.config/litellm/github_copilot` | 仅共享登录。GitHub 访问令牌的存放目录 |
| `GITHUB_COPILOT_ACCESS_TOKEN_FILE` | `access-token` | 仅共享登录。令牌目录中的访问令牌文件名 |
| `GITHUB_COPILOT_CLIENT_ID` | `Iv1.b507a08c87ecfe98` | 网关与 SDK 登录用的 OAuth client ID。你自己的 GitHub App 必须启用设备流程 |
| `GITHUB_COPILOT_DEVICE_CODE_URL` | `https://github.com/login/device/code` | 网关与 SDK 登录用的设备码端点 |
| `GITHUB_COPILOT_ACCESS_TOKEN_URL` | `https://github.com/login/oauth/access_token` | 网关与 SDK 登录用的访问令牌端点 |
| `GITHUB_COPILOT_API_BASE` | `https://api.githubcopilot.com`，GHE.com 登录时为 `https://copilot-api.SUBDOMAIN.ghe.com` | 仅共享登录。对话补全、Responses 与嵌入的回退 API base |

设置客户端请求头的变量见[客户端请求头](#客户端请求头)。

## 认证细节

<details>
<summary>令牌存储与缓存</summary>

网关上，LiteLLM 加密每个用户的 GitHub 访问令牌并存入数据库，完全不保存刷新令牌（refresh token）。断开连接只是删除存储的连接记录。

有 Redis 时，LiteLLM 把加密凭证（或无连接的记录）缓存 60 秒；没有 Redis 时，请求直接读数据库。

每个 worker 会把用户的 GitHub 令牌和校验过的 Copilot API base 缓存 30 分钟。建立连接时，LiteLLM 会检查对 Copilot `/models` 端点的访问；GitHub 返回 401、403 或 404 时，LiteLLM 会清掉缓存会话并请用户重新连接。

SDK 的直接调用从磁盘读取 GitHub 访问令牌，并把它作为 bearer 令牌传给 Copilot API，LiteLLM 不会以任何方式把它换成单独的 Copilot API 令牌。

</details>

<details>
<summary>API base URL</summary>

对 **Per-user GitHub OAuth** 凭证，如果 GitHub Copilot 用户查询返回的 `endpoints.api` 是 HTTPS 且主机为 `githubcopilot.com` 或其子域，LiteLLM 就用它；GHE.com 凭证则用 `copilot-api.SUBDOMAIN.ghe.com`。否则使用 `https://api.githubcopilot.com`（GHE.com 凭证为 `https://copilot-api.SUBDOMAIN.ghe.com`）。每用户凭证不使用 `GITHUB_COPILOT_API_BASE`。

共享登录的对话补全、Responses 与嵌入，LiteLLM 按以下顺序取值：凭证或部署的 `api_base`；登录所用 GitHub 主机上的 Copilot 用户查询返回的 `endpoints.api`（`githubcopilot.com` 主机时用它，GHE.com 登录时为 `copilot-api.SUBDOMAIN.ghe.com`）；`GITHUB_COPILOT_API_BASE`；最后是 `https://api.githubcopilot.com`（GHE.com 登录为 `https://copilot-api.SUBDOMAIN.ghe.com`）。

Anthropic Messages 使用认证过的 Copilot 端点，会忽略调用方传入的任何 `api_base` 和 `GITHUB_COPILOT_API_BASE`；例外是 GHE.com 登录查询失败时，与其他端点一样回退到 `GITHUB_COPILOT_API_BASE`。

GitHub App 部署始终调用其 GitHub 主机对应的 Copilot 端点，忽略配置的 `api_base`。花费日志、响应头和 Prometheus 的 `api_base` 标签报告的都是该端点。

</details>

<details>
<summary>请求头</summary>

对话补全、Responses 与嵌入会附加以下请求头：

| 请求头 | 默认值 |
|-------|-------|
| `Authorization` | 来自已认证 Copilot 会话的 Bearer 令牌 |
| `content-type` | `application/json` |
| `copilot-integration-id` | `vscode-chat` |
| `editor-version` | `vscode/1.95.0` |
| `editor-plugin-version` | `copilot-chat/0.26.7` |
| `user-agent` | `GitHubCopilotChat/0.26.7` |
| `openai-intent` | `conversation-panel` |
| `x-github-api-version` | `2025-04-01` |
| `x-request-id` | 每个请求一个新的 UUID |
| `x-vscode-user-agent-library-version` | `electron-fetch` |

[客户端请求头](#客户端请求头)一节的变量修改客户端身份请求头。可以传 `extra_headers` 与默认请求头合并。在网关上，`Authorization` 始终使用已连接用户的 Copilot 令牌。

GitHub App 部署始终以安装令牌作为 `Authorization`，以 `copilot-developer-cli` 作为 `copilot-integration-id`，因为 GitHub 会拒绝带其他 integration ID 的 App 令牌。请求头无法覆盖这两个值。

对话补全和 Responses 根据消息角色把 `X-Initiator` 设为 `user` 或 `agent`；请求包含图像时还会附加一个值为 `true` 的视觉请求头。

Anthropic Messages 会设置 `openai-intent: messages-proxy`、`x-interaction-type: messages-proxy` 和 `x-github-api-version: 2026-06-01`，请求的 `extra_headers` 和部署的 `headers` 都改不了这三个；请求未提供时它还会设置 `anthropic-version: 2023-06-01`。

</details>
