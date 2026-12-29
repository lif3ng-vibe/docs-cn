---
title: "LiteLLM 上的 Nace 文档解析（OCR）"
sidebar_label: "Nace OCR"
description: "通过 LiteLLM Python SDK 或 AI 网关的 /ocr 端点，用 Nace NDI 把 PDF、图像与 Office 文件解析成逐页 markdown。"
---

# Nace OCR

<SinceVersion v="1.113.0" />

## 概览

| 属性 | 详情 |
|-------|-------|
| 描述 | Nace NDI Parse 把 PDF、图像与 Office 文件解析成逐页 markdown |
| LiteLLM 上的提供商路由 | `nace/` |
| 支持的操作 | `/ocr` |
| 提供商文档链接 | [Nace Parse ↗](https://console.nace.ai/docs/perception/parse) |

Nace NDI Parse 把每个文档作为一个异步 Nace 任务运行。在 Nace 的页标记允许时，LiteLLM 会把结果按页拆分，`pages` 中每页一条，详见[页与页范围](#页与页范围)。

## 模型与价格

| 模型 | 解析模式 | 每页价格 |
|-------|------------|----------------|
| `nace/parse-low` | `low` | $0.0035 |
| `nace/parse-medium` | `medium` | $0.005 |
| `nace/parse-high` | `high` | $0.007 |

模型后缀决定 Nace 的解析模式。其他 `nace/parse-*` 名称会在请求到达 Nace 之前返回 400。

## 认证

设置 `NACE_API_KEY`，或在 `litellm.ocr()` 中传入 `api_key`。API base 默认为 `https://console.nace.ai`；设置 `NACE_API_BASE` 或 `NACE_BASE_URL` 可使用其他部署。

## 快速上手

### LiteLLM SDK

```python showLineNumbers title="SDK Usage"
import os

import litellm

os.environ["NACE_API_KEY"] = "nace_sk_..."

response = litellm.ocr(
    model="nace/parse-low",
    document={
        "type": "document_url",
        "document_url": "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf",
    },
)

for page in response.pages:
    print(page.index, page.markdown)
print(response.usage_info.pages_processed)
```

### LiteLLM 代理

```yaml showLineNumbers title="config.yaml"
model_list:
  - model_name: nace-parse-low
    litellm_params:
      model: nace/parse-low
      api_key: os.environ/NACE_API_KEY
    model_info:
      mode: ocr
```

用 `litellm --config config.yaml` 启动代理，然后把公开文档链接作为 JSON 发送：

```bash showLineNumbers title="cURL with a link"
curl http://localhost:4000/v1/ocr \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "nace-parse-low",
    "document": {
      "type": "document_url",
      "document_url": "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf"
    }
  }'
```

以 multipart 表单数据发送本地文件：

```bash showLineNumbers title="cURL with a file"
curl http://localhost:4000/v1/ocr \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -F "model=nace-parse-low" \
  -F "file=@invoice.pdf"
```

## 文档

文件名以 Nace 可读扩展名（如 `.pdf`、`.docx`、`.xlsx` 或 `.png`）结尾的公开 `https` 链接会以链接形式发给 Nace。链接若不带扩展名，可在 `document_name` 中补上文件名。其余输入（包括 data URI 和本地文件）都由 LiteLLM 上传，并在调用结束后删除上传文件。图像使用 `image_url` 文档类型，取图像 URL 或 `data:image/...` URI。本地文件使用 [OCR 页](../ocr#使用本地文件)介绍的通用 `file` 文档类型。

## 选项

| 选项 | 说明 |
|--------|-------------|
| `pages` | 要解析的页索引，从零开始。LiteLLM 会以从一开始的 `page_ranges` 发给 Nace。 |
| `page_ranges` | 从一开始的闭区间范围，例如 `[{"start": 1, "end": 3}]`。不可与 `pages` 同时使用。 |
| `output` | Nace 的输出设置，如 `formats` 与 `table_format`。LiteLLM 始终请求带页标记的 markdown。 |
| `password` | 受保护文档的密码。请在顶层传入，因为 LiteLLM 拒绝 `extra_body` 中的该参数。日志回调收到的密码会被打码。 |
| `figures`、`diagrams`、`ocr`、`spreadsheet`、`chunking`、`quality`、`name`、`project_id` | Nace Parse 选项，原样透传。 |

解析模式由模型名决定，解析源由文档决定，因此 `extra_body` 里的 `parse_mode`、`parser`、`source` 和 `corpus_sources` 会返回 400，LiteLLM 在顶层也会忽略它们。`output` 请放在顶层传入，不要放进 `extra_body`。`include_image_base64` 与 `output.include_images` 为真时返回 400，因为 Nace 只以链接形式返回图像，这些链接需要 Nace API 密钥且随任务一起删除。在 SDK 中设置 `litellm.drop_params = True`，或在代理配置的 `litellm_settings` 下设置 `drop_params: true`，即可丢弃它们并无图像地解析文档。

## 页与页范围

`pages` 接收从零开始的索引。LiteLLM 会排序去重、合并连续页，并把从一开始的闭区间 `page_ranges` 发给 Nace。`page_ranges` 直接接收这类范围，因此 `pages=[0, 1]` 与 `page_ranges=[{"start": 1, "end": 2}]` 选中的页相同。

当结果能按 Nace 的 `--- Page N ---` 标记拆分时，返回的页保持文档原本的页码。对一个三页 PDF，`pages=[0, 2]` 返回索引 0 和 2 两页，`usage_info.pages_processed` 为 2。当标记无法干净拆分时，即使选择了页范围，整个结果也会作为索引 0 的单页返回；没有 markdown 也没有块的结果则返回空的 `pages` 列表。

## 成本追踪

LiteLLM 按 `usage_info.pages_processed` 乘以模型的每页价格计费，因此一次六页的 `nace/parse-low` 调用花费 0.021 美元。代理会在 `x-litellm-response-cost` 响应头中报告该金额。

在代理请求上发送 `x-req-format: native`，响应体将返回 Nace 任务本身而不是 LiteLLM 的 OCR 结构。在 SDK 中传 `req_format="native"`，并用 `response.get_provider_native_response()` 读取任务，其中的 `cost.total_usd` 是 Nace 记录的费用。

## 限制

一次解析就是一个异步 Nace 任务。创建调用最多等待 60 秒（若请求超时更短则取一半），之后 LiteLLM 最多轮询 120 秒（`AZURE_OPERATION_POLLING_TIMEOUT`，单位秒）。运行更久的任务返回超时错误，LiteLLM 会删除该任务以取消它；Nace 不会对已取消任务计费。

调用结束时，LiteLLM 会删除任务及任何上传的文件。该清理尽力而为：DELETE 失败时，正在运行的任务会继续运行并由 Nace 计费，上传的文件会留在工作区，任务的文件链接也继续有效。删除成功后，原生响应里指向其他任务文件（如转换出的 PDF 或转写文本）的链接会失效。

零保留的 Nace 账户只有在任务能在创建调用的等待时间内完成时才会保存结果。当更长的任务成功执行却没有存储结果时，LiteLLM 返回 400 并提示提高超时或减少页数；到轮询期限仍在运行的任务则返回超时错误。
