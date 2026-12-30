---
title: "从源码构建"
description: "开发独立 Lens 及其 Rust 后端、ClickHouse 与共享 UI。"
slug: "/proxy/lens/deployment/development"
---

# 从源码构建

如果想让编程 Agent（coding agent）代劳，[Set it up for me](https://github.com/BerriAI/lens/blob/main/docs/setup-with-agent.md) 针对已有的 LiteLLM 部署、独立 Lens 和外部 ClickHouse 各准备了一组提示词。Agent 在套用本指南前，应先检查已安装的版本。

Lens 可基于公开的 [Lens 仓库](https://github.com/BerriAI/lens)进行开发。它承载着 Rust 后端以及 LiteLLM 内嵌的共享 UI。你可以在没有网关（gateway）或 PostgreSQL 的环境中，仅配合 ClickHouse 开发并运行 Lens。

## 启动开发环境 {#local-development}

安装 Git、带 Docker Compose 2.24 或更新版本的 Docker、Node.js 24.14.1 或更新版本，以及 npm 11.10.0 或更新版本。在全新检出的目录中执行：

```sh
git clone https://github.com/BerriAI/lens.git
cd lens
npm ci
npm run dev
```

首次启动会构建 Lens——需要编译 Rust 后端，耗时约 22 分钟。随后它会在 `deploy/lens/.env` 中生成私有凭据，启动 Lens 和 ClickHouse，并在 [http://127.0.0.1:3100/ui/](http://127.0.0.1:3100/ui/) 启动 UI。登录时打开 **Admin token**，粘贴该文件中的 `LENS_ADMIN_TOKEN` 值。请在本地读取该令牌，切勿让它进入共享日志。UI 改动会自动重新加载，开发服务器会把 API 请求转发给 Lens 容器。

新的工作区会在 Internal 视图中打开。在顶栏选择 **Developer**，然后打开 **Agents > Connect agent**，复制编程 Agent 的配置说明，或选择 **Set up manually** 创建追踪密钥（tracing key）。用生成的配置运行你的 Agent。运行记录到达时，独立版配置界面会提供 **Open trace**；空的 **Traces** 页面也有 **Check for traces**。只有 Signals、评估（evals）和后台分析这类依赖模型的功能才需要配置提供商（provider）。

如果端口 4318 被占用，可改用 `LENS_PORT=4320 LENS_DEV_API_URL=http://127.0.0.1:4320 npm run dev`。UI 使用端口 3100，请先停掉之前占用该端口的预览进程。

## 尝试后端改动

在 Lens 仓库根目录构建完整的运行时镜像，并用开发版 UI 启动：

```sh
docker build --build-arg LENS_VERSION=local-test \
  -f deploy/runtime/Dockerfile -t lens:local-test .
LENS_IMAGE=lens:local-test npm run dev
```

每次修改 Rust 代码后，都需要重新构建并重启。容器内包含静态 UI，以及调查（investigations）功能所用的原生 Linux 计算沙箱。Rust 工具链、定向检查、UI 包检查与仓库布局详见 [Lens 开发](https://github.com/BerriAI/lens/blob/main/CONTRIBUTING.md)。

## 停止与恢复

Ctrl-C 会停止 UI 开发服务器。执行以下命令，可在保留数据的前提下停止 Lens 和 ClickHouse：

```sh
docker compose -f deploy/lens/compose.yaml stop
```

再次运行 `npm run dev` 即可继续。请保留环境文件和 ClickHouse 卷，这样凭据和已保存的记录都不会丢失。

如果想在无开发工具的情况下从源码安装，请参考[运行 Lens](https://github.com/BerriAI/lens/blob/main/deploy/lens/README.md)。Lens 与 LiteLLM 各自使用独立的版本号并独立发布。接入网关需要兼容的网关构建版本，以及[将 Lens 接入 LiteLLM](./litellm.md) 中描述的凭据。
