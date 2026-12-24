---
title: "应用"
description: "在自托管 n8n 实例上配置 n8n 应用的环境变量，包括应用域名、速率限制、构建和存储。"
---


在自托管 n8n 实例上配置 n8n 应用的环境变量，包括应用域名、速率限制、构建和存储。

这些环境变量用于在自托管实例上配置 n8n 应用。应用的搭建方法（包括 DNS、TLS 和反向代理）请参阅[设置应用](/deploy/host-n8n/configure-n8n/set-up-apps/)。

:::note
**功能可用性**

应用从 n8n 3.7.0 起可用。
:::

:::note
**Preview 状态**

应用处于 Preview 阶段，未来版本中可能变化。请不要在生产环境中依赖它。Preview 的含义请参阅[了解功能可用性](/administer/understand-feature-availability/#feature-maturity-preview-ga-deprecated-and-removed)。
:::

"在每个 main 实例中"生效的限额在 multi-main 部署中按每个 main 实例分别计算。例如，在有两个 main 实例时，按默认的 `N8N_APPS_API_MAX_CONCURRENT_RUNS`，整个实例最多可同时运行 40 个应用工作流。

## 搭建

| Variable              | Type   | Default | Description                                                                                                                                                                                                    |
| --------------------- | ------ | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `N8N_ENABLED_MODULES` | String | -       | 必须包含 `apps` 才能启用应用。`apps` 模块默认关闭。                                                                                                                                      |
| `N8N_APPS_BASE_URL`   | String | -       | 应用子域名的父级 URL，例如 `https://apps.example.net`。需包含协议（scheme）和可选端口。`apps` 模块开启时必填。必须与 n8n 编辑器和 Webhook 的主机名分开。 |

## 速率限制

| Variable                    | Type   | Default | Description                                                                                                                                                                                                             |
| --------------------------- | ------ | ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `N8N_APPS_SERVE_RATE_LIMIT` | Number | `1200`  | 在每个 main 实例中，单个客户端地址每分钟访问应用页面和资源的最大请求数，跨所有应用合计。设为 `0` 表示关闭该限制。                                                                |
| `N8N_APPS_API_RATE_LIMIT`   | Number | `120`   | 在每个 main 实例中，单个客户端地址每分钟对每条路由的最大应用请求数。应用请求会读写数据表、运行工作流并向智能体发送消息。设为 `0` 表示关闭该限制。 |
| `N8N_APPS_AUTH_RATE_LIMIT`  | Number | `60`    | 在每个 main 实例中，单个客户端地址每分钟对每条登录路由的最大应用登录请求数。编辑器中的应用预览也通过这些路由登录。设为 `0` 表示关闭该限制。        |

## 工作流运行与智能体

| Variable                                          | Type   | Default | Description                                                                                                                                                                                                                                                       |
| ------------------------------------------------- | ------ | ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `N8N_APPS_API_MAX_CONCURRENT_RUNS`                | Number | `20`    | 在每个 main 实例中，应用启动且同时运行的工作流运行数上限。一次运行会持续计数直到结束，即使应用已停止等待它。超出该限制的请求会收到"请求过多"错误。设为 `0` 表示关闭该限制。 |
| `N8N_APPS_API_RUN_WAIT_MS`                        | Number | `60000` | 应用等待工作流运行结束的最长时间（毫秒）。超过该时间后，应用会拿到执行 ID 并稍后再检查运行结果。                                                                                                                  |
| `N8N_APPS_AGENT_MAX_CONCURRENT_TURNS`             | Number | `20`    | 在每个 main 实例中，跨所有应用和访问者同时进行中的智能体回复上限。超出该限制的请求会收到"请求过多"错误。设为 `0` 表示关闭该限制。                                                             |
| `N8N_APPS_AGENT_MAX_CONCURRENT_TURNS_PER_VISITOR` | Number | `2`     | 在每个 main 实例中，同一个人在同一个应用内同时进行中的智能体回复上限。设为 `0` 表示关闭该限制。                                                                                                                            |
| `N8N_APPS_AGENT_TURNS_PER_VISITOR_PER_HOUR`       | Number | `100`   | 在每个 main 实例中，同一个人每小时在同一个应用内可发送的智能体消息上限。新消息和对智能体提问的回答各算一条消息。设为 `0` 表示关闭该限制。                                                     |

## 构建

| Variable                          | Type   | Default  | Description                                                                                                                          |
| --------------------------------- | ------ | -------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| `N8N_APPS_BUILD_TIMEOUT_MS`       | Number | `600000` | 单次应用构建尝试的最长时间（毫秒）。应用安装依赖或编译耗时较长时可调大。 |
| `N8N_APPS_BUILD_START_TIMEOUT_MS` | Number | `60000`  | 应用版本等待开始构建的最长时间（毫秒），超时后 n8n 会把构建标记为失败。                         |
| `N8N_APPS_MAX_BUILD_ATTEMPTS`     | Number | `3`      | 每次构建的最大尝试次数（含首次）。n8n 会在此限制内重试临时的沙箱和存储故障。          |
| `N8N_APPS_MAX_BUILD_LOG_BYTES`    | Number | `32768`  | 构建出错时 n8n 随错误返回的构建输出的最大字节数。                                                                   |

## 存储与版本

| Variable                                    | Type   | Default      | Description                                                                                                                                    |
| ------------------------------------------- | ------ | ------------ | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `N8N_APPS_MAX_STORAGE_BYTES`                | Number | `1073741824` | 整个实例中应用文件的存储上限（字节）（1 GB）。上传中的文件和等待删除的文件也计入该限制。 |
| `N8N_APPS_MAX_VERSIONS_PER_APP`             | Number | `20`         | n8n 为每个应用保留的版本数上限。仍在使用中的版本（例如已发布版本）n8n 也会保留。                                  |
| `N8N_APPS_MAX_BUNDLES_PER_APP`              | Number | `5`          | n8n 为每个应用保留的已构建 bundle 数上限。仍在使用中的 bundle n8n 也会保留。                                                             |
| `N8N_APPS_MAX_ARTIFACT_SIZE_BYTES`          | Number | `20971520`   | 单个应用源码快照或已构建 bundle 的压缩大小上限（字节）（20 MB）。                                                           |
| `N8N_APPS_MAX_ARTIFACT_UNPACKED_SIZE_BYTES` | Number | `209715200`  | 单个应用源码快照或已构建 bundle 的未压缩大小上限（字节）（200 MB）。                                                        |
| `N8N_APPS_MAX_ARTIFACT_ENTRIES`             | Number | `20000`      | 单个应用源码快照或已构建 bundle 中文件和文件夹的数量上限。                                                                          |
| `N8N_APPS_BUNDLE_CACHE_MAX_BYTES`           | Number | `67108864`   | 在每个 main 实例中，用于缓存已构建应用的内存上限（字节）（64 MB）。超出大小的应用 n8n 会直接提供而不做缓存。                    |

n8n 把应用文件与执行数据存放在同一位置，由 `N8N_EXECUTION_DATA_STORAGE_MODE` 设置。请参阅[外部数据存储](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/external-data-storage/)。

## 相关资源

* [环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/)
* [设置应用](/deploy/host-n8n/configure-n8n/set-up-apps/)
