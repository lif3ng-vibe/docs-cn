---
title: Autorouter SDK
sidebar_label: Autorouter SDK
description: 在 Python 中构建一个为每条请求挑选模型的自动路由器。安装 LiteLLM、配置两个模型，然后看看是哪个模型在回答。
---

用 `litellm.Router` 为每条提示词挑选模型。模型与路由规则都在 Python 里定义，不需要代理服务器，也不需要企业版许可。

本例在两个 OpenAI 模型之间路由，使用的是本地启发式分类器。你需要准备 Python 和一个 OpenAI API 密钥（API key）；模型响应的费用照常产生。

## 1. 安装并设置 API 密钥

在你的项目目录里运行：

```bash
python -m pip install --upgrade litellm
```

在 [OpenAI 仪表板](https://platform.openai.com/api-keys)创建一个 API 密钥，然后在将要运行脚本的同一个终端里设置它（macOS 或 Linux）：

```bash
export OPENAI_API_KEY="YOUR_OPENAI_API_KEY"
```

把 `YOUR_OPENAI_API_KEY` 换成你自己的密钥。你的账号需要能访问示例中的两个模型。

## 2. 创建路由器

把下面的内容保存为 `autorouter.py`：

```python
import asyncio

from litellm import Router

routing_config = {
    "classifier_type": "heuristic",
    "tiers": {
        "SIMPLE": "fast",
        "MEDIUM": "fast",
        "COMPLEX": "capable",
        "REASONING": "capable",
    },
    "return_raw_model_name": True,
}

router = Router(
    model_list=[
        {
            "model_name": "fast",
            "litellm_params": {"model": "openai/{{openai_small}}"},
        },
        {
            "model_name": "capable",
            "litellm_params": {"model": "openai/{{openai_large}}"},
        },
        {
            "model_name": "auto",
            "litellm_params": {
                "model": "auto_router/complexity_router",
                "complexity_router_config": routing_config,
                "complexity_router_default_model": "capable",
            },
        },
    ]
)


async def main():
    response = await router.acompletion(
        model="auto",
        messages=[{"role": "user", "content": "What is 2+2?"}],
    )
    print("Selected model:", response.model)
    print(response.choices[0].message.content)


if __name__ == "__main__":
    asyncio.run(main())
```

在你的应用里调用 `auto`。分类器会给提示词评定复杂度层级：`SIMPLE` 和 `MEDIUM` 走 `fast`；`COMPLEX` 和 `REASONING` 走 `capable`。如果无法对请求分类，路由器会默认使用 `capable`。

## 3. 发送请求

```bash
python autorouter.py
```

脚本会打印选中的模型及其回答。示例输出：

```text
Selected model: {{openai_small}}
4
```

`return_raw_model_name=True` 会让选中的模型出现在 `response.model` 里。可以改改消息内容，试试你自己的提示词。启发式分类是根据提示词中的信号估算复杂度，所以在依赖它的判断之前，请先在你自己的请求上核对它的选择。

如果鉴权失败，请检查当前终端是否已设置 `OPENAI_API_KEY`。如果你的账号无法访问某个模型，把它的 `litellm_params.model` 换成你能访问的 OpenAI 模型。

## 后续步骤

把两个提供商模型名和层级分配改成适合你应用的组合。要换用其他提供商，配置好该提供商的凭据并使用它的 `provider/model` 名称即可；参见[全部支持的提供商](/docs/providers)。

[选择分类器](https://docs.litellm.ai/docs/autorouter_sdk/classifiers)可以按提示词复杂度、关键词或你自己的 Python 逻辑来路由；[配置路由](https://docs.litellm.ai/docs/autorouter_sdk/routing)可以使用模型池、把一段会话固定在同一个模型上，或处理长提示词；[查看与评估](https://docs.litellm.ai/docs/autorouter_sdk/evaluation)可以观察路由决策，并把回答与固定模型做对比。

完整的配置项列表见[配置参考](./proxy/auto_routing.md#full-config)。要通过 HTTP 服务多个应用，参见[网关设置](/docs/auto_router/setup)。
