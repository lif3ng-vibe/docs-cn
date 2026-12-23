import Image from '@theme/IdealImage';
import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# LiteLLM 搭配 Presidio 进行 PII 脱敏——完整教程

本教程将带你搭建基于 Microsoft Presidio 与 LiteLLM 网关的 PII（Personally Identifiable Information，个人身份信息）脱敏方案。学完本教程后，你将拥有一套可用于生产的配置，能自动检测并脱敏 LLM 请求中的敏感信息。

## 你将学到什么

- 部署用于 PII 检测的 Presidio 容器
- 配置 LiteLLM 自动脱敏敏感数据
- 用真实示例测试 PII 脱敏
- 监控与追踪防护栏（guardrails）的执行
- 配置输出解析、多语言支持等高级特性

## 为什么使用 PII 脱敏？

在使用 LLM 时，用户可能无意间分享以下敏感信息：
- 信用卡号
- 电子邮箱地址
- 电话号码
- 社会安全号码
- 医疗信息（PHI）
- 姓名与地址

PII 脱敏会在这些信息到达 LLM 之前自动检测并抹除它们，既保护用户隐私，也帮助你满足 GDPR、HIPAA、CCPA 等法规的要求。

## 前置要求

开始本教程前，请确认你已具备：
- 机器上已安装 Docker
- 一把用于测试的 LiteLLM API 密钥或 OpenAI API 密钥
- 对 YAML 配置有基本了解
- `curl` 或类似的 HTTP 客户端用于测试

## 第 1 部分：部署 Presidio 容器

Presidio 由两个主要服务组成：
1. **Presidio Analyzer**：检测文本中的 PII
2. **Presidio Anonymizer**：对检测到的 PII 进行脱敏或抹除

### 第 1.1 步：用 Docker 部署

为 Presidio 创建一个 `docker-compose.yml` 文件：

```yaml
version: '3.8'

services:
  presidio-analyzer:
    image: mcr.microsoft.com/presidio-analyzer:latest
    ports:
      - "5002:3000"
    environment:
      - GRPC_PORT=5001
    networks:
      - presidio-network

  presidio-anonymizer:
    image: mcr.microsoft.com/presidio-anonymizer:latest
    ports:
      - "5001:3000"
    networks:
      - presidio-network

networks:
  presidio-network:
    driver: bridge
```

### 第 1.2 步：启动容器

```bash
docker-compose up -d
```

### 第 1.3 步：确认 Presidio 正在运行

测试 analyzer 端点：

```bash
curl -X POST http://localhost:5002/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "text": "My email is john.doe@example.com",
    "language": "en"
  }'
```

你应该会看到类似这样的响应：

```json
[
  {
    "entity_type": "EMAIL_ADDRESS",
    "start": 12,
    "end": 33,
    "score": 1.0
  }
]
```

✅ **检查点**：你的 Presidio 容器现已运行就绪！

## 第 2 部分：配置 LiteLLM 网关

现在让 LiteLLM 使用 Presidio 来自动脱敏 PII。

### 第 2.1 步：创建 LiteLLM 配置

创建一个 `config.yaml` 文件：

```yaml
model_list:
  - model_name: {{openai_small}}
    litellm_params:
      model: openai/{{openai_small}}
      api_key: os.environ/OPENAI_API_KEY

guardrails:
  - guardrail_name: "presidio-pii-guard"
    litellm_params:
      guardrail: presidio
      mode: "pre_call"  # Run before LLM call
      presidio_score_thresholds:  # optional confidence score thresholds for detections
        CREDIT_CARD: 0.8
        EMAIL_ADDRESS: 0.6
      pii_entities_config:
        CREDIT_CARD: "MASK"
        EMAIL_ADDRESS: "MASK"
        PHONE_NUMBER: "MASK"
        PERSON: "MASK"
        US_SSN: "MASK"
```

### 第 2.2 步：设置环境变量

