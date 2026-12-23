---
title: 缓存感知路由
sidebar_label: 缓存感知路由
description: 把同一会话的请求保持在同一个 Kubernetes 推理 Pod 上，使其得以复用提示词缓存，支持自动 Pod 发现与重试路由。
---

import CacheAwareRoutingDiagram from '@site/src/components/CacheAwareRoutingDiagram';
import CrossClusterRoutingDiagram from '@site/src/components/CacheAwareRoutingDiagram/CrossCluster';

# 缓存感知路由

## 概览

把同一会话的请求路由到同一个推理 Pod，让服务器得以复用自己的提示词缓存。这对 Kubernetes 上自托管模型服务的多轮对话和 Agent 工作负载很有用。

LiteLLM 会发现 Kubernetes headless service 背后的 Pod IP，并把每个新会话分配给代理观测到进行中请求最少的合资格 Pod。未关闭的流式连接会一直计数，直到关闭。直接发到推理服务器的流量不计数。没有显式会话 ID 的请求（包括使用代理生成会话 ID 的请求）采用轮询（round robin），但仍会计入 Pod 负载。

推理服务器必须支持并启用提示词或前缀缓存，才能实现缓存复用。LiteLLM 提供的是会话亲和性；它不会检查各 Pod 缓存的内容，也不保证缓存命中。

<CacheAwareRoutingDiagram />

Pod 选择发生在 LiteLLM 选定部署（deployment）之后。在部署的 `litellm_params` 中用 `kubernetes_pod_discovery` 启用它，并保留你现有的[路由策略](../routing.md)。不需要设置额外的 `routing_strategy` 取值。透传（pass-through）路由不使用 Pod 发现。

### 会话亲和性与重试

