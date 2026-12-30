import Image from '@theme/IdealImage';
import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# OpenCode 快速上手

本教程演示如何把 OpenCode 接入你已有的 LiteLLM 实例，并在模型之间切换。

要把你的 OpenCode Go 订阅用作上游服务，见 [OpenCode Go](../providers/opencode_go.md)。想要一个零配置、无需 Docker 或数据库的本地代理，运行 `litellm --local` 与 `lite opencode --local` 即可；见[本地快速上手](../proxy/local_quick_start.md)。

:::info

通过这套集成，你可以在 OpenCode 中使用 LiteLLM 支持的任何模型，同时获得集中认证、用量统计与成本控制。

:::

<br />

### 视频演示

<iframe width="840" height="500" src="https://www.loom.com/embed/00791498f1d84e4ba6d7476bd2e1442f" frameBorder="0" allowFullScreen></iframe>

## 前置要求

- LiteLLM 已配置并正在运行（例如 `http://localhost:4000`）
- LiteLLM API 密钥

## 安装

### 第 1 步：安装 OpenCode

选择你偏好的安装方式：

<Tabs>
<TabItem value="curl" label="One-line install (recommended)">

```bash
curl -fsSL https://opencode.ai/install | bash
```

</TabItem>
<TabItem value="npm" label="NPM">

```bash
npm install -g opencode-ai
```

</TabItem>
<TabItem value="homebrew" label="Homebrew">

```bash
brew install sst/tap/opencode
```

</TabItem>
</Tabs>

验证安装：

```bash
opencode --version
```

### 第 2 步：配置 LiteLLM 提供商

创建你的 OpenCode 配置文件。可以根据需要放在不同位置：

**配置文件位置：**
- **全局**：`~/.config/opencode/opencode.json`（对所有项目生效）
- **项目**：项目根目录下的 `opencode.json`（仅针对当前项目）
- **自定义**：设置 `OPENCODE_CONFIG` 环境变量

创建 `~/.config/opencode/opencode.json`（全局配置）：

```json
{
  "$schema": "https://opencode.ai/config.json",
  "provider": {
    "litellm": {
      "npm": "@ai-sdk/openai-compatible",
      "name": "LiteLLM",
      "options": {
        "baseURL": "http://localhost:4000/v1"
      },
      "models": {
        "{{openai_large}}": {
          "name": "GPT-5.6 Terra"
        },
        "{{anthropic}}": {
          "name": "Claude Sonnet 5"
        },
        "deepseek-chat": {
          "name": "DeepSeek Chat"
        }
      }
    }
  }
}
```

:::tip
"models" 对象里的键（例如 "gpt-5.6-terra"、"claude-sonnet-5"）应当与 LiteLLM 配置中的 `model_name` 值一致。"name" 字段是一个友好的显示名，会作为别名出现在 OpenCode 中。

