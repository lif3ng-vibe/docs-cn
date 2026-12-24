---
title: "使用 API 设置策略"
description: "使用 n8n public API 为实例或项目设置节点类型策略和凭据类型策略。"
---


使用 n8n public API 为实例或项目设置节点类型策略和凭据类型策略。

你可以用 n8n public API 设置节点类型策略和凭据类型策略。

:::note
**预览状态**

节点类型策略和凭据类型策略目前处于预览（Preview）阶段，未来版本可能发生变化。请避免在生产环境中依赖它们。Preview 的含义参见 [了解功能可用性](/administer/understand-feature-availability/#feature-maturity-preview-ga-deprecated-and-removed)。
:::

## 认证与权限

在 `X-N8N-API-KEY` 请求头中发送 API key。该 key 需要拥有你所更改的那类策略对应的作用域（scope）。参见 [创建 API key](/connect/n8n-api/authentication/#create-an-api-key)。

| 策略                   | 作用域                        | 端点                               |
| ---------------------- | ----------------------------- | ---------------------------------- |
| 节点类型策略       | `nodeTypePolicy:manage`       | `/api/v1/node-type-policies`       |
| 凭据类型策略 | `credentialTypePolicy:manage` | `/api/v1/credential-type-policies` |

两类策略使用相同的端点，替换路径前缀即可在它们之间切换。

| 端点                                                            | 谁可以调用                                        |
| --------------------------------------------------------------- | ------------------------------------------------------ |
| `GET` 与 `PUT /instance`                                       | 实例所有者和管理员                             |
| `GET` 与 `PUT /projects/<project-id>`                          | 实例所有者和管理员，以及该项目的管理员 |
| `/policies` 与 `/scopes/<scope-id>/attachments` 上的所有方法 | 实例所有者和管理员，对项目作用域同样适用   |

要找到项目 ID，在 n8n 中打开该项目。ID 就是 URL 中 `/projects/` 之后的部分。

这些端点会返回以下错误：

* `403 Forbidden`：你的许可证不包含类型策略、你的角色无权调用该端点，或你的 API key 没有对应的策略作用域。
* `503 Service Unavailable`：类型策略模块被关闭，或 n8n 在你添加许可证之前就已启动。第二种情况请重启 n8n。
* `400 Bad Request`：自 n8n 3.5.0 起，对个人项目的 `PUT` 会返回此错误。只有团队项目才能拥有策略。

## 先读取、再修改、最后写回策略

每条策略都有一个 `version`。`PUT` 必须携带你最后一次读取到的版本。这可以防止两位管理员互相覆盖对方的更改。

更改策略的流程：

1. 用 `GET` 读取实例或项目的当前策略。凭据类型策略使用[实例](/connect/n8n-api/instance-settings/credential-type-policy/#get-credential-type-policies-instance)或[项目](/connect/n8n-api/instance-settings/credential-type-policy/#get-credential-type-policies-projects-projectid)端点；节点类型策略使用[实例](/connect/n8n-api/instance-settings/node-type-policy/#get-node-type-policies-instance)或[项目](/connect/n8n-api/instance-settings/node-type-policy/#get-node-type-policies-projects-projectid)端点。
2. 修改 `rules` 或 `defaultAction`。
3. 用 `PUT` 把整条策略连同相同的 `version` 发回。

例如，用 `curl` 读取针对节点的实例策略并保存到 `policy.json`。把 `<N8N_HOST>` 替换为你实例的地址，并把 `N8N_API_KEY` 环境变量设为你的 API key：

```bash
curl -H "X-N8N-API-KEY: $N8N_API_KEY" \
  -o policy.json \
  "https://<N8N_HOST>/api/v1/node-type-policies/instance"
```

用 `PUT` 把修改后的策略发回：

```bash
curl -X PUT \
  -H "X-N8N-API-KEY: $N8N_API_KEY" \
  -H "Content-Type: application/json" \
  -d @policy.json \
  "https://<N8N_HOST>/api/v1/node-type-policies/instance"
```

从未设置过的策略会返回 `version: 0`，所以第一次 `PUT` 发送 `0`。如果在你读取之后有人改过该策略，n8n 会返回 `409 Conflict`。请重新读取策略再重试。

如果该作用域挂载了不止一条策略，或它的策略与其他作用域共享，`PUT` 同样会返回 `409 Conflict`。这种情况下，请改为更新共享的策略或该作用域的挂载关系。只有实例所有者和管理员可以做这件事。参见 [让一条策略跨作用域共享](#让一条策略跨作用域共享)。

一次 `PUT` 会替换策略中的每一条规则。要添加一条规则，请把已有规则连同新规则一起发送。

响应会返回保存后的策略及其新的 `version`，也可能包含 `warnings`。无论如何 n8n 都会保存这些规则：

* `shadowed`：更早的规则已经覆盖了本规则匹配的一切，因此本规则永远不会生效。
* `notLoaded`：规则提到的节点、包或凭据类型未在实例上加载，例如 `NODES_EXCLUDE` 中的节点。该规则仍然会生效。
* `blockedByInstance`：一条没有任何效果的项目 `allow` 规则，因为实例策略 deny 了该规则匹配的所有类型。该警告自 n8n 3.6.0 起可用。

更改会在处理请求的实例上立即生效。在队列模式下，其他主进程和 worker 通常会在一秒内获取到它，且总是在 30 秒内。

## 示例：为整个实例阻止节点

这条实例策略阻止 **Read/Write Files from Disk** 节点，并允许拥有项目 **Admin** 角色的用户为自己的项目开启 **SSH** 节点。用 [`PUT /node-type-policies/instance`](/connect/n8n-api/instance-settings/node-type-policy/#put-node-type-policies-instance) 发送它，并携带当前的 `version`：

```json
{
	"version": 0,
	"defaultAction": "allow",
	"rules": [
		{
			"id": "block-read-write-files",
			"action": "deny",
			"selector": { "kind": "name", "value": "n8n-nodes-base.readWriteFile" }
		},
		{
			"id": "ssh-on-request",
			"action": "delegate",
			"selector": { "kind": "name", "value": "n8n-nodes-base.ssh" }
		}
	]
}
```

## 示例：在单个项目中开启被委托的节点

上面这条实例策略委托了 **SSH** 节点。这条项目策略为单个项目开启它。用 [`PUT /node-type-policies/projects/<project-id>`](/connect/n8n-api/instance-settings/node-type-policy/#put-node-type-policies-projects-projectid) 发送它，并携带当前的 `version`：

```json
{
	"version": 0,
	"defaultAction": "allow",
	"rules": [
		{
			"id": "allow-ssh",
			"action": "allow",
			"selector": { "kind": "name", "value": "n8n-nodes-base.ssh" }
		}
	]
}
```

这条 `allow` 规则是必需的。项目的 `defaultAction: allow` 不会开启被委托的节点。

## 示例：为整个实例阻止凭据类型

这条实例策略阻止除 Google Sheets 之外的所有 OAuth2 凭据类型，阻止 `slackApi` 凭据类型，并允许拥有项目 **Admin** 角色的用户为自己的项目开启 `githubApi`。用 [`PUT /credential-type-policies/instance`](/connect/n8n-api/instance-settings/credential-type-policy/#put-credential-type-policies-instance) 发送它，并携带当前的 `version`：

```json
{
	"version": 0,
	"defaultAction": "allow",
	"rules": [
		{
			"id": "allow-google-sheets",
			"action": "allow",
			"selector": { "kind": "name", "value": "googleSheetsOAuth2Api" }
		},
		{
			"id": "block-oauth2",
			"action": "deny",
			"selector": { "kind": "extends", "value": "oAuth2Api" }
		},
		{
			"id": "block-slack",
			"action": "deny",
			"selector": { "kind": "name", "value": "slackApi" }
		},
		{
			"id": "github-on-request",
			"action": "delegate",
			"selector": { "kind": "name", "value": "githubApi" }
		}
	]
}
```

`allow` 规则要放在最前面。n8n 使用第一条匹配的规则，因此 `deny` 规则永远不会触及 `googleSheetsOAuth2Api`。

## 示例：在单个项目中开启被委托的凭据类型

上面这条实例策略委托了 `githubApi`。这条项目策略为单个项目开启它。用 [`PUT /credential-type-policies/projects/<project-id>`](/connect/n8n-api/instance-settings/credential-type-policy/#put-credential-type-policies-projects-projectid) 发送它，并携带当前的 `version`：

```json
{
	"version": 0,
	"defaultAction": "allow",
	"rules": [
		{
			"id": "allow-github",
			"action": "allow",
			"selector": { "kind": "name", "value": "githubApi" }
		}
	]
}
```

这条 `allow` 规则是必需的。项目的 `defaultAction: allow` 不会开启被委托的凭据类型。

## 让一条策略跨作用域共享

`/node-type-policies` 和 `/credential-type-policies` 下的 `/policies` 与 `/scopes/<scope-id>/attachments` 端点，让实例管理员可以在多个项目中复用同一组规则。大多数部署用不到它们。只有实例所有者和管理员可以调用，对项目作用域同样如此。

对挂载（attachments）端点的 `GET` 会返回已挂载的策略，以及 `PUT` 所需的 `version`。`GET` 和 `PUT` 都按 n8n 求值的顺序返回挂载项：floor 挂载（`isFloor: true`）在前，再按 `priority` 升序排列。n8n 按这个顺序检查规则，第一条匹配的规则生效，因此 floor 挂载的规则总是在普通挂载的规则之前运行，普通挂载无法覆盖它们。细节参见[节点类型策略](/connect/n8n-api/instance-settings/node-type-policy/)和[凭据类型策略](/connect/n8n-api/instance-settings/credential-type-policy/)的端点参考。

## 相关资源

* [节点与凭据策略](/administer/policies-and-limits/control-node-availability/)
* [节点类型策略](/administer/policies-and-limits/control-node-availability/node-type-policies/)
* [凭据类型策略](/administer/policies-and-limits/control-node-availability/credential-type-policies/)
* [在 UI 中设置实例策略](/administer/policies-and-limits/control-node-availability/set-a-policy-in-the-ui/)
* [在 UI 中设置项目策略](/administer/policies-and-limits/control-node-availability/set-a-project-policy-in-the-ui/)
