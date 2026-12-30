---
title: 模型优化
description: 用 Lens 中的 Live、Shadow 和 Offline 测试对比模型的质量、成本和延迟。
slug: /proxy/lens/model-optimizations
---

# 模型优化

{/* keep-version-note: This Lens source walkthrough covers three comparison workflows, independent of a LiteLLM release. */}

在更改 Agent 的默认模型之前，先在你的 Agent 的实际工作上对比各个模型。在 Lens 的 **Developer** 视图中打开 **Model optimizations**，对比回答质量、成本和延迟，然后打开单个回答及其源追踪记录。

![模型对比结果，展示每个候选模型的质量、成本、延迟和节省金额](/img/lens/optimizations-demo.png)

*来自 Lens UI 预览的演示数据*

选择收集对比结果的方式：

| 类型 | 运行内容 | 用途 |
| --- | --- | --- |
| [Live](#live) | 你的 Agent 用候选模型服务一部分实时请求 | 在真实用户流量上度量质量与成本 |
| [Shadow](#shadow) | Lens 从抽样的追踪记录中重放最终的模型调用 | 在用户继续收到原始回答的同时对比答案 |
| [Offline](#offline) | Lens 用每个模型测试一份已保存的数据集 | 对比相同的案例，可使用最终调用重放或完整 Agent |

你当前的模型是 **baseline**（基线）。你选择的其他模型是 **candidates**（候选模型）。每次对比都有各自的结果、质量设置和暂停/恢复控件。

## 开始之前

使用一台[连接到你的 LiteLLM 网关的 Lens 部署](./deployment/litellm.md)，让 Agent 追踪记录送达 Lens，并让模型可以通过该网关访问。用代理管理员账号打开 Lens 来创建和控制对比。管理员查看者可以读取结果。

只有当 **Settings > Background analysis > Run analysis for** 设置为 **Agent development only** 或 **Both experiences** 时，对比才会运行。参见[后台分析](./index.md#background-analysis)。

运行自己的对比时，请保持 **Demo data** 关闭。想用示例流量浏览界面，请使用[演示演练](./model-optimizations-demo.md)。

要运行下面的可执行示例，需要 Python 3.11 或更新版本以及 Rust 1.99.0。SDK 从源码安装并编译其 Rust 扩展。克隆 Lens 并连同示例依赖一起安装 SDK：{/* keep-python-version: This is the lens-evals SDK requirement. */}

```sh
git clone https://github.com/BerriAI/lens.git
cd lens
python -m pip install './src/sdk[examples]'
```

通过环境或密钥管理器把以下值加载到 shell 中：

| 变量 | 值 |
| --- | --- |
| `LENS_BASE_URL` | 你的 Agent 可访问的网关源地址，例如 `https://gateway.example.com` |
| `LENS_API_KEY` | SDK 用来调用 Lens 的网关密钥。Live 分配接受代理管理员密钥或团队密钥。完整 Agent runner 需要代理管理员密钥 |
| `LITELLM_PROXY_API_BASE` | 网关根地址，例如 `https://gateway.example.com` |
| `LITELLM_PROXY_API_KEY` | 用于模型调用的网关密钥 |
| `LENS_TRACE_ENDPOINT` | 完整的 OTLP HTTP 追踪端点，来自 Lens 中的 **Agents > Connect agent**，以 `/v1/traces` 结尾 |
| `LENS_TRACE_API_KEY` | 在 Lens 中创建的追踪密钥 |
| `LENS_OPTIMIZATION_AGENT` | 要记录的 Agent 名称，例如 `model-comparison-example` |
| `LENS_OPTIMIZATION_BASELINE` | 当前模型在你的网关目录中的确切名称 |

推理和追踪凭据应属于同一个团队和用户，这样 Lens 才能把模型花费关联到追踪记录。[示例 Agent](https://github.com/BerriAI/lens/blob/main/src/sdk/examples/optimizations.py) 会读取这些值、调用网关，并导出完成的追踪记录。

先运行一次，让该 Agent 出现在 Lens 中：

```sh
python src/sdk/examples/optimizations.py shadow --question 'What is 3 times 6?'
```

该命令会打印追踪 ID 和模型。创建对比之前，在 **Traces** 下找到这个 ID 并打开它的回答。

## Live

在 Agent 的一部分实时运行上测试候选模型。用户收到的是由所分配模型给出的回答，你则把它的成本和质量与基线比较。

设置候选模型获得的流量比例。例如，10% 的流量配两个候选模型，意味着每个候选模型获得约 5% 的运行，其余 90% 留在基线上。用已有的 0–10 用户反馈或 LLM 评审来度量质量。

### Live 示例

1. 打开 **Model optimizations > New optimization > Live**。
2. 选择你的 Agent 和 **Current model**。设置 **Traffic**，然后在 **Models** 下选择候选模型。
3. 在 **Quality** 下选择 **LLM judge** 和一个 **Judge model**。打开 **Advanced** 可以设置 **Quality rubric** 和评审抽样百分比。如果你 Agent 的网关密钥属于某个团队，请在 **Team ID** 中填入该团队。密钥不属于任何团队时留空即可。来自其他团队的密钥会拿到基线模型。
4. 选择 **Start live test**，然后运行：

```sh
python src/sdk/examples/optimizations.py live --question 'What is 3 times 6?'
```

[可运行的 Live 示例](https://github.com/BerriAI/lens/blob/main/src/sdk/examples/optimizations.py)会选择模型、运行 Agent，并打印追踪 ID、模型以及是否使用了基线：

```json
{"traceId": "11111111111111111111111111111111", "model": "candidate-model", "baseline": false}
```

打开这次对比，查看运行情况、成本、延迟和评审得分。用有代表性的问题重复几次，为两组都积累结果。对于 **User feedback**，得分来自已经附加到每条追踪记录上的反馈。

要接入你自己的 Agent，在运行前添加这个调用，并把返回的模型用于该次运行的模型调用：

```python
assignment = await lens.optimizations.aassign(
    agent=agent_name,
    baseline=current_model,
    trace_id=trace_id,
)
result = await agent.run(input, model=assignment.model, trace_id=trace_id)
```

对比的 **Connect live routing** 面板会提供填好你的 Agent 和基线的代码片段。用相同的追踪 ID 导出 span。如果分配失败，SDK 会沿用你提供的基线；想在设置阶段暴露连接错误，可以使用 `fail_open=False`。

## Shadow

在实时流量旁边对比候选模型的回答。一条被抽样的追踪记录完成后，Lens 会把其最终记录的模型请求发送给候选模型，然后用同一个评审和评分规则为原始回答以及每个候选回答打分。你的用户仍然收到原始回答。

Shadow 度量的是最终调用的成本和质量。用它可以在保留已记录对话和工具结果的同时，对比 Agent 的回答这一步。

### Shadow 示例

1. 打开 **Model optimizations > New optimization > Shadow**。
2. 选择 Agent、当前模型、候选模型和评审。把 **Traffic** 设置为要抽样的已完成追踪记录比例。在 **Advanced** 下，当 Agent 的追踪记录属于某个团队时，设置 **Team ID**。
3. 选择 **Start shadow test**，然后发送一次带追踪的基线运行：

```sh
python src/sdk/examples/optimizations.py shadow --question 'What is 3 times 6?'
```

[可运行的 Shadow 示例](https://github.com/BerriAI/lens/blob/main/src/sdk/examples/optimizations.py)会打印原始追踪 ID 和模型。打开对比即可查看基线和候选模型的回答、它们的评审得分，以及每次最终调用的成本。

对于你自己的 Agent，在最终的模型 span 上把完整的 Chat Completions 请求 JSON 记录为 `lens.replay.request`。其中包括 messages、tool-call ID、函数定义，以及采样或响应格式设置。不要把凭据放进这个属性。示例会连同模型响应 ID 一起导出该请求，Lens 用它来找到这次调用的成本。

## Offline

在一份已保存的数据集修订上对比模型。由你选择案例、基线、候选模型和评审。基线和候选模型都会发起新的模型调用，Lens 用同一评分规则为它们打分。

选择 **Final model call** 可以复用已记录的对话和工具结果。选择 **Full agent** 则会为每个案例执行你 Agent 的工具和模型调用。Offline 指的是已保存的数据集；两种路径都会通过你的网关发起真实的模型请求。

### Offline 示例

1. 打开一条追踪记录，打开 **Copy for agent** 旁边的菜单，选择 **Add run to dataset**。把它的对话保存为一个案例，然后打开该数据集。
2. 检查包含的案例及其 **Expected** 回答。把你的编辑保存为一个修订。
3. 选择 **Optimize models**，保留 **Final model call**，再选择当前模型、候选模型和评审。
4. 选择 **Run comparison**。

Lens 会用每个模型运行包含的案例。批处理完成后，对比会进入 **Completed** 状态。打开一个案例即可对比答案，并跟随 **Open source trace** 查看其已记录的上下文。

对比使用所选的数据集修订。之后的编辑会属于新的修订，因此你可以重跑一组已知的案例。

### 完整 Agent 示例

使用这条路径可以对比整个任务，包括工具执行和多次模型调用。你的 SDK runner 会在你的环境中执行 Agent，那里具备它所需的依赖和应用访问权限。

1. 打开一个数据集并选择 **Optimize models**。
2. 选择 **Full agent**、当前模型、候选模型和评审，然后选择 **Run comparison**。
3. 打开对比中的 **Run your agent**。复制其中的代码片段接入你的 Agent，或使用[可运行的完整 Agent 示例](https://github.com/BerriAI/lens/blob/main/src/sdk/examples/optimizations.py)。
4. 对于该示例，把 `LENS_OPTIMIZATION_AGENT` 设置为数据集的 Agent 名称。从面板中的 `lens.optimizations.arun(...)` 调用里复制对比 ID：

```sh
export LENS_OPTIMIZATION_ID='comparison-id-from-the-runner-snippet'
python src/sdk/examples/optimizations.py offline
```

对于一个案例和两个模型，示例会打印：

```text
Submitted 2 full-agent trials
```

每次 trial 都会用一个数据集案例和要使用的模型调用你的任务。你的任务返回一条新完成的追踪记录。随后 Lens 会记录回答、Agent 总成本、耗时和评审得分。

要使用你自己的 Agent，在生成的代码片段中调整它的接口：

```python
import os
from lens import Lens, Run
from my_agent import agent

lens = Lens(os.environ["LENS_BASE_URL"], os.environ["LENS_API_KEY"])

async def task(case, model):
    result = await agent.run(
        case.input,
        model=model,
        trace_attributes={"lens.optimization.request_id": case.meta["request_id"]},
    )
    return Run(trace={"trace_id": result.trace_id})

completed = await lens.optimizations.arun(
    os.environ["LENS_OPTIMIZATION_ID"], task=task
)
print(f"Submitted {completed} full-agent trials")
```

把 `my_agent` 替换为你应用的 Agent。使用提供的模型，在根 span 上导出 trial ID，并返回完成的追踪 ID。SDK 回调支持你的多步骤 Agent；可运行示例提供了一个单次调用的迷你 Agent 来演示接入方式。

## 阅读结果

模型表格显示运行次数、得分、成本、延迟和节省金额。成本/质量图帮助你比较两者之间的取舍。打开一个案例可以并排查看答案及其源追踪记录，或选择 **Export** 把模型表格下载为 CSV。

这个完整 Agent 计算器示例每次 trial 用两次模型调用和一次工具调用回答了 “What is 3 times 6?”：

| 模型 | 回答 | 评审 / 10 | Agent 总成本 | 耗时 |
| --- | --- | ---: | ---: | ---: |
| `openai/gpt-6.1-sol` | `18` | 10.00 | $0.000680 | 3.08s |
| `openai/gpt-6-luna` | `18` | 10.00 | $0.000054 | 2.82s |

![完整 Agent 计算器示例的 Lens 结果，展示两个模型的得分、成本、延迟和节省金额](/img/lens/model-optimizations-results.jpg)

每个模型只有一个案例时，示例会显示 **No supported recommendation yet**。在选择模型之前，先积累有代表性的案例。一条推荐至少需要 30 个已评分的观测值，并且质量置信下界要落在你选择的容差范围内。反馈对比还需要至少 50% 的覆盖率，且两组覆盖率相近。

缺失的成本或质量会留空。检查执行和评审错误计数，然后检查受影响的案例和源追踪记录，寻找失败的调用、不完整的回答或模型回退。表格中的成本代表服务花费；重放和评审会产生额外的网关费用。

## 控制一次对比

**Pause** 停止新的分配和排队中的调用。**Resume** 继续收集。**Finish test** 会冻结 Live 或 Shadow 对比已收集的结果，包括到目前为止收到的反馈和花费。已经在途的调用可以完成并产生费用。

使用 **Run again** 可以用相同设置创建另一次对比。在 Shadow 或 Offline 推荐结果上，**Start live test** 会把推荐的模型带入 Live 设置。

## 执行参考

模型发现和重放使用 Lens 服务器配置的网关密钥。Live 分配还会检查调用者被允许使用的模型。同一 Agent、团队和基线的 Live 对比不能重叠。

推荐使用 95% 正态近似下界：重放使用配对得分差，Live 使用独立分组。缺失的指标以及执行或评审错误会阻止生成推荐。

最终调用重放支持捕获的 Chat Completions 文本和函数工具请求。对于多模态输入、托管工具、有歧义的并行最终调用，或特定于提供商的重放元数据，请使用完整 Agent 执行。最终调用重放最多捕获 1 MB 的请求和 500 个 span 的追踪记录。

完整 Agent 执行使用 SDK 回调及其 `Case`/`Run` 约定。Lens 会把每条提交的追踪记录与 trial、创建时间、团队、Agent 和请求的模型进行匹配。每个任务有 8 分钟的运行时间，之后最多再有 90 秒用于追踪记录导入。进程被中断后，活动租约最长可能需要 10 分钟才过期。不确定是否已付费的调用会保留可见以供审查，而不会触发又一次执行。

对比支持 8 个候选模型和 500 个包含的数据集案例。Lens 最多存储 100 个对比，每个对比有 5,000 次 Live 分配，进行中的对比约有 4,500 行已收集的结果。达到样本上限会暂停收集。
