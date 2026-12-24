---
title: "Mattermost 凭据"
---


Mattermost 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Mattermost 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Mattermost](/integrations/builtin/app-nodes/n8n-nodes-base-mattermost/)

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API access token

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Mattermost 的 API 文档](https://api.mattermost.com/)。

## 使用 API access token <a id="using-api-access-token"></a>

配置此凭据需要一个 [Mattermost](https://www.mattermost.com/) 账户，以及：

* 一个个人 **Access Token**
* 你的 Mattermost **Base URL**。

设置步骤：

1. 在 Mattermost 中进入 **Profile > Security > Personal Access Tokens**。<br>

   <div data-gb-custom-block data-tag="hint" data-style="warning" class="hint hint-warning"><p><strong>没有 Personal Access Tokens 选项</strong></p><p>如果看不到 Personal Access Tokens 选项，请参考下方<a href="#enable-personal-access-tokens">启用 personal access token</a> 中的故障排查步骤。</p></div>
2. 选择 **Create Token**。
3. 输入一个 **Token description**，例如 `n8n integration`。
4. 选择 **Save**。
5. 复制 **Token ID**，作为 n8n 凭据中的 **Access Token** 填入。
6. 把你的 Mattermost URL 填入 **Base URL**。
7. 默认情况下，只有 SSL 证书校验成功时 n8n 才会连接。即使 SSL 证书校验失败也要连接的话，请打开 **Ignore SSL Issues**。

更多信息参见 Mattermost 的 [Personal access tokens 文档](https://developers.mattermost.com/integrate/reference/personal-access-token/)。

## 启用 personal access token <a id="enable-personal-access-tokens"></a>

看不到 **Personal Access Tokens** 选项有两种可能原因：

* Mattermost 未启用 personal access token 集成。
* 你在尝试以无权限生成 personal access token 的非管理员用户身份生成该 token。

定位原因并解决的步骤：

1. 以管理员身份登录 Mattermost。
2. 进入 **System Console > Integrations > Integration Management**。
3. 确认 **Enable personal access tokens** 已设为 **true**。如果没有，改过来。
4. 进入 **System Console > User Management > Users**。
5. 搜索你希望允许生成 personal access token 的用户账户。
6. 打开该用户的 **Actions** 下拉菜单，选择 **Manage roles**。
7. 勾选 **Allow this account to generate personal access tokens**，然后选择 **Save**。

更多信息参见 Mattermost 的 [Personal access tokens 文档](https://developers.mattermost.com/integrate/reference/personal-access-token/)。
