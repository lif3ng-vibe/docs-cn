---
title: 配置路由
sidebar_label: 配置路由
description: 在 Python 中将模型分配到层级、使用模型池、让会话保持在同一模型上，以及启用上下文窗口升级。
---

从[快速上手](../autorouter_sdk.md)中的 `autorouter.py` 出发。把下面的配置片段添加到 **`routing_config` 之后、`router = Router(...)` 之前**。然后运行 `python autorouter.py` 验证改动。

## 将模型分配到层级

把每个层级映射到 `model_list` 中的某个 `model_name`：

```python
routing_config["tiers"] = {
    "SIMPLE": "fast",
    "MEDIUM": "capable",
    "COMPLEX": "capable",
    "REASONING": "capable",
}
```

这样中等复杂度的提示词会发给 `capable` 而不是 `fast`。多个层级可以映射到同一个模型。想使用其他提供商，就把它家的模型加进 `model_list`、配置好凭据，并在这里使用该条目的 `model_name`。

层级映射要和 `complexity_router_default_model` 分开理解：默认模型处理的是路由器无法分类的请求，它不能替代层级映射。

## 从池中选择

当一个层级可以由多个模型处理时，使用列表：

```python
routing_config["tiers"]["MEDIUM"] = ["fast", "capable"]
```

路由器选中 `MEDIUM` 后，会从这个池里随机挑一个模型。只列出你愿意在该层级使用的模型。池并不意味着"先试第一个模型，失败再回退到第二个"。

想在池内尝试自适应选择，再加上：

```python
routing_config["adaptive"] = True
```

自适应选择使用 Thompson 采样和后续对话轮次的反馈。它一开始会探索整个池，并不保证第一次选择就是最便宜或最好的模型。请用[评估指南](./evaluation.md)在自己的流量上把它与随机选择做对比。

## 让对话保持在同一模型上

如果希望后续轮次复用第一轮选用的模型，启用会话亲和：

```python
routing_config.update({
    "session_affinity": True,
    "session_affinity_ttl_seconds": 3600,
})
```

把 `main()` 换成这段两轮对话：

```python
async def main():
    messages = [{"role": "user", "content": "What is 2+2?"}]
    for turn in range(2):
        response = await router.acompletion(
            model="auto",
            messages=messages,
            metadata={"session_id": "arithmetic-demo"},
        )
        print("Selected model:", response.model)
        print(response.choices[0].message.content)
        if turn == 0:
            messages.append({
                "role": "assistant",
                "content": response.choices[0].message.content,
            })
            messages.append({"role": "user", "content": "And what is twice that?"})
```

两轮使用同一个会话 ID，应当打印出相同的模型。每个对话用不同的 ID，并复用同一个 `Router` 实例。如果没有 `session_id`，即使启用了亲和，路由器也会对每个请求重新分类。

亲和可以保住提供商的提示词缓存，但如果第一轮选中了昂贵的模型，后续廉价的追问也会留在它上面。升级机制可以改变这个绑定。路由 `plugins` 会禁用这条捷径，以保证自己的策略仍然生效；`classifier_plugin` 则不会。

## 处理超出模型上下文窗口的提示词

启用上下文窗口升级后，当所选层级装不下某个请求时，会把它移到更高的层级：

```python
routing_config.update({
    "enable_context_window_escalation": True,
    "context_window_escalation_buffer": 0.95,
})
```

路由器会估算输入大小，寻找空间足够的更高层级。它从 LiteLLM 的模型数据或该部署的 `model_info.max_input_tokens` 读取每个目标模型的上下文窗口。缓冲区预留输入窗口的 5%。这一机制要靠更高层级具备更大的上下文窗口才能起作用。

未知的窗口大小不会触发升级。如果没有哪个层级确定装得下，请求会留在原层级，仍可能在提供商侧失败。该选项不会截断你的提示词，也不保证一定装得下。完整行为参见[上下文窗口参考](/docs/proxy/auto_routing#context-window-escalation)。

接下来，在把配置用于你的应用之前，先[检查并评估路由](./evaluation.md)。
