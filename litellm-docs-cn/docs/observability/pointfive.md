---
title: "LiteLLM AI 网关的 PointFive 成本日志"
sidebar_label: "PointFive"
description: "通过预签名批量上传，把 LiteLLM AI 网关的请求日志发送到 PointFive 做 AI 成本与用量分析，含 UI 配置与脱敏。"
---

# PointFive

LiteLLM 可以把代理请求日志发送到 [PointFive](https://www.pointfive.co)，用于 AI 成本与用量分析。日志会先被缓冲，再通过 PointFive API 为每批签发的预签名 URL 上传，因此代理自身不持有任何云凭据，无论部署在哪里都无需改动即可运行。

## 概览

| 属性 | 说明 |
|----------|---------|
| 回调名称 | `pointfive` |
| 目的地 | PointFive，通过每批签发的预签名上传 URL |
| 数据格式 | gzip 压缩的 NDJSON，每条请求一行 |
| 上传触发条件 | 每隔 `flush_interval` 秒，或一旦队列中攒够 `batch_size` 条记录 |
| 认证 | PointFive API 密钥 |

## 前置要求

你需要一个 PointFive 账户和一个 API 密钥。请在 PointFive 应用中添加 LiteLLM 集成；它签发的密钥就是这个回调用来申请上传 URL 的凭据。

## 配置

### 环境变量

| 变量 | 是否必填 | 说明 |
|----------|----------|-------------|
| `POINTFIVE_API_KEY` | 是 | PointFive API 密钥 |
| `POINTFIVE_API_URL` | 否 | PointFive API 端点；默认为 `https://api.pointfive.co/api/v1/ingestion` |

### 代理配置

```yaml
model_list:
  - model_name: {{openai_small}}
    litellm_params:
      model: openai/{{openai_small}}
      api_key: os.environ/OPENAI_API_KEY

litellm_settings:
  callbacks: ["pointfive"]
```

```bash
export POINTFIVE_API_KEY="<your-api-key>"
litellm --config /path/to/config.yaml
```

### 在管理界面中配置

你也可以不从 `config.yaml`，而是从管理界面启用该回调。打开 `Settings`，再打开 `Logging & Alerts`，添加 `PointFive` 并粘贴你的 API 密钥。URL 字段留空即使用默认端点。`Test` 会询问 PointFive 是否接受该密钥，不接受时会给出原因；该功能仅代理管理员可用。如何进入这些页面的说明见[管理界面文档](https://docs.litellm.ai/docs/proxy/ui)。

## 调整批量上传

所有配置项都是可选的，可以在 `pointfive_params` 下设置。密钥可以用 `os.environ/` 引用。

```yaml
litellm_settings:
  callbacks: ["pointfive"]
  pointfive_params:
    api_key: os.environ/POINTFIVE_API_KEY
    api_url: https://api.pointfive.co/api/v1/ingestion
    batch_size: 1000
    flush_interval: 300
    max_batch_bytes: 8388608
    max_upload_retries: 3
```

| 配置项 | 默认值 | 说明 |
|---------|---------|-------------|
| `api_key` | 未设置 | 回退到 `POINTFIVE_API_KEY`。没有密钥时回调会拒绝启动 |
| `api_url` | `https://api.pointfive.co/api/v1/ingestion` | 回退到 `POINTFIVE_API_URL` |
| `batch_size` | `1000` | 触发提前刷盘（在间隔到期之前）所需的队列记录数 |
| `flush_interval` | `300` | 两次刷盘之间的秒数 |
| `max_batch_bytes` | `8388608` | 每个上传对象的未压缩大小上限。超过该上限的刷盘会拆分成多个对象 |
| `max_upload_retries` | `3` | 每个对象的重试次数，重试之间采用指数退避 |

默认值用新鲜度换取更少但更大的上传，因为每次刷盘至少会产生一个对象。

### 抹除提示词与响应

设置 `turn_off_message_logging` 可以让上传内容中不包含提示词与响应，对失败的请求同样生效。模型、Token 计数、延迟与花费等元数据仍会发送。

```yaml
litellm_settings:
  callbacks: ["pointfive"]
  pointfive_params:
    turn_off_message_logging: true
```

## 工作原理

每次刷盘会把队列中的记录序列化为 NDJSON，按不超过 `max_batch_bytes` 拆分成多个对象，在事件循环之外对每个对象做 gzip 压缩，然后向 PointFive API 申请一个与字节数完全一致的上传 URL 再进行 PUT。每次重试都会申请一个新的 URL，因此过期或已被消费的 URL 绝不会被复用；对象键由 PointFive 决定，所以代理永远不必自己选择数据落在哪里。

上传 URL 来自 PointFive API，因此代理在连接之前会像对待其他外部提供的目的地一样进行校验：解析到私有、回环或链路本地地址的主机会被拒绝，重定向永远不会被跟随。该校验遵循 `litellm_settings` 中的 `user_url_validation` 与 `user_url_allowed_hosts`（见 [config settings](../proxy/config_settings.md)）。

投递语义是至少一次（at-least-once）。值得重试的失败会让这一批继续留在队列里等待下次刷盘，这可能重复发送一个已经落地的对象；而服务器注定会再次拒绝的请求会被丢弃该对象，而不是阻塞排在后面的所有记录。当一次刷盘发现队列为空时，回调会报告自己仍然存活，因此空闲的代理与停止发送的代理是可区分的。

## 验证

用 `LITELLM_LOG=DEBUG` 启动代理并发送一个请求。每次上传都会记录压缩后的大小与落地的对象键：

```log
pointfive: uploaded 5182 gzipped bytes to <object-key>
```

失败会以 warning 或 error 级别记录在同一个 `pointfive:` 前缀下，包括这一批是被保留等待下次刷盘还是被丢弃。

代理管理员还可以让代理直接检查这条连接：

```bash
curl -H "Authorization: Bearer $LITELLM_MASTER_KEY" \
  "http://localhost:4000/health/services?service=pointfive"
```

```json
{"status": "healthy", "message": "PointFive is healthy"}
```

## 相关链接

- [PointFive](https://www.pointfive.co)
- [代理日志指南](https://docs.litellm.ai/docs/proxy/logging)
