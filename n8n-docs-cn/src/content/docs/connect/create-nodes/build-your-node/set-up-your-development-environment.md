---
title: "搭建开发环境"
---


本文列出了开发节点所需的必要依赖，以及编辑器的配置指引。

## 环境要求 <a id="requirements"></a>

要构建和测试节点，你需要：

* Node.js 与 npm。Node.js 最低版本为 24。在 Linux、Mac 和 WSL（Windows Subsystem for Linux）上，可参考 [nvm 的安装说明](https://github.com/nvm-sh/nvm)，用 nvm（Node Version Manager）同时安装两者。Windows 用户可参考微软的[在 Windows 上安装 NodeJS](https://docs.microsoft.com/en-us/windows/dev-environment/javascript/nodejs-on-windows) 指南。
* [`n8n-node` 工具](/connect/create-nodes/build-your-node/using-the-n8n-node-tool/)。用它来创建、构建和测试你的节点。它自带用于本地开发的 n8n，因此你无需全局安装 n8n。测试流程请参考[在本地运行你的节点](/connect/create-nodes/test-your-node/run-your-node-locally/)。在[构建已验证的社区节点](/integrations/community-nodes/building-community-nodes/)时，必须使用 `n8n-node`。

你还应安装 [git](https://git-scm.com/)，以便克隆和使用 [n8n-nodes-starter](https://github.com/n8n-io/n8n-nodes-starter)。

## 编辑器配置 <a id="editor-setup"></a>

n8n 推荐使用 [VS Code](https://code.visualstudio.com/) 作为编辑器。

安装以下扩展：

* [ESLint](https://marketplace.visualstudio.com/items?itemName=dbaeumer.vscode-eslint)
* [EditorConfig](https://marketplace.visualstudio.com/items?itemName=EditorConfig.EditorConfig)
* [Prettier](https://marketplace.visualstudio.com/items?itemName=esbenp.prettier-vscode)

使用 VS Code 和这些扩展后，你在编码时就能看到 n8n 节点 linter 的警告。

## 相关资源

* [构建你的节点](/connect/create-nodes/build-your-node/)
* [使用 n8n-node 工具](/connect/create-nodes/build-your-node/using-the-n8n-node-tool/)
* [教程：构建声明式风格的节点](/connect/create-nodes/build-your-node/tutorial-build-a-declarative-style-node/)
* [教程：构建程序化风格的节点](/connect/create-nodes/build-your-node/tutorial-build-a-programmatic-style-node/)
* [参考](/connect/create-nodes/build-your-node/reference/)
