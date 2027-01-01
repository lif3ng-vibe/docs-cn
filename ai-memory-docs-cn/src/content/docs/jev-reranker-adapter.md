---
title: "JEV 重排器适配器"
description: "把 ai-memory 的 LLM 重排器（reranker）路由到一个 Jev 评审器（judge）端点，其余一切仍走托管 LLM；仅用标准库的 Python，不改动 Rust。"
source: "https://github.com/akitaonrails/ai-memory/blob/main/docs/jev-reranker-adapter.md"
---

> 把 ai-memory 的 LLM 重排器（reranker）路由到一个 Jev 评审器（judge）端点，同时其余一切仍走托管 LLM。仅用标准库的 Python，不改动 Rust。

对 OpenAI Decisions，`AI_MEMORY_RERANKER=decisions-choice` 提供一个[原生 Choice 后端](/llm-providers/)，无需适配器进程。它需要 `OPENAI_API_KEY` 与一个显式的 `llm_model`，但不需要生成式提供方。要零 LLM 的本地交叉编码器（cross-encoder）重排、无 API key 也无网络出口，设 [`AI_MEMORY_RERANKER=local`](/llm-providers/)（`hindsight-ai/hs-rerank-1`）。本指南对 Jev 端点仍然适用。

[`AI_MEMORY_RERANKER=llm`](/llm-providers/) 用所配置的 chat 提供方给 `memory_query` 候选重排序。这在提供方是托管推理模型时失效：重排器提示词很长——对至多 30 个候选的分级判断——而慢模型要用数十秒才应答。这超过了任何一次 `memory_query` 应当花费的时间，也足以触发服务器的 completion 超时，把重排器变成一个死特性：每次查询先停顿，然后回退到原始顺序。

