---
title: 快速上手
description: 一条命令或一次点击即可启动 LiteLLM，约五分钟从零发出第一个网关请求；启动之后的一切操作都在管理界面里完成。
---

import Image from '@theme/IdealImage';
import ThemedVideo from '@site/src/components/ThemedVideo';
import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';
import QuickStartBox from '@site/src/components/QuickStartBox';
import {OneClickDeploy} from '@site/src/components/Conversion';
import GitHubSourceCard from '@site/src/components/GitHubSourceCard';

# 快速上手

在本地启动 LiteLLM 与 PostgreSQL，然后在管理界面里添加模型、创建密钥并发送第一个请求。

<QuickStartBox variant="gateway" showTitle={false} heading="一分钟内跑起来" source="docker-quickstart">

命令跑完后，打开管理界面，接着就可以[添加你的模型](#3-添加第一个模型)、[创建虚拟密钥](#5-创建虚拟密钥)，并[从应用里调用网关](#6-从应用调用网关)。

</QuickStartBox>

## 1. 启动 LiteLLM

```bash
curl -sSLO https://github.com/BerriAI/litellm/raw/main/litellm/deploy/docker/docker-compose.quickstart.yml
printf 'LITELLM_MASTER_KEY=sk-%s\nLITELLM_SALT_KEY=sk-%s\n' "$(openssl rand -hex 32)" "$(openssl rand -hex 32)" > .env
docker compose -f docker-compose.quickstart.yml up -d
```

这份 [compose 文件](https://github.com/BerriAI/litellm/blob/main/litellm/deploy/docker/docker-compose.quickstart.yml)会在 4000 端口启动完整的 LiteLLM 代理和 PostgreSQL。上生产之前，请固定到经过验证的 release 标签或 digest。

Kubernetes 部署见 [Helm 指南](https://docs.litellm.ai/docs/proxy/deploy/helm)。

<GitHubSourceCard
  items={[
    {
      title: '快速上手 Docker Compose',
      path: 'docker-compose.quickstart.yml',
      description: '在运行之前，先查看快速上手的 compose 技术栈（4000 端口上的 LiteLLM 代理与 PostgreSQL）。',
      href: 'https://github.com/BerriAI/litellm/blob/main/litellm/deploy/docker/docker-compose.quickstart.yml',
    },
    {
      title: 'GitHub 上的 LiteLLM',
      path: 'BerriAI/litellm',
      description: '浏览 AI 网关源码、生产 compose 文件与发布版本。',
      href: 'https://github.com/BerriAI/litellm',
    },
  ]}
/>

### `litellm-non_root` Docker 镜像去哪了？{#non-root-docker-image}

**v1.111.0 之前**：标准 `litellm` 镜像默认以 root 运行。要以非 root 运行，请使用 GitHub Container Registry（GHCR）上的 `ghcr.io/berriai/litellm-non_root:<tag>`，或 LiteLLM 镜像源的 `docker.litellm.ai/berriai/litellm-non_root:<tag>`——前提是你的版本有这个变体（例如 `v1.94.0` 或 `v1.110.1`）。它以 `nobody`（UID/GID `65534:65534`）运行。

**v1.111.0 及之后**：使用标准镜像 `ghcr.io/berriai/litellm:<tag>` 或 `docker.litellm.ai/berriai/litellm:<tag>`，默认以 `nonroot`（UID/GID `65532:65532`）运行。从该版本起，LiteLLM[不再单独发布 `litellm-non_root` 标签](https://docs.litellm.ai/release_notes/v1.111.0/v1-111-0)。

**从 `litellm-non_root` 升级**：默认 UID/GID 会从 `65534:65534` 变为 `65532:65532`。如果挂载的文件或卷把权限授予了 `65534`，或者 Kubernetes 安全上下文把 `runAsUser`、`fsGroup` 固定在 `65534`，请检查访问权限。确保部署后的用户仍能读取自己的配置，并对其需要更新的挂载点拥有写权限。

<OneClickDeploy source="docker-quickstart" />

:::warning[这两个密钥各自做什么]
本地环境中，两个密钥都生成在 `.env` 里；compose 文件需要这两个密钥。一键部署时，请在提供商的环境中设置它们。

`LITELLM_MASTER_KEY` 为每一次管理 API 调用授权，并默认充当管理界面的登录密码。生成值里的 `sk-` 前缀可留可去。

`LITELLM_SALT_KEY` 负责加密你在界面里添加的提供商 API 密钥。它不支持原地轮换，请保管好生成值：日后改动会让所有已存储的凭证无法读取，只能重新录入。两个密钥的关系详见[密钥轮换](./master_key_rotations)。
:::

## 2. 登录管理界面

打开 [http://localhost:4000/ui](http://localhost:4000/ui)。用户名是 `admin`，密码是 `.env` 里 `LITELLM_MASTER_KEY` 的值。

<Image img={require('../../img/ui_quickstart_login.png')} dark={require('../../img/ui_quickstart_login_dark.png')} alt="LiteLLM 管理界面登录页" />

## 3. 添加第一个模型

进入 **Models + Endpoints**，打开 **Add Model** 标签页，选择你的提供商和模型，再粘贴提供商的 API 密钥。

<Image img={require('../../img/ui_quickstart_add_model.png')} dark={require('../../img/ui_quickstart_add_model_dark.png')} alt="Add Model 表单，已选中 OpenAI 提供商和 gpt-5.5" />

点击 **Test Connect** 到提供商那边验证密钥，然后点 **Add Model**。新模型会出现在 **Deployed Models** 列表里，价格映射也已就绪：

<Image img={require('../../img/ui_quickstart_models_list.png')} dark={require('../../img/ui_quickstart_models_list_dark.png')} alt="Deployed Models 列表，显示新添加的模型及其成本数据" />

:::tip[不要把提供商密钥填进界面]
如果你更习惯用环境变量管理提供商密钥，可以下载 compose 文件，把密钥加到 `litellm` 服务里（例如 `OPENAI_API_KEY: ${OPENAI_API_KEY}`），然后在 API key 输入框填 `os.environ/OPENAI_API_KEY`，而不是明文密钥。
:::

## 4. 发送测试消息

进入 **Playground**，选中你的模型，发一条消息。响应会带上延迟和 Token 统计：

<Image img={require('../../img/ui_quickstart_playground.png')} dark={require('../../img/ui_quickstart_playground_dark.png')} alt="Playground 显示模型的实时响应，含延迟与 Token 指标" />

**Get Code** 按钮能生成与你所用语言等价的 API 调用代码。

## 5. 创建虚拟密钥

虚拟密钥（virtual key）是交给应用和同事用的，用来替代原始的提供商密钥。每个密钥可以带上自己的预算、速率限制和可访问的模型，其全部花费会被自动追踪。

进入 **Virtual Keys**，点击 **+ Create New Key**，给它起个名字，再点 **Create Key**：

<Image img={require('../../img/ui_quickstart_create_key.png')} dark={require('../../img/ui_quickstart_create_key_dark.png')} alt="Save your Key 弹窗，显示新建的虚拟密钥" />

现在就把密钥复制下来，它只会显示这一次。

## 6. 从应用调用网关

网关兼容 OpenAI 接口，任何 OpenAI SDK 只要把地址指向 `http://localhost:4000`、用你的虚拟密钥做认证即可。

<Tabs>
<TabItem value="curl" label="curl">

```bash
curl http://localhost:4000/v1/chat/completions \
  -H 'Authorization: Bearer sk-<your-virtual-key>' \
  -H 'Content-Type: application/json' \
  -d '{
    "model": "{{openai_large}}",
    "messages": [{"role": "user", "content": "Say hello in five words."}]
  }'
```

预期响应：

```json
{
  "id": "chatcmpl-DzGKiNRbQ4fe9Mgt8HSHFQ6ApfRJi",
  "model": "{{openai_large}}",
  "object": "chat.completion",
  "choices": [
    {
      "finish_reason": "stop",
      "index": 0,
      "message": {
        "content": "Hello, nice to meet you.",
        "role": "assistant"
      }
    }
  ],
  "usage": {
    "completion_tokens": 70,
    "prompt_tokens": 12,
    "total_tokens": 82
  }
}
```

</TabItem>
<TabItem value="python" label="OpenAI Python SDK">

```python
from openai import OpenAI

client = OpenAI(
    base_url="http://localhost:4000",
    api_key="sk-<your-virtual-key>",
)

response = client.chat.completions.create(
    model="{{openai_large}}",
    messages=[{"role": "user", "content": "Say hello in five words."}],
)
print(response.choices[0].message.content)
```

</TabItem>
<TabItem value="js" label="OpenAI JS SDK">

```javascript
import OpenAI from "openai";

const client = new OpenAI({
  baseURL: "http://localhost:4000",
  apiKey: "sk-<your-virtual-key>",
});

const response = await client.chat.completions.create({
  model: "{{openai_large}}",
  messages: [{ role: "user", content: "Say hello in five words." }],
});
console.log(response.choices[0].message.content);
```

</TabItem>
</Tabs>

## 全流程演示

<ThemedVideo
  src={require('../../img/ui_quickstart_flow.mp4')}
  dark={require('../../img/ui_quickstart_flow_dark.mp4')}
  poster={require('../../img/ui_quickstart_flow_poster.png')}
  darkPoster={require('../../img/ui_quickstart_flow_poster_dark.png')}
  title="操作演示：添加模型、在 Playground 里测试、创建虚拟密钥"
/>

## 无数据库运行

如果只需要 API 访问，不需要依赖数据库的模型管理、虚拟密钥和花费追踪，可以用配置文件运行同一个镜像：

```yaml
# litellm_config.yaml
model_list:
  - model_name: {{openai_large}}
    litellm_params:
      model: openai/{{openai_large}}
      api_key: os.environ/OPENAI_API_KEY
```

```bash
export OPENAI_API_KEY="<your-openai-key>"
export LITELLM_MASTER_KEY="sk-<paste-a-long-random-key>"

docker run \
  -v "$PWD/litellm_config.yaml:/app/config.yaml:ro" \
  -e OPENAI_API_KEY \
  -e LITELLM_MASTER_KEY \
  -p 127.0.0.1:4000:4000 \
  docker.litellm.ai/berriai/litellm:latest \
  --config /app/config.yaml
```

请求用主密钥认证。配置文件支持的全部选项见[完整配置参考](./configs.md)。

:::warning[无数据库时预算不会生效]

`litellm_settings.max_budget` 需要数据库才能加载花费并执行全局预算。没有数据库时，配置了 `max_budget: 100` 的代理在花费超过 $100 后照样处理请求，不报请求错误，也不发预算告警。代理只会在启动时记录一条一次性警告。

虚拟密钥同样依赖数据库：携带虚拟密钥的请求会直接报 `No connected db.`。主密钥自己没有预算约束。

要让 LiteLLM 的预算真正生效，请连接数据库运行；否则请改在提供商那边配置消费限额。

:::

## 后续步骤

部署请看[部署指南](./deploy.md)（Helm 与 Terraform），加固与调优见[生产检查清单](./prod.md)。仓库里的 [docker-compose.yml](https://github.com/BerriAI/litellm/blob/main/litellm/deploy/compose/docker-compose.yml) 还包含数据库、Redis 和 Prometheus 选项。
