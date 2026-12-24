---
title: "Guardrails"
---


本文介绍 n8n（一个工作流自动化平台）中的 Guardrails 节点，包含使用指引和示例链接。

**Guardrails** 节点会按照安全、安保和内容策略检查进出 AI 模型的文本，并能把 PII 和密钥替换为占位符。

用 Guardrails 节点对文本实施安全、安保和内容策略。可以用它校验用户输入，*然后*才发送给 AI 模型；也可以*先*检查 AI 模型的*输出*，再在工作流中使用。

:::note
**基于 LLM 的护栏需要连接 Chat Model**

使用 **Check Text for Violations** 操作并配合基于 LLM 的护栏时，此节点需要在 Model 输入上连接一个 Chat Model 节点。许多护栏检查（如 Jailbreak、NSFW 和 Topical Alignment）基于 LLM，会使用这个连接来评估输入文本。
:::

## 节点参数 <a id="node-parameters"></a>

用这些参数配置 Guardrails 节点。

### Operation <a id="operation"></a>

此节点的操作模式，决定其行为。

* **Check Text for Violations**：提供完整的护栏集合。任何违规都会把条目送往 **Fail** 分支。
* **Sanitize Text**：提供护栏的一个子集，可检测 URL、正则表达式、密钥或个人身份信息（PII），例如电话号码和信用卡号。节点会用占位符替换检测到的违规内容。

### Text To Check <a id="text-to-check"></a>

护栏要评估的文本。通常用表达式从前置节点映射得到，例如用户查询中的文本或 AI 模型的响应。

### Guardrails <a id="guardrails"></a>

选择一个或多个要应用于 **Text To Check** 的护栏。从列表中添加护栏后，其专属配置选项会显示在下方。

* **Keywords**：检查输入文本中是否出现指定的关键词。
  * **Keywords**：要屏蔽的词列表，以逗号分隔。
* **Jailbreak**：检测绕过 AI 安全措施或利用模型的企图。
  * **Customize Prompt**：（布尔值）开启后会出现一个文本输入框，内含越狱检测模型的默认提示词。可以修改此提示词来微调护栏。
  * **Threshold**：0.0 到 1.0 之间的值。表示 AI 模型把输入标记为越狱企图所需的置信度。阈值越高越严格。
* **NSFW**：检测生成不宜公开（Not Safe For Work，NSFW）内容的企图。
  * **Customize Prompt**：（布尔值）开启后会出现一个文本输入框，内含 NSFW 检测模型的默认提示词。可以修改此提示词来微调护栏。
  * **Threshold**：0.0 到 1.0 之间的值，表示把内容标记为 NSFW 所需的置信度。
* **PII**：检测文本中的个人身份信息（PII）。
  * **Type**：选择要扫描的 PII 实体类型：
    * **All**：扫描所有可用的实体类型。
    * **Selected**：允许你从列表中选择特定实体。
  * **Entities**：（**Type** 为 **Selected** 时显示）要检测的 PII 类型多选列表（例如 `CREDIT_CARD`、`EMAIL_ADDRESS`、`PHONE_NUMBER` 和 `US_SSN`）。
* **Secret Keys**：检测文本中是否包含密钥或 API 凭据。
  * **Permissiveness**：标记密钥时检测的严格或宽松程度：
    * **Strict**
    * **Permissive**
    * **Balanced**
* **Topical Alignment**：确保对话保持在预定义的范围或主题内（也称为"业务范围"）。
  * **Prompt**：定义*允许*主题的预设提示词。护栏会检查 **Text To Check** 是否符合该提示词。
  * **Threshold**：0.0 到 1.0 之间的值，表示把输入标记为*偏离主题*所需的置信度。
* **URLs**：管理节点在输入文本中发现的 URL。除你在 **Block All URLs Except** 中指定的以外，所有 URL 都会被检测为违规。
  * **Block All URLs Except**：（可选）允许的 URL 列表，以逗号分隔。
  * **Allowed Schemes**：选择允许的 URL scheme（例如 `https`、`http`、`ftp` 和 `mailto`）。
  * **Block userinfo**：（布尔值）开启后，节点会阻止包含用户凭据的 URL（例如 `user:pass@example.com`），防止凭据注入。
  * **Allow subdomain**：（布尔值）开启后，节点会自动允许 **Block All URLs Except** 列表中 URL 的子域名（例如列表中有 `example.com` 时，`sub.example.com` 也会被允许）。
* **Custom**：定义你自己的基于 LLM 的自定义护栏。
  * **Name**：自定义护栏的描述性名称（例如 "Check for rude language"）。
  * **Prompt**：指示 AI 模型检查什么内容的提示词。
  * **Threshold**：0.0 到 1.0 之间的值，表示把输入标记为违规所需的置信度。
* **Custom Regex**：定义你自己的自定义正则表达式模式。
  * **Name**：自定义模式的名称。在 **Sanitize Text** 模式中，节点会用此名称作为占位符。
  * **Regex**：你的正则表达式模式。

### Customize System Message <a id="customize-system-message"></a>

开启后会出现一个文本输入框，内含护栏用来执行阈值和按 schema 输出 JSON 的系统消息。修改它可以调整全局护栏行为。