```bash
export OPENAI_API_KEY="your-openai-key"
export PRESIDIO_ANALYZER_API_BASE="http://localhost:5002"
export PRESIDIO_ANONYMIZER_API_BASE="http://localhost:5001"
```

### 第 2.3 步：启动 LiteLLM 网关

```bash
litellm --config config.yaml --port 4000 --detailed_debug
```

你应该会看到表示防护栏已加载的输出：

```
Loaded guardrails: ['presidio-pii-guard']
```

✅ **检查点**：LiteLLM 网关已在启用 PII 脱敏的状态下运行！

## 第 3 部分：测试 PII 脱敏

让我们用多种类型的敏感数据来测试 PII 脱敏。

### 测试 1：基础 PII 检测

<Tabs>
<TabItem label="Request with PII" value="pii-request">

```bash
curl -X POST http://localhost:4000/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -d '{
    "model": "{{openai_small}}",
    "messages": [
      {
        "role": "user",
        "content": "My name is John Smith, my email is john.smith@example.com, and my credit card is 4111-1111-1111-1111"
      }
    ],
    "guardrails": ["presidio-pii-guard"]
  }'
```

</TabItem>

<TabItem label="What LLM Receives" value="masked">

LLM 收到的将是脱敏后的版本：

```
My name is <PERSON>, my email is <EMAIL_ADDRESS>, and my credit card is <CREDIT_CARD>
```

</TabItem>

<TabItem label="Response" value="response">

```json
{
  "id": "chatcmpl-123abc",
  "choices": [
    {
      "message": {
        "content": "I can see you've provided some information. However, I noticed some sensitive data placeholders. For security reasons, I recommend not sharing actual personal information like credit card numbers.",
        "role": "assistant"
      },
      "finish_reason": "stop"
    }
  ],
  "model": "{{openai_small}}"
}
```

</TabItem>
</Tabs>

### 测试 2：医疗信息（PHI）

```bash
curl -X POST http://localhost:4000/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -d '{
    "model": "{{openai_small}}",
    "messages": [
      {
        "role": "user",
        "content": "Patient Jane Doe, DOB 01/15/1980, MRN 123456, presents with symptoms of fever."
      }
    ],
    "guardrails": ["presidio-pii-guard"]
  }'
```

患者姓名和病历号将被自动脱敏。

### 测试 3：无 PII（正常请求）

```bash
curl -X POST http://localhost:4000/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -d '{
    "model": "{{openai_small}}",
    "messages": [
      {
        "role": "user",
        "content": "What is the capital of France?"
      }
    ],
    "guardrails": ["presidio-pii-guard"]
  }'
```

由于未检测到 PII，这个请求会原样通过。

✅ **检查点**：你已经成功测试了 PII 脱敏！

## 第 4 部分：高级配置

### 阻断敏感实体

除了脱敏，你还可以直接阻断包含特定 PII 类型的请求：

```yaml
guardrails:
  - guardrail_name: "presidio-block-guard"
    litellm_params:
      guardrail: presidio
      mode: "pre_call"
      pii_entities_config:
        US_SSN: "BLOCK"  # Block any request with SSN
        CREDIT_CARD: "BLOCK"  # Block credit card numbers
        MEDICAL_LICENSE: "BLOCK"
```

测试阻断行为：

```bash
curl -X POST http://localhost:4000/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -d '{
    "model": "{{openai_small}}",
    "messages": [
      {"role": "user", "content": "My SSN is 123-45-6789"}
    ],
    "guardrails": ["presidio-block-guard"]
  }'
```

预期响应：

```json
{
  "error": {
    "message": "Blocked PII entity detected: US_SSN by Guardrail: presidio-block-guard."
  }
}
```

### 输出解析（还原）

启用输出解析后，LLM 响应中被脱敏的占位符会自动替换回原始值：

