# B9 锚点映射——design-file-path-index.md（B9 新增页翻译，无既有中文版）

行格式：`原英文标题 | 中文标题 | 新锚点`（新锚点 = 中文标题的 github-slugger slug：CJK 保留、拉丁小写、空格转 -、去全角标点；已用项目内 node_modules/github-slugger 按成品页实测提取，`3.1` 类小数点被 slugger 去除为 `31`）。
上游 docs/design-file-path-index.md（612 行英文，段落硬换行）为新增页：H1 `Design proposal: opt-in file path index (#1843)` 落进 frontmatter title「设计提案：选择启用的文件路径索引（#1843）」，H1 不在正文重复。结构 = 状态粗体段 1 段 + 引言 1 段 + 10 个 ## 节（现状含 1 张 3 列 × 20 行长表、提案含 8 个 ###（3.1–3.8）与 4 张小表、信任与安全含 1 张 3 列 × 7 行守卫表、PR 计划 4 项编号、备选 9 项、维护者决策 8 项编号），全部逐段完整翻译，无跳段、无删行。
本页自锚链接 0 处。站内出链 0 处：`docs/config-properties.md`、`docs/lifecycle-ops.md`、`docs/security-boundaries.md` 等上游均以行内代码指名（非 markdown 链接），按原文保留为行内代码、不做链接；issue/PR 引用（#1843、#1843 两条 issuecomment、#1319、#1883）维持上游 GitHub 绝对链接格式（正文两处为显式 markdown 链接，其余为行内代码/裸写）。
术语：智能体外壳（harness）、暂存（spool）、排放（drain）、交接（handoff）、回合检查点（checkpoint）、墓碑（tombstone）、脱敏（redaction）、路由片段（routing snippet）、保留清理（retention sweep）、出处（provenance）、守卫（guard）、对抗性测试（adversarial test）、失败即拒绝（fail-closed→fail-open 语境保留 fail-open）、整编（consolidation）、提供方（provider）、幂等键无涉；claim、Drop/MetadataOnly/Keep/Inactive、`deny_unknown_fields`、`_ai_memory_file`/`_ai_memory_assistant`/`_ai_memory_capture`、`file_path_*` 计数器名、`capture_policy.rs` 等 crate 路径与符号、`ignore_paths`/`index_file_paths`/`record_tool_names`/`started_ms` 等配置键、PostToolUse/PreToolUse/SessionEnd 事件名、OpenCode/OMP/Pi/OpenClaw/Droid/Zero、worktree、glob、FTS、CJK 不译。
粗体闭合红线核对：上游 `**Status: …** Issue` 改写为「**状态**：索引已为……。issue ……」（冒号移出粗体）；`**When the field is sent.**` 等五处粗体引导句改写为「**字段何时发送**：……」「**客户端何时拒绝路径**：……」「**为什么是独立字段**：……」「**谁从不发送它**：……」「**为什么是会话而不是观察**：……」（冒号移出粗体）；不变量列表上游 `**1 (one config read):**` 等改写为「**1（一次配置读取）**：……」（冒号移出粗体）；「**单元**」「**集成**」「**活体外壳测试**（live harness，人工，……）」「**延迟基准**（脚本化，……）」「**度量**（在任何交付设计之前）」括注移出粗体；其余粗体（`**非活跃**策略`、`**关键字段**无、`**覆盖度**：` 等）句读均在闭合 ** 之外，无 `**……。**后文` 违规。

## 1. Problem | 1. 问题 | 1-问题
## 2. Current state | 2. 现状 | 2-现状
## 3. Proposal | 3. 提案 | 3-提案
### 3.1 Storage | 3.1 存储 | 31-存储
### 3.2 Where the path comes from | 3.2 路径从哪里来 | 32-路径从哪里来
### 3.3 Normalization | 3.3 规范化 | 33-规范化
### 3.4 Server acceptance | 3.4 服务器侧接收 | 34-服务器侧接收
### 3.5 Lifecycle | 3.5 生命周期 | 35-生命周期
### 3.6 Read authorization and result mapping | 3.6 读授权与结果映射 | 36-读授权与结果映射
### 3.7 Opt-in | 3.7 选择启用 | 37-选择启用
### 3.8 Measurement | 3.8 度量 | 38-度量
## 4. Invariants | 4. 不变量 | 4-不变量
## 5. Trust and security | 5. 信任与安全 | 5-信任与安全
## 6. Compatibility | 6. 兼容性 | 6-兼容性
## 7. Tests | 7. 测试 | 7-测试
## 8. Pull request plan | 8. PR 计划 | 8-pr-计划
## 9. Alternatives | 9. 备选方案 | 9-备选方案
## 10. Decisions for the maintainer | 10. 留给维护者的决策 | 10-留给维护者的决策
