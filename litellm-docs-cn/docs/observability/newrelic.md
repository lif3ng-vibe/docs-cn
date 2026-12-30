---
title: "New Relic 监控 LiteLLM AI 网关"
sidebar_label: "New Relic"
description: "通过 newrelic 回调与 Python Agent 把 LiteLLM AI 网关的 LLM 事件发送到 New Relic，在 OTel v2 上支持消息脱敏与按团队路由。"
---

import Image from '@theme/IdealImage';

# New Relic

## 前置要求
要把 LiteLLM 与 New Relic 一起使用，你需要一个 New Relic 账户和 [license key](https://docs.newrelic.com/docs/apis/intro-apis/new-relic-api-keys/)。如果你还没有 New Relic 账户，可以创建一个[免费层账户](https://newrelic.com/pricing/free-tier)。

本页介绍在代理模式下把 New Relic 与 LiteLLM 一起使用。你也可以在 LiteLLM SDK 中配合 New Relic 使用：只需在应用里引入 New Relic Python Agent。详情请参考 New Relic AI Monitoring [文档](https://docs.newrelic.com/docs/ai-monitoring/intro-to-ai-monitoring/)。

## 配置

### 启用 New Relic LiteLLM 回调

New Relic LiteLLM 扩展以回调形式实现。启用回调的常见方式是通过 `config.yaml` 文件。通过 `config.yaml` 配置时，`callbacks` 列表可以包含多个值；只要列表中包含 `newrelic`，New Relic LiteLLM 回调就会被调用。下面的示例会在 LiteLLM 中启用 New Relic 回调。

```yaml
litellm_settings:
  callbacks: ["newrelic"]
```

你也可以通过 LiteLLM 管理界面来配置回调。如果采用这种方式，请参见 [LiteLLM 管理界面文档](https://docs.litellm.ai/docs/proxy/ui)进入管理界面，并在 `Settings` 部分加入 New Relic 回调。

### 必需的环境变量

[New Relic Python Agent](https://docs.newrelic.com/docs/apm/agents/python-agent/getting-started/introduction-new-relic-python/) 需要经过配置才能向 New Relic 上报遥测数据。它支持通过配置文件与环境变量两种方式定义[配置](https://docs.newrelic.com/docs/apm/agents/python-agent/configuration/python-agent-configuration/)。在 LiteLLM 中推荐使用环境变量，但两种方式都可以。

`NEW_RELIC_APP_NAME` 环境变量的值是你在 New Relic UI 中希望 LiteLLM 服务器显示的名称。`NEW_RELIC_LICENSE_KEY` 环境变量的值是你希望遥测数据上报到的那个 New Relic 账户的 license key。

```shell
NEW_RELIC_APP_NAME=<app name>
NEW_RELIC_LICENSE_KEY=<license key>
```

## 用 New Relic Python Agent 运行 LiteLLM

[New Relic Python Agent](https://docs.newrelic.com/docs/apm/agents/python-agent/getting-started/introduction-new-relic-python/) 在应用内部使用，用于向 New Relic 上报[应用性能监控（APM）](https://docs.newrelic.com/docs/apm/new-relic-apm/getting-started/introduction-apm/)遥测数据。按照下面的步骤操作，New Relic 客户就能同时收到 LiteLLM 的 APM 遥测数据，以及来自 LiteLLM 服务器的 [AI Monitoring](https://docs.newrelic.com/docs/ai-monitoring/intro-to-ai-monitoring/) 中的 LLM 消息。

### 构建内置 New Relic 的容器（推荐）

官方 LiteLLM 容器包含 New Relic 回调，但不包含 New Relic Python Agent。加入该 Agent 最简单的方式，是创建一个新的容器镜像，把这个 Agent 叠加到现有的 LiteLLM 镜像之上。这样你就可以指定用作基础镜像的官方 LiteLLM 镜像版本。

要构建一个内置 New Relic Python Agent 的 LiteLLM 容器，你可以使用下面的 `Dockerfile` 与 `entrypoint.sh` 文件。这一流程会以官方 LiteLLM 容器作为基础镜像，安装 New Relic Python Agent，并添加新的 entrypoint。得到的容器会运行 LiteLLM，并由 New Relic Python Agent 向 New Relic 上报 APM 遥测数据。启用回调并设置好上述环境变量后，你还会把 LLM 消息上报给 New Relic。

要构建镜像，请把 `Dockerfile` 与 `entrypoint.sh` 文件复制到一个目录。然后在该目录下，用 CLI 执行以下命令来构建镜像。

```shell
docker build -f Dockerfile -t litellm-newrelic:local .
```

如果你想指定用作基础镜像的 LiteLLM 镜像版本，可以像下面的命令那样传入 `--build-arg BASE_IMAGE=…` 和/或 `--build-arg BASE_TAG=…` 来指向不同的基础镜像或标签。

```shell
BASE_TAG=v1.89.4
docker build \
  --build-arg BASE_IMAGE=docker.litellm.ai/berriai/litellm \
  --build-arg BASE_TAG=${BASE_TAG} \
  -f Dockerfile \
  -t litellm-newrelic:${BASE_TAG} \
  .
```

输出镜像的 docker 名称可以按你的镜像命名规范随意取。你多半还会想把构建出的 docker 镜像推送到你选定的容器仓库。

#### `Dockerfile`

Dockerfile 定义了叠加在官方 LiteLLM 容器之上的层。实际构建镜像时，你应当通过设置 `BASE_TAG` 来选择想用的版本。这个 Dockerfile 会安装 New Relic Python Agent，然后添加一个新的 entrypoint，用 New Relic Python Agent 运行 LiteLLM。

```dockerfile
ARG BASE_IMAGE=docker.litellm.ai/berriai/litellm
ARG BASE_TAG=latest
FROM ${BASE_IMAGE}:${BASE_TAG}

USER root

# Install New Relic agent (ensurepip bootstraps pip in case base image venv omits it)
RUN python -m ensurepip && python -m pip install --no-cache-dir 'newrelic>=12.1.0,<13'

# Copy the New Relic entrypoint
COPY entrypoint.sh /app/docker/newrelic/entrypoint.sh
RUN chmod +x /app/docker/newrelic/entrypoint.sh

# Override entrypoint to always use newrelic-admin
ENTRYPOINT ["/app/docker/newrelic/entrypoint.sh"]

LABEL org.opencontainers.image.description="LiteLLM with New Relic APM and AI monitoring"
```

#### `entrypoint.sh`

这个 `entrypoint.sh` 会替代 LiteLLM 默认的 `docker/prod_entrypoint.sh`，并运行由 New Relic Python Agent 包裹的 `litellm` 进程。

```sh
#!/bin/sh
exec newrelic-admin run-program litellm "$@"
```

### 从 LiteLLM 源码运行

LiteLLM 源码使用 `uv` 管理依赖。要运行 LiteLLM 的 New Relic 集成，请先在本地安装 New Relic Python Agent。最简单的方式是用 `uv` 安装。

```shell
make install-proxy-dev
uv pip install 'newrelic>=12.1.0,<13'
```

然后你就可以用以下命令，从源码在本地配合 New Relic Python Agent 运行 `litellm`。你可以在命令末尾追加任何需要的额外选项，例如 `--config config.yaml` 或 `--debug`。

```shell
uv run newrelic-admin run-program litellm
```

### 验证

#### LiteLLM 容器日志

New Relic 回调初始化时，会写一条 INFO 日志，确认初始化完成以及是否启用了 LLM 内容记录。如果看不到 INFO 日志，请设置 `LITELLM_LOG=INFO` 环境变量来开启。请留意形如下面的消息：

```log
New Relic AI Monitoring initialized for app: {app-name}, content recording: {True / False}
```

#### New Relic AI Monitoring

可以用 [New Relic AI Monitoring](https://docs.newrelic.com/docs/ai-monitoring/intro-to-ai-monitoring/) 来验证 LLM 元数据和/或内容是否已被接收。在 LiteLLM 返回请求后不久，你应该就能在 `AI Responses` 视图的 `Responses` 表中看到这些 LLM 请求。如果启用了 LLM 内容记录，LLM 请求/响应消息会出现在 `Responses` 表中。选中表中的一行即可查看该 LLM 请求的更多细节。追踪细节可能需要 2-3 分钟才会出现。

## 高级配置选项

### 关闭向 New Relic 发送 LLM 消息

你可以用以下任意一种方式关闭向 New Relic 发送 LLM 消息。

`config.yaml` 文件可以设置一个开关来禁止向 New Relic 发送 LLM 消息。由于你可能希望 LLM 消息发送到别处（日志）而不是 New Relic，这里提供了一个 New Relic 专属的配置项。在 `config.yaml` 中加入以下内容，即可阻止 LLM 消息发送给 New Relic。

```yaml
litellm_settings:
  callbacks: ["newrelic"]
  newrelic_params:
    turn_off_message_logging: true
```

New Relic 回调还会读取一个用于关闭内容记录的环境变量。该环境变量默认为 `true`。把它设为 `false` 即可关闭内容消息记录。

```shell
NEW_RELIC_AI_MONITORING_RECORD_CONTENT_ENABLED=false
```

如果你在用 LiteLLM 管理界面添加 New Relic 回调，表单里有一个接受布尔值的选项。该布尔值遵循与环境变量相同的规则（`true` 或留空表示记录 LLM 消息，`false` 表示关闭内容消息记录）。

### New Relic Agent 配置

New Relic Python Agent 支持[多种方式](https://docs.newrelic.com/docs/apm/agents/python-agent/configuration/python-agent-configuration/)接收配置。如前所示，环境变量可用于设置 Agent 中的各种可选配置。

也可以用 Agent 配置文件代替环境变量。如果你更想用配置文件，需要确保配置文件可被访问，并设置以下环境变量指向你的配置文件。

```shell
NEW_RELIC_CONFIG_FILE=</path/to/newrelic/configuration_file>
```

### 推荐的配置覆盖项

New Relic LiteLLM 扩展会向 New Relic 发送遥测数据，使消息出现在 New Relic AI Monitoring 功能中。使用该功能时，推荐进行以下配置。这些配置可以通过环境变量或配置文件设置。

```shell
NEW_RELIC_CUSTOM_INSIGHTS_EVENTS_MAX_ATTRIBUTE_VALUE=4095
NEW_RELIC_CUSTOM_INSIGHTS_EVENTS_MAX_SAMPLES_STORED=100000
```


## 按团队路由（OTel v2）

每个 LiteLLM 团队都可以把它的追踪与成本指标发送到自己的 New Relic 账户，使用该团队自己的摄取 license key。未配置密钥的团队发出的请求不会向 New Relic 导出任何东西。

需要代理以下列方式运行：

```shell
LITELLM_OTEL_V2=true
```

配置团队回调（代理管理员或组织管理员）：

```shell
curl -X POST 'http://localhost:4000/team/{team_id}/callback' \
  -H 'Authorization: Bearer <master-or-admin-key>' \
  -H 'Content-Type: application/json' \
  -d '{
    "callback_name": "newrelic",
    "callback_type": "success",
    "callback_vars": {
      "newrelic_api_key": "<team ingest license key, 40 chars ending NRAL>",
      "newrelic_region": "us"
    }
  }'
```

`newrelic_region` 接受 `us` 或 `eu`，并为追踪（OTLP）与成本指标（Metric API）选择数据中心。密钥会加密存储，回读时以掩码显示。请求体无法提供 `newrelic_api_key` 或 `newrelic_region`；只有管理员配置的团队或密钥回调设置才会被采纳。

追踪以 OTLP `gen_ai.*` span 的形式到达，带有 `litellm.team.id`、`litellm.team.alias` 与 `litellm.cost.*` 属性。成本指标以 `litellm.requests`、`litellm.cost.usd`、`litellm.tokens.*` 计数以及一个 `litellm.request.duration_ms` summary 的形式到达，并按 `team_id`、`team_alias`、`model_group`、`model`、`custom_llm_provider` 与 `status` 分面。

团队预算以两个按 `team_id` 与 `team_alias` 分面的 gauge 到达：`litellm.team.max_budget` 是团队配置的 `max_budget`，`litellm.team.remaining_budget` 是 `max_budget` 减去团队花费（含产生该数值的那次请求）。没有 `max_budget` 的团队两个 gauge 都不会发送。可在 NRQL 中用 `SELECT latest(litellm.team.remaining_budget) FROM Metric FACET team_alias` 查询。

针对没有团队凭据的流量，还可以配置运维级的回退：

```shell
NEW_RELIC_LICENSE_KEY=<operator ingest key>
NEW_RELIC_REGION=us
```

在 `LITELLM_OTEL_V2=true` 时，`newrelic` 回调改为通过 OTLP 导出，而不是加载 Python Agent；`NEW_RELIC_AI_MONITORING_RECORD_CONTENT_ENABLED=false` 在 OTLP 路径上仍然会关闭消息内容捕获。注意 OTLP 路径为分布式追踪、仪表板、NRQL 与告警提供数据，但不会填充 New Relic AI Monitoring 的产品 UI。

## 支持

有关这个集成的支持，请联系 [New Relic 支持](https://docs.newrelic.com/docs/new-relic-solutions/solve-common-issues/find-help-get-support/)。
