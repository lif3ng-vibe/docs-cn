---
title: 前缀块哈希 ID
description: 在花费日志中记录带密钥的提示词前缀块 ID，用于合成流量回放，而无需保留提示词文本。
---

# 前缀块哈希 ID

<SinceVersion v="1.111.0" />

可选启用的 `prefix_block_hashes` 回调会记录哪些请求共享同一个提示词前缀（但不会把提示词本身存进哈希元数据）。之后你可以把这些 ID 与花费日志中已有的输入/输出 Token 数结合起来，生成 Mooncake 风格的追踪文件，用于生产流量回放（例如用 AIPerf 做基准测试，或为 GuideLLM 做追踪转换流程）。回调本身不会导出追踪文件，也不会回放流量。

每个 ID 代表一段 Token 块以及它之前的所有块。共享同一分词前缀的请求会拥有相同的开头 ID，并在输入出现差异后开始分叉。回调使用链式 HMAC-SHA256 摘要，每个 ID 截断为 16 个十六进制字符，并包含最后不完整的块。

## 启用回调

在代理的进程环境中设置一个专用的高熵密钥。例如，在启动代理之前生成一个：

```bash
export LITELLM_PREFIX_BLOCK_HASHES_SECRET="$(openssl rand -hex 32)"
```

要让各处的 ID 可以互相对照，请把该值保存在密钥管理器中，并在多个 worker 和多次重启之间复用。该设置不会回退到 `LITELLM_SALT_KEY` 或主密钥。更换密钥就会改变所有 ID。

把该回调加入现有的代理配置并重启代理：

```yaml
litellm_settings:
  callbacks: ["prefix_block_hashes"]
```

请使用带数据库的代理并启用[花费追踪](./cost_tracking.md)，以便把这些 ID 保存在 `LiteLLM_SpendLogs` 中。该回调不会开启提示词存储，不会停用其他日志回调，也不会改动你现有的提示词保留设置。如果你要求不保留提示词，需要另外单独检查你的提示词保留设置。

默认块大小为 512 个 Token。要使用其他大小，请在启动前设置 `LITELLM_PREFIX_BLOCK_HASHES_BLOCK_SIZE`，然后重启：

```bash
export LITELLM_PREFIX_BLOCK_HASHES_BLOCK_SIZE=64
```

可选的 `LITELLM_PREFIX_BLOCK_HASHES_MAX_CHARS` 设置会限制分词前序列化提示词的长度。默认为 65,536 个字符（若 `TOKEN_COUNTER_MAX_EXACT_CHARS` 更小则取后者）。它接受不超过 `TOKEN_COUNTER_MAX_EXACT_CHARS` 的正整数（这是字符预算，不是 Token 预算）。请在启动前设置，然后重启代理：

```bash
export LITELLM_PREFIX_BLOCK_HASHES_MAX_CHARS=32768
```

## 从花费日志中读取 ID

流式与非流式对话请求都会写入花费日志行的 `metadata.spend_logs_metadata.prefix_block_hashes`。已有的 `spend_logs_metadata` 条目当然会原样保留。下面是一条示例记录（省略了所有无关字段）：

```json
{
  "startTime": "2026-11-17T00:00:00.000Z",
  "prompt_tokens": 655,
  "completion_tokens": 52,
  "metadata": {
    "spend_logs_metadata": {
      "prefix_block_hashes": {
        "block_size": 512,
        "hash_ids": ["a1b2c3d4e5f60718", "b2c3d4e5f6071829"]
      }
    }
  }
}
```

这些是由内容推导出的指纹，绝不构成匿名性保证。在相同密钥和分词配置下，读者仍可能对前缀进行比对。请妥善保护密钥，并确保日志不会泄露给不该访问的人。

## 何时跳过哈希

哈希是可选的，且遵循失败放行（fail-open）原则。如果密钥缺失或为空、序列化后的提示词过长（即超出字符预算）、出现序列化错误或分词器错误，哈希就会被直接跳过，请求保持原样，不会失败。跳过与报错详情会以 debug 级别记录。

当日志路径被配置为对消息做脱敏时（包括全局 `litellm_settings.turn_off_message_logging: true` 以及任何适用的按请求脱敏控制），该回调也会跳过哈希。对于客户端传入的 `turn_off_message_logging`，部署必须通过 `litellm_params.configurable_clientside_auth_params` 显式允许该字段，例如：

```yaml
model_list:
  - model_name: replay-model
    litellm_params:
      model: openai/{{openai_small}}
      api_key: os.environ/OPENAI_API_KEY
      configurable_clientside_auth_params: ["turn_off_message_logging"]
```

