---
title: "本地嵌入"
description: "`AI_MEMORY_EMBEDDING_PROVIDER=local` 在进程内运行句子嵌入，无需 API key、外部服务器或 GPU，自 2.0 起即为默认。"
source: "https://github.com/akitaonrails/ai-memory/blob/main/docs/local-embeddings.md"
---


*2.0 第 5 项*。`AI_MEMORY_EMBEDDING_PROVIDER=local` 在进程内运行句子嵌入（sentence embeddings），无需 API key、外部服务器或 GPU。它使用纯 Rust 的 BERT 推理（candle），并随附三个以校验和钉住（checksum-pinned）的 384 维模型：

- `all-MiniLM-L6-v2`（默认，约 87 MB，Apache-2.0）——同类记忆服务器默认随附的、面向英语的 sentence-transformers 主力模型。
- `intfloat/multilingual-e5-small`（别名 `multilingual-e5-small`，约 470 MB，MIT）——覆盖约 100 种语言，适合非英语或混合语言的 wiki。加载器会自动套用 E5 的非对称 `"query: "` 与 `"passage: "` 前缀（无需设置 `embedding_query_prefix` / `embedding_document_prefix`）。
- `BAAI/bge-small-en-v1.5`（别名 `bge-small-en-v1.5`，约 128 MB，MIT）——选择启用的英语模型，检索效果优于默认模型，代价是每次查询约多 20 ms。加载器使用其 `[CLS]` 池化并自动添加其查询指令。在完整的 LongMemEval-S 集上，相比 `all-MiniLM-L6-v2`，它把 hit@5 从 0.945 提到 0.957，recall-all@3 从 0.662 提到 0.717（查询 p50 从 58 到 79 ms）。

**自 2.0 起这就是默认行为**：未配置 `embedding_provider` 的安装会自动获得本地嵌入（`all-MiniLM-L6-v2`），按尽力而为（best-effort）方式。模型在首次启动时于后台下载（混合检索在下次重启后启用），既有页面自动补跑（backfill）。`ai-memory setup` 与 `ai-memory init` 会在那次启动之前告知这次下载。拿不到模型的主机（或不带该特性的精简构建）会在给出警告后保持仅 FTS 的行为。用 `embedding_provider = "none"` 选择退出；显式配置的提供方（provider）绝不会被覆盖。

未设置 `embedding_provider` 时，`embedding_model` 在本地模型之间做选择。其他任何名字——例如提供方那一行被移除后遗留的托管模型名——都会被忽略：服务器在启动时记录一条警告并运行默认模型，与多语言模型出现之前的版本一样。而显式设置 `embedding_provider = "local"` 时，未知的名字会让服务器直接停止。

```toml
# config.toml —— 自 2.0 起全部可选
embedding_provider = "local"                           # 显式指定：不可用时硬失败
# embedding_model  = "intfloat/multilingual-e5-small"  # 或别名 "multilingual-e5-small"
# embedding_model  = "BAAI/bge-small-en-v1.5"          # 或别名 "bge-small-en-v1.5"
# embedding_provider = "none"                          # 彻底不使用向量
```

## 为什么：不外泄数据的语义召回

检索是混合的：FTS5（词法）、实体、图，以及配置了嵌入器（embedder）时的向量。向量流让*我们怎么部署*找到写着*发布流程*的页面（释义召回，没有共享关键词）。在这个提供方出现之前，启用它要付出下面两种代价之一：

- **一个 API key**（OpenAI / Voyage / Google）：按次调用的花费，而且每个页面正文与每次检索查询都离开你的机器——对一个记录你所作所为的系统来说，这个要求太多了；
- **一个自托管引擎**（经 `openai-compat` 使用 Ollama / LM Studio）：无 key，但多了一个要运行、要预热、还要与 ai-memory 待在同一网络里的服务器。

`local` 把两者都去掉了。当下列任何一条符合你的情况时，就用它：

- 你走零 LLM 路线，想要更好的召回，又不想把记忆交给一个提供方；
- 安装是离线或气隙（air-gap）的（手动放入模型文件，见下文）；
- 家庭实验室（homelab）或团队服务器——「一个二进制、一个卷」就是运维叙事的全部，只为嵌入再加一个 Ollama sidecar 并不值得；
- 你想要可复现的检索：同样的模型文件（校验和钉住）、同样的向量，永远如此，不存在提供方一侧的模型弃用。

如果你已经愉快地运行着一个托管或自托管提供方、想要更大或多语言的模型，或想把嵌入计算从记忆服务器的 CPU 上挪走，那就继续用它。

### 为什么不用 ONNX？

ONNX 是一种模型格式加一个原生运行时（`onnxruntime`）。它是运行本地推理的一种方式，也是同类服务器采用的那种。我们改为经 candle（纯 Rust）随附同一模型。能力完全相同，而且不需要在每一个发布目标（Windows、macOS、沙箱化的 nix 构建）上构建、取得许可并调试一个原生 C++ 库。如果未来的模型需要仅 ONNX 可用的运行时，`Embedder` trait 就是它会接入的位置。

