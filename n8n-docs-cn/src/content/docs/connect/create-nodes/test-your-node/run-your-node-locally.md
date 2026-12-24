---
title: "在本地运行你的节点"
---


你可以在构建过程中随时测试节点，方法是使用 [`n8n-node` 工具](/connect/create-nodes/build-your-node/using-the-n8n-node-tool/)在本地 n8n 实例中运行它。`n8n-node` 自带 n8n，因此你无需全局安装 n8n。

1. 在项目根目录下运行 `dev` 命令：

   ```shell
   npm run dev
   ```

   它会运行 `n8n-node dev`：构建你的节点、把它链接到 n8n 的自定义节点目录、启动一个已加载你节点的本地 n8n 实例，并在你修改文件时重新构建节点。

:::note
**自定义节点目录**

```
`n8n-node dev` uses its own n8n user folder, `.n8n-node-cli`, so it doesn't touch an existing n8n installation. The default location depends on your operating system:
- For Windows: `C:\Users\<username>\.n8n-node-cli\.n8n\custom`
- For Linux: `/home/<username>/.n8n-node-cli/.n8n/custom`
- For macOS: `/Users/<username>/.n8n-node-cli/.n8n/custom`

To test against an n8n instance you run yourself, pass `--external-n8n` and set `--custom-user-folder <path>` to that instance's user folder (the parent of its `.n8n` directory). Set `N8N_DEV_RELOAD=true` on that instance so it picks up your changes.

Note: `.n8n-node-cli` and `.n8n` are hidden folders, so your file browser may not show them.
```

:::

2. 在浏览器中打开 `http://localhost:5678`，登录你的 n8n 实例。
3. 打开一个工作流，在节点面板中搜索你的节点。

:::note
**节点名称**

```
Make sure you search using the node name, not the package name. For example, if your npm package name is `n8n-nodes-weather-nodes`, and the package contains nodes named `rain`, `sun`, `snow`, you should search for `rain`, not `weather-nodes`.
```

:::

把节点添加到你的工作流中，并在开发过程中随时测试。要停止 n8n，请按 `ctrl` + `c`。

## 相关资源

* [测试你的节点](/connect/create-nodes/test-your-node/)
* [节点 linter](/connect/create-nodes/test-your-node/node-linter/)
* [故障排查](/connect/create-nodes/test-your-node/troubleshooting/)
