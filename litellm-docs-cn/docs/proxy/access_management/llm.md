---
title: LLM 访问
description: 管理团队与应用的模型访问权限。
---

# LLM 访问

{/* keep-version-note */}

以[代理管理员](../access_control.md#全局代理角色)身份登录，并[添加你的模型](../docker_quick_start.md#3-添加第一个模型)。

## 为团队授权

打开 **Teams** 创建团队，或选择已有团队并打开 **Settings → Edit Settings**。在 **Models** 下勾选团队需要的模型并保存。

请使用在 LiteLLM 中配置的模型名称，它可能与提供商的模型名称不同。

## 为应用授权

打开 **Virtual Keys → Create New Key**，为密钥命名，选择 **Team**，并将密钥类型选为 **AI APIs**。

在 **Models** 下勾选该应用需要的模型，或选择 **All Team Models**。点击 **Create Key**。生产环境的应用请改用[服务账号密钥](../service_accounts.md#用法)。

[![包含 Team、Models 与 AI APIs 密钥类型的 Create New Key 表单](../../../img/claude_code_max/create-key-modal.png)](../../../img/claude_code_max/create-key-modal.png "查看完整大图")

直接勾选模型时，密钥和团队都必须允许该模型。[模型访问组](../model_access_groups.md#通过-ui-管理访问组)可以额外授予更多模型。

## 通过 IdP 管理访问

先[同步用户与团队](../identity_provisioning.md)，再为这些团队分配模型权限。应用可以通过 [JWT 密钥映射](../jwt_key_mapping.md)使用 IdP 令牌完成身份验证。

## 测试访问

使用应用的静态 API 凭证或映射的 JWT，按照[对话补全示例](../docker_quick_start.md#6-从应用调用网关)发起调用。允许的模型应当成功；超出其权限范围的已配置模型应返回模型访问错误。

## 变更或移除访问

编辑团队或密钥的 **Models** 选择并保存。同时移除那些也允许该模型的访问组或通配授权。

将密钥的 **Models** 留空，表示密钥层级不加任何限制。若要阻断某个应用发出的所有请求，请打开该密钥的操作菜单，选择 **Block Key** 或 **Delete Key**。

[模型访问 API 示例](../model_access.md) · [密钥权限规则](../key_auth_arch.md)
