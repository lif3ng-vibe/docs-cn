---
title: "LiteLLM 上的 Gemini 多模态文件切片检视"
sidebar_label: "多模态文件切片检视"
description: "通过 LiteLLM 使用 Gemini 多模态文件切片检视：在 generateContent、Interactions 和 /gemini 透传路由上按页、工作表、单元格范围或时间段切取 PDF、Office 文件、电子表格、音频与视频。"
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# Gemini 多模态文件切片检视

<SinceVersion v="1.80.11" />

Gemini 多模态文件切片检视让你只把文件的一部分发给模型：PDF 或 Office 文档的某几页、演示文稿的某几张幻灯片、工作簿的某个工作表或单元格范围，或者音频、视频文件的某一段。Gemini 还能原生读取 Microsoft Office 和 OpenDocument 文件，并且只对你发送的切片所含 token 计费。

[Gemini 文档处理官方文档](https://aistudio.google.com/docs/document-processing)

## 支持的路由

在那些使用 Gemini 自身请求格式的路由上，LiteLLM 代理会原样透传切片字段。你只需按 Google 的规范原样写请求，然后指向代理。

| 路由 | 代理路径 | 切片字段 |
|-------|-----------|----------------|
| [generateContent](../../generateContent.md) | `/v1beta/models/{model}:generateContent` 和 `:streamGenerateContent` | `fileData` part 上的 `documentMetadata`、`spreadsheetMetadata`、`videoMetadata`、`audioMetadata`、`mediaResolution` |
| [Interactions](../../interactions.md) | `/v1beta/interactions` | `document`、`video` 或 `audio` 输入块上的 `processing` |
| [Google AI Studio 透传](../../pass_through/google_ai_studio.md) | `/gemini/v1beta/...` | 以上任意一种，取决于你调用的是哪个 Google 端点 |

每条路由返回的输入 token 数与直连 Google 相同，LiteLLM 会基于该用量计算花费。本页示例全部在 LiteLLM `v1.110.2` 上跑通过。

OpenAI 兼容的 `/v1/chat/completions` 路由上的切片不在本页范围内。请使用上面列出的路由之一。

## 配置

把一个 Gemini 模型加进代理配置并启动代理。

```yaml title="config.yaml"
model_list:
  - model_name: gemini-4-hydrogen
    litellm_params:
      model: gemini/gemini-4-hydrogen
      api_key: os.environ/GEMINI_API_KEY
```

```bash
litellm --config config.yaml
```

通过 [Gemini Files API](https://aistudio.google.com/docs/files) 上传文件，并在下面的示例中使用返回的文件 URI。Google 说明切片功能适用于 Gemini 3 和 Gemini 4 模型。

## 切取页或幻灯片

以下字段适用于 PDF（`.pdf`）、文档（`.docx`、`.doc`、`.dotx`、`.odt`）和演示文稿（`.pptx`、`.ppt`、`.odp`）。页码和幻灯片编号从 1 开始，范围两端都包含在内。

<Tabs>
<TabItem value="interactions" label="Interactions">

```bash
curl -X POST "http://localhost:4000/v1beta/interactions" \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "gemini-4-hydrogen",
    "input": [
      {
        "type": "document",
        "uri": "https://generativelanguage.googleapis.com/v1beta/files/FILE_ID",
        "mime_type": "application/pdf",
        "resolution": "high",
        "processing": {
          "type": "static",
          "page_options": {
            "start_page": 3,
            "end_page": 4,
            "content_layers": ["page_image"]
          }
        }
      },
      {"type": "text", "text": "Summarize the chart and footnotes on pages 3 and 4."}
    ]
  }'
```

</TabItem>
<TabItem value="generate-content" label="generateContent">

```bash
curl -X POST "http://localhost:4000/v1beta/models/gemini-4-hydrogen:generateContent" \
  -H "x-goog-api-key: $LITELLM_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "contents": [{
      "role": "user",
      "parts": [
        {
          "fileData": {
            "fileUri": "https://generativelanguage.googleapis.com/v1beta/files/FILE_ID",
            "mimeType": "application/pdf"
          },
          "documentMetadata": {
            "startPage": 3,
            "endPage": 4,
            "contentLayers": ["PAGE_IMAGE"]
          },
          "mediaResolution": {"level": "MEDIA_RESOLUTION_HIGH"}
        },
        {"text": "Summarize the chart and footnotes on pages 3 and 4."}
      ]
    }]
  }'
```

</TabItem>
<TabItem value="passthrough" label="/gemini 透传">

```bash
curl -X POST "http://localhost:4000/gemini/v1beta/models/gemini-4-hydrogen:generateContent" \
  -H "x-goog-api-key: $LITELLM_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "contents": [{
      "role": "user",
      "parts": [
        {
          "fileData": {
            "fileUri": "https://generativelanguage.googleapis.com/v1beta/files/FILE_ID",
            "mimeType": "application/pdf"
          },
          "documentMetadata": {"startPage": 3, "endPage": 4}
        },
        {"text": "Summarize the chart and footnotes on pages 3 and 4."}
      ]
    }]
  }'
```

透传路由在 `/gemini/v1beta/interactions` 上同样接受 Interactions 请求体。

</TabItem>
</Tabs>

| generateContent | Interactions | 含义 |
|-----------------|--------------|---------|
| `documentMetadata.startPage` | `processing.page_options.start_page` | 发送的第一页或第一张幻灯片 |
| `documentMetadata.endPage` | `processing.page_options.end_page` | 发送的最后一页或最后一张幻灯片 |
| `documentMetadata.contentLayers` | `processing.page_options.content_layers` | `PAGE_IMAGE` / `page_image`（渲染后的页面）、`PAGE_TEXT` / `page_text`（提取出的文本），或两者都要 |
| `mediaResolution.level` | `document` 块上的 `resolution` | 渲染页面图像的细节级别 |

处理 Office 文件时，改一下 MIME 类型即可，字段保持不变。`.pptx` 演示文稿使用 `application/vnd.openxmlformats-officedocument.presentationml.presentation`，`startPage`/`endPage` 选中的是幻灯片。

## 切取工作表或单元格范围

以下字段适用于电子表格（`.xlsx`、`.xls`、`.ods`）。`sheetIndex` 是工作表在标签顺序中的位置（从 1 开始），`visibleCells` 是一个 A1 单元格或范围。

<Tabs>
<TabItem value="interactions" label="Interactions">

```bash
curl -X POST "http://localhost:4000/v1beta/interactions" \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "gemini-4-hydrogen",
    "input": [
      {
        "type": "document",
        "uri": "https://generativelanguage.googleapis.com/v1beta/files/WORKBOOK_FILE_ID",
        "mime_type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "processing": {
          "type": "static",
          "spreadsheet_options": {
            "sheet_index": 2,
            "visible_cells": "A1:H50",
            "content_layers": ["data", "formulas"]
          }
        }
      },
      {"type": "text", "text": "List the formulas in this range and what each one computes."}
    ]
  }'
```

</TabItem>
<TabItem value="generate-content" label="generateContent">

```bash
curl -X POST "http://localhost:4000/v1beta/models/gemini-4-hydrogen:generateContent" \
  -H "x-goog-api-key: $LITELLM_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "contents": [{
      "role": "user",
      "parts": [
        {
          "fileData": {
            "fileUri": "https://generativelanguage.googleapis.com/v1beta/files/WORKBOOK_FILE_ID",
            "mimeType": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
          },
          "spreadsheetMetadata": {
            "sheetIndex": 2,
            "visibleCells": "A1:H50",
            "contentLayers": ["DATA", "FORMULAS"]
          }
        },
        {"text": "List the formulas in this range and what each one computes."}
      ]
    }]
  }'
```

</TabItem>
</Tabs>

| generateContent | Interactions | 含义 |
|-----------------|--------------|---------|
| `spreadsheetMetadata.sheetIndex` | `processing.spreadsheet_options.sheet_index` | 要发送的工作表。省略则发送所有工作表 |
| `spreadsheetMetadata.visibleCells` | `processing.spreadsheet_options.visible_cells` | 裁剪到的单元格或范围，例如 `A1:H50` |
| `spreadsheetMetadata.contentLayers` | `processing.spreadsheet_options.content_layers` | `DATA` / `data`（单元格取值）、`FORMULAS` / `formulas`（原始公式）、`VISUAL` / `visual`（渲染快照） |

## 切取视频或音频片段

偏移量是以 `s` 结尾的秒数字符串（例如 `"10s"`、`"10.5s"`）。

<Tabs>
<TabItem value="interactions" label="Interactions">

```bash
curl -X POST "http://localhost:4000/v1beta/interactions" \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "gemini-4-hydrogen",
    "input": [
      {
        "type": "video",
        "uri": "https://generativelanguage.googleapis.com/v1beta/files/VIDEO_FILE_ID",
        "mime_type": "video/mp4",
        "processing": {
          "type": "static",
          "start_offset": "10s",
          "end_offset": "20s"
        }
      },
      {"type": "text", "text": "Describe what happens in this segment."}
    ]
  }'
```

音频则把 `"type"` 设为 `"audio"`，MIME 类型用音频类型（例如 `audio/mpeg`），`processing` 偏移量的写法相同。

</TabItem>
<TabItem value="generate-content" label="generateContent">

```bash
curl -X POST "http://localhost:4000/v1beta/models/gemini-4-hydrogen:generateContent" \
  -H "x-goog-api-key: $LITELLM_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "contents": [{
      "role": "user",
      "parts": [
        {
          "fileData": {
            "fileUri": "https://generativelanguage.googleapis.com/v1beta/files/VIDEO_FILE_ID",
            "mimeType": "video/mp4"
          },
          "videoMetadata": {"startOffset": "10s", "endOffset": "20s", "fps": 1}
        },
        {"text": "Describe what happens in this segment."}
      ]
    }]
  }'
```

音频：把 `mimeType` 设为音频类型（例如 `audio/mpeg`），并把 `videoMetadata` 换成 `"audioMetadata": {"startOffset": "60s", "endOffset": "90s"}`。

</TabItem>
</Tabs>

## Token 用量与成本

Gemini 只对它实际发给模型的那部分切片计费，代理上报的输入 token 数与直连调用一致。下表列出对 `gemini-4-hydrogen` 分别直连 Google 和经 LiteLLM `v1.110.2` 发起相同请求时的 `promptTokenCount`。三条代理路由返回的计数都与直连相同。

| 文件 | 请求 | 输入 token | 变化 |
|------|---------|--------------|--------|
| 6 页 PDF | 整个文件 | 5840 | |
| 6 页 PDF | 第 3 至 4 页 | 1147 | 减少 80% |
| 3 个工作表的工作簿 | 整个文件 | 1008 | |
| 3 个工作表的工作簿 | 工作表 2 | 391 | 减少 61% |
| 3 个工作表的工作簿 | 工作表 1 的 `A1:B3` | 173 | 减少 83% |
| 3 张幻灯片的演示文稿（`.pptx`） | 整个文件 | 1704 | |
| 3 张幻灯片的演示文稿（`.pptx`） | 幻灯片 2 的文本层 | 73 | 减少 96% |
| 60 秒视频 | 整个文件 | 6159 | |
| 60 秒视频 | 第 10 至 20 秒 | 1059 | 减少 83% |
| 120 秒音频 | 整个文件 | 3879 | |
| 120 秒音频 | 第 60 至 90 秒 | 999 | 减少 74% |

节省幅度取决于文件本身。LiteLLM 会根据 Gemini 返回的用量追踪这些调用的花费，代理随后通过 `x-litellm-response-cost` 响应头把成本返回给客户端。

## 限制

Google 的文件限制作用于整个上传文件（即使你已经切片）：每个文件 50 MB，每个 PDF 1,000 页，每个 Office/OpenDocument 文件 2,000 页或幻灯片，每个工作表 50,000 个单元格。格式与选项的完整列表见 [Google 文档](https://aistudio.google.com/docs/document-processing)。
