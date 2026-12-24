---
title: "故障排查"
---


## 凭据 <a id="credentials"></a>

### 错误消息：'Credentials of type "\*" aren't known' <a id="error-message-credentials-of-type-arent-known"></a>

检查凭据数组中的名称是否与凭据类的 property name 中使用的名称一致。例如，下面这个凭据类把 `name` 设为 `friendGridApi`：

```typescript
export class FriendGridApi implements ICredentialType {
	name = 'friendGridApi';
	displayName = 'FriendGrid API';
	documentationUrl = 'friendGrid';
	properties = [
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string' as NodePropertyTypes,
			default: '',
		},
	];
}
```

节点的 `credentials` 数组必须引用同一个 `name` 值：

```typescript
credentials: [
	{
		name: 'friendGridApi',
		required: true,
	},
],
```

![用箭头把凭据类的 name 属性与节点 credentials 数组中的对应名称关联起来的代码](/img/HMtMS5wbmc-troubleshooting-credentials-1.png)

## 编辑器 UI <a id="editor-ui"></a>

### 错误消息：'There was a problem loading init data: API-Server can not be reached. It's probably down' <a id="error-message-there-was-a-problem-loading-init-data-api-server-can-not-be-reached-its-probably-down"></a>

* 检查节点文件、节点文件夹和类的名称是否与添加到 `packages/nodes-base/package.json` 的路径一致。
* 检查 `displayOptions` 属性中使用的名称是否是节点中 UI 元素使用的名称。

### 节点图标不显示在添加节点菜单和编辑器 UI 中 <a id="node-icon-doesnt-show-up-in-the-add-node-menu-and-the-editor-ui"></a>

* 检查图标是否与节点在同一个文件夹中。
* 检查它是否为 PNG 或 SVG 格式。
* 当 `icon` 属性引用图标文件时，检查它是否带有 logo 扩展名（`.png` 或 `.svg`），并是否以 `file:` 作为前缀。例如 `file:friendGrid.png` 或 `file:friendGrid.svg`。

### 节点图标显示不全 <a id="node-icon-doesnt-fit"></a>

* 如果使用 SVG 文件，确保画布尺寸为正方形。要更改 SVG 文件的画布尺寸，可参考 [GIMP 的画布大小调整指南](https://docs.gimp.org/2.10/en/gimp-image-resize.html)。
* 如果使用 PNG 文件，确保它是 60x60 像素。

### 节点不显示在添加节点菜单中 <a id="node-doesnt-show-up-in-the-add-node-menu"></a>

检查你是否已在项目的 `package.json` 文件中注册该节点。

### 刷新后 description 属性的变更没有显示在 UI 中 <a id="changes-to-the-description-properties-dont-show-in-the-ui-on-refreshing"></a>

每次修改 description 属性后，都必须停止当前的 `n8n-node dev` 进程（`ctrl` + `c`）并重新运行。

### Linter 对文件名大小写误报警告 <a id="linter-incorrectly-warning-about-file-name-case"></a>

节点 linter 有针对文件名的规则，包括文件名应采用的大小写。Windows 用户在重命名文件时可能遇到一个问题：即使已经重命名，linter 仍持续给出警告。这是由 Windows 在重命名文件时更改大小写的一个[已知问题](https://answers.microsoft.com/en-us/windows/forum/all/file-renaming-when-changing-case-doesnt-work/aa15ff7c-dd2d-4ed3-bcce-799ca90d4e58)导致的。

## 相关资源

* [测试你的节点](/connect/create-nodes/test-your-node/)
* [在本地运行你的节点](/connect/create-nodes/test-your-node/run-your-node-locally/)
* [节点 linter](/connect/create-nodes/test-your-node/node-linter/)
