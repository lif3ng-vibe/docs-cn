---
title: "添加自定义 span 属性"
description: "为 n8n 导出的项目、工作流和节点 span 添加你自己的属性，并修改它们的前缀。"
---


为 n8n 导出的项目、工作流和节点 span 添加你自己的属性，并修改它们的前缀。

你可以为项目、工作流和节点 span 添加自定义属性。n8n 会把每个自定义属性作为 OpenTelemetry span 属性导出到你配置的可观测性后端。

:::note
**预览状态**

OpenTelemetry 追踪处于预览（Preview）阶段，后续版本可能变化。请避免在生产工作流中依赖它。Preview 的含义请参阅[了解功能可用性](/administer/understand-feature-availability/#feature-maturity-preview-ga-deprecated-and-removed)。
:::

:::note
**功能可用性**

自定义 span 属性可用于：

* **自托管**：Enterprise

n8n Cloud 不提供该功能。

项目和工作流自定义 span 属性自 n8n 2.24.0 起可用；节点自定义 span 属性自 n8n 2.22.0 起可用。
:::

不要在属性值中包含密钥、个人数据或其他敏感值。

n8n 支持以下自定义属性层级：

| 层级     | 配置位置              | 导出的 span                                             | 默认属性前缀                |
| -------- | --------------------- | ------------------------------------------------------ | --------------------------- |
| Project  | **Project settings**  | `workflow.execute`，以及 n8n 2.42.0 起的 `node.execute` | `n8n.project.custom.<key>`  |
| Workflow | **Workflow settings** | `workflow.execute`                                      | `n8n.workflow.custom.<key>` |
| Node     | 节点的 **Settings** 标签页 | `node.execute`                                      | `n8n.node.custom.<key>`     |

## 添加项目 span 属性 <a id="add-project-span-attributes"></a>

添加项目级 span 属性的步骤：

1. 打开一个项目。
2. 选择 **Project settings**。
3. 在 **Custom Span Attributes** 下，添加一个或多个 span 属性。
4. 选择 **Save**。

项目属性值请使用纯文本。

## 添加工作流 span 属性 <a id="add-workflow-span-attributes"></a>

添加工作流级 span 属性的步骤：

1. 打开该工作流。
2. 打开 **Workflow settings**。
3. 在 **Custom Span Attributes** 下，选择 **Configure**。
4. 添加一个或多个 span 属性。
5. 选择 **Save**。

工作流属性值请使用纯文本。

## 添加节点 span 属性 <a id="add-node-span-attributes"></a>

添加节点级 span 属性的步骤：

1. 打开节点并选择 **Settings** 标签页。
2. 在 **Custom Span Attributes** 下，选择 **Add Attribute**。
3. 输入 **Key**。键必须是纯文本。
4. 输入 **Value**。值可以是纯文本或表达式，例如 `={{ $json.environment }}`。

节点属性值必须解析为字符串、数字或布尔值。

## 在自定义节点中以编程方式添加属性 <a id="add-attributes-programmatically-in-a-custom-node"></a>

如果你正在[构建自定义节点](/connect/create-nodes/overview/)，可以在代码中附加自定义键值对。在节点的 `execute` 方法中调用 `setMetadata`：

```typescript
async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
	this.setMetadata({
		tracing: {
			'llm.model': 'gpt-4o',
			'llm.token.input': 1500,
			'llm.token.output': 340,
		},
	});

	return [this.getInputData()];
}
```

默认情况下，n8n 会给每个键加上 `n8n.node.custom.` 前缀。你可以[修改属性前缀](#修改属性前缀)。值必须是字符串、数字或布尔值。

Code 节点中无法使用此 API。它面向希望通过领域专属数据丰富 span 的节点作者。

如果节点在这里设置的属性键同时被配置为[自定义节点 span 属性](#add-node-span-attributes)，以编程设置的值为准。

## 修改属性前缀

:::note
**功能可用性**

自定义属性前缀自 n8n 2.46.0 起可用。
:::

n8n 会给自定义属性键加前缀。要修改或移除前缀，请把 `N8N_OTEL_TRACES_CUSTOM_ATTRIBUTE_PREFIXES` 设为一个 JSON 对象。该对象接受以下键，每个键的值为字符串：

| 键         | 设置哪种属性的前缀   | 默认前缀               |
| ---------- | -------------------- | ---------------------- |
| `project`  | 项目属性             | `n8n.project.custom.`  |
| `workflow` | 工作流属性           | `n8n.workflow.custom.` |
| `node`     | 节点属性             | `n8n.node.custom.`     |

空字符串表示移除前缀。省略的键保留默认前缀。请在主实例、worker 和 webhook 处理器上设置相同的值。

要移除全部前缀、按 UI 中输入的原样使用属性名：

```bash
# 名为 team 的项目属性变为 team
export N8N_OTEL_TRACES_CUSTOM_ATTRIBUTE_PREFIXES='{"project":"","node":""}'
```

设置自定义前缀：

```bash
# 名为 team 的项目属性变为 acme.project.team
export N8N_OTEL_TRACES_CUSTOM_ATTRIBUTE_PREFIXES='{"project":"acme.project.","node":"acme.node."}'
```

只修改一个前缀：

```bash
# 名为 team 的项目属性变为 acme.team
# 节点属性保留默认前缀
export N8N_OTEL_TRACES_CUSTOM_ATTRIBUTE_PREFIXES='{"project":"acme."}'
```

如果值不是合法 JSON、使用了其他键，或值不是字符串，n8n 会记录一条警告，并对所有层级使用默认前缀。

修改前缀后，自定义键可能与同一 span 上的其他键同名：

* 如果与内置属性同名（例如 `n8n.workflow.id` 或 `service.name`），n8n 保留自己的值并丢弃你的值。
* 如果两个层级使用相同的键，更具体的层级胜出。节点胜过工作流，工作流胜过项目。

:::caution
**OpenTelemetry 标准属性**

n8n 不会把自定义键与 [OpenTelemetry 语义约定](https://opentelemetry.io/docs/specs/semconv/)核对。如果你的键与标准属性同名（例如 `user.id` 或 `http.request.method`），你的后端会把你的值当作该属性读取。除非你的值确实具有标准含义，否则请避免使用标准键名。
:::

## 用外部钩子修改导出的遥测数据

:::note
**功能可用性**

`otel.configure` 外部钩子自 n8n 2.47.0 起可用。
:::

通过 `otel.configure` [外部钩子](/deploy/host-n8n/configure-n8n/external-hooks/)，你可以在 n8n 发送的内容中添加自己的资源属性和 `baggage` 条目。n8n 在启动时运行一次该钩子。如果修改了钩子文件，需要重启 n8n。

钩子提供四个函数。你要向每个函数传入自己的函数，称为映射器（mapper）：

| 函数                                    | 作用                                                                                                                                                                                                                                                                                             |
| --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `registerResourceAttributeMapper`       | 为每个导出的 span 添加资源属性。n8n 对 `service.name`、`service.version`、`n8n.instance.id` 和 `n8n.instance.role` 保留自己的值。                                                                                                                                                                 |
| `registerOutboundBaggageMapper`         | 在出站请求的 `baggage` 头中添加条目。你需要开启[出站追踪头](/deploy/host-n8n/keep-n8n-running/trace-executions-with-opentelemetry/propagate-trace-context/#出站追踪头)，并且 `OTEL_PROPAGATORS` 中包含 `baggage`。                                                                      |
| `dangerouslyOverrideResourceAttributes` | 自 n8n 2.49.0 起。替换 n8n 设置的资源属性，例如 `service.name`。                                                                                                                                                                                                                                  |
| `dangerouslyOverrideSpanAttributes`     | 自 n8n 2.49.0 起。替换每个导出 span 上的属性，例如 `gen_ai.agent.id`。对不想修改的 span 返回 `{}`。                                                                                                                                                                                               |

:::caution
**请改用你的 collector**

n8n 不建议使用 `dangerouslyOverride` 系列函数。请在你的 OpenTelemetry Collector 中修改 n8n 自身的属性，只有在别无他法时才使用这些函数。
:::

映射器接收一个 span 的属性，返回一个键值对象：

* 只返回字符串值，其他值会被 n8n 忽略。
* 不要把映射器写成 `async`。
* 如果映射器抛出错误，n8n 会记录一条警告并跳过它。
* 在 `dangerouslyOverride` 映射器中，n8n 会忽略以 `n8n.` 开头的键。

要试用下面的示例，把它保存为一个文件。然后在主实例、worker 和 webhook 处理器上把 `EXTERNAL_HOOK_FILES` 设为它的路径：

```js
// Copy the project ID to a resource attribute and a baggage entry
const projectIdFrom = (spanAttributes) => {
	const projectId = spanAttributes['n8n.project.id'];
	return typeof projectId === 'string' ? { 'project.id': projectId } : {};
};

module.exports = {
	otel: {
		configure: [
			async (api) => {
				api.registerResourceAttributeMapper(projectIdFrom);
				api.registerOutboundBaggageMapper(projectIdFrom);
			},
		],
	},
};
```

## 相关资源

* [用 OpenTelemetry 追踪执行](/deploy/host-n8n/keep-n8n-running/trace-executions-with-opentelemetry/)
* [设置 OpenTelemetry 追踪](/deploy/host-n8n/keep-n8n-running/trace-executions-with-opentelemetry/set-up-tracing/)
* [选择 n8n 导出哪些 span](/deploy/host-n8n/keep-n8n-running/trace-executions-with-opentelemetry/choose-which-spans-n8n-exports/)
* [传播追踪上下文](/deploy/host-n8n/keep-n8n-running/trace-executions-with-opentelemetry/propagate-trace-context/)
* [Span 参考](/deploy/host-n8n/keep-n8n-running/trace-executions-with-opentelemetry/span-reference/)
* [OpenTelemetry 追踪故障排查](/deploy/host-n8n/keep-n8n-running/trace-executions-with-opentelemetry/troubleshoot-tracing/)
* [OpenTelemetry 环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/opentelemetry/)

