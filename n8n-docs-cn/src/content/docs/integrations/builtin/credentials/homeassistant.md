---
title: "Home Assistant 凭据"
---


Home Assistant 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Home Assistant 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Home Assistant](/integrations/builtin/app-nodes/n8n-nodes-base-homeassistant/)

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API access token

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Home Assistant 的 API 文档](https://developers.home-assistant.io/docs/api/rest)。

## 使用 API access token <a id="using-api-access-token"></a>

配置此凭据需要先[安装](https://www.home-assistant.io/installation/) Home Assistant 并创建一个 [Home Assistant](https://www.home-assistant.io/getting-started/onboarding) 账户，然后准备：

* 你的 **Host**
* **Port**
* 一个 Long-Lived **Access Token**

生成 access token 并设置凭据的步骤：

1. 要生成你的 **Access Token**，请登录 Home Assistant 并打开你的 [User profile](https://my.home-assistant.io/redirect/profile)。
2. 在 **Long-Lived Access Tokens** 部分生成一个新 token。
3. 复制该 token，在 n8n 中作为你的 **Access Token** 填入。
4. 填入 Home Assistant **Host** 的 URL 或 IP 地址，不带 `http://` 或 `https://` 协议，例如 `your.awesome.home`。
5. 对于 **Port**，填入相应的端口：
   * 如果未改过端口且通过 `http://` 访问 Home Assistant，保持默认值 `8123`。
   * 如果未改过端口且通过 `https://` 访问 Home Assistant，填入 `443`。
   * 如果已把 Home Assistant 配置为使用特定端口，填入该端口。
6. 如果你在 Home Assistant 的 [config.yml map key](https://developers.home-assistant.io/docs/add-ons/configuration/?_highlight=ssl#add-on-configuration) 中启用了 SSL，请在 n8n 中打开 **SSL** 开关。如果不确定，只要你是通过 `https://`（而非 `http://`）访问 Home Assistant 界面，最好就打开这个设置。
