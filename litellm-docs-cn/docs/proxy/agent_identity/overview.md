---
title: 智能体身份（Agent Identity）
sidebar_label: 概览
description: 让每个 AI 智能体在 LiteLLM 中拥有自己的 Okta 或 Microsoft Entra 身份，强制执行智能体级别的模型与 MCP 权限，并对委派调用进行审计。
---

# 智能体身份（Agent Identity）

<SinceVersion v="1.105.0" />

当网关调用方需要自己的身份提供商凭据以及独立的模型和工具权限时，请使用 Agent Identity（智能体身份）。智能体使用来自 Okta 或 Microsoft Entra 的短时效令牌进行认证，而不是共享的 LiteLLM 虚拟密钥（virtual key）。

<EnterpriseFeature feature="Agent Identity">需要 PostgreSQL 数据库和 JWT 认证（`general_settings.enable_jwt_auth: true`）。Microsoft Entra 支持自 v1.105.0（以及 v1.108.28 LTS）起提供；Okta 支持自 v1.114.0 起提供。</EnterpriseFeature> {/* keep-version-note */}

## 工作原理

1. **为智能体创建一个应用**，在 Okta 或 Microsoft Entra 中。
2. **在 LiteLLM 中注册该应用**，并选择智能体可以调用哪些模型和 MCP 工具。
3. 智能体调用 LiteLLM 时，**在 `Authorization: Bearer` 请求头中携带 Okta 或 Entra 令牌**。你不需要 LiteLLM 虚拟密钥。

## 智能体的两种运行方式

- **自主（autonomous，无人类参与）：**后台任务或流水线从 Okta 或 Microsoft Entra 获取自己的令牌并调用 LiteLLM。LiteLLM 校验令牌、强制执行智能体的权限，并记录 `metadata.actor_agent_id`。
- **委派（delegated，代表已登录员工行事）：**聊天助手代表一位员工行事。令牌同时标识智能体和员工。LiteLLM 校验令牌、检查该员工是否有权调用该智能体、应用智能体的权限，并记录 `metadata.actor_agent_id` 和 `metadata.verified_human_user_id`。

## 智能体权限的运作方式

每次委派调用时，LiteLLM 会依次执行三项检查：

1. **令牌校验：**LiteLLM 校验 Okta 或 Entra 的签名、签发者、受众、有效的绑定、执行模式以及所需的 scope 或角色。
2. **调用方访问权限：**LiteLLM 检查通过校验的员工是否有权调用该智能体，途径可以是在用户上直接授权，也可以通过其团队（`object_permission.agents`）。
3. **模型与 MCP 授权：**受管的模型调用会检查智能体的 `object_permission` 允许列表，外加适用的访问组与调用方限制。委派的 MCP 工具调用则要求智能体和通过校验的员工都对该工具有访问权。

管理员与一个权限受限的助手对话时，绝不会用他的管理员权限去扩大智能体自身的允许列表。

![Agent Identity 权限在 LiteLLM 中的运作方式：LiteLLM 先校验 Okta 或 Entra 令牌，然后检查调用方访问权限（用户或团队授权），并强制执行智能体的模型与 MCP 权限（在委派调用中与用户的 MCP 授权取交集），最后把两个 ID 都记录进花费日志。](./permissions-model.svg)

## 选择你的设置指南

从你的身份提供商对应的指南开始。每篇指南都会走一遍身份提供商控制台、`config.yaml`、智能体注册，以及如何确认 `200` 补全响应、更新后的身份时间戳和花费日志中的 ID。

| 提供商或主题 | 可用性 | 你将配置的内容 | 指南 |
| --- | --- | --- | --- |
| Microsoft Entra | v1.105.0（v1.108.28 LTS） | Entra API 应用（v2 令牌）、智能体应用、`service_principal_id`、Microsoft SSO、`config.yaml` 以及测试调用 | [Microsoft Entra 设置](./entra_setup.md) |
| Okta | v1.114.0 | Okta 自定义授权服务器、智能体应用、`config.yaml`、注册以及测试调用 | [Okta 设置](./okta_setup.md) |
| 子智能体与 MCP | Entra 按用户 MCP OAuth 为 v1.105.0+；Okta 链式调用/ID-JAG 为 v1.114.0+ | 多智能体链（Okta `act` 令牌）、MCP 服务器凭据模式以及入站 Okta ID-JAG | [子智能体与 MCP](./subagents_and_mcp.md) |
| 生产环境与错误 | Microsoft Entra v1.105.0+；Okta v1.114.0+ | 安全清单、阻止受管智能体发起新调用、常见陷阱以及确切的错误修复方法 | [最佳实践与故障排查](./best_practices.md) |

## 追踪智能体花费

对于通过 Okta Agent Identity 认证的模型请求，你可以在客户管理（Customer Management）中[追踪客户花费](./spend_tracking_customers.md)，或从委派 Okta 令牌中[追踪员工花费](./spend_tracking_internal_users.md)。一个委派请求可以同时记录一个客户和通过校验的员工。
