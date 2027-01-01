---
title: "自动改进评审门（Eval Gates）"
description: "[auto_improve.eval] 让操作者用一个小型可执行评分器守卫高影响的自动改进提案。评分器在 LLM 验证之后、暂存或自动批准之前运行。"
source: "https://github.com/akitaonrails/ai-memory/blob/main/docs/auto-improve-eval-gates.md"
---


`[auto_improve.eval]` 让操作者用一个小型可执行评分器守卫高影响的自动改进提案。评分器在 LLM 验证之后、暂存或自动批准之前运行。钩子绝不运行 eval 命令。

## 配置

```toml
[auto_improve.eval]
enabled = true
command = "sh docs/examples/auto-improve-eval/score_proposal.sh"
timeout_secs = 30
targets = ["_rules", "procedures"]
min_delta = 0.0
```

命令按空白切分并直接执行，不经过 shell。需要引号、环境设置或多个命令时用包装脚本。

### 内建评分器

编写、挂载并维护一个评分器是可选的：`builtin = "structure"` 在进程内运行检查，所以这个门不需要解释器、不需要容器里的脚本、也没有超时。

```toml
[auto_improve.eval]
enabled = true
builtin = "structure"
targets = ["_rules", "procedures"]
min_delta = 0.0
```

它检查以下各项，绝不匹配章节名或措辞（所以任何语言的 wiki 评分都一样）：

- 存在 H1 标题；
- 没有 `TODO`/`TBD` 大写占位符——这是硬失败，不是扣分；行文里葡萄牙语的 "todo" 不是占位符；
- 对 `procedures/`，要有一个 `##` 节与一份步骤清单；
- 对 `_rules/`，标题之外要有正文，2,400 字符以内。以 issue 引用（`#123`）或话题标签（`#release`）开头的行算正文。

提案在 `score_after >= 0.70` 且不低于 `score_before` 时通过。`eval_results` 记录 `checker_name = "builtin:structure"`，以及对评分器名与二进制版本做摘要的调用摘要（invocation digest），而不是命令字符串。

`builtin` 与 `command` 互斥：两个都设是启动报错，而不是静默忽略其一。对项目专属评分器，`command` 照旧工作、行为不变。

eval 策略由服务器进程拥有。`ai-memory auto-improve` 与直接 HTTP 请求不能替换配置的命令、目标、超时或分数阈值。CLI 对接远程服务器时，在那台服务器的配置里配 `[auto_improve.eval]`；发送 `eval` 请求字段的旧客户端会收到 `422 Unprocessable Entity`，必须升级。

## 请求契约

评分器从 stdin 收一个 JSON 对象：

```json
{
  "path": "procedures/release.md",
  "kind": "procedure",
  "operation": "update",
  "edit_mode": "patch",
  "title": "Release Procedure",
  "confidence": 0.91,
  "rationale": "Capture the repeated release checklist.",
  "before_body": "# Release Procedure\n\n## Steps\n- Run tests\n",
  "after_body": "# Release Procedure\n\n## Steps\n- Run tests\n- Run deploy smoke checks\n",
  "expected_base_body_sha256": "..."
}
```

创建提案的 `before_body` 为空。`expected_base_body_sha256` 只在提案是对照已知基础物化的补丁时出现。

## 响应契约

评分器必须向 stdout 打一个 JSON 对象：

```json
{ "score_before": 0.72, "score_after": 0.76, "passed": true }
```

字段：

- `passed` 必需。`false` 拒绝被门控的提案。
- `score_before` 与 `score_after` 可选。两者都在时，`score_after - score_before` 必须 ≥ `min_delta`。
- `reason` 可选，应用一句话解释拒绝。

命令错误、超时、无效 JSON、缺 `passed`、`passed = false`、分数增量不足，全部对被门控的提案失败关闭。同一运行里的其他提案仍可继续。

## 记录结果

