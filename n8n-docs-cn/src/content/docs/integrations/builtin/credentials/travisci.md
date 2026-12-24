---
title: "Travis CI 凭据"
---


Travis CI 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Travis CI 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Travis CI](/integrations/builtin/app-nodes/n8n-nodes-base-travisci/)

## 前置条件 <a id="prerequisites"></a>

创建一个 [Travis CI](https://travis-ci.com/) 账户。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API token

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Travis CI 的 API 文档](https://docs.travis-ci.com/user/developer/)。

## 使用 API token <a id="using-api-token"></a>

配置此凭据需要：

* **API Token**：从 **Account Settings >** [**API Token**](https://packagecloud.io/api_token) 获取，或通过 Travis CI [命令行客户端](https://github.com/travis-ci/travis.rb#installation)生成。