如果某个模型支持图像，它还需要一个 `modalities` 条目；参见[启用图像与视觉输入](#enabling-image-and-vision-input)。
:::

### 第 3 步：连接 LiteLLM 提供商

启动 OpenCode：

```bash
opencode
```

添加你的 API 密钥：

```bash
/connect
```

然后：
- **输入提供商名称**：`LiteLLM`（必须与配置中的 "name" 字段完全一致）
- **输入你的 LiteLLM API 密钥**：你的 LiteLLM 主密钥或虚拟密钥

### 第 4 步：切换模型

在 OpenCode 中运行：

```bash
/models
```

从你的 LiteLLM 配置中选择任意模型。OpenCode 会把所有请求都路由到你的 LiteLLM 实例。

## 高级配置

### 模型参数

你可以自定义模型参数，例如上下文上限：

```json
{
  "$schema": "https://opencode.ai/config.json",
  "provider": {
    "litellm": {
      "npm": "@ai-sdk/openai-compatible",
      "name": "LiteLLM",
      "options": {
        "baseURL": "http://localhost:4000/v1"
      },
      "models": {
        "{{openai_large}}": {
          "name": "GPT-5.6 Terra",
          "limit": {
            "context": 922000,
            "output": 128000
          }
        },
        "{{anthropic}}": {
          "name": "Claude Sonnet 5",
          "limit": {
            "context": 1000000,
            "output": 128000
          }
        }
      }
    }
  }
}
```

### 启用图像与视觉输入 {#enabling-image-and-vision-input}

OpenCode **不会**从 `/v1/models` 端点探测模型能力。OpenAI 的模型列表 schema 中没有表示模态的字段，因此它无东西可读。自定义 `@ai-sdk/openai-compatible` 提供商下的模型于是回退到纯文本输入。

这个行为发生在客户端且悄无声息：OpenCode 检查模型声明的输入模态，发现没有 `image`，就会**在请求发出之前把图像附件剥掉**。LiteLLM 根本收不到图像，模型则会表现得好似你什么都没发过。

在 OpenCode 配置中，为每个具备视觉能力的模型声明 `modalities`：

```json
{
  "$schema": "https://opencode.ai/config.json",
  "provider": {
    "litellm": {
      "npm": "@ai-sdk/openai-compatible",
      "name": "LiteLLM",
      "options": {
        "baseURL": "http://localhost:4000/v1"
      },
      "models": {
        "{{anthropic}}": {
          "name": "Claude Sonnet 5",
          "modalities": { "input": ["text", "image"], "output": ["text"] }
        },
        "{{openai_large}}": {
          "name": "GPT-5.6 Terra",
          "modalities": { "input": ["text", "image"], "output": ["text"] }
        },
        "deepseek-chat": {
          "name": "DeepSeek Chat"
        }
      }
    }
  }
}
```

对 `deepseek-chat` 这类纯文本模型不要声明 `modalities`；给一个无法接收图像的模型声明 `image` 输入，只会把失败从客户端转移到提供商一侧。

:::warning
在 LiteLLM `config.yaml` 的 `model_info` 下设置 `supports_vision: true` **解决不了**这个问题。该标志影响的是 LiteLLM 自己的路由与成本逻辑，不会暴露在 `/v1/models` 上，而且即便暴露，OpenCode 也不会去读它。OpenCode 配置里的 `modalities` 是唯一能声明这一点的地方。
:::

#### Auto Router 与其他模型组

对 OpenCode 来说，模型组只是另一个模型名，因此 [Auto Router](../proxy/auto_routing) 条目同样需要这样的声明，即使它背后的模型都具备视觉能力：

```json
{
  "models": {
    "smart-router": {
      "name": "Smart Router",
      "modalities": { "input": ["text", "image"], "output": ["text"] }
    }
  }
}
```

只有当路由器可能选中的每个层级都支持图像时，才声明 `image` 输入。只要有一个层级是纯文本的，带图像的请求就会在路由落到那一层时失败。

### 多提供商配置

你可以配置多个 LiteLLM 实例，或与其他提供商混用：

<Tabs>
<TabItem value="multi-litellm" label="Multiple LiteLLM Instances">

```json
{
  "$schema": "https://opencode.ai/config.json",
  "provider": {
    "litellm-prod": {
      "npm": "@ai-sdk/openai-compatible",
      "name": "LiteLLM Production",
      "options": {
        "baseURL": "https://your-prod-instance.com/v1"
      },
      "models": {
        "{{openai_large}}": {
          "name": "GPT-5.6 Terra (Production)"
        }
      }
    },
    "litellm-dev": {
      "npm": "@ai-sdk/openai-compatible",
      "name": "LiteLLM Development",
      "options": {
        "baseURL": "http://localhost:4000/v1"
      },
      "models": {
        "{{openai_large}}": {
          "name": "GPT-5.6 Terra (Development)"
        }
      }
    }
  }
}
```

</TabItem>
<TabItem value="mixed-providers" label="Mixed Providers">

```json
{
  "$schema": "https://opencode.ai/config.json",
  "provider": {
    "litellm": {
      "npm": "@ai-sdk/openai-compatible",
      "name": "LiteLLM",
      "options": {
        "baseURL": "http://localhost:4000/v1"
      },
      "models": {
        "{{openai_large}}": {
          "name": "GPT-5.6 Terra via LiteLLM"
        },
        "{{anthropic}}": {
          "name": "Claude Sonnet 5 via LiteLLM"
        }
      }
    },
    "openai": {
      "npm": "@ai-sdk/openai",
      "name": "OpenAI Direct",
      "models": {
        "{{openai_large}}": {
          "name": "GPT-5.6 Terra (Direct)"
        }
      }
    }
  }
}
```

</TabItem>
</Tabs>

## LiteLLM 配置示例

下面是一个与 OpenCode 配合良好的 LiteLLM `config.yaml` 示例：

```yaml
model_list:
  # OpenAI models
  - model_name: {{openai_large}}
    litellm_params:
      model: openai/{{openai_large}}
      api_key: os.environ/OPENAI_API_KEY

  - model_name: {{openai_small}}
    litellm_params:
      model: openai/{{openai_small}}
      api_key: os.environ/OPENAI_API_KEY

  # Anthropic models
  - model_name: {{anthropic}}
    litellm_params:
      model: anthropic/{{anthropic}}
      api_key: os.environ/ANTHROPIC_API_KEY

  # DeepSeek models
  - model_name: deepseek-chat
    litellm_params:
      model: deepseek/deepseek-chat
      api_key: os.environ/DEEPSEEK_API_KEY
```

### 丢弃 OpenCode 特有参数

OpenCode 会在支持推理的模型（如 `{{openai_large}}`）上发送 `reasoningSummary` 参数。Chat Completions API 不支持该参数，会导致报错。为 `model_list` 中每个会接收 OpenCode 推理请求的模型条目加上 `additional_drop_params`：

```yaml
model_list:
  - model_name: {{openai_large}}
    litellm_params:
      model: openai/{{openai_large}}
      api_key: os.environ/OPENAI_API_KEY
      additional_drop_params: ["reasoningSummary"]
```

## 故障排查

**OpenCode 连不上：**
- 确认 LiteLLM 代理正在运行：`curl http://localhost:4000/health`
- 检查 OpenCode 配置中的 `baseURL` 是否与你的 LiteLLM 实例一致
- 确保 `/connect` 中输入的提供商名称与配置完全一致

**认证错误：**
- 确认你的 LiteLLM API 密钥正确
- 检查 LiteLLM 实例是否正确配置了认证
- 确保你的 API 密钥有权访问你要用的模型

**找不到模型：**
- 确保 OpenCode 配置中的模型名与你的 LiteLLM `model_name` 值一致
- 查看 LiteLLM 日志获取详细报错
- 确认这些模型已在 LiteLLM 实例中正确配置

**配置未加载：**
- 检查配置文件路径与权限
- 用 JSON 校验工具检查语法
- 确保 `$schema` URL 可以访问

**图像和截图被忽略：**
- OpenCode 默认把自定义 OpenAI 兼容提供商的模型当作纯文本输入，并在发送前剥掉图像附件，因此到达 LiteLLM 的请求里没有图像。请在 OpenCode 配置中为该模型声明 `modalities`：
  ```json
  "{{anthropic}}": {
    "name": "Claude Sonnet 5",
    "modalities": { "input": ["text", "image"], "output": ["text"] }
  }
  ```
- LiteLLM `config.yaml` 中的 `model_info: supports_vision: true` 在这里不起作用。参见[启用图像与视觉输入](#enabling-image-and-vision-input)。

**`Unknown parameter: 'reasoningSummary'` 报错：**
- OpenCode 发送的 `reasoningSummary` 参数不被 Chat Completions API 支持。请为 `litellm_params` 中每个受影响的模型条目加上 `additional_drop_params: ["reasoningSummary"]`：
  ```yaml
  - model_name: {{openai_large}}
    litellm_params:
      model: openai/{{openai_large}}
      api_key: os.environ/OPENAI_API_KEY
      additional_drop_params: ["reasoningSummary"]
  ```

## 技巧

- 按需向配置中添加更多模型——它们会出现在 `/models` 里
- 对模型需求不同的代码库，使用各自的项目级配置
- 观察 LiteLLM 代理日志，实时查看 OpenCode 的请求
