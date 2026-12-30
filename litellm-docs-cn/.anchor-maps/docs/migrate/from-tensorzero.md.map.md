Migrate from TensorZero to LiteLLM | 从 TensorZero 迁移到 LiteLLM | 从-tensorzero-迁移到-litellm
Concept mapping | 概念映射 | 概念映射
Step 1: Translate `tensorzero.toml` to `config.yaml` | 第 1 步：把 `tensorzero.toml` 翻译成 `config.yaml` | 第-1-步把-tensorzerotoml-翻译成-configyaml
TensorZero `tensorzero.toml` (before) | TensorZero `tensorzero.toml`（迁移前） | tensorzero-tensorzerotoml-迁移前
LiteLLM `config.yaml` (after) | LiteLLM `config.yaml`（迁移后） | litellm-configyaml-迁移后
Step 2: Start the LiteLLM Gateway | 第 2 步：启动 LiteLLM 网关 | 第-2-步启动-litellm-网关
Step 3: Update your application client | 第 3 步：更新应用客户端 | 第-3-步更新应用客户端
Before (TensorZero Python SDK) | 迁移前（TensorZero Python SDK） | 迁移前-tensorzero-python-sdk
After (standard OpenAI SDK via LiteLLM) | 迁移后（经 LiteLLM 使用标准 OpenAI SDK） | 迁移后经-litellm-使用标准-openai-sdk
Step 4: Replace observability storage and add governance | 第 4 步：替换可观测性存储并加入治理 | 第-4-步替换可观测性存储并加入治理
