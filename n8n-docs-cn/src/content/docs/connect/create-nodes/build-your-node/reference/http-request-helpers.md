---
title: "HTTP 请求助手"
---


n8n 提供了一个灵活的 HTTP 请求助手（helper），它把大部分复杂性都抽象掉了。

:::note
**仅限程序化风格**

本文档中的信息适用于使用程序化风格构建的节点。不适用于声明式风格节点。
:::

## 用法 <a id="usage"></a>

在 `execute` 函数内部调用该助手。

```typescript
// If no auth needed
const response = await this.helpers.httpRequest(options);

// If auth needed
const response = await this.helpers.httpRequestWithAuthentication.call(
	this, 
	'credentialTypeName', // For example: pipedriveApi
	options,
);
```

`options` 是一个对象：

```typescript
{
	url: string;
	headers?: object;
	method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'HEAD';
	body?: FormData | Array | string | number | object | Buffer | URLSearchParams;
	qs?: object;
	arrayFormat?: 'indices' | 'brackets' | 'repeat' | 'comma';
	auth?: {
		username: string,
		password: string,
	};
	disableFollowRedirect?: boolean;
	encoding?: 'arraybuffer' | 'blob' | 'document' | 'json' | 'text' | 'stream';
	skipSslCertificateValidation?: boolean;
	returnFullResponse?: boolean;
	proxy?: {
		host: string;
		port: string | number;
		auth?: {
			username: string;
			password: string;
		},
		protocol?: string;
	};
	timeout?: number;
	json?: boolean;
}	
```

`url` 是必填的。其余字段均为可选。默认方法为 `GET`。

关于各可选字段的一些说明：

* `body`：JSON 载荷可以使用普通的 JavaScript 对象，文件上传可以使用 Buffer，`multipart/form-data` 可以使用 FormData 实例，`application/x-www-form-urlencoded` 可以使用 `URLSearchParams`。
* `headers`：键值对。
  * 如果 `body` 是 `FormData` 实例，n8n 会自动添加 `content-type: multipart/form-data`。
  * 如果 `body` 是 `URLSearchParams` 实例，n8n 会自动添加 `content-type: application/x-www-form-urlencoded`。
  * 要覆盖这一行为，请设置一个 `content-type` 请求头。
* `arrayFormat`：如果你的查询字符串包含数组数据，例如 `const qs = {IDs: [15,17]}`，`arrayFormat` 的取值决定了 n8n 如何格式化它。
  * `indices`（默认）：`{ a: ['b', 'c'] }` 格式化为 `a[0]=b&a[1]=c`
  * `brackets`：`{ a: ['b', 'c'] }` 格式化为 `a[]=b&a[]=c`
  * `repeat`：`{ a: ['b', 'c'] }` 格式化为 `a=b&a=c`
  * `comma`：`{ a: ['b', 'c'] }` 格式化为 `a=b,c`
* `auth`：用于 Basic auth。需要提供 `username` 和 `password`。n8n 建议省略此项，改用 `helpers.httpRequestWithAuthentication(...)`。
* `disableFollowRedirect`：默认情况下，n8n 会跟随重定向。将此项设为 true 可以阻止这一行为。
* `skipSslCertificateValidation`：用于调用证书不合规的 HTTPS 服务
* `returnFullResponse`：不再只返回响应体，而是返回一个包含更多数据的对象，格式如下：`{body: body, headers: object, statusCode: 200, statusMessage: 'OK'}`
* `encoding`：n8n 能够自动检测内容类型，但你也可以指定 `arrayBuffer`，以接收一个可供读取和操作的 Buffer。

## 示例 <a id="example"></a>

示例请参阅 [Mattermost 节点](https://github.com/n8n-io/n8n/blob/master/packages/nodes-base/nodes/Mattermost/v1/MattermostV1.node.ts)。

## 旧助手的弃用 <a id="deprecation-of-the-previous-helper"></a>

:::caution
**功能可用性**

之前使用并暴露 `request-promise` 库的 `this.helpers.request(options)` 实现已在 n8n 1.0 中被移除。
:::

为了尽量减少不兼容问题，n8n 对其做了到另一个库 `Axios` 的透明转换。

如果你遇到问题，请在[社区论坛](https://community.n8n.io/)或 [GitHub](https://github.com/n8n-io/n8n/issues) 上反馈。

## 迁移到新助手的指南 <a id="migration-guide-to-the-new-helper"></a>

新助手更加健壮、不依赖特定库，也更容易使用。

新节点都应使用新助手。你应当认真考虑把现有的自定义节点迁移到新助手。迁移时的主要注意事项如下：

* 接受 `url`。不接受 `uri`。
* `encoding: null` 现在必须写作 `encoding: arrayBuffer`。
* `rejectUnauthorized: false` 现在写作 `skipSslCertificateValidation: true`
* 根据 `content-type` 请求头使用相应的 `body` 来明确载荷类型。
* `resolveWithFullResponse` 现在是 `returnFullResponse`，行为类似

## 相关资源

* [节点构建参考](/connect/create-nodes/build-your-node/reference/)
