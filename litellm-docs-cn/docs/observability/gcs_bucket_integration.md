---
title: "LiteLLM 的 Google Cloud Storage（GCS）日志记录"
sidebar_label: "Google Cloud Storage"
description: "通过 gcs_bucket 回调把 LiteLLM AI 网关的请求日志写入 Google Cloud Storage（GCS）存储桶——这是一项企业版功能，写入标准日志负载。"
---

import Image from '@theme/IdealImage';

# Google Cloud Storage

将 LLM 日志记录到 [Google Cloud Storage 存储桶](https://cloud.google.com/storage?hl=en)

<EnterpriseFeature />

### 用法

1. 在 LiteLLM Config.yaml 中添加 `gcs_bucket`
```yaml
model_list:
- litellm_params:
    api_base: https://openai-function-calling-workers.tasslexyz.workers.dev/
    api_key: my-fake-key
    model: openai/my-fake-model
  model_name: fake-openai-endpoint

litellm_settings:
  callbacks: ["gcs_bucket"] # 👈 KEY CHANGE # 👈 KEY CHANGE
```

2. 设置所需的环境变量

```shell
GCS_BUCKET_NAME="<your-gcs-bucket-name>"
GCS_PATH_SERVICE_ACCOUNT="/Users/ishaanjaffer/Downloads/adroit-crow-413218-a956eef1a2a8.json" # Add path to service account.json
```

3. 启动代理服务器

```
litellm --config /path/to/config.yaml
```

4. 测试一下！

```bash
curl --location 'http://0.0.0.0:4000/chat/completions' \
--header 'Content-Type: application/json' \
--data ' {
      "model": "fake-openai-endpoint",
      "messages": [
        {
          "role": "user",
          "content": "what llm are you"
        }
      ],
    }
'
```


## GCS 存储桶上的预期日志

<Image img={require('../../img/gcs_bucket.png')} />

### 记录到 GCS 存储桶的字段

[**标准日志对象会被记录到 GCS 存储桶**](../proxy/logging)


## 从 Google Cloud Console 获取 `service_account.json`

1. 打开 [Google Cloud Console](https://console.cloud.google.com/)
2. 搜索 IAM & Admin
3. 点击 Service Accounts
4. 选择一个服务账号
5. 点击 Keys -> Add Key -> Create New Key -> JSON
6. 保存该 JSON 文件，并把路径填入 `GCS_PATH_SERVICE_ACCOUNT`

## 支持与交流

- [预约演示 👋](https://calendly.com/d/4mp-gd3-k5k/berriai-1-1-onboarding-litellm-hosted-version)
- [社区 Discord 💭](https://discord.gg/wuPM9dRgDw)
- 我们的邮箱 ✉️ ishaan@berri.ai / krrish@berri.ai
