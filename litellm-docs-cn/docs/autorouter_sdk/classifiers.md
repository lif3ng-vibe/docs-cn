---
title: 选择分类器
sidebar_label: 选择分类器
description: 在 LiteLLM SDK 中使用启发式规则、LLM、关键词规则或你自己的 Python 分类器来选择模型。
---

分类器为请求挑选一个层级。你的 `tiers` 映射决定由哪个模型来服务该层级。

从[快速上手](../autorouter_sdk.md)中的 `autorouter.py` 出发。把下面的每个示例添加到 **`routing_config` 之后、`router = Router(...)` 之前**，然后运行 `python autorouter.py`。每次只试一种分类器。

## 使用本地启发式

快速上手用的是这个设置：

```python
routing_config["classifier_type"] = "heuristic"
```

启发式规则会为提示词长度、代码、推理类词汇等信号打分。它在本地运行，不发起分类器 API 调用。从这里开始可以省掉一次额外的模型请求，然后再用你自己的提示词检验它的选择。

## 使用 LLM 分类器

用一个模型来判断提示词的复杂度：

```python
routing_config.update({
    "classifier_type": "llm",
    "classifier_llm_config": {
        "model": "fast",
        "timeout_ms": 2000,
    },
    "classifier_fallback": "heuristic",
})
```

`fast` 指的是你在 `model_list` 里定义的模型。路由器会调用它来选择层级，再调用分配给该层级的模型来回答，两次调用都要计费。如果分类超时或返回无效结果，这套配置会改用启发式规则。

要在分类失败时改用你的默认模型，这样设置：

```python
routing_config["classifier_fallback"] = "default_model"
```

快速上手里的 `complexity_router_default_model` 是 `capable`。

## 把命中的关键词路由到某个层级

当你明确某个主题应由哪个层级处理时，添加关键词规则：

```python
routing_config["keyword_tier_rules"] = [
    {"keywords": ["kubernetes", "k8s"], "tier": "REASONING"},
    {"keywords": ["hello", "thanks"], "tier": "SIMPLE"},
]
```

关键词规则先于分类器执行。多条规则同时命中时，取其中最高的层级。没有命中时，才运行所配置的分类器。本例使用字面匹配，不发起嵌入（embedding）调用。

把快速上手里的消息改成 `"Explain Kubernetes deployments"` 再运行。关键词规则会选中 `REASONING`，它映射到 `capable`。

## 用 Python 编写分类器

根据消息或元数据返回一个层级名称即可。把下面的代码加到[快速上手](../autorouter_sdk.md)的 `routing_config` 之后、`router = Router(...)` 之前：

```python
class TaskClassifier:
    async def classify(self, context):
        message = context.structured_messages[-1]["content"]
        if context.metadata.get("agent_name") == "summarizer":
            return "quick"
        if len(message) > 1000:
            return "careful"
        if "kubernetes" in message.lower():
            return "careful"
        return "quick"


routing_config.update({
    "classifier_type": "custom",
    "classifier_plugin": TaskClassifier(),
    "tiers": {"quick": "fast", "careful": "capable"},
    "classifier_fallback": "default_model",
})
```

这个示例把最后一条消息当作文本读取，先匹配的规则生效。你可以按自己的应用调整规则和层级名称。

需要时，在请求里附带元数据：

```python
response = await router.acompletion(
    model="auto",
    messages=[{"role": "user", "content": "Summarize this document: ..."}],
    metadata={"agent_name": "summarizer"},
)
```

运行 `python autorouter.py`。汇总器（summarizer）会使用 `fast`。如果不带这份元数据，长消息和 Kubernetes 相关问题会使用 `capable`，其他消息使用 `fast`。

如果你的分类器抛错、超时或返回未知层级，这套配置会使用快速上手的默认模型 `capable`。

接下来，可以[配置路由](./routing.md)，或[查看分类器的决策](./evaluation.md)。托管决策分类器与语义关键词匹配参见[分类参考](/docs/proxy/auto_routing#classification)。
