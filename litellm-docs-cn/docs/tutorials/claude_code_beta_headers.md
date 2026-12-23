import Image from '@theme/IdealImage';

# Claude Code - 管理 Anthropic Beta 请求头

在 LiteLLM 上把 Claude Code 搭配非 Anthropic 提供商（Bedrock、Azure AI、Vertex AI）使用时，你需要确保只把受支持的 beta 请求头发给每个提供商。本指南说明如何为新的 beta 请求头添加支持，或修复无效 beta 请求头的报错。

## 什么是 Beta 请求头？

Anthropic 用 beta 请求头来启用 Claude 的实验性特性。使用 Claude Code 时，它可能会发送这样的 beta 请求头：

```
anthropic-beta: prompt-caching-scope-2026-01-05,advanced-tool-use-2025-11-20
```

但并非所有提供商都支持所有 Anthropic beta 特性。LiteLLM 使用 `anthropic_beta_headers_config.json` 来管理每个提供商支持哪些 beta 请求头。

## 常见报错信息

```bash
Error: The model returned the following errors: invalid beta flag
```

## LiteLLM 如何处理 Beta 请求头

LiteLLM 借助一个配置文件采用严格校验策略：

```
litellm/litellm/anthropic_beta_headers_config.json
```

这个 JSON 文件保存着每个提供商的 beta 请求头**映射**：
- **键**：输入的 beta 请求头名称（来自 Anthropic）
- **值**：提供商特有的请求头名称（不支持则为 `null`）
- **校验**：只有映射中存在且值不为 `null` 的请求头才会被转发

这比单纯过滤不受支持的请求头更严格——请求头必须被显式定义才允许通过。

## 为新的 Beta 请求头添加支持

Anthropic 发布新的 beta 特性时，你需要把它加进每个提供商的配置文件。

### 第 1 步：找到配置文件

在你的 LiteLLM 安装目录中找到该文件：

```bash
# If installed via pip
cd $(python -c "import litellm; import os; print(os.path.dirname(litellm.__file__))")

# The config file is at:
# litellm/anthropic_beta_headers_config.json
```

### 第 2 步：添加新的 Beta 请求头

打开 `anthropic_beta_headers_config.json`，把新请求头加进每个提供商的映射：

```json title="anthropic_beta_headers_config.json"
{
  "description": "Mapping of Anthropic beta headers for each provider. Keys are input header names, values are provider-specific header names (or null if unsupported). Only headers present in mapping keys with non-null values can be forwarded.",
  "anthropic": {
    "advanced-tool-use-2025-11-20": "advanced-tool-use-2025-11-20",
    "new-feature-2026-03-01": "new-feature-2026-03-01",
    ...
  },
  "azure_ai": {
    "advanced-tool-use-2025-11-20": "advanced-tool-use-2025-11-20",
    "new-feature-2026-03-01": "new-feature-2026-03-01",
    ...
  },
  "bedrock_converse": {
    "advanced-tool-use-2025-11-20": "tool-search-tool-2025-10-19",
    "new-feature-2026-03-01": null,
    ...
  },
  "bedrock": {
    "advanced-tool-use-2025-11-20": "tool-search-tool-2025-10-19",
    "new-feature-2026-03-01": null,
    ...
  },
  "vertex_ai": {
    "advanced-tool-use-2025-11-20": "tool-search-tool-2025-10-19",
    "new-feature-2026-03-01": null,
    ...
  }
}
```

**要点：**
- **受支持的请求头**：把值设为提供商特有的请求头名称（通常与键相同）
- **不受支持的请求头**：把值设为 `null`
- **请求头转换**：某些提供商使用不同的请求头名称（例如 Bedrock 把 `advanced-tool-use-2025-11-20` 映射为 `tool-search-tool-2025-10-19`）
- **字母序排列**：保持请求头按字母序排列，便于维护

### 第 3 步：重新加载配置（无需重启！）

**方式 1：不重启的动态重载** 

无需重启应用，你可以用环境变量和 API 端点动态重载 beta 请求头配置：

```bash
# Set environment variable to fetch from remote URL (Do this if you want to point it to some other URL)
export LITELLM_ANTHROPIC_BETA_HEADERS_URL="https://raw.githubusercontent.com/BerriAI/litellm/main/litellm/anthropic_beta_headers_config.json"

# Manually trigger reload via API (no restart needed!)
curl -X POST "https://your-proxy-url/reload/anthropic_beta_headers" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

**方式 2：定时自动重载** 

设置自动重载，始终跟上最新的 beta 请求头：

```bash
# Reload configuration every 24 hours
curl -X POST "https://your-proxy-url/schedule/anthropic_beta_headers_reload?hours=24" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

**方式 3：传统重启** 

如果你偏好传统方式，重启你的 LiteLLM 代理或应用：

```bash
# If using LiteLLM proxy
litellm --config config.yaml

# If using Python SDK
# Just restart your Python application
```

:::tip[零停机更新]
借助动态重载，你可以在**不重启服务**的情况下修复无效 beta 请求头的报错！这在停机代价高昂的生产环境中尤其有用。

