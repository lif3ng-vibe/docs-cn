---
title: "Stripe 凭据"
---


Stripe 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Stripe 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Stripe Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-stripetrigger/)
* [Stripe](/integrations/builtin/app-nodes/n8n-nodes-base-stripe/)

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* Secret key

n8n 强烈建议再设置一个 **Signature Secret**（有时称为 endpoint secret），即每个 webhook 端点专属的一把密钥。这样 [Stripe Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-stripetrigger/) 节点就能验证传入请求确实来自 Stripe。设置步骤参见 [验证传入请求](#verify-incoming-requests)。

## 相关资源 <a id="related-resources"></a>

配置此凭据需要一个 Stripe 管理员或开发者账户。更多关于该服务的信息，参见 [Stripe 的 API 文档](https://docs.stripe.com/api)。

生成 API key 之前，先决定是在 live mode 还是 test mode 下生成。关于这两种模式的更多信息，参见 [Test mode 与 live mode](#test-mode-and-live-mode)。

### Live mode 下的 Secret key <a id="live-mode-secret-key"></a>

在 live mode 下生成 Secret key 的步骤：

1. 打开 [Stripe developer dashboard](https://dashboard.stripe.com/developers)，选择 [**API Keys**](https://dashboard.stripe.com/apikeys)。
2. 在 **Standard Keys** 区域，选择 **Create secret key**。
3. 输入 **Key name**，例如 `n8n integration`。
4. 选择 **Create**，新的 API key 会显示出来。
5. 复制该 key，作为 **Secret Key** 填入你的 n8n 凭据。

更多信息参见 Stripe 的 [Create a secret API key](https://docs.stripe.com/keys#create-api-secret-key)。

### Test mode 下的 Secret key <a id="test-mode-secret-key"></a>

要在 test mode 中使用 Secret key，必须复制已有的 key：

1. 前往你的 [Stripe test mode developer dashboard](https://dashboard.stripe.com/test/developers)，选择 [**API Keys**](https://dashboard.stripe.com/test/apikeys)。
2. 在 **Standard Keys** 区域，为 **Secret key** 选择 **Reveal test key**。
3. 复制该 key，作为 **Secret Key** 填入你的 n8n 凭据。

更多信息参见 Stripe 的 [Create a secret API key](https://docs.stripe.com/keys#create-api-secret-key)。

## 验证传入请求 <a id="verify-incoming-requests"></a>

:::note
**功能可用性**

传入请求验证自 n8n 2.25.7 与 n8n 2.26.2 起可用。
:::

Stripe Trigger 节点可以验证传入的 webhook 请求确实来自 Stripe。

n8n 强烈建议设置 **Signature Secret**，这样即使他人知道你的 webhook URL，也无法向你的工作流发送伪造事件。

发布工作流时，n8n 会为你创建并管理 Stripe webhook 端点，因此要在端点存在之后再设置 **Signature Secret**：

1. 使用 **Stripe Trigger** 节点搭建工作流并发布。n8n 会在你的 Stripe 账户中创建一个 webhook 端点。
2. 在 Stripe Dashboard 中，前往 **Workbench** > **Webhooks**。旧版 dashboard 中则前往 **Developers** > **Webhooks**。
3. 选择 n8n 创建的端点。你可以通过描述 `Created by n8n for workflow ID: <workflow-id>`，以及与你 n8n 生产 webhook URL 一致的 webhook URL 来识别它。
4. 在 **Signing secret** 下选择 **Click to reveal** 并复制该值。它以 `whsec_` 开头。
5. 在 n8n 中打开你的 Stripe 凭据，将该值粘贴到 **Signature Secret** 字段并保存。

Stripe 会为每个端点生成唯一的签名密钥（signing secret），test mode 与 live mode 各有一个。请从与你所用凭据相匹配的端点复制密钥。更多信息参见 Stripe 的 [Webhooks 文档](https://docs.stripe.com/webhooks)。

## Test mode 与 live mode <a id="test-mode-and-live-mode"></a>

所有 Stripe API 请求都发生在 [test mode](https://docs.stripe.com/test-mode) 或 live mode 中。每种模式都有自己的 API key。

用 test mode 访问模拟的测试数据，用 live mode 访问实际的账户数据。一种模式下的对象在另一种模式中无法访问。

更多关于每种模式可用内容以及何时使用哪种模式的指引，参见 [API keys | Test mode versus live mode](https://docs.stripe.com/keys#test-live-modes)。

:::note
**两种模式各用一套 n8n 凭据**

如果想同时使用 live mode 和 test mode 的 key，请把每种模式的 key 存放在单独的 n8n 凭据中。
:::

## Key 前缀 <a id="key-prefixes"></a>

Stripe 的 Secret key 一律以 `sk_` 开头：

* Live key 以 `sk_live_` 开头。
* Test key 以 `sk_test_` 开头。

n8n 尚未用 Restricted keys（前缀 `rk_`）测试过这些凭据。

:::caution
**Publishable keys**

不要在你的 n8n 凭据中使用 Publishable keys（前缀 `pk_`）。
:::