不过，重排器提示词本身已经是一份评分量表（rubric）：给每个候选打 1.0（直接回答）/ 0.7（同一主题）/ 0.3（沾边）/ 0.0（无关）。给固定量表打分的评审器端点无需自回归解码就能回答同一个问题。这里描述的量表适配器位于 ai-memory 与提供方之间，把这个请求精确地翻译成一次批量的 Jev `score` 调用，其余一切原样代理。它的脚本 `jev_rerank_shim.py` 已不在代码树里（在提交 `e45db18a` 中被移除；可用 `git show 311fe87f:docs/examples/jev-reranker-adapter/jev_rerank_shim.py` 找回）。随附在 [`docs/examples/jev-reranker-adapter/`](https://github.com/akitaonrails/ai-memory/tree/main/docs/examples/jev-reranker-adapter) 之下的适配器是[选择对比变体](#选择对比变体)。

## 工作原理

ai-memory 2.4.0 只有一份 chat 提供方配置，因此重排器与整编（consolidation）共享一个 base URL。适配器不试图拆分配置；它按请求形状拆分流量：

1. 重排器的系统提示词以固定句子 `You are a retrieval reranker for a software project's memory wiki.` 开头（见 `crates/ai-memory-llm/src/reranker.rs`）。系统消息带该前缀的请求就是重排器请求。
2. 用户消息是 `{"query", "candidates": [{"candidate", "title", "text"}]}`，索引从 1 开始。适配器渲染一个 `state` 块（查询 + 编号候选）与每个候选一个 `score` 问题，其 `criteria` 镜像重排器提示词的四档评分，然后向 Jev 的 `/v1/systemone` 端点发起单次 POST。
3. 每个答案的量表索引映射回 `relevance` 0.0 / 0.3 / 0.7 / 1.0（index / 3），适配器把 `{"scores": [{"candidate": n, "relevance": f}]}` 作为普通 chat-completion 内容返回——这正是重排器宽容解析器期望的形状。
4. 其余每个请求（整编、lint、bootstrap、普通对话）都逐字节反向代理到真实上游，`Authorization` 原样转发。适配器不存储任何机密。

失败语义与服务器契约一致：Jev 调用失败时，适配器应答 HTTP 500，ai-memory 保留自己的候选顺序，与任何提供方宕机相同。评审器端点宕机时降级为「无重排」，绝不是「无检索」。

选择变体对*畸形*答案同样失败即拒绝（fail-closed）：一个 HTTP 200，其 `probabilities` 对象缺失、改名、候选不足、多出填充，或含有布尔值、NaN/Inf、越界数字，或分布远未归一，也以 500 拒绝。更旧的 shim 把这些默认为 `0.0`，产出一个格式良好但无意义的分数集合，服务器无法把它与真实判断区分开。`test_jev_rerank_shim_choice.py`（标准库 `unittest`，无需后端）钉住每条拒绝路径。

一条外观注意：服务器日志里重排仍显示提供方配置的模型名（它来自提供方配置，不是适配器的应答），因此即使适配器在服务这一路，`docker logs` 里重排一路也会被记在你的托管模型名下。

## 部署

适配器是仅用标准库的 Python 3。用环境变量配置（所有默认值都是环回示例）：

| 环境变量 | 含义 | 默认值 |
|---|---|---|
| `JEV_URL` | Jev `/v1/systemone` 端点 | `http://127.0.0.1:18095/v1/systemone` |
| `JEV_MODEL` | 发给 Jev 的模型名 | `jev-latest` |
| `UPSTREAM` | 真实的 OpenAI 兼容 base URL | `http://127.0.0.1:8000` |
| `LISTEN` | 适配器绑定地址 | `127.0.0.1:18097` |

把它跑在服务器旁边（systemd unit，按你的路径调整）：

```ini
[Unit]
Description=ai-memory Jev reranker adapter
After=network-online.target

[Service]
ExecStart=/usr/bin/python3 /opt/ai-memory/ops/jev_rerank_shim_choice.py
Environment=JEV_URL=http://127.0.0.1:18095/v1/systemone
Environment=UPSTREAM=http://127.0.0.1:8000
Environment=LISTEN=127.0.0.1:18097
Restart=always
RestartSec=3

[Install]
WantedBy=multi-user.target
```

然后把提供方指向适配器而非上游：

```console
AI_MEMORY_LLM_PROVIDER=openai-compat
AI_MEMORY_LLM_BASE_URL=http://127.0.0.1:18097/v1
AI_MEMORY_RERANKER=llm
```

该 unit 运行随附的选择对比变体。要改跑量表适配器，就从 git 历史找回 `jev_rerank_shim.py`，并把 `ExecStart` 指向它。其余一切（env、unit、提供方配置）完全相同。

用 `journalctl -u <unit>` 验证拆分：重排器请求会记录 `jev-choice N candidates in X.XXXs`（量表适配器记录 `jev N candidates in X.XXXs`），其余一切静默（被代理）。

## 基准测试

离线 A/B，每次查询同一候选池，102 个查询 / 99 个对照一份手工策展的金标准集合（golden set）计分，该集合来自一份真实生产 wiki（FTS5 + 向量 + 图混合，`explain=true` 分数细节，完全相同的服务器构建）：

| 重排器 | hit@1 | MRR | NDCG@10 | 平均重排延迟 |
|---|---|---|---|---|
| 无（服务器顺序） | 0.495 | 0.651 | 0.739 | — |
| 托管模型 A（推理，max） | 0.778 | 0.840 | 0.875 | **20.2 s** |
| 托管模型 B（推理） | 0.768 | 0.834 | 0.870 | 13.9 s |
| **经此适配器的 Jev** | **0.778** | **0.838** | **0.873** | **0.205 s** |

评审器端点以约 100 倍更低的延迟匹配了托管推理模型的质量。托管模型 A 的 20.2 s 均值正好落在服务器 20 s 的 completion 超时上，因此生产里每次重排调用都超时，该特性实际上等于关闭（查询停顿 20 s，然后回退到原始顺序）。

在线端到端（生产服务器，`AI_MEMORY_RERANKER=llm` 经适配器，完整金标准集合）：hit@1 0.657 / MRR 0.788 / NDCG@10 0.843，102 个查询 0 错误，`memory_query` 平均延迟 2.2 s（p50 2.21 s，最大 3.07 s），110/110 次重排翻译被服务，0 次适配器失败。与离线组的差距在候选池形状，不在打分：在线服务器以自己有界的片段过量取回 15–30 个候选（离线组重排的是固定 top-10 池），而 34 个非 top-1 查询里有 32 个仍返回了期望页面，大多排在第 2 位，hit@5 为 0.949。与无重排器基线相比，这是端到端 +16.2 个百分点 hit@1、+10.4 个百分点 NDCG@10。

评审器延迟随批次里的候选数扩展（量表问题按候选各问一次）：10 个候选约 0.2 s，在线服务器发送的 15–30 候选批次均值约 1.6 s，仍比任何托管推理模型低一个数量级。

## 选择对比变体

[`jev_rerank_shim_choice.py`](https://github.com/akitaonrails/ai-memory/blob/main/docs/examples/jev-reranker-adapter/jev_rerank_shim_choice.py) 翻转了问题形状：不是每个候选一个量表 `score` 问题，而是对整个候选列表问单个 `choice` 问题，并把每个候选的选择概率直接映射为 `relevance`。生产措辞问的是哪个具体页面包含答案，并告诉模型当更具体的页面能作答时不要挑索引、目录或摘要。在 30 候选池上，相比「哪份文档最相关？」，该措辞把 35B 的 hit@1 从 0.828 移到 0.879（修好 5 个，弄坏 0 个）。下表是更早的选择对量表的比较，不是那次措辞测试。

这刻意就是下文注意项曾用来警告的那种替换。它对排序是成立的：服务器按 `relevance` 给候选重排序，逐问题的单调映射精确保序。它对自 ai-memory 3.5.0 起读取绝对值的两个地方则不成立。`min_relevance` 下限（单次调用、某个项目的 `[retrieval] min_relevance`，或全局的那个）会丢掉每个低于它的命中，而选择适配器之下只有胜者分数高，因此 0.2 的下限只留一个命中或一个不留。检索历史（`[retrieval] record_history`）把每个命中的 `relevance` 存为其校准分数；用这个适配器时，该值是一个选择概率。重排器经选择适配器运行时，让 `min_relevance` 保持未设，并把记录的相关度只当排序读。

在一个生产部署上测得（同一 102 查询金标准集合，同一在线服务器与后端，端到端经适配器）：

| 后端模型 | 适配器 | hit@1 | NDCG@10 | 平均重排延迟 |
|---|---|---|---|---|
| 35B（Qwen3.6-35B-A3B） | 量表 `score` | 0.636 | 0.833 | 2.2 s |
| 35B（Qwen3.6-35B-A3B） | **选择** | **0.778** | **0.893** | **0.75 s** |
| 4B 重放训练 | 量表 `score` | 0.596 | 0.776 | 8.2 s |
| 4B 重放训练 | **选择** | **0.808** | **0.895** | 1.16 s |

两条结论。其一，在*同一后端模型*上，选择形状比量表形状高 14–21 个 hit@1 点：相对比较是比绝对分级更容易的判断，这在质量与延迟上都体现出来（整个列表一次批量问题，而非每个候选一个问题）。其二，量表形状正是重放训练的小模型崩溃之处（4B 0.596 vs 35B 0.636）；在选择形状下，同一个 4B 反超 35B。如果你的后端是小型重放训练评审器，选择适配器就是可用与不可用之间的差别。

当没有任何东西读取绝对相关度时，优先选择适配器：未设 `min_relevance` 下限，且记录的相关度不跨查询比较。若有任何东西读取（`min_relevance` 下限、日志启发式、分数融合），就用量表适配器（可按本页顶部所示找回）或内建的 chat 重排器，因为选择概率不带绝对含义，其量程随候选数漂移。

## 注意事项

- 适配器以上文那个确切的系统提示词前缀为键。若未来的发布改变了重排器提示词措辞，先坏的是检测（不是打分）：重排器请求会被代理到托管模型，即适配器出现之前的行为，而不是宕机。
- 量表打分产生绝对相关度等级。若 `relevance` 下游有任何东西读取绝对值（`min_relevance` 下限、融合、日志启发式），就保留量表适配器：选择适配器给出的逐候选选择概率在整个候选列表上归一（胜者 ≈ 0.99，其余 ≈ 0.001，量程随候选数漂移），只携带排序信息。服务器无法区分两者，因此在选择适配器在位时设置的下限会毫无警告地按概率过滤。重排本身不读任何绝对值，这就是未设下限时选择变体可安全替换的原因。
- 把适配器跑在环回或受信任的私有网络上。它原样转发 `Authorization` 头部，自身不增加任何认证。
