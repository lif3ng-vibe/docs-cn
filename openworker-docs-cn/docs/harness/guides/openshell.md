# NVIDIA OpenShell 集成

OpenWorker 将会话历史与审批保存在集群 worker 中。OpenShell 隔离工作区工具，还可以承载智能体的模型循环。

## 各组件的运行位置

```text
sandboxedtools
  Cluster worker         history, approvals, agent loop → model
    └─ OpenShell         ToolRunner → project files

sandboxedloop
  Cluster worker         history, approvals, authorized tool dispatch
    ├─ Private OpenShell sandbox   Rust agent loop → model
    └─ Tool OpenShell sandbox      ToolRunner → project files
```

对于 `sandboxedloop`，worker 会通过网关的已认证 exec 流启动 Rust 进程。进程在启动时会收到一份模型上下文快照。在当前活跃轮次中，它会把这些上下文保存在内存里。每次提交响应之后，worker 通常只发送新的工具结果，以及任何发生变化的指令或工具定义。每次更新都带有序列号，每次模型调用都有自己的 attempt ID。出现序列号缺口或压缩（compaction）之类的重写时，会触发一份全新的快照。因等待审批而挂起、结束轮次或进程丢失都会清空缓存。worker 会先提交每一条提议，再予以确认。它可以利用 journal 在断连之后恢复某个轮次，包括正在等待人工审批某个工具调用的轮次。

应用回调以及由宿主显式放置的集成会运行在其各自配置的宿主中。

## 运行时配置、执行环境与团队

RuntimeProfile 描述执行提供商与允许使用的资源。执行环境是已预置、且带有持久化绑定的实例。在获得授权的情况下，会话可以共享同一个环境，也可以使用各自独立的子沙盒。Worktree/目录有助于协调共享的工作；独立的沙盒则需要显式的源码/产物交接。

文件、网络与凭据授权同工具标签及审批模式保持彼此独立。具名 Git 授权可以使用 OpenShell 的凭据下发路径，而无需把真实的 GitHub 密钥放进智能体的提示词或工具参数。

## 安装与验证

安装器既可以使用经过审查的既有网关，也可以安装一个由自己持有、版本固定的网关。在服务依赖网关之前，安装器会检查端点、TLS 身份、镜像以及运行时就绪状态。网关版本是资格验证所固定的版本（pin），并不是对任何上游版本均可互换的承诺。

参见[私有 Kubernetes 集群](private-kubernetes.md)、[部署方式](deployment.md)以及[会话与团队](sessions.md)。

OpenShell 是执行的边界。[智能体对齐](alignment.md)、[护栏指南](guardrails.md)与[合规](compliance.md)则围绕这一边界提供了更多的决策与证据。

## 选择集群循环的运行位置

集群可以提供两种已激活的运行时配置（runtime profile）。二者都在 OpenShell 内执行工作区工具。使用 `sandboxedtools` 时，由集群 worker 调用模型。使用 `sandboxedloop` 时，由一个专用的 OpenShell 沙盒运行模型循环，另由一个独立的工具环境持有项目文件。集群 worker 负责记录 journal、执行配置好的审批审查，并分发已获批准的调用。内嵌的桌面会话继续使用其本地 harness。

```ts
const agent = await service.agent("builder@1");
const session = await agent.newSession({ runtimeProfile: "sandboxedloop" });
const saved = session.reference();
// After reconnecting to the same service:
const recovered = await service.resume(saved);
```

**运维方准备**：安装一个包含与之匹配的 `openworker` 二进制文件的 runner 镜像。将一个绑定端点的推理提供商挂接到循环角色。提供商 profile 必须允许位于 `/opt/openworker/openworker` 的二进制文件调用目标原生模型端点。使用服务二进制文件获取非机密的提供商 pin：

```sh
openworker-server-reference --config service.json pin-loop-provider spark-inference
```

在服务配置中设置 `openshell.loop_inference`，包含 `connection`（允许使用的工作模型连接）、`api`、`base_url` 与 `provider`（返回的 pin）。API、控制器与 worker 必须使用同一套安装。沙盒收到的是提供商的占位符，真正的推理凭据则保存在受信任的提供商一侧。HTTPS 是常规的模型端点。在私有部署中，沙盒专用路由也接受由运维方固定的 RFC1918 IPv4 HTTP 端点。请将整条路径保持在受信任的私有网络内。

在部署发行版之前，先注册并激活每一个不可变的 profile：

```ts
for (const [name, loopPlacement] of [
  ["sandboxedtools", "service"],
  ["sandboxedloop", "sandbox"],
] as const) {
  await service.registerRuntimeProfile({
    id: name + "@1", provider: "openshell", loopPlacement,
    cpu: 1, memoryMB: 512, sharing: "exclusive",
    approvalMode: "ask", allowWorkspaceReads: ["src", "docs"],
  });
  await service.activateRuntimeProfile(name + "@1", { alias: name });
}
```

在发行版的 `runtimeProfiles` 中列出允许使用的带版本 ID，并选定其 `defaultRuntimeProfile`。旧 profile 若省略 placement，则默认为 `service`。准入会为私有循环环境预留配额，同时也为任何新的工具环境预留配额。关闭会话会把其专属的循环沙盒加入清理队列。工具环境则遵循其既有的生命周期。智能体团队与独立的子智能体发行版目前要求 service 循环位置（service-loop placement）。两个相互独立的沙盒循环会话仍然可以共享一个已获授权的项目工作区。

**审批**：一个沙盒响应可以提议多个调用。每个调用都有各自的决策。未答复的审批会保留在集群 journal 中，即使流或 worker 丢失也不受影响。`approvalMode: "bypass"` 会跳过审查，同时保留硬性策略检查。`allowWorkspaceReads` 会跳过对第一方文件读取工具的审查，前提是其路径位于所列的工作区相对目录之下。自定义工具、shell 命令与写入操作仍遵循常规的审查策略。挂接的工作区提供商必须实现按范围限定的读取（scoped reads），才能执行目录授权。
