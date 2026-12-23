# Harbor

[Harbor](https://github.com/laude-institute/harbor) 由 Terminal-Bench 团队打造，是一个用于评估和优化智能体与语言模型的框架。它使用 LiteLLM 调用 100 多家 LLM 提供商。

```bash
# Install
uv add harbor

# Run a benchmark with any LiteLLM-supported model
harbor run --dataset terminal-bench@2.0 \
   --agent claude-code \
   --model anthropic/{{anthropic_large}} \
   --n-concurrent 4
```

核心特性：
- 评估 Claude Code、OpenHands、Codex CLI 等智能体
- 构建并分享基准测试与环境
- 跨云提供商（Daytona、Modal）并行运行实验
- 为强化学习优化生成 rollout

- [GitHub](https://github.com/laude-institute/harbor)
- [文档](https://harborframework.com/docs)
