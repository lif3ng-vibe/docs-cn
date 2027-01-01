# B4 锚点映射：prior-art-implementation-findings（上游 77e8907 → 29d4950）

行格式：`原英文标题 | 中文标题 | 新锚点`（由 /tmp/genmap.cjs 按标题顺序自动配对生成；slug = github-slugger 实测）。

## Executive Summary | ## 执行摘要 | 执行摘要
## Implementation Status | ## 实现状态 | 实现状态
## Prior Art Summary | ## 先前技术摘要 | 先前技术摘要
## What ai-memory Already Implements Well | ## ai-memory 已经做得好的地方 | ai-memory-已经做得好的地方
### Storage And Durability | ### 存储与持久性 | 存储与持久性
### Source Of Truth | ### 事实源 | 事实源
### Capture And Handoff | ### 捕获与交接 | 捕获与交接
### Consolidation Model | ### 整编模型 | 整编模型
### Retrieval And Decay | ### 检索与衰减 | 检索与衰减
### Operability | ### 可运维性 | 可运维性
## Gaps And Improvement Opportunities | ## 缺口与改进机会 | 缺口与改进机会
### P0: Add Bounded Editable Memory Slots | ### P0：加有界的可编辑记忆槽位 | p0加有界的可编辑记忆槽位
### P0: Schedule Maintenance Outside Hooks | ### P0：把维护排到钩子之外 | p0把维护排到钩子之外
### P0: Clarify And Fix The Vector Indexing Contract | ### P0：澄清并修复向量索引契约 | p0澄清并修复向量索引契约
### Implemented: Graph/Link Retrieval | ### 已实现：图/链接检索 | 已实现图链接检索
### P1: Add Bounded Raw/Verbatim Fallback Recall | ### P1：加有界的裸/逐字回退召回 | p1加有界的裸逐字回退召回
### P1: Add Diagnostics And Safe Heal Paths | ### P1：加诊断与安全修复路径 | p1加诊断与安全修复路径
### P1: Add Real Retrieval Evaluation | ### P1：加真正的检索评测 | p1加真正的检索评测
### P2: Consider Feedback/Reinforcement Beyond Access Counts | ### P2：考虑访问计数之外的反馈/强化 | p2考虑访问计数之外的反馈强化
### P2: Temporal Triples Later | ### P2：时间三元组更晚 | p2时间三元组更晚
## Ideas Not To Copy | ## 不要照抄的想法 | 不要照抄的想法
## Documentation Status Audit | ## 文档状态审计 | 文档状态审计
## Implemented Roadmap Slice | ## 已实现的路线图切片 | 已实现的路线图切片
## Bottom Line | ## 结论 | 结论
