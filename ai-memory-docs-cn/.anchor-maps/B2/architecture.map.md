# B2 architecture.md 锚点映射（上游 77e8907 → 29d4950）

行格式：`原英文标题 | 中文标题 | 新锚点`（新锚点 = 中文标题的 Astro/github-slugger slug：CJK 保留、拉丁小写、空格转 -、去全角标点；已用项目内 github-slugger 实测）。
本页自锚链接（站内引用用）：`#auth-根-bearer`（CLI 一节的 `auth enable` 段引用）、`#llm-工作负载遥测`（配置一节 `llm_workloads` 段引用）。

## Purpose | 目的 | 目的
## Data flow | 数据流 | 数据流
## Hook event vocabulary | 钩子事件词汇表 | 钩子事件词汇表
## Storage architecture | 存储架构 | 存储架构
## Cross-project links | 跨项目链接 | 跨项目链接
## Crate layout | crate 布局 | crate-布局
## MCP tool surface (27 tools) | MCP 工具面（27 个工具） | mcp-工具面27-个工具
## HTTP authentication classes | HTTP 认证类别 | http-认证类别
### `GET /admin/metrics` | `GET /admin/metrics` | get-adminmetrics
### `POST /admin/compact` and `GET /admin/compact` | `POST /admin/compact` 与 `GET /admin/compact` | post-admincompact-与-get-admincompact
### LLM workload telemetry | LLM 工作负载遥测 | llm-工作负载遥测
### Web search and the recall trace | Web 搜索与召回轨迹 | web-搜索与召回轨迹
### Web health panel | Web 健康面板 | web-健康面板
## CLI subcommand surface | CLI 子命令面 | cli-子命令面
## Cross-cutting invariants | 横切不变量 | 横切不变量
## Configuration (`config.toml`) | 配置（`config.toml`） | 配置configtoml
### `[auth]` root bearer | `[auth]` 根 bearer | auth-根-bearer
## Future work | 未来工作 | 未来工作
## Reading order | 阅读顺序 | 阅读顺序

## 站外/跨页链接备查（本页引用、锚点归属他页）

- `marker-file.md`（原文带 `#capture-exclusions` 的旧链）→ 本页改指 [/marker-file/]（上游本次已把链接文本改为泛指 marker 参考，未再带锚点）
- `frontend-api.md#10-known-gaps-and-deliberate-non-goals` → `/frontend-api/#10-已知缺口与刻意的非目标`（沿用现网 B1 既有锚点）
- `lifecycle-ops.md#link-index-repair-at-startup`、`lifecycle-ops.md#wiki-git-history-unreadable-after-a-crash`、`design-windows-ci.md#windows-transient-file-errors` → 目标页/目标小节的中文译文不在本批可核对范围内，本页暂以页级链接 `/lifecycle-ops/`、`/design-windows-ci/` 呈现（不带锚点），待该页批次落地后可回填锚点
- 清单外目标 → 上游 GitHub blob/tree 绝对链接：`docs/benchmarks/README.md`、`crates/ai-memory-consolidate/tests/suite/recall_eval.rs`、`CLAUDE.md`、`docs/`（tree）、`docs/issues-*.md`（tree）
