---
title: 搭配 Claude Code 与 Claude Desktop 使用 Auto Router
sidebar_label: Auto Router
description: 通过 LiteLLM auto router 为 Claude Code 与 Claude Desktop 做路由，涵盖网关模型发现的模型名过滤规则，以及决定路由器是否可选的组织允许清单要求。
---

# 搭配 Claude Code 与 Claude Desktop 使用 Auto Router

LiteLLM 的 [auto router](../proxy/auto_routing.md) 会把每个 Claude Code 请求交给能够处理它的最小模型，Claude Code 负载上的大部分节省正来自于此。把 Claude 指向一个 auto router，除了常规的 `ANTHROPIC_BASE_URL` 配置之外几乎没有额外工作：如果你的组织限制了可用模型，需要把路由器名称加进组织模型允许清单；如果想让模型选择器自己发现路由器而不是显式命名，则需要一个包含 `claude` 或 `anthropic` 的名称。

跳过允许清单这一步，路由器就会在 Claude Desktop 模型选择器里变灰不可选、在 CLI 的 `/model` 中消失，而且任何按名称选中它的尝试都会让会话以另一个模型启动，并提示 `Model "<name>" is restricted by your organization's settings. Using <model> instead.`。没有任何请求到达你的代理，LiteLLM 日志因此始终为空，问题看起来像路由 bug，实际上是客户端侧的策略检查。

## 给路由器起一个 Claude 接受的名字

对 Claude Code 自身而言，路由器名称只有一处讲究，而且比听上去更窄：网关模型发现（`CLAUDE_CODE_ENABLE_GATEWAY_MODEL_DISCOVERY=1`，见下文）会根据你代理的 `/v1/models` 响应填充 `/model` 选择器，只保留 `id` 字符串中任意位置包含 `claude` 或 `anthropic`（不区分大小写）的条目，响应里的其余内容全部丢弃。这就是全部过滤逻辑。`opus`、`sonnet`、`haiku`、`fable` 这类家族词没有单独的放行规则，也不会检查竞品厂商名，因此 `claude-auto` 和 `claude-smart-router` 能通过发现，`smart-router` 和裸 UUID 则不能，而 `claude-vs-gpt` 虽然点名了竞争对手也同样通过。

发现只是自动填充选择器的便利功能，不是路由器能否工作的闸门。把 `ANTHROPIC_MODEL` 指向任意 `model_name`，或者在 CLI 或 Claude Desktop 中把 `ANTHROPIC_CUSTOM_MODEL_OPTION` 设为它，Claude Code 就会原样发送这个字符串，客户端不会校验其形状，所以名为 `smart-router` 的路由器与 `claude-auto` 效果相同。发现机制会跳过的名字就用这个办法，不要为了满足一个只影响选择器的过滤规则去重命名路由器。

家族词真正让你付出代价的地方是下一节的允许清单，而不是客户端：`opus-auto` 在那里会被当作一个具体的 Opus 条目，从而禁用 `opus` 家族通配，使你仍想开放的其他每个 Opus 版本都得手动列出。把名字建立在 `claude` 上可以避免这一点。

```yaml title="config.yaml" keep-model-ids
model_list:
  - model_name: claude-auto
    litellm_params:
      model: auto_router/complexity_router
      complexity_router_config:
        tiers:
          SIMPLE:    claude-haiku-4-5
          MEDIUM:    claude-sonnet-5
          COMPLEX:   claude-sonnet-5
          REASONING: claude-opus-4-8
      complexity_router_default_model: claude-sonnet-5
```

如果想让智能体参照你的代理已经服务的模型来写这条配置，就告诉它 `run curl -fsSL https://docs.litellm.ai/skills/auto-router and follow the instructions`，并说明这个路由器是给 Claude Code 用的，这样它才会选一个可被接受的名字。

如果 API 调用方已经在用一个非 Anthropic 名称，可以在面向 Claude 的名称下再声明一条使用相同 `complexity_router_config` 的 `model_list` 条目，两边都保留。`router_settings.model_group_alias` 在这里行不通，因为别名解析发生在 auto router 分发之后，走别名的调用会以 `Unmapped LLM provider` 失败。

## 把路由器加进组织的允许清单