```yaml
guardrails:
  - guardrail_name: "presidio-output-parse"
    litellm_params:
      guardrail: presidio
      mode: "pre_call"
      output_parse_pii: true  # Enable output parsing
      pii_entities_config:
        PERSON: "MASK"
        PHONE_NUMBER: "MASK"
```

**工作方式：**

1. **用户输入**："Hello, my name is Jane Doe. My number is 555-1234"
2. **LLM 收到**："Hello, my name is `<PERSON>`. My number is `<PHONE_NUMBER>`"
3. **LLM 响应**："Nice to meet you, `<PERSON>`!"
4. **用户收到**："Nice to meet you, Jane Doe!" ✨

### 多语言支持

为不同语言配置 PII 检测：

```yaml
guardrails:
  - guardrail_name: "presidio-spanish"
    litellm_params:
      guardrail: presidio
      mode: "pre_call"
      presidio_language: "es"  # Spanish
      pii_entities_config:
        CREDIT_CARD: "MASK"
        PERSON: "MASK"
        
  - guardrail_name: "presidio-german"
    litellm_params:
      guardrail: presidio
      mode: "pre_call"
      presidio_language: "de"  # German
      pii_entities_config:
        CREDIT_CARD: "MASK"
        PERSON: "MASK"
```

你也可以按请求覆盖语言：

```bash
curl -X POST http://localhost:4000/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -d '{
    "model": "{{openai_small}}",
    "messages": [
      {"role": "user", "content": "Mi tarjeta de crédito es 4111-1111-1111-1111"}
    ],
    "guardrails": ["presidio-spanish"],
    "guardrail_config": {"language": "fr"}
  }'
```

### 仅日志模式

只对日志应用 PII 脱敏（不影响真实的 LLM 请求）：

```yaml
guardrails:
  - guardrail_name: "presidio-logging"
    litellm_params:
      guardrail: presidio
      mode: "logging_only"  # Only mask in logs
      pii_entities_config:
        CREDIT_CARD: "MASK"
        EMAIL_ADDRESS: "MASK"
```

适用于以下场景：
- 你希望允许生产请求中出现 PII
- 但又需要满足日志合规要求
- 正在对接 Langfuse、Datadog 等

## 第 5 部分：监控与追踪

### 在 LiteLLM 界面上查看防护栏执行情况

如果你在使用 LiteLLM 管理界面（Admin UI），可以查看详细的防护栏追踪记录：

1. 进入 **Logs** 页面
2. 点击任意一条使用了防护栏的请求
3. 查看详细信息：
   - 检测到了哪些实体
   - 每次检测的置信度分数
   - 防护栏执行时长
   - 原始内容与脱敏后的内容对比

<Image 
  img={require('../../img/presidio_4.png')}
  style={{width: '60%', display: 'block', margin: '0'}}
/>

### 与 Langfuse 集成

如果你在向 Langfuse 记日志，防护栏信息会自动包含在内：

```yaml
litellm_settings:
  success_callback: ["langfuse"]

environment_variables:
  LANGFUSE_PUBLIC_KEY: "your-public-key"
  LANGFUSE_SECRET_KEY: "your-secret-key"
```

<Image 
  img={require('../../img/presidio_5.png')}
  style={{width: '60%', display: 'block', margin: '0'}}
/>

### 以编程方式访问防护栏元数据

你可以在自定义回调中访问防护栏元数据：

```python
import litellm

def custom_callback(kwargs, result, **callback_kwargs):
    # Access guardrail metadata
    metadata = kwargs.get("metadata", {})
    guardrail_results = metadata.get("guardrails", {})
    
    print(f"Masked entities: {guardrail_results}")
    
litellm.callbacks = [custom_callback]
```

## 第 6 部分：生产环境最佳实践

### 1. 性能优化

**对 pre_call 防护栏使用并行执行：**

```yaml
guardrails:
  - guardrail_name: "presidio-guard"
    litellm_params:
      guardrail: presidio
      mode: "during_call"  # Runs in parallel with LLM call
```

