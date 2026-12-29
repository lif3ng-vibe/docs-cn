---
title: 检查与评估
sidebar_label: 检查与评估
description: 查看 Python 自动路由器选中的模型，读取决策日志，并与固定模型的响应做对比。
---

从[快速上手](../autorouter_sdk.md)中的 `autorouter.py` 出发。既要检查选中的模型，也要检查它给出的答案。只有当更便宜的模型的答案能满足你的需求时，选择它才有意义。

## 查看选中的模型

快速上手在 `routing_config` 中设置了 `return_raw_model_name=True`。请求结束后，打印：

```python
print("Selected model:", response.model)
print(response.choices[0].message.content)
```

模型名可能带有提供商的版本后缀。测试期间请保持该设置启用；只有别名 `auto` 不会告诉你是哪个模型回答的。

## 读取路由决策

在创建路由器之前加上：

```python
import logging

logging.getLogger("LiteLLM Router").setLevel(logging.INFO)
```

运行 `python autorouter.py`。在日志中找 `ComplexityRouter: routing decision` 这一行。该行包含选中的模型以及一个原因，例如 `heuristic_scorer`、`literal_keyword_match`、`llm_classifier` 或 `session_affinity_pin`。分类决策还会报告层级（tier）；启发式决策则包含分数与信号。

把这些日志与测试提示词搭配使用。日志中可能包含匹配到的词项以及其他来自请求的细节。

## 与固定模型对比

把下面的代码保存为 `evaluate_router.py`，与 `autorouter.py` 放在同一目录。它导入已配置好的路由器，但不会运行快速上手的 `main()`。

每个提示词会发起两次回答请求：一次通过 `auto`，一次直接发给 `capable`。LLM 分类器还会额外发起一次分类请求。所有对提供商的调用都使用你的账号。

```python
import asyncio
from time import perf_counter

from autorouter import router

prompts = [
    "What is 2+2?",
    "Explain when to use a database index and when it can slow writes down.",
    "Review this function: def add(a, b): return a - b",
]


async def main():
    for prompt in prompts:
        print("\nPrompt:", prompt)
        for target in ("auto", "capable"):
            start = perf_counter()
            response = await router.acompletion(
                model=target,
                messages=[{"role": "user", "content": prompt}],
            )
            elapsed = perf_counter() - start
            print(f"{target}: {response.model} ({elapsed:.2f}s)")
            print(response.choices[0].message.content)


if __name__ == "__main__":
    asyncio.run(main())
```

在该目录下运行：

```bash
python evaluate_router.py
```

对每个提示词，你会看到两条路径各自选中的模型、耗时和答案。请把这些示例换成来自你应用的请求。在比较延迟或价格之前，先确认正确性与任务完成度。耗时包含了路由与回答请求两部分；单次运行只是抽查，不是基准测试。

如果 `auto` 选了一个无法完成任务的模型，请修改[分类器](./classifiers.md)或[层级映射](./routing.md#assign-models-to-tiers)，然后重跑相同的提示词。要了解池选择，可以重复发送请求来采样它的选择。要测试会话亲和，请使用[两轮对话示例](./routing.md#keep-a-conversation-on-one-model)；本脚本发送的是不带会话 ID 的独立请求。

关于跨提供商的成本，参见 [SDK 成本追踪](/docs/completion/token_usage)。比较总成本时要把分类器调用算进去；只看回答的 Token 数无法覆盖这部分开销。
