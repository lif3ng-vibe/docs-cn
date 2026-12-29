---
title: "以 OEM 集成方式部署"
description: "OEM 部署概述——在 OEM 协议下，把 n8n 的界面呈现到你自家产品的 UI 中。"
---


OEM 部署概述——在 OEM 协议下，把 n8n 的界面呈现到你自家产品的 UI 中。

OEM 部署让你可以把 n8n 的界面嵌入自己的产品，让你的用户无需离开产品就能构建和运行工作流。它需要单独签署 OEM 协议，并保留 n8n 品牌。

:::note
**需要 OEM 协议**

以 OEM 方式部署 n8n 需要与 n8n 单独签署商业协议。了解更多信息请[联系 n8n](mailto:license@n8n.io)。
:::

n8n 的 OEM 部署选项让你可以把 n8n 的界面嵌入并呈现在自家产品的 UI 中。这样你的用户无需离开你的产品，就能构建工作流、配置连接并运行工作流自动化。作为 OEM 集成的一部分，必须保留 n8n 品牌。

这与[把 n8n 当作后端](/deploy/host-n8n/)使用不同：在后一种模式里，工作流在幕后执行，最终用户永远看不到 n8n。你的产品通过 webhook 或 [API](/connect/n8n-api/) 调用 n8n 来触发工作流，n8n 就像你基础设施中其他自托管服务一样——你的用户看不到任何 n8n UI。所有付费套餐都可以把 n8n 当作后端使用，社区许可证（Community license）下也可以，只要与 n8n 通信的只有你的后端，且最终用户不访问 n8n UI、不配置工作流即可。这不需要单独签署协议。只有当你想让用户直接操作 n8n 编辑器时，才需要 OEM 部署。

## 本节内容

* [前提条件](/deploy/host-n8n/deploy-as-an-oem-integration/prerequisites/)：在规划部署时，关于 CPU、内存和数据库需求的指导。
* [管理工作流](/deploy/host-n8n/deploy-as-an-oem-integration/manage-workflows/)：在嵌入式部署中，跨多个用户或组织管理工作流的模式。
* [令牌交换](/deploy/host-n8n/deploy-as-an-oem-integration/set-up-token-exchange/)：通过 iframe SSO 用你自己的身份提供方认证用户，并代表他们调用 n8n API。

要为你的用户配置自定义工作流模板库，参见[配置自定义工作流模板库](/deploy/host-n8n/configure-n8n/basic-configuration/configuration-examples/configure-a-custom-workflow-templates-library/)。要全局设置 OAuth 凭据，让用户无需看到或输入客户端密钥即可完成认证，参见[凭据覆盖](/administer/manage-credentials/credential-overwrites/)。

## 支持 <a id="support"></a>

请使用签署 OEM 协议时提供的邮箱联系 [n8n 支持](mailto:support@n8n.io)。一般性问题也可以前往[社区论坛](https://community.n8n.io/)。

## 相关资源

* [托管 n8n](/deploy/host-n8n/)
* [安装选项](/deploy/host-n8n/install-options/)
* [配置 n8n](/deploy/host-n8n/configure-n8n/)
* [保持 n8n 运行](/deploy/host-n8n/keep-n8n-running/)
* [了解架构](/deploy/host-n8n/understand-the-architecture/)
* [使用 AI 入门套件部署](/deploy/host-n8n/deploy-with-the-ai-starter-kit/)
* [版本对比](/deploy/host-n8n/community-edition-features/)
