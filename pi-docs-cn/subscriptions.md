---
title: "订阅"
---

多家 AI 提供商允许你借助已付费的套餐（plan）使用 Pi，而不必通过其 API 按量付费。用量会计入套餐的限制额度。

根据提供商不同，Pi 通过以下两种方式之一接入套餐：

- 使用你的账号登录：Pi 会打开一个浏览器页面，或显示一个需要你在提供商网站上输入的代码。
- 使用套餐的 API 密钥：你在提供商网站上为套餐创建密钥，再提供给 Pi。

[下表](#%E6%94%AF%E6%8C%81%E7%9A%84%E8%AE%A2%E9%98%85)列出了每个套餐采用哪种方式。

## 使用账号登录

在 Pi 中运行 `/login`，选择 **Sign in with an account**（账号登录），然后选择相应的订阅。

Pi 会打开一个浏览器页面，或显示一个需要你在提供商网站上输入的代码。登录完成后，Pi 会把凭据保存在 [`auth.json`](configuration.md#%E6%99%BA%E8%83%BD%E4%BD%93%E7%9B%AE%E5%BD%95) 中，并在提供商允许期间自动为其续期。随后用 `/model` 选择模型。每个订阅下的模型都会以其提供商 ID 作为标签，例如 `[openai-codex]`。

在远程或无头（headless）机器上，可以在任何装有浏览器的机器上打开登录链接。如果之后浏览器无法连回 Pi，请把浏览器地址栏中的最终 URL（或其显示的代码）粘贴到 Pi 中。

要退出登录，请运行 `/logout`。这只会从本机移除凭据，不会取消你在提供商处的访问权限；如需取消，请使用提供商的账号设置。

## 使用套餐的 API 密钥

在提供商网站上为套餐创建一个 API 密钥。有些提供商为套餐发放独立于按量付费密钥的专属密钥；请使用套餐的密钥。

在 Pi 中运行 `/login`，选择 **Sign in with an API key**（API 密钥登录），选择套餐，然后粘贴密钥。Pi 会把它保存在 [`auth.json`](configuration.md#%E6%99%BA%E8%83%BD%E4%BD%93%E7%9B%AE%E5%BD%95) 中。

## 支持的订阅

| 订阅 | 提供商 ID | 接入方式 |
|---|---|---|
| [ChatGPT 套餐](#chatgpt-%E5%A5%97%E9%A4%90) | `openai`、`openai-codex` | 登录 |
| [GitHub Copilot](#github-copilot) | `github-copilot` | 登录 |
| [Google AI Ultra 套餐](#google-ai-ultra-plan) | `google-ai-ultra` | 登录 |
| [Kimi Code](#kimi-code) | `kimi-coding` | 登录或 API 密钥 |
| [Meta Muse](#meta-muse) | `meta` | 登录 |
| [SuperGrok 或 X Premium](#supergrok-%E6%88%96-x-premium) | `xai` | 登录 |
| [OpenCode Go](#opencode-go) | `opencode-go` | API 密钥 |
| [Z.AI GLM Coding Plan](#z-ai-glm-coding-plan) | `zai`、`zai-coding-cn` | API 密钥 |
| [Qwen Token Plan](#qwen-token-plan) | `qwen-token-plan`、`qwen-token-plan-individual` 及其 `-cn` 变体 | API 密钥 |
| [Xiaomi MiMo Token Plan](#xiaomi-mimo-token-plan) | `xiaomi-token-plan-ams`、`xiaomi-token-plan-sgp`、`xiaomi-token-plan-cn` | API 密钥 |

各提供商自行决定哪些套餐包含 API 用量、你能获得哪些模型以及用量多少。请查阅提供商自己的条款。

### ChatGPT 套餐

使用 ChatGPT 套餐有两种方式：

- 使用 ChatGPT 登录（`openai`）：运行 `/login openai` 并选择 **Sign in with ChatGPT**。Pi 使用你 ChatGPT 套餐中的 OpenAI API 模型。适用于 Go、Plus、Pro 与 Business 套餐。此登录方式下决策模型（decision model）不可用。
- Codex（`openai-codex`）：运行 `/login openai-codex` 并选择 **Sign in with an account**。Pi 通过 ChatGPT 使用 Codex 模型——与 Codex 应用连接的是同一服务，并受你套餐的 Codex 限额约束。参见 OpenAI 的 [Using Codex with your ChatGPT plan](https://help.openai.com/en/articles/11369540-using-codex-with-your-chatgpt-plan)。

ChatGPT Business 工作区有各自的用量限制；达到限制时，请工作区管理员上调。

### GitHub Copilot

运行 `/login github-copilot`。Pi 会询问 GitHub Enterprise 域名（使用 github.com 时留空），然后显示一个需要在 GitHub 上输入的代码。模型列表取决于你的 Copilot 套餐包含的内容。

<a id="google-ai-ultra-plan"></a>

### Google AI Ultra 套餐

在你的 Google AI Ultra 套餐中使用 Gemini 模型。

1. 运行 `/login google-ai-ultra`；或者运行 `/login` 后依次选择 **Sign in with an account**、**Google AI Ultra plan**。
2. 在浏览器中，使用持有 AI Ultra 套餐的 Google 账号继续操作并允许访问。
3. Pi 会显示 "Google AI Ultra plan connected"。用 `/model` 选择模型。

模型：Gemini Helium、Gemini Hydrogen、Gemini Neon、Gemini Carbon 与 Gemini 3.5 Flash-Lite。

注意事项：

- 套餐包含 Pi 中 Gemini 模型的每月额度，由五个模型共享。额度用尽后，Pi 会停止并显示 Google 的提示信息；若 Google 附带了重置时间，则会一并显示。在此之前请改用 Gemini API 密钥。
- Google 会在 7 天后终止该登录，届时 Pi 会要求你重新运行 `/login`。
- 套餐上的请求适用 Google 的 [Unpaid Services 条款](https://ai.google.dev/gemini-api/terms#unpaid-services)：Google 可能记录并审查提示词与响应。
- 若想改用 Gemini API 密钥，可在 `/login` 的 API 密钥（API keys）分组下选择 **Google**，或设置 `GEMINI_API_KEY`。这类请求按该密钥计费。

参见 Google 的指南：https://ai.dev/connect

### Kimi Code

运行 `/login kimi-coding` 并选择 **Sign in with Kimi Code**。Pi 会显示一个需要在 kimi.com 上输入的代码。也可以使用 Kimi Code 会员的 API 密钥：运行 `/login kimi-coding` 并选择 **Sign in with an API key**，或设置 `KIMI_API_KEY`。

### Meta Muse

运行 `/login meta` 并选择 **Sign in with Meta**。Pi 会显示一个需要在 meta.com 上输入的代码。Meta 的登录无法自动续期：登录失效时，Pi 会要求你重新登录。

### SuperGrok 或 X Premium

运行 `/login xai` 并选择 **Sign in with SuperGrok or X Premium**。Pi 会显示一个需要在 x.ai 上输入的代码。

### OpenCode Go

在 [opencode.ai](https://opencode.ai) 上创建密钥，然后使用 `/login opencode-go` 或设置 `OPENCODE_API_KEY`。该变量同样适用于 OpenCode Zen（`opencode`）——后者按量付费，并非套餐。

### Z.AI GLM Coding Plan

为 GLM Coding Plan 创建密钥（而非按量付费密钥）。全球服务使用 `zai` 配合 `ZAI_API_KEY`；中国服务使用 `zai-coding-cn` 配合 `ZAI_CODING_CN_API_KEY`。

### Qwen Token Plan

Token Plan 分个人版（Personal）与团队版（Team）。中国以外在 [QwenCloud](https://docs.qwencloud.com/token-plan/overview) 上销售；中国国内则在 Alibaba Cloud Model Studio 上销售。订阅之后，在 Token Plan 页面生成套餐专属的 API 密钥（QwenCloud 的密钥以 `sk-sp-` 开头）。按量付费密钥无法使用。请根据版本与购买渠道选择对应的提供商：

| 套餐 | 提供商 ID | 环境变量 |
|---|---|---|
| 团队版 | `qwen-token-plan` | `QWEN_TOKEN_PLAN_TEAM_API_KEY` |
| 团队版（中国） | `qwen-token-plan-cn` | `QWEN_TOKEN_PLAN_TEAM_CN_API_KEY` |
| 个人版 | `qwen-token-plan-individual` | `QWEN_TOKEN_PLAN_INDIVIDUAL_API_KEY` |
| 个人版（中国） | `qwen-token-plan-individual-cn` | `QWEN_TOKEN_PLAN_INDIVIDUAL_CN_API_KEY` |

### Xiaomi MiMo Token Plan

订阅之后，从 [Token Plan 页面](https://platform.xiaomimimo.com/#/console/plan-manage)复制套餐的 API 密钥（以 `tp-` 开头，团队套餐以 `ttp-` 开头）。按量付费密钥（`sk-`）无法使用。同一页面会显示你套餐的 Base URL；请选择区域与之匹配的提供商：

| 区域 | 提供商 ID | 环境变量 |
|---|---|---|
| 欧洲（`token-plan-ams`） | `xiaomi-token-plan-ams` | `XIAOMI_TOKEN_PLAN_AMS_API_KEY` |
| 新加坡（`token-plan-sgp`） | `xiaomi-token-plan-sgp` | `XIAOMI_TOKEN_PLAN_SGP_API_KEY` |
| 中国（`token-plan-cn`） | `xiaomi-token-plan-cn` | `XIAOMI_TOKEN_PLAN_CN_API_KEY` |
