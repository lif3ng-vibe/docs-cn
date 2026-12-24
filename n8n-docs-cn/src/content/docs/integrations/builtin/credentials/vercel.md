---
title: "Vercel AI Gateway 凭据"
---


Vercel AI Gateway 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Vercel AI Gateway 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Chat Vercel AI Gateway](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-lmchatvercel/)

## 前置条件 <a id="prerequisites"></a>

创建一个 [Vercel](https://vercel.com/) 账户。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API key
* OIDC token

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Vercel AI Gateway 文档](https://vercel.com/docs/ai-gateway)。

## 使用 API key <a id="using-api-key"></a>

配置此凭据需要：

* 一个 **API Key**

生成 API Key 的步骤：

1. [登录 Vercel](https://vercel.com/login) 或[创建一个账户](https://vercel.com/signup)。
2. 进入 Vercel dashboard，选择 **AI Gateway** 标签页。
3. 在左侧边栏选择 **API keys**。
4. 选择 **Add key**，然后在对话框中继续 **Create key**。
5. 复制你的 key，作为 **API Key** 添加到 n8n 中。

## 使用 OIDC token <a id="using-oidc-token"></a>

配置此凭据需要：

* 一个 **OIDC token**

生成 OIDC token 的步骤：

1. 在本地开发中，用 `vc link` 命令把你的应用关联到一个 Vercel 项目。
2. 运行 `vercel env pull` 命令，从 Vercel 拉取环境变量。
3. 复制你的 token，作为 **OIDC TOKEN** 添加到 n8n 中。
