---
title: "启动 Lens"
description: "用一个 Docker Compose 文件启动 Lens，登录并查看追踪记录。不需要 LiteLLM 网关、Kubernetes，也不需要 Git 仓库。"
slug: "/proxy/lens/deployment/local"
---

# 启动 Lens

启动 Docker，然后在一个空文件夹里运行：

```sh
curl -fsSLO https://raw.githubusercontent.com/BerriAI/lens/main/deploy/lens/compose.yaml && docker compose up --wait && docker compose logs -n1 credentials
```

服务就绪后，命令会打印出要打开的地址和你的设置令牌：

```
credentials-1  | Open http://localhost:4318/ui/ and paste this setup token: <your token>
```

打开 [http://localhost:4318/ui/](http://localhost:4318/ui/)，展开 **Admin token**，把令牌粘贴到输入框中，然后选择 **Sign in**。没有令牌也想先看看的话，可以在同一页面选择 **Explore demo data**。

![Lens 登录页，Admin token 区域已展开。](/img/lens/quickstart-signin.webp)

你需要 Docker 以及 2.24 或更新版本的 Docker Compose，且 Docker 须处于运行状态。不需要 Git、LiteLLM、Kubernetes、PostgreSQL，也不需要模型密钥。该命令会下载一个 [Compose 文件](https://github.com/BerriAI/lens/blob/main/deploy/lens/compose.yaml)，并从已发布的镜像启动 Lens 与 ClickHouse。Lens 会在首次启动时生成凭据，保存在该文件旁边的 `.env` 中，令牌对应 `LENS_ADMIN_TOKEN`。

## 查看追踪记录

在右上角打开 **Demo data**，然后在旁边的视图切换器中选择 **Developer**。Lens 会打开 **Traces** 页面，并附带示例运行记录供你浏览。新安装默认处于 **Internal** 视图，在 **Demo data** 开启时展示示例的公司用量。要记录你自己的智能体，请参照[发送你的第一条追踪记录](../first-trace.md)。

![Developer 视图下的 Lens Traces 页面，Demo data 已开启，列出示例智能体运行记录。](/img/lens/traces-list-demo.png)

选择一条运行记录即可查看它的对话。**Steps** 会列出每次模型调用和工具调用及其输入与输出。

![Traces 列表旁打开的示例运行记录，在 Thread 视图中展示用户的提问与智能体的回答。](/img/lens/quickstart-demo-trace.png)

用 `docker compose down` 停止 Lens。数据会保留；加上 `--volumes` 则会删除数据。

接下来：[编码代理会话](../coding-agents.md)、[在服务器上运行 Lens](./server.md)，或[将 Lens 接入你的网关](./litellm.md)。如果启动失败，请参阅[故障排查](./configuration.md#%E6%95%85%E9%9A%9C%E6%8E%92%E6%9F%A5)。
