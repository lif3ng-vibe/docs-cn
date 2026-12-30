Clientside LLM Credentials | 客户端侧 LLM 凭据 | 客户端侧-llm-凭据
Pass User LLM API Keys, Fallbacks | 传入用户 LLM API 密钥与回退 | 传入用户-llm-api-密钥与回退
Step 1: Define user model list & config | 步骤 1：定义用户模型列表与配置 | 步骤-1定义用户模型列表与配置
Step 2: Send user_config in `extra_body` | 步骤 2：在 extra_body 中传入 user_config | 步骤-2在-extra_body-中传入-user_config
Step 1: Define user model list & config | 步骤 1：定义用户模型列表与配置 | 步骤-1定义用户模型列表与配置-1
Step 2: Send `user_config` as a param to `openai.chat.completions.create` | 步骤 2：将 user_config 作为参数传给 openai.chat.completions.create | 步骤-2将-user_config-作为参数传给-openaichatcompletionscreate
Pass User LLM API Keys / API Base | 传入用户 LLM API 密钥与 API 地址 | 传入用户-llm-api-密钥与-api-地址
1. Enable configurable clientside auth credentials for a provider | 1. 为提供商启用可配置的客户端侧鉴权凭据 | 1为提供商启用可配置的客户端侧鉴权凭据
2. Test it! | 2. 测试一下 | 2-测试一下
Let clients choose a deployment's `model_id` | 让客户端选择部署的 `model_id` | 让客户端选择部署的-model_id
Pass provider-specific params (e.g. Region, Project ID, etc.) | 传入提供商特有参数（如区域、项目 ID 等） | 传入提供商特有参数如区域项目-id-等
Stored credentials (`litellm_credential_name`) | 已存储的凭据（`litellm_credential_name`） | 已存储的凭据litellm_credential_name
