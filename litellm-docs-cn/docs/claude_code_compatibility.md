---
title: Claude Code 兼容性
sidebar_label: Claude Code 兼容性
---

import ClaudeCodeCompatibilityTable from '@site/src/components/ClaudeCodeCompatibilityTable';

# Claude Code × LiteLLM 兼容性矩阵

该矩阵由一个定时的 Devin 会话每天重新生成：它会让 [Claude Code CLI](https://docs.anthropic.com/en/docs/claude-code) 通过 LiteLLM 代理，在最新的正式 LiteLLM 版本（最新的纯 `vX.Y.Z` 标签）上运行测试。Claude 模型在 Anthropic、Bedrock、Vertex AI 和 Azure Foundry 上测试；GPT 模型在 OpenAI、Azure OpenAI 和 Bedrock Mantle 上测试。每个单元格会运行该提供商所服务的全部模型档位，只有全部通过才会变绿。

<ClaudeCodeCompatibilityTable />

## 图例

| 符号 | 含义 |
| --- | --- |
| ✅ | 该 `(feature, provider)` 单元格中每个受测模型档位均通过。 |
| ❌ | 至少一个模型档位未通过。上游报错列在表格下方。 |
| — | 该组合未运行测试。 |
| n/a | 不适用（例如提供商不提供此功能）。原因列在表格下方。 |

## 数据来源

矩阵 JSON 数据存放在 [`src/data/compatibility-matrix.json`](https://github.com/BerriAI/litellm-docs/blob/main/src/data/compatibility-matrix.json)。测试与生成 JSON 的脚本位于主仓库的 [`tests/e2e/claude_code/`](https://github.com/BerriAI/litellm/tree/main/tests/e2e/claude_code) 目录。
