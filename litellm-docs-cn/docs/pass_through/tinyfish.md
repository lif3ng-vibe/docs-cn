# TinyFish Agent

面向 [TinyFish Agent API](https://docs.tinyfish.ai/agent-api) 的透传端点，以原生格式提供基于目标的网页自动化（不做任何转换）。把官方 TinyFish SDK 指向代理即可原样工作

| 功能 | 支持情况 | 说明 |
|---------|-----------|-------|
| 成本追踪 | ✅ | `COMPLETED` 的运行按 `num_of_steps x $0.016` 计费（TinyFish 公开费率） |
| 日志 | ✅ | 运行以模型 `tinyfish/automation-run` 记录日志 |
| 终端用户追踪 | ❌ | [如需此能力请告诉我们](https://github.com/BerriAI/litellm/issues/new) |
| 流式 | ✅ | `run-sse` 的进度事件实时转发 |

只需把 `https://agent.tinyfish.ai` 替换为 `LITELLM_PROXY_BASE_URL/tinyfish` 🚀

**支持的端点：**

| 端点 | 方法 | 描述 |
|----------|--------|-------------|
| `/v1/automation/run` | POST | 运行一个自动化直到完成（阻塞） |
| `/v1/automation/run-async` | POST | 提交一次运行，随后轮询结果 |
| `/v1/automation/run-sse` | POST | 以实时 SSE 进度事件运行 |
| `/v1/runs/{id}` | GET | 运行状态与结果 |
| `/v1/runs/{id}/cancel` | POST | 取消一次运行 |

其余所有 Agent API 端点（vault、wallet、浏览器 profile）都返回 403。所有调用方共用代理的唯一一把上游 TinyFish 密钥，因此凭证与账户管理的入口只保留给管理员。`GET /v1/runs` 的列表接口同样被封锁：run id 虽然不可猜测，但不开放列表可以让共用同一把密钥的调用方互相看不到对方的运行

## 快速上手

### 1. 把你的 TinyFish API 密钥交给代理

在代理上设置 `TINYFISH_API_KEY` 环境变量，或者添加一个 `use_in_pass_through: true` 的部署

```bash
export TINYFISH_API_KEY="your-tinyfish-api-key"
```

### 2. 运行一个自动化

```bash
curl http://localhost:4000/tinyfish/v1/automation/run \
  -H "X-API-Key: $LITELLM_VIRTUAL_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "url": "https://scrapeme.live/shop",
    "goal": "Extract the first 2 product names and prices. Return JSON."
  }'
```

**预期响应：**

```json
{
  "run_id": "1e7d076e-c464-4f13-8edf-817e9cd78a8b",
  "status": "COMPLETED",
  "started_at": "2026-09-14T17:59:19.562Z",
  "finished_at": "2026-09-14T18:00:20.438Z",
  "num_of_steps": 2,
  "result": {"result": [{"name": "Bulbasaur", "price": "£63.00"}, {"name": "Ivysaur", "price": "£87.00"}]},
  "error": null
}
```

### 3. 或者使用官方 TinyFish SDK

SDK 接受带 `/tinyfish` 前缀的 `base_url`，并把虚拟密钥放在 `X-API-Key` 请求头上，LiteLLM 原生就能接受这个请求头

```python
from tinyfish import TinyFish

client = TinyFish(
    base_url="http://localhost:4000/tinyfish",
    api_key="sk-your-litellm-virtual-key",
)
run = client.agent.run(
    url="https://scrapeme.live/shop",
    goal="Extract the first 2 product names and prices. Return JSON.",
)
print(run.status, run.num_of_steps, run.result)
```

### 4. 查看日志

在侧边栏进入 **Logs**，并按 `tinyfish` 过滤。每次运行都会显示模型 `tinyfish/automation-run`、调用密钥以及花费

## 花费追踪

运行按 `num_of_steps x $0.016` 计费到调用密钥及其团队：

- `POST /v1/automation/run` 在阻塞响应返回时计费
- `POST /v1/automation/run-async` 只计费一次：LiteLLM 在后台轮询该运行，并在它到达终态时写入一条花费日志。客户端对 `GET /v1/runs/{id}` 的轮询永不计费，无论轮询多少次
- `POST /v1/automation/run-sse` 在运行到达终态时同样只计费一次：即使客户端在流中途断开，运行完成后仍会计一次费
- 只有 `COMPLETED` 的运行带成本。`FAILED` 与 `CANCELLED` 的运行会写一条 $0 的花费日志，与 TinyFish 的开票方式一致
- `GET /v1/runs/{id}` 与取消操作永不写花费日志

如果你的 TinyFish 合同对每一步的定价不同，可以用 `TINYFISH_COST_PER_STEP` 环境变量覆盖单步费率

一个运维层面的注意事项：run-async 与 SSE 的计费由一个内存中的后台轮询器执行。它能扛住客户端断开，但如果某次运行尚在进行时代理重启，该运行的花费日志会丢失（运行本身在上游不受影响地完成）

## 带认证的运行

凡是使用 TinyFish 账户已保存登录态的请求字段（`use_vault`、`credential_item_ids`、`use_profile`、`profile_id`），默认都会被 403 拒绝，因为所有调用方共用代理的上游密钥。在代理上设置 `TINYFISH_ALLOW_AUTHENTICATED_RUNS=true` 即可放行

LiteLLM 通用的透传信封字段（`custom_body`、`stream`、`query_params`）在该路由上会被 400 拒绝：请发送原生的 TinyFish 请求体，是否流式由你调用的端点决定

## 超时

阻塞式运行默认有 1500 秒的上游超时，覆盖 TinyFish 1200 秒的最大运行时长。设置 `general_settings.pass_through_request_timeout` 可以覆盖它

## 环境变量

| 变量 | 描述 |
|----------|-------------|
| `TINYFISH_API_KEY` | 代理向上游使用的 TinyFish API 密钥 |
| `TINYFISH_AGENT_API_BASE` | TinyFish Agent API 的 base URL。默认为 https://agent.tinyfish.ai；不带协议头的值会被当作 https 处理 |
| `TINYFISH_COST_PER_STEP` | 用于花费追踪的单步美元费率。默认为 0.016 |
| `TINYFISH_ALLOW_AUTHENTICATED_RUNS` | 设为 `true` 即允许运行请求中携带 vault 与浏览器 profile 字段 |
