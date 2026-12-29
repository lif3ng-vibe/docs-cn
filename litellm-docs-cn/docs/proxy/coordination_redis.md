---
title: 协调 Redis
sidebar_label: 协调 Redis
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# 协调 Redis

<SinceVersion v="1.93.0" />

代理用一个 Redis 实例在 pod 与 worker 之间共享状态。这就是**协调 Redis**（coordination Redis），它配置在 `general_settings.coordination_redis` 下，与 LLM 响应缓存相互独立。

所有需要跨副本保持一致的事项都跑在它上面：

- 跨 pod 的 **tpm/rpm 速率限制**，覆盖密钥、用户、团队和终端用户
- **并行请求上限**（`max_parallel_requests` 及其团队/密钥级别的对应项）
- 通过 Redis 事务缓冲区完成的**花费追踪**（`general_settings.use_redis_transaction_buffer`）
- **Pod 锁管理器**，由它选出唯一一个允许把花费更新落库的 pod
- **共享健康检查**（`general_settings.use_shared_health_check`）
- **虚拟密钥认证缓存**，通过 `litellm_settings.enable_redis_auth_cache` 显式开启，让 worker 和副本共享已缓存的密钥查询结果，而不是各自预热一份

没有它，每个 pod 都只在自己的进程内存里统计 Token、请求数和花费，于是限制为 100 RPM 的密钥实际上每个 pod 都能享受 100 RPM。

:::info

协调 Redis 与[响应缓存](./caching)相互独立。响应缓存只在 `litellm_settings.cache` / `cache_params` 下配置，它可以是语义缓存、一个 S3 存储桶，或者干脆没有，而协调功能照样运行在 Redis 上。

:::

## 快速上手

```yaml showLineNumbers title="config.yaml"
general_settings:
  coordination_redis:
    host: os.environ/REDIS_HOST
    port: os.environ/REDIS_PORT
    password: os.environ/REDIS_PASSWORD
```

每个值都支持 `os.environ/` 引用。也可以用连接 URL 代替 host/port/password：

```yaml showLineNumbers title="config.yaml"
general_settings:
  coordination_redis:
    url: os.environ/REDIS_URL
```

:::tip

生产环境请优先使用 `host`、`port` 和 `password`，而不是 `url`。两者的性能差异见 [Redis 与 Valkey 缓存](./caching_redis.md)页面。

:::

## 协调 Redis 的解析顺序

代理会选用以下来源中第一个能建立连接的：

1. 显式的 `general_settings.coordination_redis` 配置块
2. 响应缓存，当 `litellm_settings.cache_params.type` 为 `redis`（或 Redis Cluster）时；代理会借用它的客户端来做协调
3. `REDIS_*` 环境变量，用于构建独立客户端：`REDIS_HOST` / `REDIS_PORT` / `REDIS_PASSWORD`，或 `REDIS_URL`。`REDIS_CLUSTER_NODES` 构建集群客户端，`REDIS_SENTINEL_NODES` 构建由哨兵管理的客户端，因此环境变量能覆盖与配置块相同的拓扑。TLS 则来自 `REDIS_SSL` 及相关变量

如果三者都建立不了连接，协调功能会退回每个 pod 各自的内存状态，这只在单副本部署下才是正确的。

第 2、3 条意味着现有部署无需任何改动即可继续工作。第 3 条还补上了一个空档：以前配置了语义响应缓存、或完全没有响应缓存的代理，即便环境里设置了 `REDIS_HOST`，也没有协调 Redis 可用。

:::warning

`coordination_redis` 块里设置的 `host` 优先于环境里导出的 `REDIS_URL`。更早的版本会让环境里的 url 胜出，并静默丢弃显式的 host 和 port；因此，同时带有全局 `REDIS_URL` 与 `coordination_redis.host` 的部署，现在会连接到配置块中指定的主机。

:::

## TLS、集群与哨兵

<Tabs>

<TabItem value="tls" label="TLS">

```yaml showLineNumbers title="config.yaml"
general_settings:
  coordination_redis:
    host: os.environ/REDIS_HOST
    port: os.environ/REDIS_PORT
    password: os.environ/REDIS_PASSWORD
    ssl: true
```