评审报告含可选的 `eval_results`，被既有门评估的每个受门控提案一条记录。服务器为那次评分器尝试生成每个 `eval_id`（UUID v7），独立于评审运行 ID。响应通过既有判据时状态是 `success`；有效响应 `passed = false` 或分数增量不足时是 `rejected`；命令、I/O 或响应解析错误是 `failure`；期限到点是 `timeout`。非受门控提案与禁用的 eval 不产生记录。

每条记录含目标路径、`checker_name`（程序 basename）、`checker_invocation_digest`（配置的命令字符串的 SHA-256）与 `proposal_sha256`（经 stdin 发送的序列化 JSON 请求的 SHA-256）。`before_body_sha256` 与 `after_body_sha256` 对请求里确切的 UTF-8 体做哈希。可选的 `materialized_base_body_sha256` 标识用于物化补丁的服务器解析基础版，eval 之前页面若变过，它可能与当前 `before_body` 不同。这些记录不为之后的页面版本背书。调用摘要不对可执行文件或脚本内容做哈希，不能证明跑的是哪份检查器代码。产生这些记录不读取任何可执行文件。

分数与 `passed` 只来自评分器响应。reason 先用内建净化器清洗，再钳制到 2,048 字符。它们始终是不受信任的归属数据。评分器/模型额外字段提供不了 eval ID、摘要或独立结果；普通证据引文仍是普通引文。

暂存把所有结果存进既有的运行配置 JSON。对已接受的提案，其 eval 结果还会挂到 pending sidecar 里的 `auto_improve_eval` 证据条目上。sidecar 仍是暂存时刻的快照，没有新的批准或执行环节。没有 `eval_results` 的报告、没有 `eval_result` 的旧证据条目仍可读。反序列化评审报告总是丢弃 `eval_results`，包括伪造或畸形值。只有活服务器评审持有的结果才能挂到 pending 证据上；读报告恢复不了独立观察。

## 评分器设计规则

- 评分器保持确定性、快速、无副作用。
- 只读 stdin 与检视安全的本地项目文件。
- 不调 LLM、不改文件、不跑部署、不依赖网络服务。
- 返回有界的 reason；ai-memory 钳制捕获的 eval 证据。
- 优先用与目标路径匹配的简单检查：流程页的标题结构、`_rules` 的禁用占位符、关键文档的项目专属冒烟断言。
- 检查结构，不检查措辞。页面用什么语言写取决于团队的工作语言，所以检查英文章节名或关键词会拒绝所有用其他语言写的提案。

## 示例

本仓库带两个施加同样检查的模板：H1 标题、无 TODO/TBD 占位符、`procedures/` 的一个 `##` 节与步骤清单、`_rules/` 的标题之外 2,400 字符以内的正文。它们都不看章节名或措辞，所以任何语言写的页面评分都一样。

- [`docs/examples/auto-improve-eval/score_proposal.py`](https://github.com/akitaonrails/ai-memory/blob/main/docs/examples/auto-improve-eval/score_proposal.py)：Python 评分器。运行服务器的那台主机需要有 `python3`。
- [`docs/examples/auto-improve-eval/score_proposal.sh`](https://github.com/akitaonrails/ai-memory/blob/main/docs/examples/auto-improve-eval/score_proposal.sh)：同一评分器的 POSIX `sh` 与 `awk` 版，无其他依赖。

官方 Docker 镜像不带 `python3`，所以那里用 shell 评分器。命令在容器内、从其工作目录 `/data` 运行，而镜像不含 `docs/`：把脚本拷进数据卷并让命令指向那份拷贝，例如 `command = "sh /data/eval/score_proposal.sh"`。

用示例 payload 试试：

```bash
python3 docs/examples/auto-improve-eval/score_proposal.py \
  < docs/examples/auto-improve-eval/sample-proposal.json

sh docs/examples/auto-improve-eval/score_proposal.sh \
  < docs/examples/auto-improve-eval/sample-proposal.json
```

两者都打印适合 ai-memory eval 门的紧凑 JSON。
