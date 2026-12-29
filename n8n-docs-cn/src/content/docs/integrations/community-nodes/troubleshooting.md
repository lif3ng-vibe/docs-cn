---
title: "故障排查"
---


## 错误：缺少包 <a id="error-missing-packages"></a>

n8n 把社区节点直接安装到硬盘上。这些文件必须在启动时可用，n8n 才能加载它们。如果启动时包不可用，你会看到缺少包的错误警告。

如果用 Docker 运行 n8n：视你的 Docker 设置而定，重建容器或升级 n8n 版本时可能会丢失这些包。你必须二选一：

* 持久化 `~/.n8n/nodes` 目录的内容。这是最佳方案。按照 [Docker 安装](/deploy/host-n8n/install-options/install-with-docker/)指南操作时，其中的设置步骤已包含持久化该目录。
* 把 `N8N_REINSTALL_MISSING_PACKAGES` 环境变量设为 `true`。

第二种方案可能延长启动时间，还可能导致健康检查失败。

## 在 n8n Cloud 上阻止加载社区节点 <a id="prevent-loading-community-nodes-on-n8n-cloud"></a>

如果你的 n8n Cloud 实例崩溃且无法启动，你可以阻止已安装的社区节点在实例启动时加载。在 [n8n Cloud 控制台](/deploy/use-n8n-cloud/use-the-cloud-console/)中，进入 **Instance settings**，打开 **Disable all community nodes**，然后选择 **Save and restart**。该设置仅在 **Verified community nodes** 开启时可见。如果实例已离线，你仍可以[用魔法链接登录 Cloud 控制台](/deploy/use-n8n-cloud/use-the-cloud-console/#通过魔法链接打开-cloud-控制台)。
