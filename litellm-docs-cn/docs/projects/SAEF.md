---
description: SAEF 根据 Token 数、模型与云区域，估算每次 LiteLLM 调用的 CO2e 排放与用水量。
---

# SAEF（碳排放与用水估算）

:::tip

本项目由社区维护。如果遇到 bug，请到 https://github.com/guillermollopis/soma-ai-emission-factors/issues 提交 issue。

:::

[SAEF](https://github.com/guillermollopis/soma-ai-emission-factors) 是一个 Python 包，根据每次 LLM 调用的 Token 数、模型与云区域估算其 CO2e 排放与用水量。这些系数是估算值而非实测值。SAEF 自己的估算会保留每个数字背后的数据文件与行号，而 LiteLLM 日志记录只保存数字本身。代码与数据可供非商业用途免费使用，企业使用需要商业许可（https://somaai.earth/licensing）。该方法发表在 Sustainable Production and Consumption 期刊的[论文](https://doi.org/10.1016/j.spc.2026.11.003)中。数据集的 DOI 为 [10.5281/zenodo.20443585](https://doi.org/10.5281/zenodo.20443585)。

## 快速上手

通过 LiteLLM extra 安装该包。

```shell
pip install "saef[litellm]"
```

这会安装最新发布版本，适用上述许可条款。

每个进程只向 `litellm.callbacks` 添加一个 `SaefLogger`，因为 LiteLLM 只保留它看到的第一个 `SaefLogger`，后续的会被忽略。该日志记录器可配合 LiteLLM 支持的所有提供商使用，因为它只需要响应中的 usage 块与模型名。SAEF 无法识别的模型名（例如 Azure 部署名与其模型名不一致）会按 SAEF 最保守的模型类别处理。响应中不带 Token 数的调用（例如 `whisper-1` 语音转写与 `tts-1` 语音合成）不会被统计。

```python
import time

import litellm
from saef.integrations.litellm import SaefLogger

logger = SaefLogger(region="eu-west-1")
litellm.callbacks = [logger]

response = litellm.completion(
    model="{{openai_small}}",
    messages=[{"role": "user", "content": "Hello"}],
    mock_response="Hi there",
)

time.sleep(1)  # success callbacks run in a background thread

totals = logger.totals()
print(totals["calls"], totals["input_tokens"], totals["output_tokens"])
print(totals["kg_co2e"], totals["kg_co2e_high_case"], totals["water_ml"])
```

对于同步调用，LiteLLM 会在后台线程中执行 success 回调，所以请在短暂等待之后或在批次结束时读取总量。`mock_response` 会在不调用提供商的情况下返回预设回复，要估算真实调用请移除该参数。

回调执行完成后，这次调用的估算结果也会挂到响应上。流式调用没有这个字段，请改从 `logger.totals()` 或 `log_path` 读取。

```python
print(response._hidden_params["saef"])
```

## 选择区域

如果 `region_map` 中有该调用所属提供商的条目，则优先生效。否则，Bedrock、SageMaker 或 Vertex AI 调用在 LiteLLM 能暴露区域信息时会使用自己的区域；其余情况依次回退到 `region` 参数、`SAEF_REGION` 环境变量，最后使用全球平均值。可以用 `region_map` 按 LiteLLM 提供商分别设置区域，例如某个 Vertex AI location 只能通过 `VERTEXAI_LOCATION` 环境变量设置、LiteLLM 不会暴露它时。

```python
logger = SaefLogger(region_map={"azure": "swedencentral"})
```

## 记录每次调用

传入 `log_path` 可以为每次调用追加一行 JSON，调用 `logger.reset()` 可清空累计总量。

```python
logger = SaefLogger(region="eu-west-1", log_path="saef_calls.jsonl")
```

## 碳排放之外的成本

saef 3.5.0 及以上版本可用。SAEF 不为 Token 定价，也没有价格表。当 LiteLLM 为某次调用上报 `response_cost` 时，日志记录器会把它作为 `cost` 与 `cost_currency`（USD）与估算值一起存入记录。LiteLLM 无法定价的调用 `cost` 为 0.0，因为 LiteLLM 为它们记录的就是 0.0。

```python
import time

import litellm
from saef.integrations.litellm import SaefLogger

logger = SaefLogger(region="eu-west-1")
litellm.callbacks = [logger]

response = litellm.completion(
    model="{{openai_small}}",
    messages=[{"role": "user", "content": "Hello"}],
    mock_response="Hi there",
)

time.sleep(1)  # success callbacks run in a background thread

record = response._hidden_params["saef"]
print(record["kg_co2e"], record["cost"], record["cost_currency"])

totals = logger.totals()
print(totals["cost"], totals["cost_currency"], totals["g_co2e_per_usd"])
```

`g_co2e_per_usd` 是在计入成本的调用范围内，中心估算值（克）除以成本得到的。未定价的调用会增加碳排放但不增加成本，把它们与已定价调用混在一起会推高 `g_co2e_per_usd`。当总成本为零时该值为 `None`。要汇总你自己记录的数据（例如用 `log_path` 写出的行），可以把它们传给 `saef.summarize(records)`，它会返回同样的成本字段。

## 注意事项

缓存读取享受缓存抵扣（cache credit），缓存写入按普通输入计算。一次 LiteLLM 缓存命中会被计为一次新调用，估算值不变而成本为 0.0，因此同样会推高 `g_co2e_per_usd`。结果还会在中心估算值旁边给出高值情形（high case），你可以展示一个区间而不是单一数字。

{/* keep-version-note */}
