# B4 锚点映射：design-decisions（上游 77e8907 → 29d4950）

行格式：`原英文标题 | 中文标题 | 新锚点`（由 /tmp/genmap.cjs 按标题顺序自动配对生成；slug = github-slugger 实测）。

## 1. Product shape | ## 1. 产品形态 | 1-产品形态
## 2. Hard requirements (extracted from the prompt) | ## 2. 硬性要求（从需求提示提取） | 2-硬性要求从需求提示提取
## 3. Storage model - the biggest architectural decision | ## 3. 存储模型——最大的架构决策 | 3-存储模型最大的架构决策
## 4. Database choice - single SQLite file | ## 4. 数据库选择——单一 SQLite 文件 | 4-数据库选择单一-sqlite-文件
## 5. Embedding & LLM | ## 5. 嵌入与 LLM | 5-嵌入与-llm
## 6. Capture model - auto, never write_note | ## 6. 捕获模型——自动，绝不 write_note | 6-捕获模型自动绝不-write_note
### Capture-policy boundary (#194) | ### 捕获策略边界（#194） | 捕获策略边界194
## 7. Memory model (temporal) | ## 7. 记忆模型（时间维度） | 7-记忆模型时间维度
## 8. Consolidation (the Karpathy bit) | ## 8. 整编（Karpathy 的部分） | 8-整编karpathy-的部分
## 9. Cross-agent handoff | ## 9. 跨智能体交接 | 9-跨智能体交接
## 10. MCP tool surface - narrow on purpose | ## 10. MCP 工具面——刻意收窄 | 10-mcp-工具面刻意收窄
## 11. Identity & project scoping (3-tuple from day one) | ## 11. 身份与项目作用域（从第一天起的三元组） | 11-身份与项目作用域从第一天起的三元组
## 12. Operability | ## 12. 可运维性 | 12-可运维性
## 13. Original v1 exclusions (historical) | ## 13. 原始 v1 排除项（历史） | 13-原始-v1-排除项历史
## 14. Mistakes-to-avoid checklist (from issue research) | ## 14. 避坑清单（来自 issue 调研） | 14-避坑清单来自-issue-调研
## 15. Managed workstreams use a portable ledger, not native format conversion | ## 15. 托管工作流用可移植台账，不做原生格式转换 | 15-托管工作流用可移植台账不做原生格式转换
