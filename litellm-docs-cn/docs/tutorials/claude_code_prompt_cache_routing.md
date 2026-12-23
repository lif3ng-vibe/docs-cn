# Claude Code - 提示词缓存路由

Claude 的 [Prompt Caching](https://platform.claude.com/docs/en/build-with-claude/prompt-caching) 功能会尝试缓存提示词，并在后续 API 调用中复用已缓存的提示词，从而优化 API 用量。Claude Code 正在使用这一功能。

启用 LiteLLM [负载均衡](../proxy/load_balancing.md)时，为了让提示词缓存功能在 Claude Code 上继续生效，需要把 LiteLLM 配置为使用 `PromptCachingDeploymentCheck` 调用前检查（pre-call check）。该检查会记住使用了提示词缓存的 API 调用，并让后续试图使用该提示词缓存的 API 调用路由到发生缓存写入的那个模型部署。

## 设置步骤

1. 配置路由器使用 `PromptCachingDeploymentCheck`（通过设置 `optional_pre_call_checks` 属性），并配置模型使其能访问多个 Claude 部署；下面给出一个多 AWS 账户的示例（分别称为 `account-1` 和 `account-2`，通过 `aws_profile_name` 属性指定）：
```yaml
router_settings:
  optional_pre_call_checks: ["prompt_caching"]

model_list:
- litellm_params:
    model: us.anthropic.{{anthropic}}
    aws_profile_name: account-1
    aws_region_name: us-west-2
  model_info:
    litellm_provider: bedrock
  model_name: us.anthropic.{{anthropic}}
- litellm_params:
    model: us.anthropic.{{anthropic}}
    aws_profile_name: account-2
    aws_region_name: us-west-2
  model_info:
    litellm_provider: bedrock
  model_name: us.anthropic.{{anthropic}}
```
2. 运行 Claude Code：
   1. 启动 Claude Code，它会发起一次预热 API 调用，尝试缓存自己的预热提示词和系统提示词。
   2. 等待几秒，然后退出 Claude Code 再重新打开。
   3. 你会看到预热 API 调用成功命中缓存（如果你在 VS Code 这类 IDE 中使用 Claude Code，请确保在本节第 2.1 步和第 2.2 步之间不做任何操作，否则可能无法命中缓存）：
      1. 在管理界面中打开 [LiteLLM Request Logs 页面](../proxy/ui_logs.md)
      2. 点击单条请求，查看 (a) 缓存创建与缓存读取的 Token 数；以及 (b) Model ID。特别地，第 2.1 步的 API 调用应显示一次缓存写入，第 2.2 步的 API 调用应显示一次缓存读取；此外，两次的 Model ID 应当相同（说明 API 调用被转发到了同一个 AWS 账户）。

## 相关文档

- [Claude Code - 快速上手](./claude_responses_api.md)
- [Claude Code - 细粒度成本追踪](./claude_code_customer_tracking.md)
- [Claude Code - 插件市场](./claude_code_plugin_marketplace.md)
- [Claude Code - WebSearch](./claude_code_websearch.md)
- [Proxy - 负载均衡](../proxy/load_balancing.md)
