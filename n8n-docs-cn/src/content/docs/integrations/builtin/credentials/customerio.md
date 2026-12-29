---
title: "Customer.io 凭据"
---


Customer.io 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Customer.io 的身份验证。

这些凭据可用于以下节点的 Customer.io 身份验证：

* [Customer.io](/integrations/builtin/app-nodes/n8n-nodes-base-customerio/)
* [Customer.io Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-customeriotrigger/)

## 前置条件 <a id="prerequisites"></a>

创建一个 [Customer.io](https://customer.io/) 账户。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API Key

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Customer.io 的 summary API 文档](https://customer.io/docs/api/?api=journeys)。

每个 API 的详细参考文档参见 [Track API 文档](https://customer.io/docs/api/track/)和 [App API 文档](https://customer.io/docs/api/app/)。

## 使用 API key <a id="using-api-key"></a>

要配置此凭据，你需要：

* 一个 **Tracking API Key**：配合运行在 `https://track.customer.io/api/v1/` 的 [Track API](https://customer.io/docs/api/track/) 使用。更多细节见下方 FAQ。
* 你的 **Region**：Customer.io 根据你选择的区域使用不同的 API 子域名。可选值：
  * **Global region**：保持两个 API 的默认 URL；适用于欧盟以外的所有国家和地区。
  * **EU region**：把 Track API 子域名调整为 `track-eu`，把 App API 子域名调整为 `api-eu`；仅限身处欧盟时使用。
* 一个 **Tracking Site ID**：需要与你的 **Tracking API Key** 配合使用
* 一个 **App API Key**：配合运行在 `https://api.customer.io/v1/api/` 的 [App API](https://customer.io/docs/api/app/) 使用。更多细节见下方 FAQ。

创建 Tracking API key 和 App API key 的操作说明参见 [Customer.io Finding and managing your API credentials 文档](https://customer.io/docs/accounts-and-workspaces/managing-credentials/)。

## 为什么需要 Tracking API Key 和 App API Key <a id="why-you-need-a-tracking-api-key-and-an-app-api-key"></a>

Customer.io 有两个不同的 API endpoint，两者的 key 生成和存储方式略有不同：

* 运行在 `https://track.customer.io/api/v1/` 的 [Track API](https://customer.io/docs/api/track/)
* 运行在 `https://api.customer.io/v1/api/` 的 [App API](https://customer.io/docs/api/app/)

Track API 需要一个 Tracking Site ID；App API 则不需要。

n8n 会根据你要执行的操作，使用正确的 API key 及其对应的 endpoint。

