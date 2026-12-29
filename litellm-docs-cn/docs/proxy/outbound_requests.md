# 出站请求与离线模式

LiteLLM 会向你配置的提供商、回调、防护栏、密钥管理器和 SSO 服务器发起请求。它自己也会发起少量请求，用于拉取那些更新频率高于 LiteLLM 本身的目录数据。本页详细列出这些请求，并说明在气隙（air-gapped）或限制出网的部署环境中如何将它们关闭。

## 开启离线模式

在代理上设置 `LITELLM_OFFLINE_MODE=true`，即可阻止下表中的所有请求：

```shell
export LITELLM_OFFLINE_MODE=true
litellm --config config.yaml
```

请在每个代理实例上都以环境变量的形式设置它。你无法在 `config.yaml` 中设置，因为模型成本映射会在读取配置之前加载。

只有 `true`（不区分大小写）会开启该模式，其他任何取值（例如 `1`、`yes`）都不会开启。

离线模式会将模型成本映射冻结在你所用 LiteLLM 版本自带的副本上，因此在升级之前你将无法使用更新的模型。唯一的例外是 `file://` 形式的 `LITELLM_MODEL_COST_MAP_URL` <SinceVersion v="1.117.0" />。由于从本地文件读取完全不依赖网络，离线模式仍然能够加载它。若想在不必开放整体出网的情况下保持成本映射最新，参见[气隙与限制出网的部署](https://docs.litellm.ai/docs/proxy/keep_prices_up_to_date#air-gapped-and-egress-restricted-deployments)。

## 离线模式会阻止的请求

| 请求项 | 主机 | 触发时机 | 离线模式开启时 | 单项开关 |
|---|---|---|---|---|
| 模型成本映射 | `raw.githubusercontent.com` 或 `LITELLM_MODEL_COST_MAP_URL` | 启动时、`/reload/model_cost_map` 以及定时的成本映射重载 | 使用软件包内置的副本 | `LITELLM_LOCAL_MODEL_COST_MAP=true` |
| Anthropic beta 头部 | `raw.githubusercontent.com` 或 `LITELLM_ANTHROPIC_BETA_HEADERS_URL` | 首个会发送 beta 头部的 Anthropic 或 Bedrock 请求、`/reload/anthropic_beta_headers` 及其定时重载 | 使用内置副本 | `LITELLM_LOCAL_ANTHROPIC_BETA_HEADERS=true` |
| 自动路由器预设 | `raw.githubusercontent.com` 或 `LITELLM_AUTOROUTER_PRESETS_URL` | `/public/autorouter_presets`（由管理界面的 auto router 表单调用） | 使用内置副本 | `LITELLM_LOCAL_AUTOROUTER_PRESETS=true` |
| 策略模板 | `raw.githubusercontent.com` | `/policy/templates`（即管理界面 Policies 页面调用的那些模板） | 使用内置副本 | `LITELLM_LOCAL_POLICY_TEMPLATES=true` |
| 博客文章 | `docs.litellm.ai` 或 `LITELLM_BLOG_POSTS_URL` | `/public/litellm_blog_posts`（由管理界面 Home 页面和 Blog 菜单调用） | 使用内置副本 | `LITELLM_LOCAL_BLOG_POSTS=true` |
| 最新版本 | `docs.litellm.ai` 和 `api.github.com` | `/get/latest_release_info`（由管理界面通知铃铛调用） | 返回 `null`，因此不会出现升级提示 | `LITELLM_DISABLE_LATEST_RELEASE_CHECK=true` |
| 来自 OpenAI 的 Codex 目录 | `chatgpt.com` | 当某个 Codex `/v1/models` 列表中存在部署全部指向 `api.openai.com` 的模型时，会用该模型的密钥发起请求，之后每小时一次 | 使用 Codex 发行版自带的目录 | `LITELLM_DISABLE_CODEX_OPENAI_CATALOG=true` |
| 泄露密码检查 | `api.pwnedpasswords.com` | 设置或修改用户密码以及密码登录时 | 跳过 | `general_settings.password_policy_check_breached_passwords: false` |
| Hugging Face 分词器 | `huggingface.co` | 为 Llama 2 和 Llama 3 模型（包括 `base_model` 属于它们的部署）统计 Token 时 | 改用 OpenAI 分词器统计 | `litellm_settings.disable_hf_tokenizer_download: true` |
| Kimi K3 分词器 | `huggingface.co` | 为 Bedrock Kimi K3 模型统计 Token 时 | 从本地 Hugging Face 缓存读取该文件，若尚未缓存则估算 Token 数 | `litellm_settings.disable_hf_tokenizer_download: true` |

泄露密码检查只会发送密码 SHA-1 哈希值的前 5 个字符，绝不会发送密码本身。

离线模式的优先级高于各单项设置。离线模式开启时，无论 `password_policy_check_breached_passwords` 是否为 `true`，泄露密码检查都会关闭，且各 `*_URL` 变量会被忽略。若要从内部镜像读取某个目录，需要保持离线模式关闭，设置该目录对应的 `*_URL` 变量，并通过各单项开关关闭其余请求。

内置副本与所安装的 LiteLLM 版本保持同步。新模型价格、新预设、新模板以及最新博客文章都会随升级一并更新。

## 离线模式不会阻止的请求

### 你配置的目标

离线模式不会改变对配置中各目标发出的请求（例如 LLM 提供商、日志回调、防护栏服务商、密钥管理器、SSO、邮件以及告警）。它也不会改变以下任何一项：

- **模型信息刷新**。对于带 `api_base` 的 `openai`、`openai_like`、`text-completion-openai` 和 `hosted_vllm` 部署，代理会每 5 分钟调用一次 `{api_base}/v1/models`。设置 `general_settings.disable_model_info_refresh: true` 可将其关闭。
- **许可证校验**。设置了 `LITELLM_LICENSE` 时，如果代理无法在本地验证密钥签名，就会向 `license.litellm.ai` 校验该密钥。
- **请求中的图片 URL**。当请求包含图片 URL 时，Token 统计以及若干提供商（例如 Bedrock）会下载该图片。

### Hugging Face 模型查询

以下模型查询可能调用 `huggingface.co`，且没有开关可以关闭它们：

- **模型配置**：查询 `huggingface/` 模型的上下文窗口时会读取其 `config.json`。若主机不可达，查询将不返回结果。
- **对话模板**：对于会从对话消息构建文本提示词的提供商（例如 SageMaker、vLLM、Replicate、Triton、watsonx 以及 Bedrock invoke），会读取模型的对话模板。若主机不可达，LiteLLM 会回退到通用提示词格式。为模型设置[自定义提示词模板](../completion/prompt_formatting)即可跳过该查询。
- **嵌入任务**：`huggingface/` 嵌入请求会查询模型的任务类型，主机不可达时请求会失败。在请求中传入 `input_type` 即可跳过该查询。

### 数据库工具

代理使用 Prisma CLI 执行数据库迁移：

- **Prisma CLI 安装**。采用 pip 安装时，首次启动会从 `registry.npmjs.org` 和 `binaries.prisma.sh` 下载 Prisma CLI 及其引擎，并在尚未安装 Node.js 时从 `nodejs.org` 下载。LiteLLM Docker 镜像已内置这些组件，并设置了 `PRISMA_OFFLINE_MODE=true`。
- **Prisma 版本检查**。Prisma CLI 会到 `checkpoint.prisma.io` 检查更新。设置 `CHECKPOINT_DISABLE=1` 可将其关闭。

### 分词器文件

LiteLLM 内置了 `cl100k_base`、`o200k_base` 和 `p50k_base` 这几个 tiktoken 文件。如果你在为旧模型（例如 `davinci`、`ada` 或 `gpt2`）统计 Token，它会从 `openaipublic.blob.core.windows.net` 下载对应的分词器。要避免这种情况，只需把这些文件放进某个文件夹，并将 `CUSTOM_TIKTOKEN_CACHE_DIR` 指向该文件夹即可。

### 回调软件包

`supabase`、`sentry` 和 `slack` 回调在缺少对应软件包时会自行执行 `pip install`。应改为把这些软件包安装进镜像。

### 浏览器请求

这类请求来自使用管理界面或 API 文档的用户浏览器，而非来自代理：

- **MCP 服务器图标**。管理界面中的 MCP 服务器目录和 OpenAPI 选择器会从 `cdn.simpleicons.org` 和 `raw.githubusercontent.com` 拉取图标。若这些域名被屏蔽，图标将无法显示。

管理界面和 `/` 路径下的 API 参考文档都由自身提供脚本，API 参考文档使用系统字体。