完整文档见 [Auto Sync Anthropic Beta Headers](../proxy/sync_anthropic_beta_headers.md)。
:::

## 修复无效 Beta 请求头的报错

如果遇到 "invalid beta flag" 报错，说明有提供商不支持的 beta 请求头被发送了出去。

### 第 1 步：定位出问题的请求头

查看日志，确认是哪个请求头引起的：

```bash
Error: The model returned the following errors: invalid beta flag: new-feature-2026-03-01
```

### 第 2 步：更新配置

把该提供商的对应请求头值设为 `null`：

```json title="anthropic_beta_headers_config.json"
{
  "bedrock_converse": {
    "new-feature-2026-03-01": null
  }
}
```

### 第 3 步：重启并验证

重启应用，确认该请求头现在已被过滤掉。

## 向 LiteLLM 贡献修复

欢迎把你的修复贡献给社区！

### PR 中应包含什么

1. **更新配置文件**：把新的 beta 请求头加进 `litellm/anthropic_beta_headers_config.json`
2. **测试你的改动**：验证该请求头在每个提供商上都被正确过滤/映射
3. **文档**：附上提供商文档链接，说明哪些请求头受支持

### PR 描述示例

```markdown
## Add support for new-feature-2026-03-01 beta header

### Changes
- Added `new-feature-2026-03-01` to anthropic_beta_headers_config.json
- Set to `null` for bedrock_converse (unsupported)
- Set to header name for anthropic, azure_ai (supported)

### Testing
Tested with:
- ✅ Anthropic: Header passed through correctly
- ✅ Azure AI: Header passed through correctly  
- ✅ Bedrock Converse: Header filtered out (returns error without fix)

### References
- Anthropic docs: [link]
- AWS Bedrock docs: [link]
```


## Beta 请求头过滤的工作原理

当你经由 LiteLLM 发起请求时：

```mermaid
sequenceDiagram
    participant CC as Claude Code
    participant LP as LiteLLM
    participant Config as Beta Headers Config
    participant Provider as Provider (Bedrock/Azure/etc)

    CC->>LP: Request with beta headers
    Note over CC,LP: anthropic-beta: header1,header2,header3
    
    LP->>Config: Load header mapping for provider
    Config-->>LP: Returns mapping (header→value or null)
    
    Note over LP: Validate & Transform:<br/>1. Check if header exists in mapping<br/>2. Filter out null values<br/>3. Map to provider-specific names
    
    LP->>Provider: Request with filtered & mapped headers
    Note over LP,Provider: anthropic-beta: mapped-header2<br/>(header1, header3 filtered out)
    
    Provider-->>LP: Success response
    LP-->>CC: Response
```

### 过滤规则

1. **请求头必须存在于映射中**：未知的请求头会被过滤掉
2. **请求头的值不能为 `null`**：值为 `null` 的请求头会被过滤掉
3. **请求头转换**：请求头会被映射为提供商特有的名称（例如 Bedrock 上 `advanced-tool-use-2025-11-20` → `tool-search-tool-2025-10-19`）

### 示例

带这些请求头发起请求：

```
anthropic-beta: advanced-tool-use-2025-11-20,computer-use-2025-01-24,unknown-header
```

对 Bedrock Converse 而言：
- ✅ `computer-use-2025-01-24` → `computer-use-2025-01-24`（受支持，透传）
- ❌ `advanced-tool-use-2025-11-20` → 被过滤掉（config 中值为 null）
- ❌ `unknown-header` → 被过滤掉（不在 config 中）

发给 Bedrock 的结果：
```
anthropic-beta: computer-use-2025-01-24
```

## 动态配置管理（无需重启！）

### 环境变量

控制 LiteLLM 如何加载 beta 请求头配置：

| 变量 | 说明 | 默认值 |
|----------|-------------|---------|
| `LITELLM_ANTHROPIC_BETA_HEADERS_URL` | 拉取配置的 URL | GitHub main branch |
| `LITELLM_LOCAL_ANTHROPIC_BETA_HEADERS` | 设为 `True` 则只使用本地配置 | `False` |

**示例：使用自定义配置 URL**
```bash
export LITELLM_ANTHROPIC_BETA_HEADERS_URL="https://your-company.com/custom-beta-headers.json"
```

**示例：只使用本地配置（不远程拉取）**
```bash
export LITELLM_LOCAL_ANTHROPIC_BETA_HEADERS=True
```
## 提供商专属说明

### Bedrock
- Beta 请求头同时出现在 HTTP 请求头和请求体中（`additionalModelRequestFields.anthropic_beta`）
- 部分请求头会被转换（例如 `advanced-tool-use` → `tool-search-tool`）

### Azure AI
- 使用与 Anthropic 相同的请求头名称
- 部分特性尚未支持（查看 config 中的 `null` 值）

### Vertex AI
- 部分请求头会被转换为 Vertex AI 实现所用的名称
- 与 Anthropic 相比，支持的 beta 特性有限
