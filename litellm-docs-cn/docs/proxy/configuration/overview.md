---
title: 配置
keywords: [gateway configuration, proxy configuration overview]
sidebar_label: 概览
toc_max_heading_level: 2
description: 选择 YAML、管理界面、管理 API 或 Terraform 来配置 LiteLLM 并管理模型、团队和虚拟密钥。
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# 配置

{/* keep-version-note */}

配置 LiteLLM 服务哪些模型、如何路由请求，以及哪些团队和应用可以访问。可从下方选择 YAML、管理界面（Admin UI）、管理 API 或 Terraform。

先让网关运行起来。安装与基础设施见[部署指南](../deploy.md)。

## 选择配置方式

<Tabs queryString="method">
<TabItem value="yaml" label="YAML" default>

### 把设置保存在文件中

在 `config.yaml` 中定义模型和网关设置。在版本控制中评审变更，并在 LiteLLM 启动时加载该文件。凭据用环境变量管理。

[YAML 指南](../configs.md)涵盖模型定义、路由、日志和服务器设置，并链接到完整的设置参考、文件管理和 CLI 选项。

</TabItem>
<TabItem value="ui" label="UI">

### 在浏览器中修改

打开管理界面添加模型、创建团队和虚拟密钥（virtual key），并编辑受支持的设置。网关把这些变更存入其数据库。

[UI 指南](./ui.md)涵盖安装设置、常见任务，以及同时使用 YAML 时哪些设置可以修改。

</TabItem>
<TabItem value="api" label="管理 API">

### 接入你的内部平台

调用 HTTP 端点注册模型、创建团队和虚拟密钥、更新访问权限并吊销密钥。网关把这些资源存入其数据库。你的平台无需改动部署文件即可管理它们。

[管理 API 指南](./api.md)演示如何注册自托管模型并授权一个应用，涵盖受支持的操作、设置的存放位置以及变更何时生效。

</TabItem>
<TabItem value="terraform" label="Terraform">

### 以代码方式管理资源

在 Terraform 中声明团队、虚拟密钥、模型及其他受支持的资源。评审 plan 之后，通过网关的 API 应用变更。

[Terraform 指南](./terraform.md)演示如何配置 LiteLLM provider、创建团队以及导入已有团队。

</TabItem>
</Tabs>

## 同时使用多种方式

你可以把部署设置保留在 YAML 中，同时通过 UI、管理 API 或 Terraform 管理资源。每一项设置或资源只选一个地方维护。每种方式都支持一组操作，请针对你要做的任务查阅其指南和参考。

从 v1.103.0 起，YAML 设置优先于数据库值，UI 无法修改这些设置。模型适用另一条规则：网关会把来自 UI 或 API 的模型与 YAML 模型一并提供服务。受影响的配置段、刷新行为及更早版本的行为见 [YAML 与数据库设置](../configs.md#configyaml-%E4%B8%8E%E6%95%B0%E6%8D%AE%E5%BA%93%E8%AE%BE%E7%BD%AE)。

权限相关见[访问管理](../access_management/inheritance.md)；凭据与网络控制相关见[安全](../security/overview.md)。
