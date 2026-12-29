---
title: "AWS Bedrock Chat Model"
---


了解如何在 n8n 中使用 AWS Bedrock Chat Model 节点。参考技术文档，把 AWS Bedrock Chat Model 节点集成到你的工作流中。

AWS Bedrock Chat Model 节点让你可以使用基于 AWS Bedrock 平台的 LLM 模型。

本页列出 AWS Bedrock Chat Model 节点的节点参数，并提供更多资源的链接。

:::note
**凭据**

身份验证的设置指引参见 [AWS 凭据](/integrations/builtin/credentials/aws/)文档。

如果你通过[VPC 接口端点（PrivateLink）](https://docs.aws.amazon.com/bedrock/latest/userguide/vpc-interface-endpoints.html)路由 Bedrock 且未使用私有 DNS，请在凭据中设置 **Bedrock Endpoint** 和 **Bedrock Runtime Endpoint** 自定义端点。
:::

:::note
**子节点中的参数解析**

在处理多个条目时，子节点使用表达式的方式与其他节点不同。

大多数节点（包括根节点）接受任意数量的条目作为输入，逐个处理这些条目并输出结果。你可以用表达式引用输入条目，节点会依次为每个条目解析表达式。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 会依次解析为每个名称。

而在子节点中，表达式始终解析为第一个条目。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 始终解析为第一个名称。
:::

## 节点参数 <a id="node-parameters"></a>

* **Authentication**：选择身份验证方式：
  * **AWS (IAM)**：使用 IAM 访问密钥。选择一个 **AWS** 凭据。
  * **AWS (Assume Role)**：临时担任一个 IAM 角色。选择一个 **AWS (Assume Role)** 凭据。
* **Model**：选择生成补全内容的模型或[推理配置文件（inference profile）](https://docs.aws.amazon.com/bedrock/latest/userguide/inference-profiles.html)。下拉列表会同时列出按需基础模型和跨区域推理配置文件。最新的模型（例如 Claude Sonnet 4.x）只能以推理配置文件的形式提供。如果列表缺了一部分，可能是你的 IAM 角色缺少 `bedrock:ListFoundationModels` 或 `bedrock:ListInferenceProfiles` 权限。你也可以把该字段切换到 **Expression** 模式，直接输入模型 ID、推理配置文件 ID 或 ARN。

:::note
在节点版本 1.1 上，下拉列表一次只显示一个列表：用 **Model Source** 参数在按需基础模型和推理配置文件之间切换。节点版本 1 只支持按需基础模型。
:::

可用模型的更多信息参见 [Amazon Bedrock 模型文档](https://docs.aws.amazon.com/bedrock/latest/userguide/models-supported.html)。

## 节点选项 <a id="node-options"></a>

* **Maximum Number of Tokens**：输入使用的最大 token 数，它决定补全内容的长度。
* **Sampling Temperature**：用此选项控制采样过程的随机性。温度越高，采样越多样，但产生幻觉的风险也越大。
* **Top P**：设置 token 选择的概率阈值。值越低，候选池越偏向可能性高的 token；值越高，可选范围越多样。
* **Max Retries**：输入请求重试的最大次数。
* **Timeout**：输入等待请求完成的最长时间（毫秒）。生成内容较长时应调大该值。设为 `0` 可禁用超时。
* **Additional Model Request Fields**：以 JSON 形式输入模型系列特定的推理参数，例如 Claude 的 `top_k` 或 Nova 的 `inferenceConfig`。每个模型系列支持哪些参数，参见 [AWS 模型参数文档](https://docs.aws.amazon.com/bedrock/latest/userguide/model-parameters.html)。
* **Latency Optimization**：选择请求使用 **Standard** 还是 **Optimized** 延迟。对于受支持的模型和区域，Optimized 模式可以缩短响应时间。可用范围参见 [AWS 延迟优化推理文档](https://docs.aws.amazon.com/bedrock/latest/userguide/latency-optimized-inference.html)。
* **Guardrail**：为请求应用 [Amazon Bedrock guardrail](https://docs.aws.amazon.com/bedrock/latest/userguide/guardrails.html)。详情参见[使用 AWS Guardrails](#using-aws-guardrails)。

### 使用 AWS Guardrails <a id="using-aws-guardrails"></a>

Guardrails 让你的组织能在模型调用上强制执行内容与安全策略。guardrail 必须与模型位于同一个 AWS 区域。**Guardrail** 选项包含以下字段：

* **Guardrail Identifier**：要应用的 guardrail 的 ID 或完整 ARN。
* **Guardrail Version**：要使用的 guardrail 版本：数字版本字符串（例如 `1`）或表示工作草稿的 `DRAFT`。默认为 `DRAFT`。
* **Trace**：AWS 是否在响应中包含关于 guardrail 评估的诊断跟踪信息：**Disabled**（默认）、**Enabled** 或 **Enabled (Full)**。注意：启用 trace 会让 AWS 在响应中包含 guardrail 评估细节（可能回显匹配到的输入内容，例如 PII 检测结果）；n8n 目前不会在 AI 日志中呈现这些内容。

当 guardrail 介入时，节点会返回 guardrail 配置的拦截消息来替代模型输出，以正常响应而非错误的形式。n8n 不会暴露底层的停止原因：要在下游检测是否发生拦截，请匹配你的 guardrail 的拦截消息文本。无效的 guardrail 标识符或版本会让节点以 AWS 校验错误失败。Guardrails 同时适用于流式和非流式请求。

:::note
**IAM 权限**

除了调用权限之外，凭据还需要对 guardrail 资源拥有 `bedrock:ApplyGuardrail` 权限。缺少它时，一旦设置了 guardrail，请求就会以 `AccessDeniedException` 失败。如果你的组织要求每次调用都使用 guardrail，请在 IAM 中对调用权限强制 `bedrock:GuardrailIdentifier` 条件键，而不是依赖这个可选的节点字段。
:::

## 代理限制 <a id="proxy-limitations"></a>

该节点不支持 [`NO_PROXY` 环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/deployment/)。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 AWS Bedrock Chat Model 节点文档集成模板](https://n8n.io/integrations/aws-bedrock-chat-model)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [LangChain 的 AWS Bedrock Chat Model 文档](https://docs.langchain.com/oss/javascript/integrations/chat/bedrock_converse)。

查看 n8n 的 [Advanced AI](/build/integrate-ai/) 文档。
