---
title: litellm.agent() 的沙箱
sidebar_label: 沙箱
description: 选择 litellm.agent() 运行 harness 的位置，了解哪些工具运行在沙箱之内或之外。
---

# `litellm.agent()` 的沙箱

每次调用都必须传沙箱。CLI harness 在其中运行，Deep Agents 内置的文件与 shell 工具也作用于它。Tool Loop 与 Deep Agents 的 Python 工具跑在你的进程里，因此这些工具不会自动受沙箱限制

## 内置沙箱

| 构造器 | 运行方式 | 适用场景 |
|---|---|---|
| `sandbox.local(path)` | 宿主机子进程，工作目录为 `path` | 你的笔记本与可信仓库；运行时拥有你用户的权限 |
| `sandbox.docker(image, mounts=, workdir="/workspace")` | 用 `docker` CLI 启动的容器 | CI 与不受信任的代码 |

`sandbox.local` 会从子进程环境剥离提供商凭据（`ANTHROPIC_*`、`OPENAI_*`、`LITELLM_*`、`AZURE_*`、`AWS_*`、`GEMINI_*`、`GOOGLE_API_KEY`、`CODEX_*`、`CURSOR_*`），运行时拿不到你的真实密钥。`sandbox.docker` 经 `host.docker.internal` 访问宿主机端点，无需 Python Docker SDK。

## 运行时二进制

本版本要求运行时已预先安装在沙箱内。把需要的 CLI 做进镜像：

```dockerfile title="Dockerfile"
FROM node:24
RUN npm install -g @anthropic-ai/claude-code @openai/codex opencode-ai
WORKDIR /workspace
```

`sandbox.local` 要求 CLI 二进制在你的 `PATH` 上；缺失时抛 `HarnessInstallFailed` 并指明缺的是哪个。Deep Agents 与 Tool Loop 不需要在沙箱里装任何东西

## 首回合前的准备

准备工作在自己的代码里做，没有生命周期钩子。

```python
box = sandbox.docker("my-agents:latest", mounts={"./repo": "/workspace"})
await box.run(["pip", "install", "-e", ".[dev]"])

async with litellm.aagent_session(Harness.CODEX, sandbox=box, model="litellm_proxy/coder") as s:
    ...
```

## 自定义沙箱

任何具备下列成员的对象都是沙箱，没有需要继承的基类。

```python
class Sandbox(Protocol):
    workdir: str
    async def exec(self, cmd: list[str], *, env=None, cwd=None) -> Process: ...
    async def run(self, cmd: list[str], *, env=None, cwd=None, timeout=None) -> CompletedRun: ...
    async def read(self, path: str) -> bytes: ...
    async def write(self, path: str, data: bytes) -> None: ...
    def host_url(self, port: int) -> str: ...
    async def which(self, binary: str) -> str | None: ...
    async def snapshot(self) -> dict[str, str]: ...
    async def close(self) -> None: ...
```

`host_url(port)` 返回沙箱内代码可用于访问宿主机端口的 URL；运行时用它访问本地模型端点。`snapshot()` 返回相对路径到 SHA-256 的映射，每回合前后各拍一次并做差分，产出 `FileChange` 事件。