</TabItem>

<TabItem value="cluster" label="Redis Cluster">

```yaml showLineNumbers title="config.yaml"
general_settings:
  coordination_redis:
    startup_nodes:
      - host: os.environ/REDIS_CLUSTER_NODE_1_HOST
        port: os.environ/REDIS_CLUSTER_NODE_1_PORT
      - host: os.environ/REDIS_CLUSTER_NODE_2_HOST
        port: os.environ/REDIS_CLUSTER_NODE_2_PORT
    password: os.environ/REDIS_PASSWORD
```

</TabItem>

<TabItem value="sentinel" label="Redis Sentinel">

```yaml showLineNumbers title="config.yaml"
general_settings:
  coordination_redis:
    sentinel_nodes:
      - ["os.environ/REDIS_SENTINEL_1_HOST", 26379]
      - ["os.environ/REDIS_SENTINEL_2_HOST", 26379]
    service_name: mymaster
    sentinel_password: os.environ/REDIS_SENTINEL_PASSWORD
```

</TabItem>

</Tabs>

## 与语义响应缓存共存

由于两者分开配置，语义响应缓存与普通的协调 Redis 可以并排运行。把它们各自指向哪个实例由你决定；语义缓存需要支持向量的 Redis，协调 Redis 则不需要。

```yaml showLineNumbers title="config.yaml"
general_settings:
  coordination_redis:
    host: os.environ/REDIS_HOST
    port: os.environ/REDIS_PORT
    password: os.environ/REDIS_PASSWORD

litellm_settings:
  cache: true
  cache_params:
    type: redis-semantic
    similarity_threshold: 0.8
    redis_semantic_cache_embedding_model: text-embedding-ada-002
```

## 协调 Redis 与路由器 Redis 的区别

`router_settings.redis_host` / `redis_port` / `redis_password` 配置的是**路由器（Router）**的 Redis，里面保存负载均衡状态：部署冷却、基于用量的路由计数器，以及模型级别的 rpm/tpm 追踪。

密钥、用户、团队和终端用户的速率限制，并行请求上限，花费，Pod 锁，共享健康检查，全都放在协调 Redis 上。当路由器没有自己的 Redis 时，代理会把协调 Redis 挂给它，因此对大多数部署而言，一个 `coordination_redis` 块就够了。只有在这种情形下才会发生挂载：只要显式设置了 `router_settings.redis_host`，路由器状态就始终用它；如果你想把路由状态放到另一个实例上，就设置它。

## 在管理界面中配置

进入管理界面（Admin UI）的 **Caching** 页面，打开 **Coordination Redis** 标签页。填好连接信息，用 **Test Connection** 确认代理能连到该实例，然后点 **Save Changes**。设置会持久化到数据库，并在代理下次重启时生效；因此，即便配置文件里没有配置块、环境里也没有 `REDIS_*` 变量，也完全可以只通过界面把代理指向一个 Redis。

同样的设置也可以通过 API 完成：`GET` 和 `POST /coordination_redis/settings`，连接检测则用 `POST /coordination_redis/settings/test`。

## 从 `cache: true` 加 `supported_call_types: []` 迁移

旧指南的做法是先启用响应缓存，再把所有调用类型的缓存都关掉：

```yaml showLineNumbers title="config.yaml"
litellm_settings:
  cache: true
  cache_params:
    type: redis
    supported_call_types: [] # Optional: Set cache for proxy, but not on the actual llm api call
```

这种写法的目的只是让代理拿到一个 Redis 客户端，响应缓存随后立即被关掉。请改用 `coordination_redis` 块：它表达的就是字面含义，同时把 `litellm_settings.cache` 留给真正的响应缓存。

```yaml showLineNumbers title="config.yaml"
general_settings:
  coordination_redis:
    host: os.environ/REDIS_HOST
    port: os.environ/REDIS_PORT
    password: os.environ/REDIS_PASSWORD
```

旧写法仍然有效，保留原样也不会出问题。
