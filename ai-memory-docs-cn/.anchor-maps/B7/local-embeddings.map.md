# B7 锚点映射——local-embeddings.md（B7 新增页翻译，无既有中文版）

行格式：`原英文标题 | 中文标题 | 新锚点`（新锚点 = 中文标题 github-slugger slug：CJK 保留、拉丁小写、空格转 -、去全角标点；已用项目内 node_modules/github-slugger 实测）。
上游 docs/local-embeddings.md（199 行英文）为新增页：H1 `Local embeddings` 落进 frontmatter title「本地嵌入」，H1 不在正文重复。结构 = 引言 1 段 + 3 项模型列表 + 1 个粗体段 + 1 段 + 1 个带注释 toml 块 + `## Why…`（2 项粗体列表 + 4 项场景列表 + 收束段 + `### Why not ONNX?`）+ `## The model files`（3 个 ### 模型小节，各含目录行、3 行 sha256 表、离线 base URL；末尾粗体离线安装段）+ `## Coexistence and migration`（3 段 + 1 个 bash 块）+ `## Operational notes`（4 项列表 + 收束段 + 1 个 bash 块），全部逐段翻译，无跳段。
本页自锚链接 0 处。站内出链 0 处；清单外目标 0 处。Hugging Face 离线 base URL 保持上游原绝对链接（行内代码形式）。
术语：嵌入（embedding，键名 `embedding_provider`/`embedding_model`/`embedding_query_prefix` 等不译）、嵌入器（embedder）、嵌入提供方（embedding provider）、提供方（provider）、补跑（backfill）、气隙（air-gap）、家庭实验室（homelab）、选择启用／选择退出（opt-in / opt-out）、dry run 不译、释义召回（paraphrase recall）；模型名与目录名、sha256、许可名（Apache-2.0/MIT）、`hit@5`/`recall-all@3`/p50、`[CLS]`、`spawn_blocking`、`local_capacity`、cargo feature 名不译。
粗体闭合红线核对：`**自 2.0 起这就是默认行为**：`、`**离线安装**：` 等全角标点均在闭合 ** 之外，无违规。toml 块内 `#` 注释按口径翻译（「自 2.0 起全部可选」「显式指定：不可用时硬失败」等），键/值保留原文；两个 bash 块无注释、原样保留。

## Why: semantic recall without data egress | 为什么：不外泄数据的语义召回 | 为什么不外泄数据的语义召回
### Why not ONNX? | 为什么不用 ONNX？ | 为什么不用-onnx
## The model files | 模型文件 | 模型文件
### `all-MiniLM-L6-v2` (default, ~87 MB, Apache-2.0) | `all-MiniLM-L6-v2`（默认，约 87 MB，Apache-2.0） | all-minilm-l6-v2默认约-87-mbapache-20
### `intfloat/multilingual-e5-small` (~470 MB, MIT) | `intfloat/multilingual-e5-small`（约 470 MB，MIT） | intfloatmultilingual-e5-small约-470-mbmit
### `BAAI/bge-small-en-v1.5` (~128 MB, MIT) | `BAAI/bge-small-en-v1.5`（约 128 MB，MIT） | baaibge-small-en-v15约-128-mbmit
## Coexistence and migration | 共存与迁移 | 共存与迁移
## Operational notes | 运维注意 | 运维注意
