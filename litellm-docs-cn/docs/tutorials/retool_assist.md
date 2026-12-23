import Image from '@theme/IdealImage';

# Retool Assist

本指南带你把 [Retool Assist](https://docs.retool.com/apps/guides/assist/) 接入 LiteLLM 代理。Retool Assist 在 Retool 应用 IDE 内用 AI 生成和编辑应用。搭配使用 LiteLLM 与 Retool Assist，你可以：

- 通过 Retool Assist 访问 100+ 个 LLM
- 追踪花费和用量，按虚拟密钥设置预算上限
- 控制 Retool Assist 能访问哪些模型
- 通过统一的 OpenAI 兼容 API 使用你自己的 LLM 提供商

<div style={{ maxWidth: '100%', overflow: 'hidden', paddingBottom: '59.52%', position: 'relative', height: 0 }}>
  <iframe 
    style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', maxWidth: '840px' }}
    src="https://www.youtube.com/embed/aN-Iua5dHGg" 
    frameborder="0" 
    webkitallowfullscreen 
    mozallowfullscreen 
    allowfullscreen
  ></iframe>
</div>

---

:::info
**云端托管的 Retool 需要公网 URL。** Retool Cloud 运行在 Retool 的服务器上，因此 `localhost` 行不通。你必须通过 ngrok、Cloudflare Tunnel 或部署到云提供商来暴露你的 LiteLLM 代理。
:::

## 速查表

| 设置 | 值 |
|---------|-------|
| Provider Schema | OpenAI |
| Base URL | 你的 ngrok URL（例如 `https://abc123.ngrok-free.app`）或已部署代理的 URL |
| API Key | 你的 LiteLLM 虚拟密钥 |
| Model | LiteLLM 上的公开模型名（例如 `openai/gpt-5.6-luna`、`openai/gpt-5.6-terra`） |

---

## 前置要求

- LiteLLM 代理已在本地运行或已部署
- [ngrok](https://ngrok.com/download)（或类似隧道工具），搭配云端 Retool 做本地开发时需要
- 一个 [Retool](https://retool.com) 账号（Cloud 或自托管）

## 1. 启动 LiteLLM 代理

按照[快速上手](https://docs.litellm.ai/docs/proxy/docker_quick_start)搭好 LiteLLM 代理。确保代理运行在 4000 端口。

## 2. 用公网 URL 暴露 LiteLLM

<Image img={require('../../img/ngrok_public_url.gif')} />

Retool Cloud 运行在 Retool 的服务器上。你必须用一个公网 URL 暴露你的本地 LiteLLM 代理。

### 使用 ngrok

- 安装 [ngrok](https://ngrok.com/download)
- 在另一个终端中运行：
  
```bash
ngrok http 4000
```
- 复制生成的 HTTPS URL（例如 `https://abc123.ngrok-free.app`）。这就是你在 Retool 中要用的 **Base URL**。


### 其他方式

如果你把 LiteLLM 部署到 Railway、Render、Fly.io 或其他云提供商，就用那个公网 URL 作为 Base URL。详情参见[生产部署指南](https://docs.litellm.ai/docs/proxy/deploy)。

## 3. 生成虚拟密钥

<Image img={require('../../img/litellm_virtual_key.gif')} />

创建一把 Retool Assist 用来向 LiteLLM 认证的虚拟密钥。这把密钥必须能访问你要用的模型（例如 `openai/*` 表示所有 OpenAI 模型）。

### 通过 LiteLLM 界面

- 打开 [http://localhost:4000/ui](http://localhost:4000/ui)
- 进入 **Virtual Keys** → **+ Create New Key**
- 选择你需要的模型（或选 `openai/*` 表示所有 OpenAI 模型）
- 复制密钥

## 4. 在 Retool 中把 LiteLLM 添加为自定义提供商

在你的 Retool 仪表板中，把 LiteLLM 配置为一个自定义 AI 资源：

<Image img={require('../../img/retool_resource_setup.gif')} />

1. 进入 **Resources**

2. 在 **AI** 分类下选择 **Custom Provider**

3. 填写表单：
   - **Name：** `LiteLLM`
   - **Description：**（可选）例如 `LiteLLM Proxy - 100+ LLMs`
   - **Provider Schema：** `OpenAI`
   - **Base URL：** 你的 ngrok 生成的 URL（例如 `https://abc123.ngrok-free.app`）或已部署代理的 URL。除非 Retool 要求，否则不要加 `/v1`
   - **API Key：** 第 3 步生成的 LiteLLM 虚拟密钥
4. **添加**你 LiteLLM 代理上的模型名（例如 `openai/{{openai_small}}`、`openai/{{openai_large}}`）。
5. 点击 **Create Resource**

<Image img={require('../../img/retool_llm_setup.gif')} />

## 5. 测试连接

<Image img={require('../../img/retool_litellm_connection.gif')} />

- 在 Retool 中打开一个应用并启用 **Assist**（如果你的组织尚未启用）
- 用 Assist 生成或编辑应用元素，请求会经由 LiteLLM 路由
- 用侧边栏的 code 选项添加一个 resource query，选择 LiteLLM 资源并运行，以测试配置。
- 查看 LiteLLM 的 **Logs** 部分，确认请求并追踪用量

<Image img={require('../../img/retool_litellm_logs.gif')} />

---

## 故障排查

### 401 Unauthorized

- 确保 Retool 中的 **API Key** 与你的 LiteLLM 虚拟密钥完全一致
- 确认密钥在 LiteLLM 中未过期、未被封锁

### 401 "key not allowed to access model"

你的虚拟密钥被限制在特定模型上。用 `openai/*` 生成一把新密钥，或把你需要的模型（例如 `openai/{{openai_large}}`）加进密钥的允许模型列表。

### 500 "api_key client option must be set"

LiteLLM 无法使用你的 OpenAI API 密钥调用提供商。使用 `openai/*` 模型时，请确保 `OPENAI_API_KEY` 已在你的 LiteLLM 环境中设置（例如在 `.env` 或 `docker-compose.yml` 里）。

### localhost 无法使用

Retool Cloud 访问不到 `localhost`——它指向的是 Retool 自己的服务器。请使用 ngrok，或把 LiteLLM 部署到一个公网 URL。

---

## 其他资源

- [虚拟密钥](https://docs.litellm.ai/docs/proxy/virtual_keys)——创建和管理 API 密钥
- [部署 LiteLLM](https://docs.litellm.ai/docs/proxy/deploy)——生产部署选项
- [Retool Assist 文档](https://docs.retool.com/apps/guides/assist/)——配置 Assist 与提示词编写指南
