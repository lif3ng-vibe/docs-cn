---
title: "凭据覆盖"
description: "在自托管 n8n 实例上全局设置凭据数据，让用户无需查看或输入客户端密钥即可完成认证。"
---


在自托管 n8n 实例上全局设置凭据数据，让用户无需查看或输入客户端密钥即可完成认证。

凭据覆盖（credential overwrites）让你可以全局设置凭据数据。这些数据对用户不可见，但 n8n 会在后台自动使用它们——例如，通过"连接"按钮启用 OAuth 登录，而不暴露客户端密钥。

在编辑器 UI 中，n8n 默认隐藏所有被覆盖的字段，因此用户可以使用凭据上的"连接"按钮完成 OAuth 认证。

关于配置凭据覆盖所用的环境变量，参考[凭据环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/credentials/)。

观看关于凭据覆盖的教程视频，包括如何[使用 REST API](#using-the-rest-api) 配合[现成的工作流模板](https://n8n.io/workflows/17052-register-credential-overwrites-on-startup-with-the-n8n-api/)进行设置：

[▶ 嵌入视频 / 内容](https://www.youtube.com/embed/VtCbCdKrqAE)

## 使用环境变量 <a id="using-environment-variables"></a>

把 `CREDENTIALS_OVERWRITE_DATA` 设为 `{ CREDENTIAL_NAME: { PARAMETER: VALUE }}`。

:::caution
不推荐使用这种方式。环境变量在 n8n 中不受保护，数据可能泄露给用户。
:::

## 使用 REST API <a id="using-the-rest-api"></a>

推荐的方式是通过一个自定义 REST 端点加载数据。

1. 把 `CREDENTIALS_OVERWRITE_ENDPOINT` 设为该端点应可访问的路径：<br>

   ```sh
   export CREDENTIALS_OVERWRITE_ENDPOINT=send-credentials
   ```

   可选：设置 `CREDENTIALS_OVERWRITE_ENDPOINT_AUTH_TOKEN`，要求访问该端点时提供 bearer 令牌。

   <div data-gb-custom-block data-tag="hint" data-style="info" class="hint hint-info"><p>出于安全考虑，不设置认证令牌时，该端点只能调用一次。</p></div>
2. 准备一个包含待覆盖凭据的 JSON 文件。例如，用于 Asana 和 GitHub 的 `oauth-credentials.json`：

   ```json
   {
       "asanaOAuth2Api": {
           "clientId": "<id>",
           "clientSecret": "<secret>"
       },
       "githubOAuth2Api": {
           "clientId": "<id>",
           "clientSecret": "<secret>"
       }
   }
   ```
3. 把该文件发送到你的 n8n 实例：

   ```sh
   curl -H "Content-Type: application/json" --data @oauth-credentials.json http://localhost:5678/send-credentials
   ```

   如果 `CREDENTIALS_OVERWRITE_ENDPOINT_AUTH_TOKEN` 被设为 `secure-token`：

   ```sh
   curl -H "Content-Type: application/json" -H "Authorization: Bearer secure-token" --data @oauth-credentials.json http://localhost:5678/send-credentials
   ```

:::note
凭据可以继承其他凭据。例如，`googleSheetsOAuth2Api` 继承自 `googleOAuth2Api`。你可以在父凭据（`googleOAuth2Api`）上设置参数，所有子凭据都会使用它们。
:::

## 显示 OAuth 作用域字段

默认情况下，当托管 OAuth（managed OAuth）可用时，n8n 会隐藏作用域字段。要让用户能为特定的托管 OAuth 凭据类型配置作用域，请把 `N8N_MANAGED_OAUTH_SHOW_SCOPES` 设为一个逗号分隔的列表：

```sh
export N8N_MANAGED_OAUTH_SHOW_SCOPES=googleOAuth2Api
```

该设置只作用于你列出的凭据类型，不适用于继承了已列出类型的凭据类型。

:::caution
让用户自行设置作用域可能破坏已通过验证的 OAuth 应用。许多提供方（例如 Google）要求你在应用验证期间声明并说明应用请求的每一个作用域。如果用户添加了你未声明的作用域，提供方可能会暂停或封禁你的应用。只在用户添加作用域不会危及你应用验证状态的凭据类型上启用该设置。
:::

## 持久化 <a id="persistence"></a>

要把凭据覆盖存入数据库，并在多实例或队列模式下传播到所有 worker，请启用：

```sh
export CREDENTIALS_OVERWRITE_PERSISTENCE=true
```

启用后，n8n 会把加密后的覆盖数据存入 `settings` 表，并广播一个 `reload-overwrite-credentials` 事件，让 worker 重新加载最新取值。禁用时，覆盖数据只保留在加载它们的进程内存里，n8n 不会把它们传播给 worker，也不会在重启后保留。

## 相关资源

* [管理凭据](/administer/manage-credentials/)
* [安全地共享凭据](/administer/manage-credentials/share-credentials-securely/)
* [终端用户凭据](/administer/manage-credentials/end-user-credentials/)
* [使用外部密钥存储](/administer/manage-credentials/use-external-secret-stores/)
* [自动 OAuth 客户端注册](/administer/manage-credentials/automatic-oauth-client-registration/)
