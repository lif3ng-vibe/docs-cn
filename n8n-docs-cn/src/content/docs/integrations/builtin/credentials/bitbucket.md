---
title: "Bitbucket 凭据"
---


Bitbucket 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Bitbucket 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Bitbucket Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-bitbuckettrigger/)

## 前置条件 <a id="prerequisites"></a>

创建一个 [Bitbucket](https://www.bitbucket.com/) 账户。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* Access token

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Bitbucket 的 API 文档](https://developer.atlassian.com/cloud/bitbucket/rest/intro/#authentication)。

## 配置 Bitbucket access token <a id="configuring-bitbucket-access-token"></a>

1. 登录 Bitbucket，打开你的账户或个人设置。
2. 找到 API token 或安全设置部分。
3. 创建一个新的 API token，按你的使用场景设置名称和过期日期。
4. 应用选择 Bitbucket，然后选择所需的 scopes（权限）：

   ```bash
   read:user:bitbucket
   read:workspace:bitbucket
   read:repository:bitbucket
   read:webhook:bitbucket
   write:webhook:bitbucket
   delete:webhook:bitbucket
   ```
5. 检查并创建 token。复制生成的 token 并添加到 n8n。Bitbucket 只显示一次该 token。

详细操作说明参见 [Create an API token](https://support.atlassian.com/bitbucket-cloud/docs/create-an-api-token/)。
