import Image from '@theme/IdealImage';
import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';


# Google AI Studio SDK

面向 Google AI Studio 的透传端点——以原生格式调用提供商特有的端点（不做任何转换）。

| 功能 | 支持情况 | 说明 | 
|-------|-------|-------|
| 成本追踪 | ✅ | 支持 `/generateContent` 端点上的所有模型 |
| 日志 | ✅ | 适用于所有集成 |
| 终端用户追踪 | ❌ | [如果你需要这个功能请告诉我们](https://github.com/BerriAI/litellm/issues/new) |
| 流式 | ✅ | |


只需把 `https://generativelanguage.googleapis.com` 替换为 `LITELLM_PROXY_BASE_URL/gemini`

#### **用法示例**

<Tabs>
<TabItem value="curl" label="curl">

```bash
curl 'http://0.0.0.0:4000/gemini/v1beta/models/{{gemini_flash}}:countTokens?key=sk-anything' \
-H 'Content-Type: application/json' \
-d '{
    "contents": [{
        "parts":[{
          "text": "The quick brown fox jumps over the lazy dog."
          }]
        }]
}'
```

</TabItem>
<TabItem value="js" label="Google GenAI JS SDK">

```javascript
const { GoogleGenAI } = require("@google/genai");

const ai = new GoogleGenAI({
    apiKey: "sk-<your-api-key>", // litellm proxy API key
    httpOptions: {
        baseUrl: "http://localhost:4000/gemini", // http://<proxy-base-url>/gemini
    },
});

async function main() {
    try {
        const response = await ai.models.generateContent({
            model: "{{gemini_flash}}",
            contents: "Explain how AI works",
        });
        console.log(response.text);
    } catch (error) {
        console.error('Error:', error);
    }
}

// For streaming responses
async function main_streaming() {
    try {
        const response = await ai.models.generateContentStream({
            model: "{{gemini_flash}}",
            contents: "Explain how AI works",
        });
        for await (const chunk of response) {
            process.stdout.write(chunk.text);
        }
    } catch (error) {
        console.error('Error:', error);
    }
}

main();
// main_streaming();
```

</TabItem>
</Tabs>

支持**全部** Google AI Studio 端点（包括流式）。

[**查看所有 Google AI Studio 端点**](https://ai.google.dev/api)

## 快速上手

我们来调用 Gemini 的 [`/countTokens` 端点](https://ai.google.dev/api/tokens#method:-models.counttokens)

1. 把 Gemini API 密钥加入你的环境 

```bash
export GEMINI_API_KEY=""
```

2. 启动 LiteLLM 代理 

```bash
litellm

# RUNNING on http://0.0.0.0:4000
```

3. 测试一下！ 

我们来调用 Google AI Studio 的 Token 计数端点

```bash
http://0.0.0.0:4000/gemini/v1beta/models/{{gemini_flash}}:countTokens?key=anything' \
-H 'Content-Type: application/json' \
-d '{
    "contents": [{
        "parts":[{
          "text": "The quick brown fox jumps over the lazy dog."
          }]
        }]
}'
```


## 示例

`http://0.0.0.0:4000/gemini` 之后的内容都会被当作提供商特有的路由，并按相应方式处理。

关键改动： 

| **原始端点**                                | **替换为**                        |
|------------------------------------------------------|-----------------------------------|
| `https://generativelanguage.googleapis.com`          | `http://0.0.0.0:4000/gemini`（LITELLM_PROXY_BASE_URL="`http://0.0.0.0:4000`"）      |
| `key=$GOOGLE_API_KEY`                                 | `key=anything`（若代理上已配置虚拟密钥，请使用 `key=LITELLM_VIRTUAL_KEY`）                    |


### **示例 1：Token 计数**

#### LiteLLM 代理调用 

```bash
curl http://0.0.0.0:4000/gemini/v1beta/models/{{gemini_flash}}:countTokens?key=anything \
    -H 'Content-Type: application/json' \
    -X POST \
    -d '{
      "contents": [{
        "parts":[{
          "text": "The quick brown fox jumps over the lazy dog."
          }],
        }],
      }'
```

#### 直接调用 Google AI Studio 

```bash
curl https://generativelanguage.googleapis.com/v1beta/models/{{gemini_flash}}:countTokens?key=$GOOGLE_API_KEY \
    -H 'Content-Type: application/json' \
    -X POST \
    -d '{
      "contents": [{
        "parts":[{
          "text": "The quick brown fox jumps over the lazy dog."
          }],
        }],
      }'
```

### **示例 2：生成内容**

#### LiteLLM 代理调用 

```bash
curl "http://0.0.0.0:4000/gemini/v1beta/models/{{gemini_flash}}:generateContent?key=anything" \
    -H 'Content-Type: application/json' \
    -X POST \
    -d '{
      "contents": [{
        "parts":[{"text": "Write a story about a magic backpack."}]
        }]
       }' 2> /dev/null
```

#### 直接调用 Google AI Studio 

```bash
curl "https://generativelanguage.googleapis.com/v1beta/models/{{gemini_flash}}:generateContent?key=$GOOGLE_API_KEY" \
    -H 'Content-Type: application/json' \
    -X POST \
    -d '{
      "contents": [{
        "parts":[{"text": "Write a story about a magic backpack."}]
        }]
       }' 2> /dev/null
```

### **示例 3：缓存**


```bash
curl -X POST "http://0.0.0.0:4000/gemini/v1beta/models/{{gemini_flash}}:generateContent?key=anything" \
-H 'Content-Type: application/json' \
-d '{
      "contents": [
        {
          "parts":[{
            "text": "Please summarize this transcript"
          }],
          "role": "user"
        },
      ],
      "cachedContent": "'$CACHE_NAME'"
    }'
```

#### 直接调用 Google AI Studio 

```bash
curl -X POST "https://generativelanguage.googleapis.com/v1beta/models/{{gemini_flash}}:generateContent?key=$GOOGLE_API_KEY" \
-H 'Content-Type: application/json' \
-d '{
      "contents": [
        {
          "parts":[{
            "text": "Please summarize this transcript"
          }],
          "role": "user"
        },
      ],
      "cachedContent": "'$CACHE_NAME'"
    }'
```


## **示例 4：使用 Veo 生成视频** {#example-4-video-generation-with-veo}

通过 LiteLLM 透传路由，使用 Google 的 Veo 模型生成视频。

[**→ Veo 视频生成完整指南**](../proxy/veo_video_generation.md)


## 高级 

前置条件
- [带数据库部署代理](../proxy/virtual_keys.md#设置)

使用它可以避免把原始的 Google AI Studio 密钥交给开发者，同时仍然让他们能用 Google AI Studio 端点。

### 配合虚拟密钥使用

1. 配置环境

```bash
export DATABASE_URL=""
export LITELLM_MASTER_KEY=""
export GEMINI_API_KEY=""
```

```bash
litellm

# RUNNING on http://0.0.0.0:4000
```

2. 生成虚拟密钥 

```bash
curl -X POST 'http://0.0.0.0:4000/key/generate' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-H 'Content-Type: application/json' \
-d '{}'
```

预期响应 

```bash
{
    ...
    "key": "sk-<virtual-key>"
}
```

3. 测试一下！ 


```bash
http://0.0.0.0:4000/gemini/v1beta/models/{{gemini_flash}}:countTokens?key=sk-<virtual-key>' \
-H 'Content-Type: application/json' \
-d '{
    "contents": [{
        "parts":[{
          "text": "The quick brown fox jumps over the lazy dog."
          }]
        }]
}'
```


### 在请求头中发送 `tags`

如果你想让 `tags` 被记录进 LiteLLM 数据库并出现在日志回调上，可以用这个功能。

把 tags 以逗号分隔的形式放进请求头。在下面的示例中，下列 tags 会被追踪：

```
tags: ["gemini-js-sdk", "pass-through-endpoint"]
```

<Tabs>
<TabItem value="curl" label="curl">

```bash
curl 'http://0.0.0.0:4000/gemini/v1beta/models/{{gemini_flash}}:generateContent?key=sk-anything' \
-H 'Content-Type: application/json' \
-H 'tags: gemini-js-sdk,pass-through-endpoint' \
-d '{
    "contents": [{
        "parts":[{
          "text": "The quick brown fox jumps over the lazy dog."
          }]
        }]
}'
```

</TabItem>
<TabItem value="js" label="Google GenAI JS SDK">

```javascript
const { GoogleGenAI } = require("@google/genai");

const ai = new GoogleGenAI({
    apiKey: "sk-<your-api-key>",
    httpOptions: {
        baseUrl: "http://localhost:4000/gemini", // http://<proxy-base-url>/gemini
        headers: {
            "tags": "gemini-js-sdk,pass-through-endpoint",
        },
    },
});

async function main() {
    try {
        const response = await ai.models.generateContent({
            model: "{{gemini_flash}}",
            contents: "Explain how AI works",
        });
        console.log(response.text);
    } catch (error) {
        console.error('Error:', error);
    }
}

main();
```

</TabItem>
</Tabs>