### 2. 按使用场景配置实体类型

**医疗健康应用：**

```yaml
pii_entities_config:
  PERSON: "MASK"
  MEDICAL_LICENSE: "BLOCK"
  US_SSN: "BLOCK"
  PHONE_NUMBER: "MASK"
  EMAIL_ADDRESS: "MASK"
  DATE_TIME: "MASK"  # May contain appointment dates
```

**金融应用：**

```yaml
pii_entities_config:
  CREDIT_CARD: "BLOCK"
  US_BANK_NUMBER: "BLOCK"
  US_SSN: "BLOCK"
  PHONE_NUMBER: "MASK"
  EMAIL_ADDRESS: "MASK"
  PERSON: "MASK"
```

**客服支持应用：**

```yaml
pii_entities_config:
  EMAIL_ADDRESS: "MASK"
  PHONE_NUMBER: "MASK"
  PERSON: "MASK"
  CREDIT_CARD: "BLOCK"  # Should never be shared
```

### 3. 高可用部署

生产部署请运行多个 Presidio 实例：

```yaml
version: '3.8'

services:
  presidio-analyzer-1:
    image: mcr.microsoft.com/presidio-analyzer:latest
    ports:
      - "5002:3000"
    deploy:
      replicas: 3
      
  presidio-anonymizer-1:
    image: mcr.microsoft.com/presidio-anonymizer:latest
    ports:
      - "5001:3000"
    deploy:
      replicas: 3
```

使用负载均衡器（nginx、HAProxy）分发请求。

### 4. 自定义实体识别

对于领域特定的 PII（例如内部员工 ID），可以创建自定义识别器：

创建 `custom_recognizers.json`：

```json
[
  {
    "supported_language": "en",
    "supported_entity": "EMPLOYEE_ID",
    "patterns": [
      {
        "name": "employee_id_pattern",
        "regex": "EMP-[0-9]{6}",
        "score": 0.9
      }
    ]
  }
]
```

在 LiteLLM 中配置：

```yaml
guardrails:
  - guardrail_name: "presidio-custom"
    litellm_params:
      guardrail: presidio
      mode: "pre_call"
      presidio_ad_hoc_recognizers: "./custom_recognizers.json"
      pii_entities_config:
        EMPLOYEE_ID: "MASK"
```

### 5. 测试策略

为你的 PII 脱敏创建测试用例：

```python
import pytest
from litellm import completion

def test_pii_masking_credit_card():
    """Test that credit cards are properly masked"""
    response = completion(
        model="{{openai_small}}",
        messages=[{
            "role": "user",
            "content": "My card is 4111-1111-1111-1111"
        }],
        api_base="http://localhost:4000",
        metadata={
            "guardrails": ["presidio-pii-guard"]
        }
    )
    
    # Verify the card number was masked
    metadata = response.get("_hidden_params", {}).get("metadata", {})
    assert "CREDIT_CARD" in str(metadata.get("guardrails", {}))

def test_pii_masking_allows_normal_text():
    """Test that normal text passes through"""
    response = completion(
        model="{{openai_small}}",
        messages=[{
            "role": "user",
            "content": "What is the weather today?"
        }],
        api_base="http://localhost:4000",
        metadata={
            "guardrails": ["presidio-pii-guard"]
        }
    )
    
    assert response.choices[0].message.content is not None
```

## 第 7 部分：故障排查

### 问题：防护栏失败：Presidio 返回非 JSON 响应

**症状：** 你收到类似 `expected application/json Content-Type but received text/html` 的报错。

**根因：** 你的 ingress 控制器或反向代理可能把发往 `/analyze` 或 `/anonymize` 的 POST 请求路由到了健康检查端点（如 `/health` 或 `/presidio-analyzer/health`），后者返回纯文本而不是 JSON。