LiteLLM 用 rendezvous hashing 来打破平局，并把会话固定到选中的 Pod。如果一个小时之内没有该会话的请求，这个固定关系就会过期。在每个 worker 或副本上配置相同的 [router Redis](./config_settings.md#router_settings-%E5%8F%82%E8%80%83)，以便共享固定关系和进行中计数。未配置 Redis 时，每个代理进程维护各自的固定关系和计数。

如果一次 DNS 刷新后不再列出被固定的 Pod，LiteLLM 会把该会话分配到一个可用的 Pod。新增 Pod 不会移动已有的固定关系。当另一个合资格 Pod 可用时，重试可以使用它而不必移动固定关系。重试通过现有的[重试设置](./reliability.md#%E5%9B%9E%E9%80%80%E5%88%B0%E6%8C%87%E5%AE%9A%E6%A8%A1%E5%9E%8B-id)配置。

亲和性只在选定的部署内部生效。如果一个模型组包含多个部署，路由策略仍会先在这些部署之间做选择。冷却和速率限制仍然与配置的部署关联，而不是与各个发现的 Pod 关联。

### 发现设置

在 LiteLLM 代理上设置以下环境变量来控制 DNS 发现缓存：

| 环境变量 | 默认值 | 行为 |
| --- | --- | --- |
| `KUBERNETES_POD_DISCOVERY_REFRESH_INTERVAL_SECONDS` | `5` | 请求到达时，若距上次刷新超过该间隔，则刷新缓存的 Pod IP。 |
| `KUBERNETES_POD_DISCOVERY_IDLE_EVICTION_SECONDS` | `300` | 某个服务的缓存 Pod 集闲置超过该时长后将其移除。 |

这些设置控制的是 LiteLLM 的 Pod 发现缓存；推理服务器自己控制其提示词缓存的生命周期。

瞬时的 DNS 失败会保留之前发现的 Pod IP。权威的空 DNS 应答会清空 Pod 集。如果没有可用的 Pod IP，LiteLLM 会让该请求继续使用配置的服务主机名。

## 入门

### 1. 通过 headless service 暴露推理 Pod

执行 Pod 发现的 LiteLLM 实例要与推理 Pod 运行在同一个 Kubernetes 集群中。它必须能解析服务主机名，并直接连接到每个 Pod 的服务端口。

对于 `gpu` 命名空间中已有的推理部署，创建一个 headless service。让 `selector` 匹配你 Pod 的标签，并使用推理服务器监听的端口：

```yaml
apiVersion: v1
kind: Service
metadata:
  name: my-vllm-headless
  namespace: gpu
spec:
  clusterIP: None
  selector:
    app: vllm
  ports:
    - name: http
      port: 8000
      targetPort: 8000
```

headless service 的 DNS 应答会给出就绪 Pod 的 IP。在 `api_base` 中使用 Pod 的服务端口：LiteLLM 会把主机名替换为 Pod IP，并保留 URL 的端口和路径。

### 2. 在 LiteLLM 中启用 Pod 发现

把模型加入你的代理配置。把 `your-served-model` 替换为你的推理服务器暴露的模型名，并在代理环境中设置 `VLLM_API_KEY`。

```yaml
model_list:
  - model_name: gpu-llama
    litellm_params:
      model: openai/your-served-model
      api_base: http://my-vllm-headless.gpu.svc.cluster.local:8000/v1
      api_key: os.environ/VLLM_API_KEY
      kubernetes_pod_discovery: true
```

也可以在管理界面的 **Add Model > Advanced Settings** 中启用 **Kubernetes pod discovery**。

### 3. 发送稳定的会话 ID

编码类 Agent 框架可以自动提供会话 ID。LiteLLM 能识别来自 Claude Code、Codex 和 OpenCode 的会话请求头。当这些稳定的会话 ID 到达代理时，你无需手动添加 `litellm_session_id`。

**示例：手动设置会话 ID**。本次对话的后续请求都复用 `conversation-123`。

```bash
curl http://localhost:4000/v1/chat/completions \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "gpu-llama",
    "litellm_session_id": "conversation-123",
    "messages": [
      {"role": "system", "content": "You are a helpful assistant."},
      {"role": "user", "content": "Help me plan a trip to Tokyo."}
    ]
  }'
```

**可识别的会话 ID 来源**。LiteLLM 会从以下请求体字段和 HTTP 请求头中读取会话 ID。

| 可识别来源 | 位置与行为 |
| --- | --- |
| `litellm_session_id` | 请求体顶层字段。在整个对话中复用同一个值；优先于 `metadata.session_id`。 |
| `metadata.session_id` | 请求体 metadata 中的会话 ID。 |
| `x-litellm-session-id` | 显式的 LiteLLM 会话请求头。 |
| `x-<vendor>-session-id` | 提供商请求头，例如 Claude Code 的 `x-claude-code-session-id`。取值必须至少包含 8 个字母、数字、连字符或下划线字符。 |
| `session-id`、`thread-id` | Codex 请求头；要求 `User-Agent` 为 Codex。同时支持旧版 `session_id` 和 `conversation_id` 请求头。取值格式与提供商会话请求头相同。 |
| `x-session-id`、`x-parent-session-id` | OpenCode 请求头；对子 Agent 而言父会话 ID 优先。取值格式与提供商会话请求头相同。 |
| `x-litellm-trace-id` | 仅在没有单独的可识别会话请求头或显式请求体会话 ID 时，才用于 Pod 亲和性。 |

## 多集群

当入口代理与 GPU Pod 分处不同集群时，采用两层架构。把 LiteLLM **A** 部署在 GPU 集群 A 内、LiteLLM **B** 部署在 GPU 集群 B 内，各自对自己的本地推理 Pod 启用 Pod 发现和会话亲和性。再运行一个顶层 LiteLLM **C**，以部署级会话亲和性把请求路由到 A 和 B。

<CrossClusterRoutingDiagram />

在 C 上把 A 和 B 注册为同一模型组下的两个部署，并在 C 的 `router_settings.optional_pre_call_checks` 中启用 `session_affinity`。C 通过 A 和 B 的代理端点访问它们；Pod DNS 和直连 Pod 的流量都留在各自 GPU 集群内部。

向 C 发送稳定的 `x-litellm-session-id` 请求头，并在 C 上启用 `general_settings.forward_client_headers_to_llm_api: true` 把它转发给 A 或 B。这种模式下不要再单独发 `x-litellm-trace-id`：C 的部署亲和性读取的是 `metadata.session_id`，而该追踪请求头会覆盖它。

在集群与 Pod 固定关系都有效时，会话会回到同一集群的同一 Pod，推理服务器因此能复用自己的前缀缓存。故障转移、固定关系过期或 Pod 被移除都会让会话迁移，需要重新预热缓存。如果 C 有多个副本，请配置[用于部署亲和性的共享 Redis](../routing.md#%E4%BC%9A%E8%AF%9D%E4%BA%B2%E5%92%8C%E7%B2%98%E6%80%A7%E4%BC%9A%E8%AF%9D)，让它们共享集群固定关系。
