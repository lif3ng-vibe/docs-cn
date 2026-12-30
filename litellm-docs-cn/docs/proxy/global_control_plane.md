---
title: 全局控制平面
sidebar_label: 概览
description: 通过一个 API 管理多个相互独立的 LiteLLM 部署，对比各区域用量，并导出管理审计日志。
---

# 全局控制平面

{/* keep-version-note */}

:::tip TL;DR

**想在多个数据面之间统一管控配置时，就用它。** 通过一个 API 管理多个独立 LiteLLM 部署的密钥、团队和预算。

:::

全局控制平面（Global Control Plane）提供一个统一的 API，用来管理跨区域、跨云的多个独立 LiteLLM 部署。每个部署都是一个**数据面**（data plane），负责承接推理请求，并维护自己的密钥、团队、预算、PostgreSQL 数据库和 Redis。

<EnterpriseFeature />

## 适用场景

| 需求 | 控制平面如何提供帮助 |
| --- | --- |
| 为合规而隔离数据 | 每个数据面的数据库、Redis、密钥和凭证都放在独立的区域环境里；控制平面只接收管理数据和用量数据。 |
| 通过一个端点管理资源 | 在选定的数据面上读取和更新密钥、用户、团队、模型、预算及其他受支持的资源。 |
| 对比各部署的用量 | 汇总花费、请求数和 Token 数，并可按数据面、模型、提供商、团队或 API 密钥分组。 |
| 给运维人员受限的访问权限 | 分配控制平面角色，并把调用方限制在指定的数据面上。每个数据面还会各自校验调用方的本地权限。 |

## 工作原理

运维人员或内部门户向控制平面发送一个经过认证的请求。控制平面校验调用方的角色和数据面访问权限，取得所选数据面的凭证，再通过 HTTPS 调用其管理 API。数据面在返回结果之前会检查自己的权限。

```mermaid
flowchart TD
    accTitle: One Global Control Plane manages multiple regional data planes
    accDescr: Operators use one API. The Global Control Plane sends management requests over HTTPS to the selected LiteLLM data plane in the US, Europe, or Asia Pacific.
    Operator[Operator or internal portal] -->|Management request| Control[Global Control Plane]
    Control -->|HTTPS| US[US data plane]
    Control -->|HTTPS| Europe[Europe data plane]
    Control -->|HTTPS| APAC[Asia Pacific data plane]
```

应用直接把推理请求发往所在区域的数据面。控制平面发生故障时，集中管理和报表会中断，但各数据面仍用自己的配置和依赖继续服务推理。

| 组件 | 职责 | 状态 |
| --- | --- | --- |
| 控制平面 | 认证、访问规则、管理请求、运行时注册表与角色写入、全局清单（fleet inventory）、用量聚合和审计导出 | 启动时的注册表与角色，可选地通过其专用 PostgreSQL 数据库和 Redis 流中的运行时条目扩展。近期审计记录和登录限流仍保存在进程内存中。 |
| 数据面 | 推理、本地资源管理、模型路由，以及密钥、团队和预算的执行 | 自己的 PostgreSQL、Redis、提供商凭证和主密钥。 |

只做配置管理时不需要 PostgreSQL 和 Redis。启用[运行时配置](https://docs.litellm.ai/docs/proxy/global_control_plane/configuration)即可通过 API 管理注册表条目和角色，并同步到各控制平面副本。

启用运行时配置后，运维人员可以[收编既有团队并跨数据面管理其预算](https://docs.litellm.ai/docs/proxy/global_control_plane/api_reference)。每个数据面仍然自行执行并核算自己的预算。控制平面不会同步数据面的其他配置、不会复制密钥、不会执行共享的全局预算，也不会为推理做故障转移。如果各区域网关必须共享同一个数据库和同一批密钥，请使用[多区域部署](./multi_region.md)。

这套实现对外提供 REST API 和交互式 API 文档，不提供管理界面（Admin UI）。

## 文档

| 主题 | 内容 |
| --- | --- |
| [参考架构](https://docs.litellm.ai/docs/proxy/global_control_plane/architecture) | AWS、Azure、GCP 与混合云的架构图，含区域、私有网络和管理连接。 |
| [配置](https://docs.litellm.ai/docs/proxy/global_control_plane/configuration) | 控制平面、数据面认证与审计目标的设置和默认值。 |
| [API 参考](https://docs.litellm.ai/docs/proxy/global_control_plane/api_reference) | 端点、scopes、参数与响应。 |
| [UI 部署选择器](https://docs.litellm.ai/docs/proxy/global_control_plane/legacy_ui) | 使用 `worker_registry` 的既有管理界面方案。 |
