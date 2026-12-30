Migrate from Portkey to LiteLLM | 从 Portkey 迁移到 LiteLLM | 从-portkey-迁移到-litellm
Feature comparison | 功能对比 | 功能对比
Performance at 50 RPS | 50 RPS 下的性能 | 50-rps-下的性能
Step 1: Translate `x-portkey-config` to `config.yaml` | 第 1 步：把 `x-portkey-config` 翻译成 `config.yaml` | 第-1-步把-x-portkey-config-翻译成-configyaml
Portkey config (before) | Portkey 配置（迁移前） | portkey-配置迁移前
LiteLLM `config.yaml` (after) | LiteLLM `config.yaml`（迁移后） | litellm-configyaml-迁移后
Step 2: Start the LiteLLM Gateway | 第 2 步：启动 LiteLLM 网关 | 第-2-步启动-litellm-网关
Step 3: Update your application client | 第 3 步：更新应用客户端 | 第-3-步更新应用客户端
Before (Portkey SDK) | 迁移前（Portkey SDK） | 迁移前-portkey-sdk
After (standard OpenAI SDK via LiteLLM) | 迁移后（经 LiteLLM 使用标准 OpenAI SDK） | 迁移后经-litellm-使用标准-openai-sdk
Step 4: Turn on governance and observability | 第 4 步：开启治理与可观测性 | 第-4-步开启治理与可观测性
