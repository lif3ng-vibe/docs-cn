---
title: "错误处理"
---


恰当的错误处理对创建健壮的 n8n 节点至关重要，它能在出问题时向用户提供清晰的反馈。n8n 提供了两个专门的错误类，用于处理节点实现中的不同类型故障：

* [**`NodeApiError`**](#nodeapierror)：用于与 API 相关的错误和外部服务故障
* [**`NodeOperationError`**](#nodeoperationerror)：用于操作性错误、校验失败和配置问题

## NodeApiError <a id="nodeapierror"></a>

在处理外部 API 调用和 HTTP 请求时使用 `NodeApiError`。这个错误类专为处理 API 响应错误而设计，为解析和呈现与 API 相关的故障提供了增强功能，例如：

* HTTP 请求失败
* 外部 API 错误
* 认证/授权失败
* 速率限制错误
* 服务不可用错误

使用以下模式初始化新的 `NodeApiError` 实例：

```typescript
new NodeApiError(node: INode, errorResponse: JsonObject, options?: NodeApiErrorOptions)
```

### 常见用法模式 <a id="common-usage-patterns"></a>

对于基本的 API 请求失败，捕获错误并用 `NodeApiError` 包装：

```typescript
try {
	const response = await this.helpers.httpRequestWithAuthentication.call(
		this,
		credentialType,
		options
	);
	return response;
} catch (error) {
	throw new NodeApiError(this.getNode(), error as JsonObject);
}
```

针对特定的 HTTP 状态码使用自定义消息：

```typescript
try {
	const response = await this.helpers.httpRequestWithAuthentication.call(
		this,
		credentialType,
		options
	);
	return response;
} catch (error) {
	if (error.httpCode === "404") {
		const resource = this.getNodeParameter("resource", 0);
		const errorOptions = {
			message: `${
				resource.charAt(0).toUpperCase() + resource.slice(1)
			} not found`,
			description:
				"The requested resource could not be found. Please check your input parameters.",
		};
		throw new NodeApiError(
			this.getNode(),
			error as JsonObject,
			errorOptions
		);
	}

	if (error.httpCode === "401") {
		throw new NodeApiError(this.getNode(), error as JsonObject, {
			message: "Authentication failed",
			description: "Please check your credentials and try again.",
		});
	}

	throw new NodeApiError(this.getNode(), error as JsonObject);
}
```

## NodeOperationError <a id="nodeoperationerror"></a>

在以下情况使用 `NodeOperationError`：

* 操作性错误
* 校验失败
* 与外部 API 调用无关的配置问题
* 输入校验错误
* 缺少必填参数
* 数据转换错误
* 工作流逻辑错误

使用以下模式初始化新的 `NodeOperationError` 实例：

```typescript
new NodeOperationError(node: INode, error: Error | string | JsonObject, options?: NodeOperationErrorOptions)
```

### 常见用法模式 <a id="common-usage-patterns"></a>

使用 `NodeOperationError` 校验用户输入：

```typescript
const email = this.getNodeParameter("email", itemIndex);

if (email.indexOf("@") === -1) {
	const description = `The email address '${email}' in the 'email' field isn't valid`;
	throw new NodeOperationError(this.getNode(), "Invalid email address", {
		description,
		itemIndex, // for multiple items, this will link the error to the specific item
	});
}
```

处理多个条目时，带上条目索引以提供更充分的错误上下文：

```typescript
for (let i = 0; i < items.length; i++) {
	try {
		// Process item
		const result = await processItem(items[i]);
		returnData.push(result);
	} catch (error) {
		if (this.continueOnFail()) {
			returnData.push({
				json: { error: error.message },
				pairedItem: { item: i },
			});
			continue;
		}

		throw new NodeOperationError(this.getNode(), error as Error, {
			description: error.description,
			itemIndex: i,
		});
	}
}
```

## 声明操作失败的原因

:::note
**功能可用性**

失败声明自 n8n 3.37 起可用。
:::

`NodeApiError` 和 `NodeOperationError` 都接受一个 `failure` 选项，用于说明操作失败的原因。当节点能从响应中判断出问题所在时使用它，例如额度已用尽或凭据已失效。该声明会以纯数据的形式落在错误的 `failure` 属性上。节点只陈述原因，绝不陈述该如何处理：由声明衍生的任何行为都由 n8n 决定，例如轮询触发器在某次轮询失败后如何退避。

在构造错误时传入声明：

```typescript
throw new NodeApiError(this.getNode(), error as JsonObject, {
	failure: { cause: 'rate-limited' },
});
```

### 失败原因

`cause` 字段接受六个值之一。前三个描述会自行恢复的故障，后三个则需要有人介入操作才能成功。

| `cause`                   | 含义                                                                             |
| ------------------------- | ----------------------------------------------------------------------------------- |
| `rate-limited`            | 服务正在对请求进行限流。                                                 |
| `quota-exhausted`         | 用量额度已用尽，操作会一直失败，直到额度重置。               |
| `temporarily-unavailable` | 服务当前已宕机或性能降级。                                          |
| `credential-invalid`      | 凭据已失效。用户必须重新连接。                       |
| `configuration-invalid`   | 节点指向的对象已不存在，或已不再被允许。         |
| `node-defect`             | 节点自身的 bug。凭据和配置都没有问题。 |

### 等待提示

对于 `rate-limited`、`quota-exhausted` 和 `temporarily-unavailable`，你可以添加可选的提示，说明操作何时可能恢复可用。其余原因不接受这些提示，因为根本没有可等待的东西。

| 字段             | 含义                                                                      |
| ----------------- | ---------------------------------------------------------------------------- |
| `retryAfterMs`    | 服务要求的最短等待时间，单位为毫秒。                         |
| `resetsAtEpochMs` | 服务表明操作恢复可用的时间，以 Unix 纪元毫秒表示。 |

例如，一个在已知时间重置的额度可以声明它何时恢复：

```typescript
throw new NodeApiError(this.getNode(), error as JsonObject, {
	failure: { cause: 'quota-exhausted', resetsAtEpochMs: nextQuotaReset() },
});
```

### 对 API 错误进行分类

只声明响应能够证实的失败原因。如果你无法有把握地对某个错误进行分类，就原样抛出它：不带声明的错误依然是有效的。

```typescript
try {
	return await this.helpers.httpRequestWithAuthentication.call(
		this,
		credentialType,
		options
	);
} catch (error) {
	if (error.httpCode === "401") {
		throw new NodeApiError(this.getNode(), error as JsonObject, {
			failure: { cause: "credential-invalid" },
		});
	}

	if (error.httpCode === "429") {
		throw new NodeApiError(this.getNode(), error as JsonObject, {
			failure: { cause: "rate-limited" },
		});
	}

	throw new NodeApiError(this.getNode(), error as JsonObject);
}
```

## 相关资源

* [节点构建参考](/connect/create-nodes/build-your-node/reference/)
