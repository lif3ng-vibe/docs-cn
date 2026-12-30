import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# LLM 基准测试 - LM Harness、FastEval、FLASK

## LM Harness 基准测试
通过 litellm 代理的 `/completions` 端点，用 TGI 将 LLM 评估速度提升 20 倍。

本教程假设你使用的是 [lm-evaluation-harness](https://github.com/EleutherAI/lm-evaluation-harness/tree/big-refactor) 的 `big-refactor` 分支

注意：LM Harness 尚未适配 `openai 1.0.0+`，因此我们将在一个 venv 中运行 lm harness

**第 1 步：启动本地代理**
支持哪些模型请见[这里](https://docs.litellm.ai/docs/simple_proxy)
```shell
$ litellm --model huggingface/bigcode/starcoder
```

使用自定义 api base

```shell
$ export HUGGINGFACE_API_KEY=my-api-key #[OPTIONAL]
$ litellm --model huggingface/tinyllama --api_base https://k58ory32yinf1ly0.us-east-1.aws.endpoints.huggingface.cloud
```
OpenAI 兼容端点位于 http://0.0.0.0:4000

**第 2 步：为 LM Harness 创建虚拟环境 + 使用 OpenAI 0.28.1**
现在我们用一个装有 openai==0.28.1 的新虚拟环境来运行 lm harness

```shell
python3 -m venv lmharness 
source lmharness/bin/activate
```

在 venv 中用 pip 安装 openai==0.28.01
```shell
uv add openai==0.28.01
```

**第 3 步：设置 OpenAI API Base 与密钥**
```shell
$ export OPENAI_BASE_URL=http://0.0.0.0:4000
```

LM Harness 要求你设置 OpenAI API 密钥 `OPENAI_API_SECRET_KEY` 才能运行基准测试
```shell
export OPENAI_API_SECRET_KEY=anything
```

**第 4 步：运行 LM-Eval-Harness**
```shell
cd lm-evaluation-harness
```

在 venv 中用 uv 安装 lm harness 的依赖
```
uv sync
```

```shell
python3 -m lm_eval \
  --model openai-completions \
  --model_args engine=davinci \
  --task crows_pairs_english_age

```
## FastEval

**第 1 步：启动本地代理**
支持哪些模型请见[这里](https://docs.litellm.ai/docs/simple_proxy)
```shell
$ litellm --model huggingface/bigcode/starcoder
```

**第 2 步：设置 OpenAI API Base 与密钥**
```shell
$ export OPENAI_BASE_URL=http://0.0.0.0:4000
```

由于凭据保存在代理上，这里随便填什么都可以
```shell
export OPENAI_API_KEY=anything
```

**第 3 步 用 FastEval 运行**

**克隆 FastEval**
```shell
# Clone this repository, make it the current working directory
git clone --depth 1 https://github.com/FastEval/FastEval.git
cd FastEval
```

**在 FastEval 上设置 API Base**

在 FastEval 中做以下 **2 行代码修改**，即可设置 `OPENAI_BASE_URL`

https://github.com/FastEval/FastEval/pull/90/files
```python nolint
try:
    api_base = os.environ["OPENAI_BASE_URL"] #changed: read api base from .env
    if api_base == None:
        api_base = "https://api.openai.com/v1"
    response = await self.reply_two_attempts_with_different_max_new_tokens(
        conversation=conversation,
        api_base=api_base, # #changed: pass api_base
        api_key=os.environ["OPENAI_API_KEY"],
        temperature=temperature,
        max_new_tokens=max_new_tokens,
```

**运行 FastEval**
把 `-b` 设成你想跑的基准测试。可选值有 `mt-bench`、`human-eval-plus`、`ds1000`、`cot`、`cot/gsm8k`、`cot/math`、`cot/bbh`、`cot/mmlu` 和 `custom-test-data`

由于 LiteLLM 提供 OpenAI 兼容的代理，`-t` 和 `-m` 无需改动
`-t` 保持为 openai
`-m` 保持为 `gpt-3.5-turbo`，因为 FastEval 的 `openai` 类型只接受以 `gpt-3.5-turbo` 或 `gpt-4` 开头的模型名。代理会用它启动时所配的模型应答，所以这个名字不会真正发给 OpenAI。

```shell keep-model-ids
./fasteval -b human-eval-plus -t openai -m gpt-3.5-turbo
```

## FLASK - 细粒度语言模型评估
用 litellm 在 FLASK 上评估任意 LLM https://github.com/kaistAI/FLASK

**第 1 步：启动本地代理**
```shell
$ litellm --model huggingface/bigcode/starcoder
```

**第 2 步：设置 OpenAI API Base 与密钥**
```shell
$ export OPENAI_BASE_URL=http://0.0.0.0:4000
```

**第 3 步 用 FLASK 运行**

```shell
git clone https://github.com/kaistAI/FLASK
```
```shell
cd FLASK/gpt_review
```

运行评估
```shell
python gpt4_eval.py -q '../evaluation_set/flask_evaluation.jsonl'
```

## 调试

### 向你的代理发送测试请求
这条命令会向你的代理服务器发送一次测试用的 Completion、ChatCompletion 请求
```shell
litellm --test
```
