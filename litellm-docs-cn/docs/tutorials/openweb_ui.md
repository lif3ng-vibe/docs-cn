import Image from '@theme/IdealImage';
import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# Open WebUI

本指南带你把 Open WebUI 接入 LiteLLM。搭配使用 LiteLLM 与 Open WebUI，团队可以：
- 在 Open WebUI 上访问 100+ 个 LLM
- 追踪花费 / 用量，设置预算上限
- 把请求/响应日志发送到 langfuse、s3、gcs 存储桶等日志目的地
- 设置访问控制，例如控制 Open WebUI 能访问哪些模型

## 快速上手

- 请先按照 [LiteLLM 快速上手](https://docs.litellm.ai/docs/proxy/docker_quick_start)完成 LiteLLM 的安装配置


## 1. 启动 LiteLLM 与 Open WebUI

- Open WebUI 将运行在 [http://localhost:3000](http://localhost:3000)
- LiteLLM 将运行在 [http://localhost:4000](http://localhost:4000)


## 2. 在 LiteLLM 上创建虚拟密钥

虚拟密钥（virtual key）是用于向 LiteLLM 代理认证的 API 密钥。我们将创建一把允许 Open WebUI 访问 LiteLLM 的虚拟密钥。

### 2.1 LiteLLM 用户管理层级

在 LiteLLM 上，你可以创建组织、团队、用户和虚拟密钥。本教程将创建一个团队和一把虚拟密钥。

- `Organization`——组织是若干团队组成的集合。（例如美国工程团队、欧盟开发者工具团队）
- `Team`——团队是一组用户的集合。（Open WebUI 团队、数据科学团队等）
- `User`——用户是单个使用者（员工、开发者，例如 `krrish@litellm.ai`）
- `Virtual Key`——虚拟密钥是用于向 LiteLLM 代理认证的 API 密钥。一把虚拟密钥会关联到某个用户或团队。

团队创建后，你可以把用户邀请进该团队。更多关于 LiteLLM 用户管理的内容见[这里](https://docs.litellm.ai/docs/proxy/user_management_heirarchy)。

### 2.2 在 LiteLLM 上创建团队

打开 [http://localhost:4000/ui](http://localhost:4000/ui) 并创建一个新团队。

<Image img={require('../../img/litellm_create_team.gif')} />

### 2.2 在 LiteLLM 上创建虚拟密钥

打开 [http://localhost:4000/ui](http://localhost:4000/ui) 并创建一把新的虚拟密钥。

LiteLLM 允许你指定 Open WebUI 上可用的模型（通过指定这把密钥可以访问哪些模型）。

<Image img={require('../../img/create_key_in_team_oweb.gif')} />

## 3. 把 Open WebUI 连接到 LiteLLM

在 Open WebUI 中，进入 Settings -> Connections，创建一条到 LiteLLM 的新连接

填入以下信息：
- URL：`http://localhost:4000`（你的 litellm 代理 base url）
- Key：`your-virtual-key`（你在上一步创建的密钥）

<Image img={require('../../img/litellm_setup_openweb.gif')} />

### 3.1 测试请求

在左上角选择模型，你应该只能看到第 2 步中授权给这把密钥的那些模型。

选好模型后，输入消息内容并点击 `Submit`

<Image img={require('../../img/basic_litellm.gif')} />

### 3.2 用量与花费追踪

#### 基础追踪

发起请求后，进入 LiteLLM 界面的 `Logs` 部分，查看模型、用量和成本信息。

#### 按用户追踪

要追踪每个 Open WebUI 用户的花费和用量，需要同时配置 Open WebUI 与 LiteLLM：

1. **在 Open WebUI 中启用用户信息请求头**

  为 Open WebUI 设置以下环境变量，让请求头中携带用户信息：
  ```dotenv
  ENABLE_FORWARD_USER_INFO_HEADERS=True
  ```

  更多细节参见 [环境变量配置指南](https://docs.openwebui.com/getting-started/env-configuration/#enable_forward_user_info_headers)。

2. **配置 LiteLLM 解析用户请求头**

  在你的 LiteLLM `config.yaml` 中加入以下内容，指定用于用户追踪的请求头映射：

  ```yaml
  general_settings:
    user_header_mappings:
      - header_name: X-OpenWebUI-User-Id
        litellm_user_role: internal_user
      - header_name: X-OpenWebUI-User-Email
        litellm_user_role: customer
  ```

  ⓘ 可用的追踪选项

  `user_header_mappings` 的 `header_name` 可以使用以下任意请求头：
  - `X-OpenWebUI-User-Id`
  - `X-OpenWebUI-User-Email`
  - `X-OpenWebUI-User-Name`

  当你为一批彼此熟悉的小规模用户提供服务时，这些请求头可读性更好，也更容易把用量归属到具体的人。

  请按需选择，但注意在 Open WebUI 中：
  - 用户可以修改自己的用户名
  - 管理员可以修改任何账号的用户名和邮箱

这个视频演示了如何把 Open WebUI 的请求头映射到 LiteLLM 用户角色

<iframe src="https://www.loom.com/embed/a1b6a4635fc0478ba4fd34cae16e2ffd?sid=791c2dcc-7e65-45be-bf7f-27d2601c123e" frameBorder="0" allowFullScreen width="840" height="500"></iframe>

<br/>
<br/>


## 在 Open WebUI 上渲染 `thinking` 内容

Open WebUI 要求推理/思考内容用 `<think></think>` 标签渲染。要让特定模型渲染这些内容，可以使用 litellm 的 `merge_reasoning_content_in_choices` 参数。

litellm config.yaml 示例：

```yaml
model_list:
  - model_name: thinking-anthropic-claude-sonnet-5 # Bedrock Anthropic
    litellm_params:
      model: bedrock/us.anthropic.{{anthropic}}
      thinking: {"type": "enabled", "budget_tokens": 1024}
      max_tokens: 1080
      merge_reasoning_content_in_choices: true
  - model_name: vertex_ai/{{gemini_pro}} # Vertex AI Gemini
    litellm_params:
      model: vertex_ai/{{gemini_pro}}
      thinking: {"type": "enabled", "budget_tokens": 1024}
      merge_reasoning_content_in_choices: true
```

### 在 Open WebUI 上测试

在模型下拉框中选择 `thinking-anthropic-claude-sonnet-5`

<Image img={require('../../img/litellm_thinking_openweb.gif')} />

## 其他资源

- 在 Windows 本地运行 LiteLLM 与 Open WebUI 的综合指南：[https://www.tanyongsheng.com/note/running-litellm-and-openwebui-on-windows-localhost-a-comprehensive-guide/](https://www.tanyongsheng.com/note/running-litellm-and-openwebui-on-windows-localhost-a-comprehensive-guide/)
- [基于 User-Agent 请求头运行防护栏](../proxy/guardrails/quick_start#-基于标签的防护栏模式)


## 为花费追踪添加自定义请求头

你可以在请求上添加自定义请求头来追踪花费和用量。

```yaml
litellm_settings:
  extra_spend_tag_headers:
    - "x-custom-header"
```

你可以在请求上添加自定义请求头来追踪花费和用量。

<Image img={require('../../img/custom_tag_headers.png')} />