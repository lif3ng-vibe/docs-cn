# 为什么需要透传端点？

这些端点在两类场景下非常有用：

1. **把现有项目迁移**到 litellm 代理。例如：如果你的用户已经在生产环境里使用 Anthropic 的 SDK，只需改一下 base URL，就能获得成本追踪/日志/预算等能力。


2. **使用提供商特有的端点**。例如：想使用 [Vertex AI 的 Token 计数端点](https://docs.litellm.ai/docs/pass_through/vertex_ai#count-tokens-api)


## 你的请求是如何被处理的？

请求会被透传到提供商的端点，响应再被传回客户端。**中间不做任何转换。**

### 请求转发过程

1. **接收请求**：LiteLLM 在 `/provider/endpoint` 上接收你的请求
2. **认证**：校验你的 LiteLLM API 密钥，并将其映射为提供商的 API 密钥
3. **请求转换**：请求被改写为目标提供商 API 的格式
4. **转发**：请求被发送到真正的提供商端点
5. **响应处理**：提供商的响应直接返回给你

### 认证流程

```mermaid
graph LR
    A[Client Request] --> B[LiteLLM Proxy]
    B --> C[Validate LiteLLM API Key]
    C --> D[Map to Provider API Key]
    D --> E[Forward to Provider]
    E --> F[Return Response]
```

**要点：**
- 请求中使用你的 **LiteLLM API 密钥**，而不是提供商的密钥
- 提供商认证由 LiteLLM 在内部处理
- 同一套认证适用于所有透传端点

### 错误处理

**提供商错误**：按原始错误码和错误信息直接转发给你

**LiteLLM 错误**： 
- `401`：LiteLLM API 密钥无效
- `404`：提供商或端点不受支持
- `500`：内部路由/转发错误

### 优势

- **统一认证**：所有提供商共用一个 API 密钥
- **集中式日志**：所有请求都经由 LiteLLM 记录
- **成本追踪**：按提供商页面概览表所标注的情况追踪。LiteLLM 无法定价的自定义透传目标可以自行上报总额，见[透传成本与用量追踪](../proxy/pass_through_cost_tracking.md)。其余情况都会被记录日志但不计成本
- **访问控制**：与透传端点适用相同的权限
