---
title: UI 部署选择器
sidebar_label: UI 部署选择器
description: 使用现有的 worker 注册表，从一个管理界面（Admin UI）管理多个独立的 LiteLLM 部署。
---

import { ControlPlaneArchitecture } from '@site/src/components/ControlPlaneArchitecture';

# UI 部署选择器

{/* keep-version-note */}

本指南介绍现有的 `worker_registry` UI。新的管理 API 参见[全局控制平面](../global_control_plane.md)。

部署一个 LiteLLM UI，管理多个相互独立的 LiteLLM 代理实例，每个实例拥有自己的数据库、Redis 和主密钥。

<EnterpriseFeature />

## 适用场景

使用该 UI 管理相互独立的部署。每个 worker 保留自己的密钥、团队和预算，在某个 worker 上创建的密钥无法在另一个 worker 上通过身份验证。

对于共享同一数据库的多区域代理，请使用[专用管理实例](../multi_region.md#%E5%8F%AF%E9%80%89%E4%B8%93%E7%94%A8%E7%AE%A1%E7%90%86%E5%AE%9E%E4%BE%8B)。

## 架构

<ControlPlaneArchitecture />

**UI 实例**提供管理界面（Admin UI）并列出已注册的 worker。浏览器会直连所选 worker 发起管理请求。

每个 **worker** 都是完全独立的 LiteLLM 代理，负责处理其区域或团队的 LLM 请求。worker 拥有自己的数据库、Redis、用户、密钥、团队和预算。

## 设置

### 1. UI 配置

将每个 worker 添加到 `worker_registry`，并提供其 `worker_id`、`name` 和 `url`：

```yaml title="cp_config.yaml"
model_list: []

general_settings:
  master_key: os.environ/LITELLM_MASTER_KEY
  database_url: os.environ/DATABASE_URL

worker_registry:
  - worker_id: "worker-a"
    name: "Worker A"
    url: "http://localhost:4001"
  - worker_id: "worker-b"
    name: "Worker B"
    url: "http://localhost:4002"
```

启动 UI 实例：

```bash
litellm --config cp_config.yaml --port 4000
```

### 2. Worker 配置

每个 worker 需要在 `general_settings` 中设置 `control_plane_url`。这会在 worker 上启用 `/v3/login` 和 `/v3/login/exchange` 端点，让控制平面 UI 可以跨域向它进行身份验证。每个 worker 还必须设置 `PROXY_BASE_URL`，这样 SSO 回调重定向才能正确解析。

```yaml title="worker_a_config.yaml"
model_list: []

general_settings:
  master_key: os.environ/WORKER_A_MASTER_KEY
  database_url: os.environ/WORKER_A_DATABASE_URL # unique per worker
  control_plane_url: "http://localhost:4000"
```

```bash
PROXY_BASE_URL=http://localhost:4001 litellm --config worker_a_config.yaml --port 4001
```

对每个 worker 重复上述步骤，使用各自的主密钥、数据库 URL 和端口。worker 设置参见[生产环境最佳实践](../prod.md)。

:::important
每个 worker 必须拥有自己的 `master_key` 和 `database_url`。
:::

:::info
如果一个 worker 在负载均衡器后运行多个实例，请在该 worker 上配置 Redis（其配置文件中的 `cache` 部分）。`/v3/login` 签发的登录码保存在服务端，如果没有共享 Redis，交换请求可能落到另一个实例上并以 401 失败。
:::

### 3. SSO

SSO 在控制平面实例上的配置方式与标准 LiteLLM 代理相同，完整说明参见 [SSO 设置指南](../admin_ui_sso.md)。如果使用 SSO，请在 SSO 提供商的仪表板中，把每个 worker 的 URL 和控制平面 URL 都登记为允许的回调 URL。

在控制平面和至少一个 worker 运行起来之后，打开 `http://localhost:4000/ui`，登录页面上应能看到 worker 选择器。

## 登录流程

加载时，UI 会读取控制平面的 `/.well-known/litellm-ui-config` 端点。只要设置了 `worker_registry`，该端点就会返回 `is_control_plane: true`，并附带已注册的 worker（其 ID、名称和 URL）。登录页面会显示 worker 选择器。

用户选择一个 worker，然后使用用户名/密码或 SSO 登录。UI 会调用所选 worker 的 `/v3/login` 端点进行身份验证，该端点返回一次性代码；随后 UI 在该 worker 的 `/v3/login/exchange` 处兑换该代码以换取 JWT。此后所有后续 API 调用都指向该 worker，因此密钥、团队、模型和预算都在所选 worker 上，通过控制平面 UI 进行管理。

登录后，用户可以通过导航栏下拉菜单切换 worker，无需离开 UI。切换会跳回登录页，针对新 worker 重新进行身份验证。
