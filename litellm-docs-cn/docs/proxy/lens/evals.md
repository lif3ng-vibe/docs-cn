---
title: 评估
description: 注册一个智能体端点，用已保存的数据集对它运行评估，并在你更换模型或部署新版本时对比结果。
slug: /proxy/lens/evals
---

# 评估

{/* keep-version-note: This walkthrough covers the Lens UI preview, which ships independently of LiteLLM releases. */}

评估（eval）会让你的智能体面对一份固定的数据集。用同一批用例可以对比两种模型配置，或在上线前发现回归。Lens 服务可以直接调用你智能体的 HTTP 端点，你也可以[在自己的项目或 CI 中运行智能体](https://docs.litellm.ai/docs/proxy/lens/evals#create-an-eval)

## 对智能体端点运行评估

先准备一份已保存的[数据集](./datasets.md)，以及一个 Lens 服务能够访问的已部署智能体。从[已连接的 LiteLLM 仪表板](./deployment/litellm.md)打开 Lens，或直接访问 Lens 自己的地址。以 Lens 管理员身份登录，并在 **Settings > Models & analysis** 下配置好一个可用的分析模型，LLM 评审（LLM judge）会使用它。只有当 **Settings > Background analysis > Run analysis for** 设置为 **Agent development only** 或 **Both experiences** 时，评估才能运行。参见[后台分析](./index.md#background-analysis)

如果 **Evals** 中没有 **Register agent endpoint** 按钮，请确认你以管理员身份处于一个可写的工作区，并且你的 Lens 服务包含[端点注册](https://github.com/BerriAI/lens/pull/258)功能。该功能是在 Lens 0.8.0 之后加入的

### 注册端点

打开 **Evals**，点击 **Register agent endpoint**。粘贴你的智能体接收请求的完整 URL（包含路径），例如 `https://agent.example.com/invoke`，并起一个你在评估选择器里能认出来的名字，例如 **Baseline support**

如果你有 OpenAPI 3 或 Swagger 2 文件，可以选择 **Import OpenAPI or Swagger file** 来自动填充表单。选中 JSON 或 YAML 文件，若文件中包含多个操作，再选择对应的 POST 操作。Lens 会在你的浏览器中读取该文件，并给出 URL、名称以及请求和回复字段的建议。如果文件里用的是相对地址，请填入完整的部署 URL。**Advanced configuration** 下有歧义的字段需要逐项确认

Lens 会发送一个 JSON POST，把问题放在 `input` 中并附带一个 `request_id`，然后从 HTTP 200 JSON 响应的 `output` 中读取回答。如果你的智能体正好使用这些字段，保持 **Advanced configuration** 关闭即可

如果 JSON 格式是自定义的，请打开 **Advanced configuration**。例如，智能体接收 `{"ticket":{"question":"Where is my refund?"}}` 并返回 `{"reply":{"text":"Your refund was issued"}}`，则把 **Input field in request** 设为 `/ticket/question`，把 **Output field in response** 设为 `/reply/text`。如果智能体只接收工单本身，就清空 **Include request_id in the JSON body**

<div style={{maxWidth: 512, margin: '1rem auto'}}>

![导入支持类 API 文件后的注册智能体端点表单，包含嵌套的请求与回复字段以及一个退款示例问题](./assets/eval-register-endpoint.png)

</div>

点击 **Test and register**。Lens 会调用端点一次，并显示 **Sample question** 和 **Agent reply**。确认回复中包含你希望 Lens 去评分的文本

<details>
<summary>私有端点、身份验证，以及返回任务 ID 的 API</summary>

Lens 服务器需要能通过网络访问该端点。对于私有端点或需要 Bearer 认证的端点，请让 Lens 运维人员在注册前先在 Lens 服务上设置 `LENS_AGENT_ENDPOINTS`。URL 要写精确，令牌则通过环境变量名来引用

```dotenv
LENS_AGENT_ENDPOINTS='[{"url":"https://agent.example.com/invoke","bearer_token_env":"SUPPORT_AGENT_TOKEN"}]'
```

通过部署的密钥配置提供 `SUPPORT_AGENT_TOKEN`。对于无需令牌的私有端点，省略 `bearer_token_env`

注册流程期望 POST 响应中直接带有完整的回答。如果 API 返回的是任务 ID，可以选择 **New eval > Advanced setup > HTTP API**，配置它的轮询路径和完成状态，然后使用 **Run from CLI**

文件导入读取的是返回 HTTP 200 JSON 响应的 JSON POST 操作。被引用的 schema 要打包进同一个文件。如果请求除了问题和请求 ID 之外还需要固定的字段，请用 **Advanced setup** 填写请求 JSON 模板

</details>

### 运行数据集

在 **Endpoint registered** 界面点击 **New eval**。选择 **Dataset** 和 **Agent**，核对修订版和用例数，然后点击 **Run eval**。Lens 会为每个用例发送一条问题并打开这次运行。评审会按照用例的预期答案为每条回复打分

<div style={{maxWidth: 512, margin: '1rem auto'}}>

![新建评估，选择 Refund tickets 数据集、Baseline support 智能体，修订版 1 中包含两个用例](./assets/eval-select-dataset-agent.png)

</div>

### 对比模型或部署

先运行你当前的部署。把服务另一个模型或构建版本的端点用另一个名字注册，例如 **Candidate support**。打开已保存的评估，选中该部署，然后点击 **Invoke agent endpoint**。两次运行使用同一份数据集修订版。每个端点调用哪个模型由智能体自身决定

打开一个失败的用例，查看发生变化的那条回复。在这个示例中，基线通过了两个退款用例，候选只通过了一个。在另一个用例上，它说 42 美元的退款还在处理中，而预期答案说退款已经发放

![Candidate support 的运行结果，出现一处回归，选中的智能体回复称退款仍在处理中](./assets/eval-endpoint-regression.png)

即使智能体没有发送追踪记录，Lens 也会给 HTTP 回复评分。如果智能体已经把追踪记录导出到这个 Lens 工作区，可以在顶层返回一个 `trace_id` 字段携带其 OpenTelemetry 追踪 ID，把用例关联到已记录的运行

## 创建评估

要在你自己的项目或 CI 中运行评估，你需要一份[数据集](./datasets.md)、创建评估的权限，以及一个能在你自己的环境中运行的智能体。使用 LLM 评审还需要在 **Settings > Models & analysis** 中配置好一个模型；确定性评分器（deterministic scorer）则不需要评审

打开 **Evals > New eval**。如果你看到数据集和端点选择器，选择 **Advanced setup**。为评估命名，选择数据集和智能体，然后选择 **Scorers** 和 **Pass criteria**，最后选择 **Create eval**。评估每次运行都会使用数据集的最新修订版

保存定义并不会运行你的智能体。**No runs yet** 界面会提供针对该评估的 Python 测试，以及用于 CI 的 **Connect GitHub** 选项

## 在你的项目中运行

在智能体项目中安装 [Lens SDK](https://github.com/BerriAI/lens/tree/main/src/sdk#install)。当前的 Python 测试 API 是源码预览版，所以要使用匹配的源码构建，不要假设旧的 wheel 包里已经包含它。你的环境还需要智能体的依赖、模型凭据和工具访问权限

把 `LENS_BASE_URL` 设置为该环境可访问的 Lens 或已连接网关的源地址，把 `LENS_API_KEY` 设置为能读取数据集并写入评估运行的凭据。两者都要保存在你的环境或密钥管理器中

在已保存的评估中打开 **Python test: tests/test_lens_eval.py**，把它复制到你项目的同一路径。把示例智能体的导入和调用替换成你真实的入口，记录它的实际输出和追踪 ID，然后在项目目录中运行：

```sh
python -m pytest tests/test_lens_eval.py -v
```

回到 Lens 中的这个评估。这次运行应当已经出现，带有结论以及每个用例和每次尝试的结果。对于 CI，使用 **Connect GitHub** 来准备仓库的测试工作流和凭据

## 解读一次失败的运行

打开一次运行，再打开其中失败的用例，对比它的输入、实际输出、预期响应和评分器结果。如果关联了追踪记录，就打开它查看智能体的执行步骤

![一次评估运行，展示其结论、各用例结果，以及选中用例的已记录对话](/img/lens/evals-demo.png)

*Lens UI 预览的演示数据*

有一个可对比的基线，Lens 才能指出哪些用例改善或退化了。基线和候选要在同一份数据集修订版和同一套评分规则下运行。缺少基线并不等于实测到的改进

如果没有出现运行结果，请检查测试中的 Lens 地址、凭据和已保存的评估名称。如果基于追踪的评分器找不到证据，请确认追踪记录中包含评估的智能体名称、版本以及 `deployment.environment=eval`。这些要求见 [SDK 测试指南](https://github.com/BerriAI/lens/tree/main/src/sdk#python-agent-tests)
