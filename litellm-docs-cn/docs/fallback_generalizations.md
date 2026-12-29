---
title: "新模型的回退泛化规则"
description: "LiteLLM 如何为未映射的模型 ID 推断提供商与能力、精确条目如何优先，以及如何自定义成本映射规则。"
---

# 新模型的回退泛化规则

<SinceVersion v="1.92.0" />

LiteLLM 使用 `fallback_generalizations` 规则在某个模型 ID 尚未进入模型成本映射（model cost map）之前识别它。例如，未映射的 `claude-newfamily-5` 可以解析到 Anthropic 并获得 Claude 能力默认值，而不必等待成本映射更新。这不会在提供商处创建模型，也不保证提供商接受该模型。

规则位于 [model_prices_and_context_window.json](https://github.com/BerriAI/litellm/blob/main/model_prices_and_context_window.json) 顶层的 `fallback_generalizations.rules` 数组中。它们描述的是模型家族，而不是单个版本。成本映射中的精确条目始终优先，包括 `supports_reasoning: false` 这类取值。

该功能不会把失败的请求重试到另一个模型上。那类需求请参阅[路由回退](./proxy/reliability.md)。

## 看一个未映射模型的解析过程

这个示例使用内置成本映射，不发起推理请求。请在装好 Python 环境的 LiteLLM 源码目录中运行。

```bash
LITELLM_LOCAL_MODEL_COST_MAP=True uv run --no-sync python - <<'PY'
import litellm

model = "claude-newfamily-5"
print("Mapped entry:", model in litellm.model_cost)
print("Provider:", litellm.get_llm_provider(model=model)[1])
info = litellm.get_model_info(model=model)
for key in (
    "litellm_provider", "mode", "max_input_tokens", "max_output_tokens",
    "supports_reasoning", "supports_adaptive_thinking", "supports_tool_search",
    "input_cost_per_token", "output_cost_per_token",
):
    print(f"{key}: {info.get(key)}")
PY
```

你的输出会与下面的示意类似。能力与 Token 上限取决于你的 LiteLLM 安装所加载的成本映射。

```text
Mapped entry: False
Provider: anthropic
litellm_provider: anthropic
mode: chat
max_input_tokens: 200000
max_output_tokens: 64000
supports_reasoning: True
supports_adaptive_thinking: True
supports_tool_search: True
input_cost_per_token: 0
output_cost_per_token: 0
```

随包发布的能力规则刻意不带任何价格字段。命中规则提供的是能力，而不是价格估计。缺少输入/输出 Token 价格时 `get_model_info` 返回 0。这个 0 并不代表提供商免费提供该模型。需要花费追踪时，请通过[自定义定价](./proxy/custom_pricing.md)或[精确的成本映射条目](./provider_registration/add_model_pricing.md)补上核实过的费率。

## 匹配的工作方式

### 路由规则

路由规则在 `model_info` 中恰好只有一个键：字符串类型的 `litellm_provider`。第一条命中的路由规则生效。当既有的提供商推断无法识别一个未知 ID 时，`get_llm_provider` 才把这些规则当作最后的手段使用。路由规则不会为 `get_model_info` 贡献能力字段。

提供商推断同样影响 `anthropic/*` 这类虚拟密钥访问控制。访问检查会先解析裸模型 ID 的提供商，再与允许的提供商通配模式比较。因此一条路由规则可以让未映射的裸 Claude ID 匹配 `anthropic/*`。它不会绕过密钥权限，也不会配置部署。参见[通配路由](./wildcard_routing.md)。

### 能力规则

能力规则的 `model_info` 中没有 `litellm_provider` 键。它提供 `mode`、Token 上限、`supports_*` 标志等字段。所有命中的能力规则按文件顺序合并，同一字段后面的规则胜出。

`get_model_info` 会先尝试精确匹配与忽略大小写的成本映射查询，然后才用这些规则。未命中时，它按查找顺序尝试候选模型名，并采用第一个有能力规则命中的候选。调用方会把解析出的或请求中的提供商回填到 `litellm_provider`。能力规则本身不会为裸 ID 做路由。如果没有规则命中，就保持正常的模型未映射行为。

### 为已映射条目补全缺失字段

能力规则还可以把 `fill_missing_for_providers` 设为一个提供商字符串列表。对已映射且其提供商在该列表中的条目，被标记的命中规则只填充条目缺失的键。已有取值（包括 `false` 或 `null`）会被保留。被标记的规则之间遵循后者优先，但绝不会覆盖条目里已有的值。

该补全适用于 `chat` 与 `responses` 条目，缺省 mode 视为 `chat`。路由规则从不填充字段。没有这种按规则显式开启时，能力规则只作用于未映射的 ID。

## 规则字段与校验

`pattern` 是必填的正则字符串，`model_info` 是必填对象。LiteLLM 以 `re.IGNORECASE` 编译模式，并用 `re.search` 匹配。命中可以发生在候选名的任意位置；想匹配完整名称请使用 `^` 与 `$`。

`name` 用于在警告中标识规则，便于维护。`description` 向读者说明预期命中的范围，匹配引擎会忽略它。`fill_missing_for_providers` 可选，必须是提供商字符串列表。

请把路由规则与能力规则分开写。混合了 `litellm_provider` 与能力字段的规则、提供商不是字符串的规则、正则无效的规则、必填字段格式错误的规则都会被跳过并给出警告。旧的 `extends` 格式同样会被跳过并警告。请更新旧的自定义成本映射，不要指望它从另一条规则或模型继承。

## 自定义规则

先复制一份当前完整的成本映射，编辑其中的 `fallback_generalizations.rules` 数组，保留既有的模型条目和你仍需要的规则。加载的数组会整体替换现有规则，而不是追加。

例如，下面两条独立的规则会把一个假设的 Anthropic 托管的 `claude-example-5` 路由到 Anthropic 并为它开启推理支持。这是放在完整映射内部的 JSON 片段，不是一份可以整体替换的成本映射。

```json
{
  "fallback_generalizations": {
    "rules": [
      {
        "name": "example-routing",
        "pattern": "^claude-example-5$",
        "description": "Route this bare ID to Anthropic.",
        "model_info": {"litellm_provider": "anthropic"}
      },
      {
        "name": "example-capabilities",
        "pattern": "claude-example-5",
        "description": "Enable reasoning for this model under any namespace.",
        "fill_missing_for_providers": ["anthropic"],
        "model_info": {"supports_reasoning": true}
      }
    ]
  }
}
```

托管完整的 JSON 文档，并在导入 LiteLLM 之前设置 `LITELLM_MODEL_COST_MAP_URL`。例如指向 `https://example.com/model_prices_and_context_window.json`。启动时拉取失败会回退到内置映射，因此如果规则没有生效，请检查启动警告。

`LITELLM_LOCAL_MODEL_COST_MAP=True` 会选用安装包内的 `litellm/model_prices_and_context_window_backup.json`，而不是拉取远程映射。想在该模式下使用自定义规则，你需要把编辑好的完整映射打包到那个位置。该标志不是路径。若想改为从磁盘加载编辑后的完整映射，请把 `LITELLM_MODEL_COST_MAP_URL` 设为 `file://` URL <SinceVersion v="1.117.0" />（例如[从本地文件读取映射](./proxy/keep_prices_up_to_date.md#reading-the-map-from-a-local-file)）。加载在每个部署上的具体行为参见[模型成本映射加载](./proxy/model_cost_map.md)。

`litellm.register_model` 注册的是单个模型条目，而不是当前生效的泛化规则；它的 URL 注册路径会显式移除 `fallback_generalizations` 块。代理没有专门的 `config.yaml` 规则设置。代理部署的 `model_info` 与自定义定价描述的是一份部署，而不是正则规则。规则请通过加载的成本映射文档提供。

想为所有用户提议默认规则，请直接编辑主成本映射，并在 [test_fallback_generalizations.py](https://github.com/BerriAI/litellm/blob/main/tests/unit/litellm_core_utils/test_fallback_generalizations.py) 中补充覆盖。路由测试与能力测试分开写，并检查已映射条目保留自身取值。

要查看当前规则，请以 [LiteLLM main 分支成本映射中的 `fallback_generalizations` 块](https://github.com/BerriAI/litellm/blob/main/model_prices_and_context_window.json)为准。

## 实现

[规则引擎](https://github.com/BerriAI/litellm/blob/main/litellm/litellm_core_utils/fallback_generalizations.py)定义了校验与合并顺序。[提供商推断](https://github.com/BerriAI/litellm/blob/main/litellm/litellm_core_utils/get_llm_provider_logic.py)消费路由规则，[模型信息解析](https://github.com/BerriAI/litellm/blob/main/litellm/utils.py)消费能力规则，[成本映射加载器](https://github.com/BerriAI/litellm/blob/main/litellm/litellm_core_utils/get_model_cost_map.py)负责安装规则数组。
