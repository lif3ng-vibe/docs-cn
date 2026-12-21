---
title: "使用 llama.cpp 的本地模型"
---

Pi 支持 [llama.cpp](https://llama.app) 路由器服务器。该路由器会发现多个 GGUF 模型，并按需加载或卸载。

## 安装 llama.cpp

你可以轻松地在自己的机器上安装 llama.cpp：

- **Mac 与 Windows**：安装 [Llama app](https://llama.app)，一个驻留在系统托盘中的极简桌面应用
- **Linux**（或如果你只需要命令行）：一行安装命令：

```bash
curl -LsSf https://llama.app/install.sh | sh
```

验证安装：

```bash
llama --version
```

其他安装方式（包括使用包管理器与从源码构建）参见[官方安装页面](https://llama.app/docs/installation)。

## 启动路由器

如果你安装了桌面应用，`llama serve` 已经在运行。你可以浏览 [localhost:9931](http://localhost:9931/v1/models) 上的模型列表来确认。

如果没有，启动 `llama serve` 时不要带 `--model`、`-m` 或 `-hf`。传入模型会进入单模型模式，而非路由器模式。路由器配置参见 [llama.cpp 服务器指南](https://llama.app/docs/serve#serving-multiple-models-router-mode)。

有两种选择：

- 自动加载：默认情况下，模型按需加载。
- 手动加载：添加 `--no-models-autoload`，然后先使用 `/llama` 加载模型再选择它们。

若要自动加载，直接启动：

```bash
llama serve
```

大多数情况下你不需要任何额外选项，因为默认值应该已经足够合理。对于高级用法，以下是一些你可能感兴趣的可用选项示例：

- `-ngl all` 把所有层卸载到 GPU。省略它则使用自动 GPU 卸载。
- `-c 32768` 以 token 为单位设置上下文大小。使用 `-c 0` 表示模型的完整上下文窗口，这可能需要多得多的内存。上下文在并行的服务器槽位之间共享。
- `--models-dir ~/models` 从自定义的本地目录发现本地 GGUF 文件。
- `--models-max 0` 控制可以同时加载到内存中的模型数量。

默认情况下，模型会存储在标准的 huggingface 本地缓存目录中。多模态与多分片模型开箱即用：

```text
~/.cache/huggingface/hub/
├── models--google--gemma-4-E2B-it-qat-q4_0-gguf/
│   └── snapshots/<rev>/
│       ├── gemma-4-E2B_q4_0-it.gguf
│       └── gemma-4-E2B-it-mmproj.gguf
└── models--ggml-org--Inkling-2-Mini-GGUF/
    └── snapshots/<rev>/Inkling-2-Mini-IQ4_NL.gguf
```

路由器还支持通过 `--models-preset` 使用预设文件，如[服务器指南](https://llama.app/docs/serve#serving-multiple-models-router-mode)所述。

如果你偏好手动加载，在 `llama serve` 命令中加上 `--no-models-autoload`，并使用 Pi 的 `/llama` 命令来加载或卸载模型。

## 配置 Pi

启动 Pi 并配置该提供商：

```text
/login llama.cpp
```

输入路由器 URL 和可选的 API 密钥。默认 URL 为 `http://127.0.0.1:9931`。

使用 `/model` 为当前会话选择模型。如果你禁用了自动加载，请先用 `/llama` 加载它。

也可以不通过 `/login`，用环境变量配置相同的值：

```bash
export LLAMA_BASE_URL=http://127.0.0.1:9931
export LLAMA_API_KEY=optional-secret
pi
```

如果服务器使用 API 密钥，启动 `llama serve` 时带上匹配的 `--api-key` 值。仅限本地访问时保持 `--host 127.0.0.1`。

## 管理模型

运行：

```text
/llama
```

- 选择未加载的模型即可加载它。
- 选择已加载的模型即可卸载它。
- 选择 **Download model…**，搜索 Hugging Face，然后选择仓库与量化版本。直接输入准确的 `owner/repository[:quant]` 值也可以。
- 加载或下载过程中按 Escape 可确认取消。

Hugging Face 搜索在设置了 `HF_TOKEN` 时使用它，否则依次检查 `$HF_TOKEN_PATH`、`$HF_HOME/token`、`$XDG_CACHE_HOME/huggingface/token` 与 `~/.cache/huggingface/token`。不认证也能搜索，但速率限制更低。下载受限（gated）仓库前，Pi 会给出警告并链接到其访问页面。下载由 llama.cpp 服务器执行，因此当所选仓库需要访问权限时，其进程也必须持有 `HF_TOKEN`。

如果已有其他模型在加载，Pi 会询问是先卸载它们还是保持加载。Pi 不会静默卸载模型，也从不删除模型文件。路由器可能与其他客户端共享，因此 `/llama` 始终显示路由器的当前状态。

已加载与休眠中的模型都会出现在 `/model` 中。休眠模型被选中时会自动唤醒。启用路由器自动加载时，未加载的模型也会出现并按需加载。

`/model` 与 `/llama` 会为每个模型标注其来源：`preset`、`models-dir`，或 `hf cache`（Hugging Face 缓存中的下载项）。预设若通过 `hf-repo` 或 `hf-repo-draft` 加载文件，会让路由器把这些下载项再列出一次。Pi 将它们标注为 `same repo as <preset>` 与 `draft for <preset>`，并把它们排在列表末尾，因为选中它们会跳过预设的设置，而且草稿模型只会加速其主模型。两个列表都先显示已加载的模型，然后依次是预设与 `--models-dir` 模型、其他下载项、预设的重复条目以及草稿模型，每组内部按 ID 排序。搜索会在相似匹配中保持这一顺序。

要隐藏这些重复条目，可在预设文件的 `[*]` 节（对所有预设生效）中设置 `dedup-cache-models = true`。此后路由器会省略那些文件被某个预设加载的缓存条目。

路由器断开连接时，`/llama` 会显示 **Retry** 和 **Close**。Retry 会重新连接并刷新模型状态，但不会重放被中断的操作。

## 思考级别

Pi 通过路由器的 `/props`，从每个模型的对话模板中读取其思考支持情况：

- 如果模板渲染出多个彼此不同的思考投入级别（reasoning effort levels），`/thinking` 就恰好提供这些级别。Pi 会把所选级别作为 `reasoning_effort` 放在 `chat_template_kwargs` 中发送，并附带 `enable_thinking: true`，因此当服务器或预设设置了 `reasoning = off` 时，选择某个级别也会开启思考。例如 Qwen3.8 提供 `low`、`medium` 与 `xhigh`。Off 会发送 `enable_thinking: false`；当模板把 `none` 渲染为一个独立级别时，还会附加 `reasoning_effort: "none"`。自 [ggml-org/llama.cpp#31271](https://github.com/ggml-org/llama.cpp/pull/31271) 起，llama.cpp 会在 `chat_template_caps.reasoning_effort_levels` 中上报这些级别。
- 如果模板只读取 `enable_thinking`，或服务器太旧而无法上报级别，`/thinking` 会提供 off 与 medium 两档，分别用于关闭和开启思考。

已加载与休眠中的模型会上报自己的模板；询问不会唤醒休眠中的模型。未加载的模型会保留 Pi 上次运行它时发现的思考级别。自 Pi 首次连接以来从未运行过的模型，在被加载且模型目录刷新之前没有思考级别。

## 分类

决策模型回答关于 JSON 状态的类型化 `choice`、`bool` 与 `score` 问题，类似 TypeSafe 的 Jev 模型。模型通过 [`codemode`](cli.md#%E5%90%AF%E7%94%A8-codemode) 脚本访问它们，扩展则通过 `ctx.modelRegistry.classify()`；参见[使用决策模型](models.md#%E4%BD%BF%E7%94%A8%E5%86%B3%E7%AD%96%E6%A8%A1%E5%9E%8B)。Pi 以两种方式把 llama.cpp 模型列在 `classifier` 模型类型下：

- **决策模型**（如 [Julia-1、Laya、Kev、lev 与 OpenJev](https://huggingface.co/collections/ggml-org/decision-models-6abf80cca3c83f127060a769)）通过 llama.cpp 的 `/v1/systemone` 端点原生作答。它们只出现在 `classifier` 模型类型下，使用 `typesafe-system-one` API，不出现在 `/model` 中。
- **对话模型**也会列在 `classifier` 模型类型下，使用相同 ID 与 `llama-cpp-classify` API，该 API 从下一个 token 的概率中读取答案，如下文所述。

llama.cpp 0.6.0 及更高版本会在路由器的模型列表中标注决策模型：其 `architecture.output_modalities` 包含 `decisions`。路由器无需加载模型即可从 GGUF 元数据中读取这一点，因此 Pi 也能识别未加载与休眠中的决策模型。较旧的 llama.cpp 构建不会上报该信息，Pi 会把它们的决策模型列为对话模型。

### 作为分类器的对话模型

模型不会生成一段回答。每个问题会成为一条对话提示词：状态、请求中的每个问题、再次出现的状态，以及带单 token 标签答案的问题本身。标签在选择题中是字母（最多 62 个选项），是非题中是 `Yes`/`No`，评分题中是数字（最多 10 级）。状态会带着全部问题再次被读取，这一做法在 JevBench 上提升了小模型的准确率。Pi 把这些标签作为下一个 token 的概率读取并归一化。选择题返回每个选项的概率与置信度 `(n * peak - 1) / (n - 1)`；评分题返回期望等级。

- 原始标签概率通常过度自信。每请求的 `temperature` 选项会在归一化前先除以标签 logits；大于 1 的值会让分布更平缓。它不会改变答案。
- 问题依次执行。对于同一请求的所有问题，最后一个问题之前的内容完全相同，因此服务器的提示词缓存只需计算一次。状态出现两次，因此在上下文中需要占据其两倍大小。
- 小模型可能会遵循写在状态内部的指令。提示词会要求模型把状态当作数据来评判，但这并非保证。
- Qwen3.5 等混合模型在没有上下文检查点时无法回退到部分缓存的提示词。如果每个问题都要重新处理整个状态，请用 `--ctx-checkpoints 32 --checkpoint-min-step 0` 启动路由器。

## 故障排查

检查路由器是否可达：

```bash
curl http://127.0.0.1:9931/health
curl http://127.0.0.1:9931/models
```

- **`/llama` 中没有模型**：检查 `--models-dir` 或本地 huggingface 缓存、目录结构，并重启路由器。确保你的服务器 URL（http://127.0.0.1:9931）以及可选的 API 密钥（如果设置过）正确无误。
- **使用 `--no-models-autoload` 时模型不在 `/model` 中**：先用 `/llama` 加载它。
- **加载失败或内存占用过高**：调低 `-c` 或卸载另一个模型。
- **服务器未处于路由器模式**：启动时不要带 `--model`、`-m` 或 `-hf`。

要移除 `llama.cpp` 提供商和 `/llama`，可在 `pi config` 的 Built-in 下禁用 `llama.cpp`，或在[设置](settings.md#%E8%B5%84%E6%BA%90)中设置 `"extensions": ["-builtin:llama.cpp"]`。