Claude for Teams 或 Claude for Enterprise 组织通过 Claude Code 托管设置中的 [`availableModels`](https://code.claude.com/docs/en/model-config#restrict-model-selection) 限制模型选择。该列表是一份允许清单，匹配对象可以是 `sonnet` 这类模型家族、版本前缀或完整模型 ID，因此由网关承载的路由器必须按其确切的 `model_name` 列出。

```json
{
  "availableModels": ["claude-auto", "sonnet", "haiku"]
}
```

管理员在 claude.ai 控制台的 **Admin Settings > Claude Code > Managed settings** 中设置这份清单，它同时覆盖 Claude Desktop 与 claude.ai 会话。指向 LiteLLM 的终端会话则需要通过 MDM 或托管设置文件下发同样的清单，因为只要 `ANTHROPIC_BASE_URL` 指向 Anthropic 以外的地方，Claude Code 就不会去拉取服务端托管设置。该文件在 macOS 上位于 `/Library/Application Support/ClaudeCode/managed-settings.json`，在 Linux 与 WSL 上位于 `/etc/claude-code/managed-settings.json`，在 Windows 上位于 `C:\Program Files\ClaudeCode\managed-settings.json`。

这份允许清单与 Enterprise 管理控制台的按模型限制是两个独立的控制项，后者管的是 Anthropic 自家模型而非自定义网关 ID。两者都会生效，因此路由器只有在列入 `availableModels`、且它路由到的模型未被组织限制时才可选。

## 把 Claude 指向路由器

CLI 方面，导出代理 URL、虚拟密钥和路由器名称。`ANTHROPIC_MODEL` 在启动时读取，所以要在启动 `claude` 之前设置。

```bash
export ANTHROPIC_BASE_URL=https://your-litellm-proxy.com
export ANTHROPIC_AUTH_TOKEN=sk-...
export ANTHROPIC_MODEL=claude-auto
```

如果想让路由器进入 `/model` 选择器而不只是成为启动模型，设置 `CLAUDE_CODE_ENABLE_GATEWAY_MODEL_DISCOVERY=1`，Claude Code 就会从代理的 `/v1/models` 填充选择器。发现机制关闭时，用 `ANTHROPIC_CUSTOM_MODEL_OPTION=claude-auto` 添加这一条目即可。

Claude Desktop 方面，在 **Developer > Configure Third-Party Inference** 下填入代理 URL 与虚拟密钥，然后在模型列表中选中路由器。[Claude Desktop 配置指南](../proxy/client_setup/claude_desktop.md)会逐屏讲解这个对话框。

## 客户端中显示的上下文窗口 {#context-window-shown-in-the-client}

LiteLLM 为路由器宣告的窗口与 Claude Code 实际工作的窗口是两个独立的数字，代理无法把自己的值推进客户端。对不被认作 Anthropic 模型的名称——网关路由器名称永远不是——Claude Code 会套用自己的默认值。在路由器的 `model_info` 里设置 `max_input_tokens` 只会改变 `/v1/models` 与 LiteLLM UI 报告的内容，既不影响客户端显示的值，也不影响它何时压缩上下文，所以两者不一致属于预期现象，不代表路由器配置有误。

客户端需要单独配置。`CLAUDE_CODE_AUTO_COMPACT_WINDOW`（或 `.claude/settings.json` 中的 `autoCompactWindow`）设置 Claude Code 在自动压缩前瞄准的上下文窗口，`autoCompactEnabled` 则用于关闭压缩。参见 Claude Code 的[模型配置](https://code.claude.com/docs/en/model-config)参考。

同样的分裂也适用于任何指向路由器的宿主工具：它显示的数字来自它对陌生名称的自身默认值，所以必须在宿主工具里设置。无论怎么设，代理侧的执行都不受影响，因为[上下文窗口检查与升级](../proxy/auto_routing.md#上下文窗口)针对的是路由器实际选中的分层模型，而不是路由器名称。

## 把虚拟密钥限定到路由器

给 Claude 客户端发一把只限路由器的密钥。

```bash
curl -X POST $LITELLM_PROXY_URL/key/generate \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY" \
  -H "Content-Type: application/json" \
  -d '{"models": ["claude-auto"]}'
```

模型发现会列出这把密钥能触达的一切，而 Claude Desktop 的 **Test connection** 之后会用发现到的某个模型（而不是你选中的那个）去探测 `/v1/messages`。一把权限过宽的密钥会让这变成某个无关部署上的连接失败，看起来就像路由器坏了。把密钥限定到 `claude-auto` 后，发现恰好只返回一个模型，探测也会命中路由器本身。通配路由名称在这里也值得检查，因为 `model_list` 里字面量 `claude-*` 条目会原样出现在 `/v1/models` 中，客户端一探测就 404。

## 故障排查

| 症状 | 原因 | 解决办法 |
| ------- | ----- | --- |
| 路由器在 Claude Desktop 或 claude.ai 模型选择器中变灰不可选 | `availableModels` 中缺少路由器名称 | 把确切的 `model_name` 加进允许清单并重启客户端 |
| CLI 启动时出现 `Model "<name>" is restricted by your organization's settings` | 同一份允许清单，需要下发到终端 | 通过 MDM 或 `managed-settings.json` 下发清单；管理控制台渠道触达不了走 `ANTHROPIC_BASE_URL` 的会话 |
| 尽管 `availableModels` 列出了路由器，它却始终不出现在选择器中 | 依赖发现机制，但名称缺少 `claude`/`anthropic`，因此从一开始就不会被发现 | 改个名字，或改用 `ANTHROPIC_CUSTOM_MODEL_OPTION` 直接添加，不要依赖发现 |
| Test connection 失败，并报出你从未选中的模型 | 密钥发现了路由器之外的模型，探测恰好选中其中一个 | 把虚拟密钥限定到路由器 |
| 编辑之后路由器从 `/v1/models` 和 Models 页面消失 | 旧版本构建在替换部署时不会重新链接内存中的路由器注册表 | 重启代理以从数据库重新加载，并升级到包含 [PR #34564](https://github.com/BerriAI/litellm/pull/34564) 的版本 |
| 客户端里显示的路由器上下文窗口看起来不对 | Claude Code 对不认识的模型名套用自己的默认值；代理的值仅作参考 | 在客户端上设置 `CLAUDE_CODE_AUTO_COMPACT_WINDOW` 或 `autoCompactWindow`。路由器上的 `model_info.max_input_tokens` 只改变 `/v1/models` 与 UI 报告的内容 |

## 相关文档

- [自动路由](../proxy/auto_routing.md)
- [Claude Code - 削减成本](./claude_code_cut_costs.md)
- [Claude Desktop 配置](../proxy/client_setup/claude_desktop.md)
- [虚拟密钥](../proxy/virtual_keys.md)
