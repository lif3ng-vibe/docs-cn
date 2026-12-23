# CompatCanary

[CompatCanary](https://github.com/CognizenOrg/compatcanary) 是一款开源的一致性扫描器，面向 OpenAI 兼容端点。它通过 LiteLLM 代理发送确定性探针，并记录对话补全、流式、工具调用、结构化输出以及 Responses API 的实际表现。

从已配置的 LiteLLM 模型暴露的 Chat Completions 接口开始：

```bash
export OPENAI_API_KEY="your-litellm-key"
npx --yes compatcanary@latest scan \
  --base-url http://localhost:4000/v1 \
  --model your-model \
  --profile chat
```

使用 `--profile modern` 可以加入 Responses API 探针；使用 `--format markdown` 或 `--format json` 可以保存可审阅的证据，便于本地调试或在 CI 中使用。

详情请参阅[项目仓库](https://github.com/CognizenOrg/compatcanary)，以及[一套可复现的 LiteLLM 配置与已审阅的报告](https://github.com/CognizenOrg/compatcanary/blob/main/evidence/setups/litellm-1.91.1-github-models.md)。