**修复方法：** 确保 `PRESIDIO_ANALYZER_API_BASE` 和 `PRESIDIO_ANONYMIZER_API_BASE` 直接指向 Presidio 的 API 端点；或者确保 ingress 正确转发路径、不剥离路径，避免误转到纯文本的健康检查端点。

**验证方法：** 你可以用 `curl` 验证端点，返回的应该是 JSON 数组而不是 `text/html`：
```bash
curl -sv -X POST http://your-analyzer-endpoint/analyze \
  -H "Content-Type: application/json" \
  -d '{"text":"test","language":"en"}'
```

### 问题：Presidio 检测不到 PII

**检查 1：语言配置**

```bash
# Verify language is set correctly
curl -X POST http://localhost:5002/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "text": "Meine E-Mail ist test@example.de",
    "language": "de"
  }'
```

**检查 2：实体类型**

确保你要检测的实体类型已写进配置：

```yaml
pii_entities_config:
  CREDIT_CARD: "MASK"
  # Add all entity types you need
```

[查看全部支持的实体类型](https://microsoft.github.io/presidio/supported_entities/)

### 问题：Presidio 容器无法启动

**查看日志：**

```bash
docker-compose logs presidio-analyzer
docker-compose logs presidio-anonymizer
```

**常见问题：**
- 端口冲突（5001、5002 已被占用）
- 内存分配不足
- Docker 网络问题

### 问题：高延迟

**解决方案 1：使用 `during_call` 模式**

```yaml
mode: "during_call"  # Runs in parallel
```

**解决方案 2：扩展 Presidio 容器**

```yaml
deploy:
  replicas: 3
```

**解决方案 3：开启缓存**

```yaml
litellm_settings:
  cache: true
  cache_params:
    type: "redis"
```

## 结语

恭喜！🎉 你已经用 Presidio 和 LiteLLM 成功搭建了 PII 脱敏。现在你拥有了：

✅ 一套可用于生产的 PII 脱敏方案  
✅ 敏感信息自动检测  
✅ 多种配置选项（脱敏 vs 阻断）  
✅ 监控与追踪能力  
✅ 多语言支持  
✅ 生产部署最佳实践  

## 后续步骤

- **[查看全部支持的 PII 实体类型](https://microsoft.github.io/presidio/supported_entities/)**
- **[了解 LiteLLM 的其他防护栏](../proxy/guardrails/quick_start)**
- **[配置多个防护栏](/docs/proxy/guardrails/quick_start)**
- **[按 API 密钥配置防护栏](/docs/proxy/guardrails/quick_start#-按-api-密钥控制防护栏)**
- **[了解自定义防护栏](../proxy/guardrails/custom_guardrail)**

## 其他资源

- [Presidio 文档](https://microsoft.github.io/presidio/)
- [LiteLLM 防护栏参考](../proxy/guardrails/pii_masking_v2)
- [LiteLLM GitHub 仓库](https://github.com/BerriAI/litellm)
- [提交问题](https://github.com/BerriAI/litellm/issues)

---

**需要帮助？**加入我们的 [Discord 社区](https://discord.com/invite/wuPM9dRgDw)，或在 GitHub 上提交 issue！

### 抑制误报

Presidio 有时会触发误报。例如，较短的字母数字串可能被错误地标记为 `US_DRIVER_LICENSE`。

你可以使用 `presidio_score_thresholds` 或 `presidio_entities_deny_list` 来抑制这些误报。

```yaml
guardrails:
  - guardrail_name: presidio-pii
    litellm_params:
      guardrail: presidio
      mode: "pre_call"
      presidio_analyzer_api_base: "http://localhost:5002/"
      presidio_anonymizer_api_base: "http://localhost:5001/"
      
      # Use high score thresholds to reduce false positives
      presidio_score_thresholds:
        US_DRIVER_LICENSE: 0.85
        ALL: 0.5
      
      # Or exclude certain entity types entirely from detection
      presidio_entities_deny_list:
        - US_DRIVER_LICENSE
```
