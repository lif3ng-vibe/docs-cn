---
title: "自动改进示例评分器"
description: "这些示例刻意做得小、具有确定性。它们从 stdin 读一个提案 JSON 对象，向 stdout 打印一个 eval 响应 JSON 对象。"
source: "https://github.com/akitaonrails/ai-memory/blob/main/docs/examples/auto-improve-eval/README.md"
---


这些示例刻意做得小、具有确定性。它们从 stdin 读一个提案 JSON 对象，向 stdout 打印一个 eval 响应 JSON 对象。`score_proposal.py` 需要 `python3`；`score_proposal.sh` 只用 POSIX `sh` 与 `awk` 施加同样的检查，所以它也能在不含 Python 的官方 Docker 镜像里运行。两者都不匹配章节名或措辞，所以用任何语言写的页面得到的评分都一样。

把它们当模板，不要当通用质量门。真实项目应该把其中的检查替换为项目专属的、适合在自动改进提案暂存之前安全运行的不变量。

```toml
[auto_improve.eval]
enabled = true
command = "sh docs/examples/auto-improve-eval/score_proposal.sh"
timeout_secs = 30
targets = ["_rules", "procedures"]
min_delta = 0.0
```

冒烟测试：

```bash
python3 docs/examples/auto-improve-eval/score_proposal.py < \
  docs/examples/auto-improve-eval/sample-proposal.json
sh docs/examples/auto-improve-eval/score_proposal.sh < \
  docs/examples/auto-improve-eval/sample-proposal.json
```

两个评分器必须给出相同的结论；`test_score_proposal.py` 让它们跑同样的提案，包括葡萄牙语与日语的页面：

```bash
python3 -m unittest discover -s docs/examples/auto-improve-eval -p 'test_*.py'
```
