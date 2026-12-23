import Image from '@theme/IdealImage';

# Claude Code - 预算状态栏

在 Claude Code 的状态栏中展示用户剩余的 LiteLLM 预算。状态栏会用该用户的虚拟密钥调用 [`/user/info`](../proxy/virtual_keys.md#花费追踪spend-tracking)，并显示 `user_info.max_budget` 与 `user_info.spend` 之差。

如果用户没有设置 `max_budget`，脚本不会输出任何内容。

## 前置要求

- Claude Code 已配置为使用 LiteLLM
- Claude Code 的虚拟密钥属于一个设置了 [`max_budget`](https://docs.litellm.ai/docs/proxy/budgets) 的用户
- 已安装 `curl` 和 `jq`

请使用用户虚拟密钥，而不是代理主密钥。不带 `user_id` 调用 `/user/info` 时，返回的是与认证密钥关联的用户。

## 1. 设置 LiteLLM 环境变量

设置代理根 URL，以及与 Claude Code 所用相同的虚拟密钥：

```bash
export LITELLM_BASE_URL="http://localhost:4000"
export LITELLM_API_KEY="$ANTHROPIC_AUTH_TOKEN"
```

`LITELLM_BASE_URL` 必须指向代理根地址，而不是 `/anthropic` 透传端点。

## 2. 创建状态栏脚本

把这个脚本保存为 `~/.claude/litellm-budget-statusline.sh`：

```bash
#!/bin/bash

BASE_URL="${LITELLM_BASE_URL:-${ANTHROPIC_BASE_URL:-}}"
API_KEY="${LITELLM_API_KEY:-${ANTHROPIC_AUTH_TOKEN:-${ANTHROPIC_API_KEY:-}}}"

[ -n "$BASE_URL" ] && [ -n "$API_KEY" ] || exit 0

BASE_URL="${BASE_URL%/}"
BASE_URL="${BASE_URL%/anthropic}"

USER_INFO=$(curl --silent --fail --max-time 2 \
  "${BASE_URL}/user/info" \
  --header "Authorization: Bearer ${API_KEY}") || exit 0

BUDGET=$(printf '%s' "$USER_INFO" | jq -r '
  if .user_info.max_budget == null then
    empty
  else
    [.user_info.max_budget, (.user_info.spend // 0)] | @tsv
  end
')

[ -n "$BUDGET" ] || exit 0

MAX_BUDGET=$(printf '%s' "$BUDGET" | cut -f1)
SPEND=$(printf '%s' "$BUDGET" | cut -f2)

awk -v max="$MAX_BUDGET" -v spend="$SPEND" 'BEGIN {
  remaining = max - spend
  if (remaining < 0) remaining = 0
  printf "LiteLLM budget: $%.2f remaining of $%.2f\n", remaining, max
}'
```

给脚本加上可执行权限：

```bash
chmod +x ~/.claude/litellm-budget-statusline.sh
```

两秒的超时可以避免缓慢或不可用的代理拖慢 Claude Code。API 报错以及没有配置预算的用户都会让状态栏保持空白。

## 3. 配置 Claude Code

把脚本加进 `~/.claude/settings.json`：

```json
{
  "statusLine": {
    "type": "command",
    "command": "~/.claude/litellm-budget-statusline.sh"
  }
}
```

Claude Code 会在每次助手响应后刷新状态栏。更多自定义选项见 [Claude Code 状态栏文档](https://code.claude.com/docs/en/statusline)。

## 示例

对于一个预算上限为 `$100`、已追踪花费为 `$24.35` 的用户，状态栏会显示：

```text
LiteLLM budget: $75.65 remaining of $100.00
```

剩余预算显示在 Claude Code 提示符下方：

<Image img={require('../../img/claude_code_budget_statusline.png')} style={{ width: '100%', maxWidth: '900px', height: 'auto' }} />
