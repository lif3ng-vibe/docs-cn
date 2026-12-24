---
title: "手动安装"
---


你可以在自托管的 n8n 上从 npm registry 手动安装社区节点。

在以下情况下，你需要手动安装社区节点：

* 你的 n8n 实例以队列模式运行。
* 你想安装[私有包](https://docs.npmjs.com/creating-and-publishing-private-packages)。

## 安装社区节点 <a id="install-a-community-node"></a>

进入你的 Docker shell：

```sh
docker exec -it n8n sh
```

如果 `~/.n8n/nodes` 尚不存在，先创建它，然后进入该目录：

```sh
mkdir ~/.n8n/nodes
cd ~/.n8n/nodes
```

安装节点：

```sh
npm i n8n-nodes-nodeName
```

然后重启 n8n。

## 卸载社区节点 <a id="uninstall-a-community-node"></a>

进入你的 Docker shell：

```sh
docker exec -it n8n sh
```

运行 npm 卸载命令：

```sh
npm uninstall n8n-nodes-nodeName
```

## 升级社区节点 <a id="upgrade-a-community-node"></a>

:::caution
**版本中的破坏性变更**

节点开发者可能在新版本中引入破坏性变更。破坏性变更指会破坏既有功能的更新。视节点开发者选择的版本管理方式而定，升级到带破坏性变更的版本可能导致所有使用该节点的工作流出问题。升级节点时务必小心。如果升级引发问题，你可以[降级](#upgrade-or-downgrade-to-a-specific-version)。
:::

### 升级到最新版本 <a id="upgrade-to-the-latest-version"></a>

进入你的 Docker shell：

```sh
docker exec -it n8n sh
```

运行 npm 更新命令：

```sh
npm update n8n-nodes-nodeName
```

### 升级或降级到指定版本 <a id="upgrade-or-downgrade-to-a-specific-version"></a>

进入你的 Docker shell：

```sh
docker exec -it n8n sh
```

运行 npm 卸载命令，移除当前版本：

```sh
npm uninstall n8n-nodes-nodeName
```

运行 npm 安装命令并指定版本：

```sh
# Replace 2.1.0 with your version number <a id="replace-210-with-your-version-number"></a>
npm install n8n-nodes-nodeName@2.1.0
```
