---
title: Vercel AI SDK（TypeScript）
description: 在 LiteLLM 上使用 Vercel AI SDK：用一个 OpenAI 兼容提供商在 TypeScript 和 Next.js 中切换 OpenAI、Anthropic、Gemini、DeepSeek 和本地 Ollama 模型。
keywords: [vercel ai sdk, typescript, nextjs, ai-sdk, openai-compatible, litellm, streaming, tool calling, structured outputs]
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# LiteLLM 上的 Vercel AI SDK

{/* keep-version-note */}

把 [Vercel AI SDK](https://ai-sdk.dev) 在 TypeScript 和 Next.js 中的调用经由 LiteLLM 路由，一份提供商配置就能让你的应用访问 OpenAI、Anthropic、Google Gemini、DeepSeek、OpenRouter 和本地 Ollama 模型。本地开发用 `litellm --local` 即可零配置起步；之后只需替换 `LITELLM_BASE_URL` 和 `LITELLM_API_KEY`，同一份代码就能指向托管的 LiteLLM 网关，获得虚拟密钥、预算、回退和花费追踪。

想要一个可直接运行的 Next.js App Router 模板（含流式对话、工具调用和实时模型切换器），可以克隆 [BerriAI/litellm-vercel-ai-sdk-starter](https://github.com/BerriAI/litellm-vercel-ai-sdk-starter)。

## 用它能做什么

| 使用场景 | 为什么经由 LiteLLM 路由 | 工作方式 |
|---|---|---|
| **不重装 SDK 就能换提供商** | 只保留一个 `@ai-sdk/openai-compatible` 客户端，不必同时维护 `@ai-sdk/openai`、`@ai-sdk/anthropic` 和 `@ai-sdk/google`。 | 改一下模型字符串即可（`openai/{{openai_small}}`、`anthropic/{{anthropic}}`、`ollama/qwen2.5-coder:7b`）。 |
| **本地零配置开发直通生产网关** | 先用 `litellm --local` 配合自己的环境密钥或 Ollama 开发，再不改一行代码部署到共享的 LiteLLM 网关。 | 按环境覆盖 `LITELLM_BASE_URL` 和 `LITELLM_API_KEY`。 |
| **服务端回退、预算与防护栏** | 提供商 API 密钥不下发到客户端，速率限制、重试和消费上限集中在 LiteLLM 里执行。 | 从 LiteLLM 签发带权限范围的虚拟密钥，并通过请求头传递请求元数据。 |

## 1. 安装依赖

```bash
npm install ai @ai-sdk/openai-compatible zod
```

要用 Next.js 客户端 hooks（`useChat`），还需安装 `@ai-sdk/react`：

```bash
npm install @ai-sdk/react
```

## 2. 启动 LiteLLM

<Tabs>
<TabItem value="local" label="本地（零配置）" default>

导出一个或多个提供商密钥（或在本地运行 Ollama），并以[本地模式](../proxy/local_quick_start)启动 LiteLLM：

```bash
export OPENAI_API_KEY="sk-your-key"
export LITELLM_MASTER_KEY="sk-your-key"
export LITELLM_API_KEY="$LITELLM_MASTER_KEY"
uvx 'litellm[proxy]' --local
```

</TabItem>
<TabItem value="gateway" label="已有的 LiteLLM 网关">

让应用指向你已有的 LiteLLM 网关 URL（含 `/v1`）和一个虚拟密钥：

```bash
export LITELLM_BASE_URL="https://gateway.example.com/v1"
export LITELLM_API_KEY="sk-your-key"
```

</TabItem>
</Tabs>

## 3. 创建 LiteLLM 提供商

配置一次 `createOpenAICompatible`，然后在各个服务端路由和脚本中复用。开启 `supportsStructuredOutputs: true`，让 `Output.object` 能向支持结构化输出的模型发送 JSON Schema（`response_format: { type: "json_schema" }`）。

```ts title="src/lib/litellm.ts"
import { createOpenAICompatible } from "@ai-sdk/openai-compatible";

export const litellm = createOpenAICompatible({
  name: "litellm",
  baseURL: (
    process.env.LITELLM_BASE_URL || "http://127.0.0.1:4000/v1"
  ).replace(/\/+$/, ""),
  apiKey: process.env.LITELLM_API_KEY || "sk-your-key",
  includeUsage: true,
  supportsStructuredOutputs: true,
});
```

## 4. 生成文本、流式输出、调用工具并返回结构化 JSON

<Tabs>
<TabItem value="generate" label="generateText & streamText" default>

```ts
import { generateText, streamText } from "ai";
import { litellm } from "./lib/litellm";

const { text } = await generateText({
  model: litellm.chatModel("openai/{{openai_small}}"),
  prompt: "Explain what an AI gateway does in one sentence.",
});

const stream = streamText({
  // 配置好对应提供商后，可换成 "anthropic/{{anthropic}}" 或 "ollama/qwen2.5-coder:7b"
  model: litellm.chatModel("openai/{{openai_small}}"),
  prompt: "List three reasons to route LLM traffic through one gateway.",
});

for await (const chunk of stream.textStream) {
  process.stdout.write(chunk);
}
```

</TabItem>
<TabItem value="tools" label="工具调用">

```ts
import { generateText, stepCountIs, tool } from "ai";
import { z } from "zod";
import { litellm } from "./lib/litellm";

const result = await generateText({
  model: litellm.chatModel("openai/{{openai_small}}"),
  prompt: "What is the current UTC time?",
  stopWhen: stepCountIs(3),
  tools: {
    getCurrentTime: tool({
      description: "Return the current UTC ISO timestamp.",
      inputSchema: z.object({}),
      execute: async () => ({ utc: new Date().toISOString() }),
    }),
  },
});

console.log(result.text);
```

</TabItem>
<TabItem value="structured" label="结构化输出">

```ts
import { Output, generateText } from "ai";
import { z } from "zod";
import { litellm } from "./lib/litellm";

const { output } = await generateText({
  model: litellm.chatModel("openai/{{openai_small}}"),
  output: Output.object({
    schema: z.object({
      provider: z.string(),
      model: z.string(),
      summary: z.string(),
    }),
  }),
  prompt: "Describe openai/{{openai_small}} as structured JSON.",
});

console.log(output);
```

</TabItem>
</Tabs>

## 5. Next.js App Router 流式对话（`useChat`）

在服务端暴露一个流式路由处理器，让 LiteLLM 密钥只留在服务端。公开部署前，请用应用的会话或鉴权中间件校验请求，并把 `model` 限制在白名单内，避免未认证的调用者消耗你的网关配额：

```ts title="src/app/api/chat/route.ts"
import { convertToModelMessages, streamText, type UIMessage } from "ai";
import { litellm } from "@/lib/litellm";

const ALLOWED_MODELS = new Set([
  "openai/{{openai_small}}",
  "anthropic/{{anthropic}}",
]);

export async function POST(req: Request) {
  // 替换为你应用的真实鉴权检查（NextAuth、Clerk、session cookie 等）
  const sessionHeader = req.headers.get("x-app-session");
  if (!sessionHeader) {
    return new Response("Unauthorized", { status: 401 });
  }

  const { messages, model } = (await req.json()) as {
    messages: UIMessage[];
    model?: string;
  };

  const selectedModel = model || "openai/{{openai_small}}";
  if (!ALLOWED_MODELS.has(selectedModel)) {
    return new Response("Model not allowed", { status: 400 });
  }

  const result = streamText({
    model: litellm.chatModel(selectedModel),
    messages: await convertToModelMessages(messages),
  });

  return result.toUIMessageStreamResponse();
}
```

客户端用 `DefaultChatTransport` 连接 `useChat`，并把所选模型放进请求体：

```tsx title="src/app/page.tsx"
"use client";

import { useState } from "react";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";

export default function ChatPage() {
  const [input, setInput] = useState("");
  const [model, setModel] = useState("openai/{{openai_small}}");

  const { messages, sendMessage } = useChat({
    transport: new DefaultChatTransport({
      api: "/api/chat",
      // 替换为你应用的真实鉴权请求头或 session cookie
      headers: { "x-app-session": "local-dev" },
    }),
  });

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!input.trim()) return;
        sendMessage({ text: input }, { body: { model } });
        setInput("");
      }}
    >
      <input value={model} onChange={(e) => setModel(e.target.value)} />
      <input value={input} onChange={(e) => setInput(e.target.value)} />
      <button type="submit">Send</button>
      {messages.map((m) => (
        <div key={m.id}>
          {m.parts.map((p, i) => (p.type === "text" ? <p key={i}>{p.text}</p> : null))}
        </div>
      ))}
    </form>
  );
}
```

## 传递 LiteLLM 标签与元数据

通过 `createOpenAICompatible` 传入 LiteLLM 网关请求头（或在 `generateText` / `streamText` 上按请求传 `headers`），用于给消费日志打标签、把用量归属到终端用户，或启用缓存：

```ts
const litellm = createOpenAICompatible({
  name: "litellm",
  baseURL: process.env.LITELLM_BASE_URL || "http://127.0.0.1:4000/v1",
  apiKey: process.env.LITELLM_API_KEY || "sk-your-key",
  headers: {
    "x-litellm-tags": "team:frontend,app:nextjs-starter",
  },
  includeUsage: true,
  supportsStructuredOutputs: true,
});
```

## 后续步骤

- 克隆完整可运行的 Next.js + CLI 模板：[BerriAI/litellm-vercel-ai-sdk-starter](https://github.com/BerriAI/litellm-vercel-ai-sdk-starter)。
- 把 Vercel AI SDK 的 OpenTelemetry 智能体追踪发送到 [LiteLLM Lens](../proxy/lens/imported/integrations/vercel-ai-sdk-js.md)。
- 所有自动发现的提供商与 Ollama 配置见[本地快速上手](../proxy/local_quick_start)。
