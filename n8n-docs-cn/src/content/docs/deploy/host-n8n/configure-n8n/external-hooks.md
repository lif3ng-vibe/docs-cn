---
title: "外部钩子"
description: "使用外部钩子在 n8n 执行特定操作时运行自定义代码。"
---


使用外部钩子在 n8n 执行特定操作时运行自定义代码。

外部钩子（external hooks）让你可以在 n8n 执行特定操作时运行自定义代码。可以用它来记录数据、修改数据，或通过抛出错误来禁止某个操作。

钩子分两类：

* **后端钩子**：在服务端运行，通过 `EXTERNAL_HOOK_FILES` 环境变量注册。
* **前端钩子**：在浏览器中运行，通过 script 标签加载。

注册钩子所用的环境变量请参阅[外部钩子环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/external-hooks/)。

## 后端钩子 <a id="backend-hooks"></a>

### 可用钩子 <a id="available-hooks"></a>

| 钩子                       | 参数                                                                                                                                                                 | 说明                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `credentials.create`       | `[credentialData: ICredentialsDb]`                                                                                                                                   | 在新建凭据之前调用。可用于限制凭据数量。                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `credentials.delete`       | `[id: credentialId]`                                                                                                                                                 | 在删除凭据之前调用。                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `credentials.update`       | `[credentialData: ICredentialsDb]`                                                                                                                                   | 在 n8n 保存现有凭据之前调用。                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `frontend.settings`        | `[frontendSettings: IN8nUISettings]`                                                                                                                                 | 在 n8n 启动时调用。例如可以覆盖前端数据，如显示的 OAuth URL。                                                                                                                                                                                                                                                                                                                                                                                                                |
| `n8n.ready`                | `[app: App]`                                                                                                                                                         | 在 n8n 就绪后调用。例如可用于注册自定义 API 端点。                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `n8n.stop`                 |                                                                                                                                                                      | 在 n8n 进程停止时调用。可用于保存一些进程数据。                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `oauth1.authenticate`      | `[oAuthOptions: clientOAuth1.Options, oauthRequestData: {oauth_callback: string}]`                                                                                   | 在 OAuth1 身份验证之前调用。可用于覆盖 OAuth 回调 URL。                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `oauth2.callback`          | `[oAuth2Parameters: {clientId: string, clientSecret: string \| undefined, accessTokenUri: string, authorizationUri: string, redirectUri: string, scopes: string[]}]` | 在 OAuth2 回调中调用。可用于覆盖 OAuth 回调 URL。                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `otel.configure`           | `[api: OtelConfigureHookApi]`                                                                                                                                        | 启动时调用一次。可用于向 OpenTelemetry 追踪添加资源属性和 `baggage` 条目。参阅[用外部钩子更改导出的遥测数据](/deploy/host-n8n/keep-n8n-running/trace-executions-with-opentelemetry/add-custom-span-attributes/#change-exported-telemetry-with-an-external-hook)。                                                                                                                                    |
| `workflow.activate`        | `[workflowData: IWorkflowBase, workflowContext: WorkflowHookContextService, actor?: WorkflowLifecycleHookActor]`                                                     | 在工作流激活之前调用。可用于限制已激活工作流的数量。`workflowContext` 参数见[工作流钩子上下文](#工作流钩子上下文)，`actor` 参数见[工作流生命周期钩子操作者](#工作流生命周期钩子操作者)。                                                                                                                                                                                                                    |
| `workflow.afterActivate`   | `[workflowData: IWorkflowBase, workflowContext: WorkflowHookContextService, actor?: WorkflowLifecycleHookActor]`                                                     | 在 n8n 应用一次工作流发布之后调用，即使只有部分触发器启动也会调用。钩子不会说明哪些触发器失败了。当 `N8N_USE_WORKFLOW_PUBLICATION_SERVICE` 为 `false` 时不运行。自 n8n 3.7.1 起可用。`workflowContext` 参数见[工作流钩子上下文](#工作流钩子上下文)，`actor` 参数见[工作流生命周期钩子操作者](#工作流生命周期钩子操作者)。                    |
| `workflow.afterCreate`     | `[workflowData: IWorkflowBase, workflowContext: WorkflowHookContextService, actor?: WorkflowLifecycleHookActor]`                                                     | 在工作流创建之后调用。`workflowContext` 参数见[工作流钩子上下文](#工作流钩子上下文)，`actor` 参数见[工作流生命周期钩子操作者](#工作流生命周期钩子操作者)。                                                                                                                                                                                                                                                  |
| `workflow.afterDeactivate` | `[workflowData: IWorkflowBase, workflowContext: WorkflowHookContextService, actor?: WorkflowLifecycleHookActor]`                                                     | 在工作流被停用或归档、其触发器已停止之后调用。当 `N8N_USE_WORKFLOW_PUBLICATION_SERVICE` 为 `false` 时不运行。自 n8n 3.7.1 起可用。`workflowContext` 参数见[工作流钩子上下文](#工作流钩子上下文)，`actor` 参数见[工作流生命周期钩子操作者](#工作流生命周期钩子操作者)。                                                                        |
| `workflow.afterDelete`     | `[workflowId: string, actor?: WorkflowLifecycleHookActor]`                                                                                                           | 在工作流删除之后调用。`actor` 参数见[工作流生命周期钩子操作者](#工作流生命周期钩子操作者)。                                                                                                                                                                                                                                                                                                                 |
| `workflow.afterUpdate`     | `[workflowData: IWorkflowBase, workflowContext: WorkflowHookContextService, actor?: WorkflowLifecycleHookActor]`                                                     | 在保存现有工作流之后调用。`workflowContext` 参数见[工作流钩子上下文](#工作流钩子上下文)，`actor` 参数见[工作流生命周期钩子操作者](#工作流生命周期钩子操作者)。                                                                                                                                                                                                                                              |
| `workflow.create`          | `[workflowData: IWorkflowBase, workflowContext: WorkflowHookContextService, actor?: WorkflowLifecycleHookActor]`                                                     | 在工作流创建之前调用。可用于限制已保存工作流的数量。`workflowContext` 参数见[工作流钩子上下文](#工作流钩子上下文)，`actor` 参数见[工作流生命周期钩子操作者](#工作流生命周期钩子操作者)。                                                                                                                                                                                                                      |
| `workflow.deactivate`      | `[workflowData: IWorkflowBase, workflowContext: WorkflowHookContextService, actor?: WorkflowLifecycleHookActor]`                                                     | 在工作流停用之前调用，此时 `active` 仍为 `true`。抛出错误可中止停用并让工作流保持激活。自 n8n 2.33.1 起可用。`workflowContext` 参数见[工作流钩子上下文](#工作流钩子上下文)，`actor` 参数见[工作流生命周期钩子操作者](#工作流生命周期钩子操作者)。                                                                                                                                                          |
| `workflow.delete`          | `[workflowId: string, actor?: WorkflowLifecycleHookActor]`                                                                                                           | 在工作流删除之前调用。`actor` 参数见[工作流生命周期钩子操作者](#工作流生命周期钩子操作者)。                                                                                                                                                                                                                                                                                                                 |
| `workflow.postExecute`     | `[fullRunData: IRun \| undefined, workflowData: IWorkflowBase, executionId: string, workflowContext: WorkflowHookContextService]`                                    | 在工作流执行之后调用。`workflowContext` 参数见[工作流钩子上下文](#工作流钩子上下文)。                                                                                                                                                                                                                                                                                                                        |
| `workflow.preExecute`      | `[workflow: Workflow, mode: WorkflowExecuteMode, workflowContext: WorkflowHookContextService]`                                                                       | 在工作流执行之前调用。可用于统计或限制工作流执行。钩子抛出错误时，n8n 不会创建执行记录。n8n 3.0.0 之前，可设置 `N8N_PRE_EXECUTE_ERROR_CREATES_EXECUTION=true` 让钩子抛错时仍创建一条失败的执行；该变量已在 n8n 3.0.0 中移除。`workflowContext` 参数见[工作流钩子上下文](#工作流钩子上下文)（自 n8n 2.23.0 起可用）。 |
| `workflow.update`          | `[workflowData: IWorkflowBase, workflowContext: WorkflowHookContextService, actor?: WorkflowLifecycleHookActor]`                                                     | 在保存现有工作流之前调用。`workflowContext` 参数见[工作流钩子上下文](#工作流钩子上下文)，`actor` 参数见[工作流生命周期钩子操作者](#工作流生命周期钩子操作者)。                                                                                                                                                                                                                                              |
| `workflow.afterArchive`    | `[workflowId: string, actor?: WorkflowLifecycleHookActor]`                                                                                                           | 在归档工作流之后调用。`actor` 参数见[工作流生命周期钩子操作者](#工作流生命周期钩子操作者)。                                                                                                                                                                                                                                                                                                                 |
| `workflow.afterUnarchive`  | `[workflowId: string, actor?: WorkflowLifecycleHookActor]`                                                                                                           | 在从归档恢复工作流之后调用。`actor` 参数见[工作流生命周期钩子操作者](#工作流生命周期钩子操作者)。                                                                                                                                                                                                                                                                                                           |

### 注册钩子 <a id="registering-hooks"></a>

通过注册包含钩子函数的钩子文件来设置钩子。注册钩子时，设置环境变量 `EXTERNAL_HOOK_FILES`。

可以把该变量设置为单个文件：

`EXTERNAL_HOOK_FILES=/data/hook.js`

或设置为以冒号分隔的多个文件：

`EXTERNAL_HOOK_FILES=/data/hook1.js:/data/hook2.js`

### 钩子文件 <a id="hook-files"></a>

钩子文件是普通的 JavaScript 文件，格式如下：

```js
module.exports = {
    "frontend": {
        "settings": [
            async function (settings) {
                settings.oauthCallbackUrls.oauth1 = 'https://n8n.example.com/oauth1/callback';
                settings.oauthCallbackUrls.oauth2 = 'https://n8n.example.com/oauth2/callback';
            }
        ]
    },
    "workflow": {
        "activate": [
            async function (workflowData) {
                const activeWorkflows = await this.dbCollections.Workflow.count({ active: true });

                if (activeWorkflows > 1) {
                    throw new Error(
                        'Active workflow limit reached.'
                    );
                }
            }
        ]
    }
}
```

### 钩子示例 <a id="hook-examples"></a>

#### 缺少必需标签时阻止工作流执行 <a id="block-workflow-execution-if-a-required-tag-is-missing"></a>

请注意：自 n8n 2.23.0 起，`workflow.preExecute` 钩子会收到 `workflowContext` 参数。接收该参数的钩子完整列表及起始版本请参阅[工作流钩子上下文](#工作流钩子上下文)。

当工作流缺少必需标签时，用 `workflow.preExecute` 中止执行：

```js
module.exports = {
	workflow: {
		preExecute: [
			async function (workflow, mode, workflowContext) {
				const requiredTag = 'exampleTag';
				const workflowTags = await workflowContext.getWorkflowTags(workflow.id);
				if (!workflowTags.includes(requiredTag)) {
					throw new Error(`Workflow is missing required tag "${requiredTag}", aborting`);
				}
			},
		],
	},
};
```

### 工作流钩子上下文

部分工作流钩子会收到 `workflowContext` 参数，它是 `WorkflowHookContextService` 的实例，提供可在钩子函数内调用的辅助方法。

:::note
**自 n8n 2.23.0 起可用**

n8n 会把 `workflowContext` 传给 `workflow.preExecute` 钩子。
:::

:::note
**自 n8n 2.33.1 起可用**

n8n 会把 `workflowContext` 传给 `workflow.create`、`workflow.afterCreate`、`workflow.activate`、`workflow.deactivate`、`workflow.update`、`workflow.afterUpdate` 和 `workflow.postExecute` 钩子。
:::

:::note
**自 n8n 3.7.1 起可用**

n8n 会把 `workflowContext` 传给 `workflow.afterActivate` 和 `workflow.afterDeactivate` 钩子。
:::

该上下文提供以下方法：

| 方法                                                           | 返回值              | 说明                                                                                                                                                                                                                                                                                                               |
| -------------------------------------------------------------- | ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `getWorkflowTags(workflowId: string)`                          | `Promise<string[]>` | 返回附加到指定工作流的标签名称。                                                                                                                                                                                                                                                                                   |
| `resolveIsTriggerNodeType(type: string, typeVersion?: number)` | `boolean`           | 如果给定节点类型是触发器则返回 `true`。`type` 是完全限定的节点类型名，例如 `n8n-nodes-base.manualTrigger`。`typeVersion` 默认为最新注册的版本。当 n8n 无法解析节点类型时（例如未在实例上注册），返回 `false`。                                     |

此示例用 `resolveIsTriggerNodeType` 阻止激活不含触发器节点的工作流：

```js
module.exports = {
	workflow: {
		activate: [
			async function (workflowData, workflowContext) {
				const hasTrigger = workflowData.nodes.some((node) =>
					workflowContext.resolveIsTriggerNodeType(node.type, node.typeVersion),
				);
				if (!hasTrigger) {
					throw new Error('Workflow must contain a trigger node, aborting activation');
				}
			},
		],
	},
};
```

### 工作流生命周期钩子操作者

部分工作流生命周期钩子会收到 `actor` 参数，它是执行该操作的用户的精简投影。可用它为操作归因，例如根据用户的身份或角色允许或拒绝某个操作。

:::note
**自 n8n 2.33.1 起可用**

n8n 会把 `actor` 传给 `workflow.create`、`workflow.afterCreate`、`workflow.activate`、`workflow.deactivate`、`workflow.update`、`workflow.afterUpdate`、`workflow.delete`、`workflow.afterDelete`、`workflow.afterArchive` 和 `workflow.afterUnarchive` 钩子。该参数是可选的，当 n8n 无法确定操作用户时可以为 `undefined`。
:::

:::note
**自 n8n 3.7.1 起可用**

n8n 会把 `actor` 传给 `workflow.afterActivate` 和 `workflow.afterDeactivate` 钩子。
:::

`actor` 对象具有以下属性：

| 属性        | 类型             | 说明                                                                                        |
| ----------- | ---------------- | ------------------------------------------------------------------------------------------- |
| `id`        | `string`         | 用户的唯一 ID。                                                                             |
| `email`     | `string \| null` | 用户的电子邮件地址。可以为 `null`，例如已被邀请但尚未完成设置的用户。                       |
| `firstName` | `string \| null` | 用户的名（first name）。可以为 `null`，例如已被邀请但尚未完成设置的用户。                   |
| `lastName`  | `string \| null` | 用户的姓（last name）。可以为 `null`，例如已被邀请但尚未完成设置的用户。                    |
| `role`      | `string`         | 用户的角色 slug，例如 `global:admin`。可选。                                                |

此示例用 `actor` 记录是谁删除了工作流：

```js
module.exports = {
	workflow: {
		delete: [
			async function (workflowId, actor) {
				console.log(`Workflow ${workflowId} deleted by ${actor?.email} (${actor?.role})`);
			},
		],
	},
};
```

### 钩子函数 <a id="hook-functions"></a>

一个钩子或钩子文件可以包含多个钩子函数，所有函数会依次执行。

如果钩子函数的参数是对象，可以修改该参数的数据来改变 n8n 的行为。

你还可以在任何钩子函数中通过 `this.dbCollections` 访问数据库（参见上文[钩子文件](#hook-files)中的代码示例）。

## 前端外部钩子 <a id="frontend-external-hooks"></a>

与后端外部钩子一样，你也可以在前端代码中定义外部钩子，在用户执行特定操作时由 n8n 运行。例如可以用它们来记录和修改数据。

### 可用钩子 <a id="available-hooks"></a>

| 钩子                                       | 说明                                                                        |
| ------------------------------------------ | --------------------------------------------------------------------------- |
| `credentialsEdit.credentialTypeChanged`    | 现有凭据的类型发生变化时调用。                                              |
| `credentials.create`                       | 有人创建新凭据时调用。                                                      |
| `credentialsList.dialogVisibleChanged`     |                                                                             |
| `dataDisplay.nodeTypeChanged`              |                                                                             |
| `dataDisplay.onDocumentationUrlClick`      | 有人选择帮助文档链接时调用。                                                |
| `execution.open`                           | 打开现有执行时调用。                                                        |
| `executionsList.openDialog`                | 有人从现有工作流执行中选择某次执行时调用。                                  |
| `expressionEdit.itemSelected`              |                                                                             |
| `expressionEdit.dialogVisibleChanged`      |                                                                             |
| `nodeCreateList.filteredNodeTypesComputed` |                                                                             |
| `nodeCreateList.nodeFilterChanged`         | 有人对节点面板筛选器做任何更改时调用。                                      |
| `nodeCreateList.selectedTypeChanged`       |                                                                             |
| `nodeCreateList.mounted`                   |                                                                             |
| `nodeCreateList.destroyed`                 |                                                                             |
| `nodeSettings.credentialSelected`          |                                                                             |
| `nodeSettings.valueChanged`                |                                                                             |
| `nodeView.createNodeActiveChanged`         |                                                                             |
| `nodeView.addNodeButton`                   |                                                                             |
| `nodeView.mount`                           |                                                                             |
| `pushConnection.executionFinished`         |                                                                             |
| `showMessage.showError`                    |                                                                             |
| `runData.displayModeChanged`               |                                                                             |
| `workflow.activeChange`                    |                                                                             |
| `workflow.activeChangeCurrent`             |                                                                             |
| `workflow.afterUpdate`                     | 有人更新现有工作流时调用。                                                  |
| `workflow.open`                            |                                                                             |
| `workflowRun.runError`                     |                                                                             |
| `workflowRun.runWorkflow`                  | 工作流执行时调用。                                                          |
| `workflowSettings.dialogVisibleChanged`    |                                                                             |
| `workflowSettings.saveSettings`            | 有人保存工作流设置时调用。                                                  |

### 注册前端钩子 <a id="registering-frontend-hooks"></a>

可以通过在页面上加载钩子脚本来设置钩子。一种做法是在项目中创建钩子文件，并在 `editor-ui/public/index.html` 文件中添加一个 script 标签：

```html
<script src="frontend-hooks.js"></script>
```

### 前端钩子文件 <a id="frontend-hook-files"></a>

前端外部钩子文件是普通的 JavaScript 文件，格式如下：

```js
window.n8nExternalHooks = {
  nodeView: {
    mount: [
      function (store, meta) {
        // do something
      },
    ],
    createNodeActiveChanged: [
      function (store, meta) {
        // do something
      },
      function (store, meta) {
        // do something else
      },
    ],
    addNodeButton: [
      function (store, meta) {
        // do something
      },
    ],
  },
};
```

### 前端钩子函数 <a id="frontend-hook-functions"></a>

每个钩子可以定义多个钩子函数。n8n 会用以下参数调用每个钩子函数：

* `store`：Vuex store 对象。可以用它从 store 中获取或修改数据。
* `metadata`：包含钩子所提供数据的对象。要查看传入了什么，请在 `editor-ui` 包中搜索该钩子。

## 相关资源

* [配置 n8n](/deploy/host-n8n/configure-n8n/)

