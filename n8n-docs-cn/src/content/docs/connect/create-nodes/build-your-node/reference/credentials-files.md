---
title: "凭据文件"
---


凭据文件定义节点的授权方式。该文件中的设置会影响 n8n 在**凭据**（credential）弹窗中显示的内容，并且必须与你所接入服务的认证要求相匹配。

在凭据文件中，你可以使用所有 [n8n UI 元素](/connect/create-nodes/build-your-node/reference/node-ui-elements/)。n8n 会使用加密密钥对凭据存储的数据进行加密。

## 凭据文件的结构 <a id="structure-of-the-credentials-file"></a>

凭据文件遵循以下基本结构：

1. 导入语句
2. 为凭据创建一个类
3. 在类中，定义控制节点认证方式的属性。

### 概要结构 <a id="outline-structure"></a>

```js
import {
	IAuthenticateGeneric,
	ICredentialTestRequest,
	ICredentialType,
	INodeProperties,
} from 'n8n-workflow';

export class ExampleNode implements ICredentialType {
	name = 'exampleNodeApi';
	displayName = 'Example Node API';
	documentationUrl = '';
	properties: INodeProperties[] = [
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string',
			default: '',
		},
	];
	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: {
    		// Can be body, header, qs or auth
			qs: {
        		// Use the value from `apiKey` above
				'api_key': '={{$credentials.apiKey}}'
			}

		},
	};
	test: ICredentialTestRequest = {
		request: {
			baseURL: '={{$credentials?.domain}}',
			url: '/bearer',
		},
	};
}
```

## 参数 <a id="parameters"></a>

### `name` <a id="name"></a>

字符串。对象的内部名称。用于从节点的其他位置引用该对象。

### `displayName` <a id="displayname"></a>

字符串。n8n 在 GUI 中使用的名称。

### `documentationUrl` <a id="documentationurl"></a>

字符串。指向你的凭据文档的 URL。

### `properties` <a id="properties"></a>

每个对象包含：

* `displayName`：n8n 在 GUI 中使用的名称。
* `name`：对象的内部名称。用于从节点的其他位置引用该对象。
* `type`：期望的数据类型，例如 `string`。
* `default`：n8n 测试凭据时应使用的 URL。

### `authenticate` <a id="authenticate"></a>

* `authenticate`：对象。包含若干对象，告诉 n8n 如何把认证数据作为 API 请求的一部分注入。

#### `type` <a id="type"></a>

字符串。如果你使用的认证方式是在请求头、请求体或查询字符串中发送数据，请将其设置为 `'generic'`。

#### `properties` <a id="properties"></a>

对象。定义认证方式。可选值有：

* `body`：对象。在请求体中发送认证数据。可以包含嵌套对象。

```typescript
authenticate: IAuthenticateGeneric = {
	type: 'generic',
	properties: {
		body: {
			username: '={{$credentials.username}}',
			password: '={{$credentials.password}}',
		},
	},
};
```

* `header`：对象。在请求头中发送认证数据。

```typescript
authenticate: IAuthenticateGeneric = {
	type: 'generic',
	properties: {
		header: {
			Authorization: '=Bearer {{$credentials.authToken}}',
		},
	},
};
```

* `qs`：对象。即 "query string"（查询字符串）的缩写。在请求的查询字符串中发送认证数据。

```typescript
authenticate: IAuthenticateGeneric = {
	type: 'generic',
	properties: {
		qs: {
			token: '={{$credentials.token}}',
		},
	},
};
```

* `auth`：对象。用于 Basic Auth。键名必须使用 `username` 和 `password`。

```typescript
authenticate: IAuthenticateGeneric = {
	type: 'generic',
	properties: {
		auth: {
			username: '={{$credentials.username}}',
			password: '={{$credentials.password}}',
		},
	},
};
```

### `test` <a id="test"></a>

提供一个包含 URL 和认证类型的 `request` 对象，供 n8n 测试凭据时使用。

```typescript
test: ICredentialTestRequest = {
		request: {
			baseURL: '={{$credentials?.domain}}',
			url: '/bearer',
		},
	};
```

## 相关资源

* [节点构建参考](/connect/create-nodes/build-your-node/reference/)
