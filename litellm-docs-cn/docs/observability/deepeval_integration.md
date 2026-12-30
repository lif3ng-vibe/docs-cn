---
title: "DeepEval 追踪接入 LiteLLM：Confident AI"
sidebar_label: "DeepEval"
description: "使用 deepeval 回调把 LiteLLM Python SDK 的追踪数据发送到 Confident AI（DeepEval 平台），以调试、监控并评估 LLM 调用。"
---

import Image from '@theme/IdealImage';

# DeepEval

### DeepEval 是什么？
[DeepEval](https://deepeval.com) 是一款开源的 LLM 评估框架（[Github](https://github.com/confident-ai/deepeval)）。 

### Confident AI 是什么？

[Confident AI](https://documentation.confident-ai.com)（即 ***deepeval*** 平台）为团队提供 Observatory，用于追踪与监控 LLM 应用，可以理解为 LLM 应用领域的 Datadog。通过 Observatory 你可以：

- 实时发现并调试 LLM 应用中的问题
- 用强大的过滤器搜索与分析历史生成数据
- 收集用户对模型响应的人工反馈
- 运行评估来度量并改进性能
- 追踪成本与延迟，优化资源使用

<Image img={require('../../img/deepeval_dashboard.png')} />

### 快速上手

```python
import os
import time
import litellm


os.environ['OPENAI_API_KEY']='<your-openai-api-key>'
os.environ['CONFIDENT_API_KEY']='<your-confident-api-key>'

litellm.success_callback = ["deepeval"]
litellm.failure_callback = ["deepeval"]

try:
    response = litellm.completion(
        model="{{openai_small}}",
        messages=[
            {"role": "user", "content": "What's the weather like in San Francisco?"}
        ],
    )
except Exception as e:
    print(e)

print(response)
```

:::info
登录 [Confident AI](https://app.confident-ai.com/project) 平台即可获取你的 `CONFIDENT_API_KEY`。 
:::

## 支持与 Deepeval 团队交流
- [Confident AI 文档 📝](https://documentation.confident-ai.com)
- [平台 🚀](https://confident-ai.com)
- [社区 Discord 💭](https://discord.gg/wuPM9dRgDw)
- 支持邮箱 ✉️ support@confident-ai.com