之后客户端就可以在请求体中发送 `"turn_off_message_logging": true`。如果客户端没有相应的客户端侧权限，代理认证可以在回调尚未运行之前就拒绝这一覆盖。回调的失败放行行为不会绕过认证。全局设置与请求头控制见[消息日志控制](./logging.md#%E8%84%B1%E6%95%8F%E6%B6%88%E6%81%AF%E4%B8%8E%E5%93%8D%E5%BA%94%E5%86%85%E5%AE%B9)。

worker 的并发处理数受 `TOKEN_COUNTER_MAX_CONCURRENT_COUNTS` 限制（每个进程默认 4 个）。如果所有哈希槽位都已占满，请求会直接跳过哈希，而不是排队等待槽位。非对话类调用类型以及没有非空 `messages` 列表的请求也保持原样。支持的调用类型为 `completion` 和 `acompletion`。

## 把日志行转换为 Mooncake 追踪

[AIPerf 的 Mooncake 追踪格式](https://docs.nvidia.com/aiperf/dev/benchmark-modes/trace-replay-with-mooncake-traces)用 `timestamp` 表示以毫秒为单位的到达时间，用 `input_length` 和 `output_length` 表示 Token 数，并支持可选的整数型 `hash_ids`。请把十六进制 ID 转换成整数，而不是直接传字符串。

下面的脚本从 stdin 读取导出的花费日志行组成的 JSON 数组，并输出 JSONL。它会跳过没有 ID 或没有计费提示词 Token 的行；可以处理以对象或 JSON 字符串两种形式导出的元数据；并把时间戳转换为相对于它保留的第一条请求的时间。LiteLLM 的分词器统计出的块数可能多于或少于提供商计费的块数，而只要某个请求的哈希 ID 数超过其 `input_length` 所能覆盖的块数，或某个哈希 ID 在不同请求中块大小不一致，AIPerf 就会拒绝整份追踪文件。因此脚本把 `input_length` 设为计费 Token 数，并且只保留计费 Token 数所能覆盖的 ID。随后它让每个 ID 固定一个块大小（如果任何请求把它作为整块，则取整块；否则取被最多请求使用的大小，若并列则取较大者），并在需要其他大小的请求上把它作为最后一个 ID 丢弃。被丢弃的块在回放时会被当作全新文本，因此共享提示词的请求（例如对话中的下一轮，或重复发送的相同请求）回放时共享的块数可能比其花费记录显示的少一块。AIPerf 本来就能接受的追踪文件会原样输出。要得到可对照的追踪文件，请使用同一个模型/分词器配置、同一个密钥和同一个块大小导出行。

```python
import json
import math
import sys
from collections import Counter, defaultdict
from datetime import datetime

records = []
for row in json.load(sys.stdin):
    metadata = row["metadata"]
    if isinstance(metadata, str):
        metadata = json.loads(metadata)
    hashes = (metadata or {}).get("spend_logs_metadata", {}).get("prefix_block_hashes")
    if hashes and hashes["hash_ids"] and row["prompt_tokens"]:
        started = datetime.fromisoformat(row["startTime"].replace("Z", "+00:00"))
        block_size = hashes["block_size"]
        hash_ids = hashes["hash_ids"][:math.ceil(row["prompt_tokens"] / block_size)]
        last_block = min(row["prompt_tokens"] - (len(hash_ids) - 1) * block_size, block_size)
        records.append((started, row, hash_ids, block_size, last_block))

block_sizes = defaultdict(Counter)
for _, _, hash_ids, block_size, last_block in records:
    for hash_id in hash_ids[:-1]:
        block_sizes[hash_id][block_size] += 1
    block_sizes[hash_ids[-1]][last_block] += 1


def kept_size(hash_id, block_size):
    sizes = block_sizes[hash_id]
    if block_size in sizes:
        return block_size
    return max(sizes, key=lambda size: (sizes[size], size))


records.sort(key=lambda record: record[0])
for started, row, hash_ids, block_size, last_block in records:
    if last_block != kept_size(hash_ids[-1], block_size):
        hash_ids = hash_ids[:-1]
    print(json.dumps({
        "timestamp": (started - records[0][0]).total_seconds() * 1000,
        "input_length": row["prompt_tokens"],
        "output_length": row["completion_tokens"],
        "hash_ids": [int(value, 16) for value in hash_ids],
    }))
```

把它保存为 `spend_to_mooncake.py`，然后运行 `python3 spend_to_mooncake.py < spend_rows.json > mooncake.jsonl`。如果输入是空数组，或导出数据中没有任何带哈希的行，就不会生成任何追踪条目。你必须使用记录了 Token 用量的成功请求行。请确保你的回放工具的合成块配置与存储的 `block_size` 一致（上面四字段形式的追踪文件并不包含它）。其他工具（例如 GuideLLM）可能需要各自的导入或转换步骤。

## 分词器与回放限制

回调先把工具序列化为按键排序的 JSON，再序列化每条消息的角色与文本（如果存在 `tool_calls`、`tool_call_id` 和 `name`，也会一并包含）。它只取内容列表中的文本部分，忽略所有非文本部分（例如图片、文件、音频）。文本相同但非文本部分不同的请求会得到相同的 ID，因此回放会把它们视为共享整块，即使两者共同的文本只有几个 Token。分词使用 LiteLLM 基于模型的 `encode` 选择及其默认编码回退。

这是一种确定性表示，而不是提供商真实的对话模板。提供商统计的输入 Token 数可能与序列化后的 Token 数不同，因此 `len(hash_ids)` 并不一定等于 `prompt_tokens` 划分出的块数。追踪文件的长度请使用花费记录中的真实 Token 数，并把前缀 ID 视为共享程度的近似，而不是缓存命中的预测。回放生成的是内容，并不能还原原始提示词。比较 ID 时，必须保持分词器、序列化方式、块大小和密钥完全一致。
