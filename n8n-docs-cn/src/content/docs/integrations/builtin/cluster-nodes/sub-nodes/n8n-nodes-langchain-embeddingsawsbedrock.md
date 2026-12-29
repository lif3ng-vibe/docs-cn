---
title: "Embeddings AWS Bedrock"
---


了解如何在 n8n 中使用 Embeddings AWS Bedrock 节点。参考技术文档，把 Embeddings AWS Bedrock 节点集成到你的工作流中。

用 Embeddings AWS Bedrock 节点为给定文本生成嵌入（embedding）[^1]。

本页列出 Embeddings AWS Bedrock 节点的节点参数，并提供更多资源的链接。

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
* **Model**：选择用于生成嵌入的模型或[推理配置文件（inference profile）](https://docs.aws.amazon.com/bedrock/latest/userguide/inference-profiles.html)。下拉列表会同时列出按需嵌入模型和嵌入推理配置文件。如果下拉列表为空或不完整，可能是你的 IAM 角色缺少 `bedrock:ListFoundationModels` 或 `bedrock:ListInferenceProfiles` 权限。可以把该字段切换到 **Expression** 模式，直接输入模型或推理配置文件 ID。

可用模型的更多信息参见 [Amazon Bedrock 文档](https://docs.aws.amazon.com/bedrock/latest/userguide/what-is-bedrock.html)。

## 节点选项

* **Additional Model Request Fields**：以 JSON 形式输入模型特定的请求字段，例如 Titan 的 `dimensions` 和 `normalize`，或 Cohere 的 `input_type` 和 `truncate`。每个模型系列支持哪些字段，参见 [AWS 模型参数文档](https://docs.aws.amazon.com/bedrock/latest/userguide/model-parameters.html)。
* **Max Retries**：输入请求重试的最大次数。
* **Timeout**：输入等待请求完成的最长时间（毫秒）。设为 `0` 可禁用超时。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Embeddings AWS Bedrock 节点文档集成模板](https://n8n.io/integrations/embeddings-aws-bedrock)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

更多关于 AWS Bedrock 的信息，参见 [AWS Bedrock 文档](https://docs.aws.amazon.com/bedrock/)。

查看 n8n 的 [Advanced AI](/build/integrate-ai/) 文档。

[^1]: 嵌入（embedding）是用向量表示数据的数值形式。AI 通过把值映射到多个维度来解读复杂数据和关系。向量数据库（向量存储）就是为存储和访问嵌入而设计的数据库。
