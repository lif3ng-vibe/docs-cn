# B6 锚点映射——airgapped-install.md（B6 新增页翻译，无既有中文版）

行格式：`原英文标题 | 中文标题 | 新锚点`（新锚点 = 中文标题的 github-slugger slug：CJK 保留、拉丁小写、空格转 -、去全角标点；已用项目内 node_modules/github-slugger 实测）。
上游 docs/airgapped-install.md（107 行英文）为新增页：H1 `Air-gapped / offline install` 落进 frontmatter title「离线／气隙（air-gapped）安装」，H1 不在正文重复。标题译名取自本站 index.md 两处入站链接的既有文案「离线／气隙（air-gapped）安装」（`/airgapped-install/`），保证入站锚一致。结构 = 引言 1 段 + 5 个 ## 节（含 2 个代码块、1 个 2 项无序列表、1 个 2 项无序列表、1 个 4 项相关文档列表），全部逐段翻译，无跳段。
本页自锚链接 0 处。站内出链：`local-embeddings.md` ×3 → `/local-embeddings/`（本同步清单内、尚未落地页；上游 `local-embeddings.md#the-model-files` 锚因目标页未落地、中文锚不可实测，降为页级链接，落地后如需精确锚可回补）、`backup.md` → `/backup/`（B5 已落地页）、`deploy.md` → `/deploy/`（原生页）。清单外目标一律上游 GitHub blob 绝对链接：`rust-toolchain.toml`、`DATA_HANDLING.md` ×2、`SECURITY.md` ×1；`doc.rust-lang.org` cargo vendor 参考与 HuggingFace 钉住修订链接保持上游原绝对链接。英文小节名引注用「」：「Published executable integrity」「Remote sync security」（backup.md 先例）。
术语：嵌入提供方（embedding provider）、整编（consolidation）、交叉编码器（cross-encoder）、生命周期钩子（lifecycle hook）、家庭实验室（homelab）、模型包（bundle）；`capture_assistant`、`AI_MEMORY_RERANKER=*`、`embedding_provider`、`[rerank_endpoint]`、模型名与目录、sha256、许可名一律不译。

## Build from prepared sources | 从预置源码构建 | 从预置源码构建
## Runtime: no network calls unless you configure one | 运行时：除非你配置，否则没有网络调用 | 运行时除非你配置否则没有网络调用
## Local embeddings and local reranking without a network dependency | 无网络依赖的本地嵌入与本地重排 | 无网络依赖的本地嵌入与本地重排
## What still needs a decision from you | 仍需要你做决定的事项 | 仍需要你做决定的事项
## Related documents | 相关文档 | 相关文档
