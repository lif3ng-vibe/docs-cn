---
title: "安装私有节点"
---


你可以构建自己的节点并安装到自己的 n8n 实例中，而无需在 npm 上发布。这对于那些仅供公司内部使用的节点非常有用。

## 在 Docker n8n 实例中安装你的节点 <a id="install-your-node-in-a-docker-n8n-instance"></a>

扩展官方 n8n 镜像，把编译好的私有节点包含进去。你不需要从源码构建 n8n，也不需要下载它的入口脚本。

开始之前，请先用 n8n 节点 CLI [构建你的节点](/connect/create-nodes/build-your-node/using-the-n8n-node-tool/)。本示例使用 n8n 2.42.0，覆盖的是只依赖 `n8n-workflow` 这一个运行时依赖的节点。如果你的节点还导入了其他包，你也必须让这些包在容器中可用。

1. 在节点项目中运行构建命令：

   ```sh
   npm run build
   ```

   检查 `dist/` 中是否包含编译好的 `.node.js` 文件及其资源。
2. 在节点项目中、`dist/` 旁边创建一个 `Dockerfile`：

   ```dockerfile
   FROM n8nio/n8n:2.42.0@sha256:862c954d784885f0406b19d9ee8f6a2ec9f93e976e2a6580ad85dedd58463bb1

   ENV N8N_CUSTOM_EXTENSIONS=/opt/n8n-custom
   ENV NODE_PATH=/usr/local/lib/node_modules/n8n/node_modules

   COPY --chown=node:node dist/ /opt/n8n-custom/
   USER node
   ```

   `N8N_CUSTOM_EXTENSIONS` 告诉 n8n 到哪里加载你的节点。该目录位于 `/home/node/.n8n` 之外，因此数据卷不会把节点文件遮盖掉。

   `NODE_PATH` 让你的节点能从这个 n8n 镜像中解析到 `n8n-workflow`。在更换镜像版本之前，请重新验证这个路径以及你的节点。

   该镜像以 `node` 用户运行。`COPY --chown=node:node` 把编译产物的所有权授予该用户。请保持这些文件对它可读、所在目录对它可访问。
3. 在 `Dockerfile` 旁边创建一个 `.dockerignore` 文件：

   ```
   *
   !Dockerfile
   !dist/
   ```

   这会把构建上下文限制为 Dockerfile 和编译产物。不要把宿主机的 `node_modules` 目录复制进镜像。
4. 在节点项目目录下构建镜像：

   ```sh
   docker build --tag customizedn8n:2.42.0 .
   ```
5. 用独立的数据卷启动一个测试实例：

   ```sh
   docker run -d --name n8n-private-node \
   	-p 127.0.0.1:5682:5678 \
   	-v n8n-private-node-data:/home/node/.n8n \
   	customizedn8n:2.42.0
   ```

   数据目录必须对 `node` 用户可写。本示例使用由 Docker 管理的数据卷。
6. 打开 `http://127.0.0.1:5682`，完成测试实例的所有者设置。
7. 创建一个包含 **Manual Trigger**（手动触发器）节点的工作流。从节点面板添加你的私有节点，并把触发器连接到你的节点。
8. 选择 **Execute workflow**。检查节点是否返回了预期输出。

在重建容器之前请先保存工作流。重建时使用相同的数据卷和自定义镜像，然后确认已保存的工作流仍包含你的节点，并返回预期输出。

## 在全局安装的 n8n 实例中安装你的节点 <a id="install-your-node-in-a-global-n8n-instance"></a>

如果你是全局安装的 n8n，请确保把你的节点安装在 n8n 内部。n8n 会自动找到该模块并加载它。

## 相关资源

* [部署你的节点](/connect/create-nodes/deploy-your-node/)
* [提交社区节点](/connect/create-nodes/deploy-your-node/submit-community-nodes/)
