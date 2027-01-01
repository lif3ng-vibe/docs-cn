---
title: "离线／气隙（air-gapped）安装"
description: "企业 IT 安全评审常在批准一款开发工具之前，要求先有一份成文的离线安装路径；ai-memory 的构建与运行时在设计上已接近气隙友好，本页把文档各处已说过的内容收进一个答案，不新增模式。"
source: "https://github.com/akitaonrails/ai-memory/blob/main/docs/airgapped-install.md"
---


企业 IT 安全评审常在批准一款开发工具之前，要求先有一份成文的离线安装路径。ai-memory 的构建与运行时在设计上本来就接近气隙友好（air-gap-friendly）。本页把文档其他地方已经说过的内容收进一个答案；它不新增任何模式。

## 从预置源码构建

构建通过其 Cargo 依赖把 SQLite 与 libgit2 一起带进来。为离线宿主准备 [`rust-toolchain.toml`](https://github.com/akitaonrails/ai-memory/blob/main/rust-toolchain.toml) 指定的 Rust 工具链，以及一套标准的 C 工具链。在一台联网机器上，从检出根目录 vendor 依赖源码：

```bash
cargo vendor --locked > vendored-sources.toml
```

把生成的 `[source]` 条目合并进 `.cargo/config.toml`，保留既有的别名。把带 `Cargo.lock`、`vendor/` 与更新后 `.cargo/config.toml` 的检出传送过去。在传过去的检出里，用 vendored 源码构建 CLI：

```bash
cargo build --locked --offline -p ai-memory-cli --bin ai-memory
```

生成配置的细节见 [`cargo vendor` 参考文档](https://doc.rust-lang.org/cargo/commands/cargo-vendor.html)。

如果你压根不想构建：带标签的 GitHub Releases 发布预构建二进制，覆盖 Linux（`linux/amd64`、`linux/arm64`）、macOS（`ai-memory-macos-aarch64.tar.gz`、`ai-memory-macos-x86_64.tar.gz`）与 Windows（`ai-memory-windows-x86_64.zip`），每个都带 SHA-256 校验和（`SECURITY.md`，「Published executable integrity」）。在联网机器上下载一次、核验校验和，再把构件传进气隙环境。

## 运行时：除非你配置，否则没有网络调用

完整内容见 [`DATA_HANDLING.md`](https://github.com/akitaonrails/ai-memory/blob/main/DATA_HANDLING.md)，此处概述：ai-memory 没有遥测、分析或回拨（phone-home）行为。服务器、CLI 与生命周期钩子（lifecycle hook）完全只对着本地数据目录运行。会发起网络调用的是你显式配置的那些东西，外加一个默认项：下文描述的本地嵌入模型下载——`embedding_provider` 未设时它在首次启动触发，除非文件已被预置。

不要模型文件、只要关键词搜索的话，在 `config.toml` 里设 `embedding_provider = "none"`，并让 `reranker` 保持未设。

- **云 LLM/嵌入提供方（provider）**，如果你想要 AI 辅助的整编（consolidation）、搜索或基于提供方的嵌入。跳过它、改用 `local` 嵌入提供方（下文），即可保持完全离线。
- **`capture_assistant`**，以及 **`AI_MEMORY_RERANKER=llm`** 或 **`AI_MEMORY_RERANKER=decisions-choice`**（直连 OpenAI）或 **`AI_MEMORY_RERANKER=gemini-decisions`**（直连 Google Gemini Decisions）或 **`AI_MEMORY_RERANKER=rerank-api`**（发往配置的 `[rerank_endpoint]`），默认全部关闭；见 `DATA_HANDLING.md`。选择启用的 **`AI_MEMORY_RERANKER=local`**（别名 `hs-rerank-1`）不把任何查询或片段送出宿主，只一次性取回其钉住的模型包（bundle），除非按下文预置。

## 无网络依赖的本地嵌入与本地重排

不需要云 API key 或自托管推理服务器的语义搜索：把嵌入提供方设为 `local`（[`docs/local-embeddings.md`](/local-embeddings/)）。首次使用时，它会取回三个模型文件到 `<data_dir>/models/<dir>/`——默认的 `all-MiniLM-L6-v2`（共约 87 MB，Apache-2.0，位于 `all-MiniLM-L6-v2/`）、`intfloat/multilingual-e5-small`（共约 470 MB，MIT，面向非英文 wiki，位于 `multilingual-e5-small/`）或 `BAAI/bge-small-en-v1.5`（共约 128 MB，MIT，更高召回的英文，位于 `bge-small-en-v1.5/`）——每个都对照源码里钉住的 sha256 核验，被篡改或漂移的文件会报错而不是被加载。选择启用的本地交叉编码器（cross-encoder）重排（`reranker = "local"`，别名 `hs-rerank-1`）用同一机制加载 `hindsight-ai/hs-rerank-1`（共约 250 MB，MIT），位于 `<data_dir>/models/hs-rerank-1/`。

要离线嵌入或重排：在联网机器上下载 `model.safetensors`、`tokenizer.json` 与 `config.json`，在首次启动之前放进该模型的目录。钉住的嵌入 URL 见 [`docs/local-embeddings.md`](/local-embeddings/)。重排则从钉住的修订版下载，并把文件放进 `<data_dir>/models/hs-rerank-1/`：[钉住修订版上的 `hs-rerank-1`](https://huggingface.co/hindsight-ai/hs-rerank-1/tree/6bc7caf42bfcd5873ed76309cd0785cb1f550f51)。

加载器会对照钉住的校验和核验预置的文件。之后，嵌入与本地重排经 Candle 在宿主上运行。

## 仍需要你做决定的事项

- **git remote 同步**：如果你用它把 wiki 仓库推送到某处，它是你自己要保住的通道（`SECURITY.md`，「Remote sync security」；不在 ai-memory 本身的范围之内）。[`docs/backup.md`](/backup/) 有一个 rsync + `git push` 模式的完整示例，带相应的机密与派生态排除项。
- **更新/补丁投递**在气隙环境里是手动的：在联网机器上拉取新发布并核验校验和，再传进去，与初始安装一样。

## 相关文档

- [`DATA_HANDLING.md`](https://github.com/akitaonrails/ai-memory/blob/main/DATA_HANDLING.md)：什么离开宿主、何时离开。
- [`docs/local-embeddings.md`](/local-embeddings/)：嵌入提供方的选择，包括详细的离线路径。
- [`docs/deploy.md`](/deploy/)：Docker/家庭实验室（homelab）部署模式。
- [`SECURITY.md`](https://github.com/akitaonrails/ai-memory/blob/main/SECURITY.md)：发布完整性与威胁模型。
