import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';
import Image from '@theme/IdealImage';

# 追踪编程工具的用量

通过 LiteLLM 追踪 Claude Code、Roo Code、Gemini CLI、OpenAI Codex 等 AI 编程工具的用量与成本。

借助 User-Agent 请求头，监控每个编程工具的请求数、成本和用户参与度指标。

<Image 
  img={require('../../img/agent_1.png')}
  style={{width: '100%', display: 'block', margin: '2rem auto'}}
/>


## 适合谁使用

通过 LiteLLM 为开发者提供编程工具访问的中央 AI 平台团队。监控工具使用情况，并追踪每位用户的使用模式。

## 可以追踪什么

### 汇总指标
- 每个编程工具的成本
- 每个工具的成功请求数与 Token 用量

### 用户参与度指标
- 每个 User-Agent 的日活、周活与月活用户数

## 快速上手

### 1. 把编程工具接入 LiteLLM

配置你的编程工具，让它通过 LiteLLM 代理发送请求，并携带合适的 User-Agent 请求头。

**配置指南：**
- [搭配 Claude Code 使用 LiteLLM](../../docs/tutorials/claude_responses_api)
- [搭配 Gemini CLI 使用 LiteLLM](../../docs/tutorials/litellm_gemini_cli)
- [搭配 OpenAI Codex 使用 LiteLLM](../../docs/proxy/client_setup/codex_cli)

### 2. 携带 User-Agent 请求头发送请求

确保你的编程工具在 API 请求中带上可用于识别身份的 User-Agent 请求头。

### 3. 在 LiteLLM 日志中核对追踪结果

在日志中查找预期的 User-Agent 值，确认 LiteLLM 正确追踪了请求。

<Image 
  img={require('../../img/agent_2.png')}
  style={{width: '100%', display: 'block', margin: '2rem auto'}}
/>

### 4. 查看用量仪表板

打开 LiteLLM 仪表板，查看汇总的用量指标和用户参与度数据。

#### 汇总指标

查看每个编程工具的总成本和成功请求数。

<Image 
  img={require('../../img/agent_3.png')}
  style={{width: '100%', display: 'block', margin: '2rem auto'}}
/>

#### 日活、周活与月活用户

查看每个编程工具的活跃用户指标。

<Image 
  img={require('../../img/agent_4.png')}
  style={{width: '80%', display: 'block', margin: '2rem auto'}}
/>

## LiteLLM 如何识别编程工具

LiteLLM 通过监测传入 API 请求中的 `User-Agent` 请求头（`/chat/completions`、`/responses` 等）来识别编程工具。每个不同的 User-Agent 都会单独纳入用量统计。

### 请求示例

以 `claude-cli` 作为 User-Agent 的示例：

```shell
curl -X POST \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -H "User-Agent: claude-cli/1.0" \
  -d '{"model": "{{anthropic}}", "messages": [{"role": "user", "content": "Hello, how are you?"}]}' \
  http://localhost:4000/chat/completions
```