## 模型文件

二进制不捆绑模型权重。在配置了 `local` 的首次启动时，服务器把所选模型的三个文件取到 `<data_dir>/models/<dir>/`。每个文件都对照源码里钉住的 sha256 校验，因此上游文件一旦漂移或被篡改就会大声失败，而不是悄悄改变每一个向量。

### `all-MiniLM-L6-v2`（默认，约 87 MB，Apache-2.0）

目录：`<data_dir>/models/all-MiniLM-L6-v2/`

| 文件 | sha256（钉住于 2026-09-01） |
|---|---|
| `model.safetensors` | `53aa5117…` |
| `tokenizer.json` | `be50c362…` |
| `config.json` | `953f9c0d…` |

离线 base URL：
`https://huggingface.co/sentence-transformers/all-MiniLM-L6-v2/resolve/main/`

### `intfloat/multilingual-e5-small`（约 470 MB，MIT）

目录：`<data_dir>/models/multilingual-e5-small/`

| 文件 | sha256（钉住修订 `614241f6`） |
|---|---|
| `model.safetensors` | `1a55775f…` |
| `tokenizer.json` | `0b44a9d7…` |
| `config.json` | `69137736…` |

离线 base URL：
`https://huggingface.co/intfloat/multilingual-e5-small/resolve/614241f622f53c4eeff9890bdc4f31cfecc418b3/`

### `BAAI/bge-small-en-v1.5`（约 128 MB，MIT）

目录：`<data_dir>/models/bge-small-en-v1.5/`

| 文件 | sha256（钉住修订 `5c38ec7c`） |
|---|---|
| `model.safetensors` | `3c9f3166…` |
| `tokenizer.json` | `d241a60d…` |
| `config.json` | `094f8e89…` |

离线 base URL：
`https://huggingface.co/BAAI/bge-small-en-v1.5/resolve/5c38ec7c405ec4b44b94cc5a9bb96e735b38267a/`

**离线安装**：在任意一台有网络的机器上，从上方所选模型的 base URL 下载它的三个文件，放进 `<data_dir>/models/` 下它的目录里；加载器会校验同样的校验和，并且绝不触碰网络。

## 共存与迁移

一切都不强制。每个 embedding 行都存储 `(provider, model, dim)`，混合检索会忽略三元组与所配置嵌入器不匹配的向量。因此本地向量可以与你已有的任何提供方向量并存——而在本地模型之间切换也会触发同样的失配守卫，因为存储的 `model` 身份不同。运行 `ai-memory embed --force` 可以立即在新模型下重新嵌入一个项目（或等待计划好的补跑）。

`ai-memory embed` 的 live 报告把正文向量计入 `embedded`，把 frontmatter `abstract:` 向量计入 `abstracts_embedded`，因此只需要摘要向量的页面只会出现在第二个计数里。dry run 的 `would_embed` 统计需要任一向量的页面。

既有安装保留其已配置的提供方；`local` 是选择启用的。全新安装的默认值由基准测试数字决定。`docs/benchmarks/` 收录零 LLM 与本地嵌入对照的 LongMemEval 行，可通过以下命令复现：

```bash
cargo run --release -p ai-memory-eval -- retrieval --embeddings local
```

## 运维注意

- 推理走 CPU，在异步运行时之外（`spawn_blocking`）；首次加载会在每个服务器进程里把约 87 MB 读进内存一次。
- 本地推理经过一个按 CPU 规格设定的小型进程级调度器：可用并行度的一半，钳制在 2 到 6 个槽位之间（`ai-memory-llm` 的 `local_capacity`）。all-MiniLM 推理本身已经能在一次嵌入内跨核并行，因此该调度器约束的是并发调用量，而轻度超订让 CPU 保持忙碌。文档嵌入可以使用除一个槽位之外的全部槽位，因此页面写入与管理端补跑会一次嵌入多个文档而不是串行化，同时留出一个槽位给检索查询。当所有槽位都忙时到达的查询最多等待 250 ms 来等一个槽位，然后才回退到词法/实体/图检索，因此只是与某次文档嵌入偶然撞车的查询仍能保住自己的向量流；只有持续饱和才降级。托管的嵌入提供方不受这个本地调度器约束。
- `local-embeddings` cargo feature（默认开启）承载整套 ML 依赖树；精简构建可以禁用它并保留其他所有提供方。
- 分词在 512 个 token 处截断，即模型的位置编码上限。更长的页面正文只贡献其开头部分，与托管嵌入器相同的契约。

选择启用的争用探针（contention probe）把裸本地嵌入器与那个容量调度器做比较。它需要已下载的模型，不属于常规测试层级：

```bash
AI_MEMORY_TEST_MODELS_DIR=$PWD/evals/models \
AI_MEMORY_EMBED_BENCH_WORKERS=8 \
cargo test -p ai-memory-consolidate \
  local_query_latency_under_document_load -- --ignored --nocapture
```
