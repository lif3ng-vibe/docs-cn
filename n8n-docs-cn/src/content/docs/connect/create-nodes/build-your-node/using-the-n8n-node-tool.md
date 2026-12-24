---
title: "使用 n8n-node 工具"
---


`n8n-node` 工具是用于为 n8n 开发社区节点的官方 CLI。你可以用它来搭建新节点的脚手架、构建项目，并在开发过程中运行你的节点。

使用 `n8n-node`，你可以创建符合[已验证社区节点准则](/connect/create-nodes/build-your-node/reference/verification-guidelines/)的节点。

## 获取 n8n-node <a id="get-n8n-node"></a>

### 不安装直接运行 n8n-node <a id="run-n8n-node-without-installing"></a>

你可以在不安装的情况下直接创建 `n8n-node` 项目，方法是配合你的包管理器使用 [`@n8n/create-node` 初始化器](https://www.npmjs.com/package/@n8n/create-node)：

```shell
npm create @n8n/node@latest
```

它会在本地设置好初始项目文件（作为本地安装 `n8n-node` 并显式运行 [`new` 命令](#new)的替代方案）。之后，你在项目目录内通过包管理器的脚本运行器执行其余 `n8n-node` 命令（例如 `npm run dev`）。

### 全局安装 n8n-node <a id="install-n8n-node-globally"></a>

你可以用 `npm` 全局安装 `n8n-node`：

```shell
npm install --global @n8n/node-cli
```

输入以下命令验证命令是否可用：

```shell
n8n-node --version
```

## 命令概览 <a id="command-overview"></a>

`n8n-node` 工具提供以下命令：

### new <a id="new"></a>

`new` 命令为新节点创建文件系统结构和元数据。该命令初始化的结构与[不安装直接运行 n8n-node](#run-n8n-node-without-installing) 中所述的结构相同。

调用时，它会交互式地询问项目细节，以定制你的起始代码。你需要提供项目名称、选择节点类型，并挑选最符合你需求的起始模板。`n8n-node` 工具会创建你的项目文件结构，并可选择安装初始项目依赖。

更多关于如何使用 `new` 命令的内容，见[创建新节点一节](#creating-a-new-node)。

### build <a id="build"></a>

`build` 命令编译你的节点，并复制所有必需的资源文件。

更多关于如何使用 `build` 命令的内容，见[构建节点一节](#building-your-node)。

### dev <a id="dev"></a>

`dev` 命令会加载你的节点运行 n8n。它会监控你的项目目录，并在检测到变更时自动重新构建实时预览。

更多关于如何使用 `dev` 命令的内容，见[在 n8n 中测试节点一节](#testing-your-node-in-n8n)。

### lint <a id="lint"></a>

`lint` 命令检查当前目录中节点的代码。你可以选择搭配 `--fix` 选项使用，让它尝试自动修复发现的问题。

更多关于如何使用 `lint` 命令的内容，见[对节点执行 lint 一节](#lint-your-node)。

### release <a id="release"></a>

`release` 命令把你的社区节点包发布到 npm。它使用 [`release-it`](https://github.com/release-it/release-it) 在发布前清理、检查并干净地构建你的包。

更多关于如何使用 `release` 命令的内容，见[发布节点一节](#release-your-node)。

## 创建新节点 <a id="creating-a-new-node"></a>

要用 `n8n-node` 创建新节点，请执行 `n8n-node new`。你可以完全交互式地执行该命令，也可以在命令行上提供细节。

:::note
**不安装直接创建新节点**

你也可以不安装 `n8n-node`，直接配合你的包管理器使用 [`@n8n/create-node` 初始化器](https://www.npmjs.com/package/@n8n/create-node)来创建 `n8n-node` 项目。

在下面的命令中，把 `n8n-node new` 替换为 `npm create @n8n/node@latest`。使用这种形式时，必须在任何选项（如 `--template`）之前加上双横线（`--`）。例如：

```shell
npm create @n8n/node@latest n8n-nodes-mynode -- --template declarative/custom
```

:::

该命令会询问任何缺失的节点信息，然后生成一个项目结构供你起步。默认情况下，它会在之后安装初始项目依赖（你可以传入 `--skip-install` 标志来禁用这一步）。

### 交互式提供节点细节 <a id="setting-node-details-interactively"></a>

不带参数调用时，`n8n-node new` 会交互式地询问你新节点的细节：

```shell
n8n-node new
```

这会启动一个交互式提示，你可以在这里定义项目的细节：

* **你的节点叫什么名字**？ 节点的名称。它会影响项目目录名、包名以及 n8n 节点本身。名称必须使用以下格式之一：
  * `n8n-nodes-<YOUR_NODE_NAME>`
  * `@<YOUR_ORG>/n8n-nodes-<YOUR_NODE_NAME>`
* **你在构建哪种节点**？ 你想使用的[节点构建风格](/connect/create-nodes/plan-your-node/choose-a-node-building-style/)：
  * **HTTP API**：低代码的声明式节点结构，旨在更快地获得 n8n Cloud 的审核通过。
  * **Other**：具备完全灵活性的程序化风格节点。触发器节点请选择这一项，因为声明式风格不支持触发器。要向已含声明式风格节点的包中添加触发器节点，请在同一个包里用程序化风格编写触发器节点。
* **你想使用哪个模板**？ 使用 HTTP API 时，可以选择起始模板：
  * **GitHub Issues API**：一个包含多个操作和凭据的演示节点，可以帮助你熟悉节点结构和约定。
  * **Start from scratch**：空白模板，会通过一些后续提示引导你完成自定义设置。

选择 HTTP API > Start from scratch 后，`n8n-node` 会依次询问：

* **API 的基础 URL 是什么**？ 你计划集成的 API 的根 URL。
* **你的 API 使用哪种身份验证**？ 节点应提供的身份验证方式：
  * **API Key**：通过请求头、查询参数或请求体发送密钥。
  * **Bearer Token**：通过 Authorization 请求头发送令牌（`Authorization: Bearer <token>`）。
  * **OAuth2**：使用 OAuth 2.0 流程代表用户或应用获取访问令牌。
  * **Basic Auth**：通过 Authorization 请求头发送 base64 编码的用户名和密码。
  * **Custom**：创建你自己的凭据逻辑。它会生成一个空的凭据类，你可以按需自定义。
  * **None**：无需身份验证。不为节点创建凭据类。

完成选择后，`n8n-node` 会在当前目录下为你的节点创建一个新的项目目录。默认情况下，它还会安装初始项目依赖（你可以传入 `--skip-install` 标志来禁用这一步）。

### 在命令行上提供节点细节 <a id="providing-node-details-on-the-command-line"></a>

你可以在命令行上提供部分节点细节，以避免交互式提问。

可以把节点名称作为参数传入：

```shell
n8n-node new n8n-nodes-myproject
```

:::note
**节点名称格式**

节点名称必须使用以下格式之一：

* `@<YOUR_ORG>/n8n-nodes-<YOUR_NODE_NAME>`
* `n8n-nodes-<YOUR_NODE_NAME>`
  :::

如果你已经知道要用的模板，也可以用 `--template` 标志传入取值：

```shell
n8n-node new --template declarative/custom
```

模板必须是以下之一：

* `declarative/github-issues`：一个包含多个操作和凭据的演示节点，可以帮助你熟悉节点结构和约定。
* `declarative/custom`：空白模板，会通过一些后续提示引导你完成自定义设置。
* `programmatic/example`：具备完全灵活性的程序化风格节点。

## 构建你的节点 <a id="building-your-node"></a>

在项目根目录下运行 `build` 命令即可构建节点：

```shell
n8n-node build
```

`n8n-node` 会编译你的 TypeScript 文件并打包其他项目资源。你也可以通过包管理器调用 `build` 脚本。例如，如果你用的是 `npm`，以下命令效果相同：

```shell
npm run build
```

## 对节点执行 lint <a id="lint-your-node"></a>

`n8n-node` 工具也会自动为项目创建 `lint` 脚本。你可以通过包管理器运行。例如：

```shell
n8n-node lint
```

也可以通过包管理器的脚本运行器运行：

```shell
npm run lint
```

如果加上 `--fix` 选项（也可以用 `npm run lint:fix` 调用），`n8n-node` 会尝试修复它发现的问题：

```shell
n8n-node lint --fix
```

## 在 n8n 中测试你的节点 <a id="testing-your-node-in-n8n"></a>

要在 n8n 中测试节点，请在项目根目录下运行 `dev` 命令：

```shell
n8n-node dev
```

与 `build` 命令一样，你也可以通过包管理器运行。例如：

```shell
npm run dev
```

`n8n-node` 会编译你的项目，然后启动一个已加载你节点的本地 n8n 实例。从 n8n 3.0 起，它会在容器中启动该实例，因此你需要安装 Docker 或 Podman。如果你不想让它启动容器，可以使用 `n8n-node dev --external-n8n`，把它指向你自己运行的 n8n 实例（以 `N8N_DEV_RELOAD=true` 启动）。这种方式不需要 Docker 和 Podman。

访问你的 `localhost:5678` 登录 n8n 实例。打开一个工作流后，你的节点会出现在节点面板中：

![工作流编辑器中的触发器搜索面板，结果列表中显示一个匹配的节点](/img/bmVsLnBuZw-node_in_nodes_panel.png)

接下来，你可以把它添加到工作流中，并在开发过程中随时测试节点的功能。

## 发布你的节点 <a id="release-your-node"></a>

要发布节点，请在项目目录下运行 `release` 命令。该命令使用 [`release-it`](https://github.com/release-it/release-it) 来构建并发布你的节点。

:::note
**登录 npm**

要使用 `release` 命令，你必须先用 `npm login` 命令登录 npm。否则，`n8n-node` 将没有发布项目文件的权限。
:::

```shell
n8n-node release
```

用 `npm` 运行时，输入：

```shell
npm run release
```

运行 `release` 命令时，`n8n-node` 会执行以下操作：

* 构建节点
* 对你的文件执行 lint 检查
* 更新变更日志
* 创建 git 标签
* 创建 GitHub release
* 把包发布到 npm

## 相关资源

* [构建你的节点](/connect/create-nodes/build-your-node/)
* [搭建开发环境](/connect/create-nodes/build-your-node/set-up-your-development-environment/)
* [教程：构建声明式风格的节点](/connect/create-nodes/build-your-node/tutorial-build-a-declarative-style-node/)
* [教程：构建程序化风格的节点](/connect/create-nodes/build-your-node/tutorial-build-a-programmatic-style-node/)
* [参考](/connect/create-nodes/build-your-node/reference/)
