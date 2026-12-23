JWT configuration reference | JWT 配置参考 | jwt-配置参考
Multiple identity providers | 多个身份提供商 | multiple-oidc-providers
Per-issuer configuration | 按 issuer 单独配置 | per-issuer-claim-mapping
Shared JWKS list | 共享 JWKS 列表 | 共享-jwks-列表
Supported tokens | 支持的令牌类型 | provider-compatibility
Sign in through an identity-aware proxy | 通过身份感知代理登录 | 通过身份感知代理登录
Key caching and provider outages | 密钥缓存与提供商故障 | caching-public-keys
Claim mappings | 声明映射 | tracking-end-users--internal-users--team--org
Add custom validation | 添加自定义校验 | custom-jwt-validate
Authenticate Kubernetes workloads | 对 Kubernetes 工作负载进行身份验证 | kubernetes-serviceaccount-authentication
1. Trust the cluster issuer | 1. 信任集群 issuer | 1-信任集群-issuer
2. Resolve the namespace's team | 2. 解析命名空间对应的团队 | 2-解析命名空间对应的团队
3. Mount a token with the matching audience | 3. 挂载带匹配受众的令牌 | 3-挂载带匹配受众的令牌
4. Call LiteLLM from the pod | 4. 从 Pod 调用 LiteLLM | 4-从-pod-调用-litellm
Authenticate AWS IAM workloads | 对 AWS IAM 工作负载进行身份验证 | aws-iam-workload-authentication
Before you begin | 开始之前 | 开始之前
1. Find your AWS account's issuer | 1. 查找你的 AWS 账户的 issuer | 1-查找你的-aws-账户的-issuer
2. Create the LiteLLM team | 2. 创建 LiteLLM 团队 | 2-创建-litellm-团队
3. Allow the workload to request tokens for this team | 3. 允许工作负载为该团队请求令牌 | 3-允许工作负载为该团队请求令牌
4. Configure LiteLLM to read the team ID | 4. 配置 LiteLLM 读取团队 ID | 4-配置-litellm-读取团队-id
5. Request an AWS token with the team ID | 5. 请求携带团队 ID 的 AWS 令牌 | 5-请求携带团队-id-的-aws-令牌
6. Call LiteLLM and check team usage | 6. 调用 LiteLLM 并检查团队用量 | 6-调用-litellm-并检查团队用量
7. Use the OpenAI SDK from your workload | 7. 在工作负载中使用 OpenAI SDK | 7-在工作负载中使用-openai-sdk
Troubleshooting and key rotation | 故障排查与密钥轮换 | 故障排查与密钥轮换
Bind JWTs to registered agents | 把 JWT 绑定到已注册的智能体 | 把-jwt-绑定到已注册的智能体
Troubleshooting | 故障排查 | 故障排查
