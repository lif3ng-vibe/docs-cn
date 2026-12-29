---
title: Python 3.10 弃用
description: LiteLLM 将于 2027 年 2 月 1 日起停止支持 Python 3.10。此后发布的所有版本都要求 Python 3.11 或更新，1.108 LTS 版本线的补丁除外。
---

# Python 3.10 弃用 {/* keep-python-version */} {/* keep-version-note */}

LiteLLM 将于 2027 年 2 月 1 日起停止支持 Python 3.10。此后发布的所有版本都要求 Python 3.11 或更新，[1.108 LTS 版本线](https://docs.litellm.ai/docs/enterprise/lts_pilot)的补丁除外。{/* keep-python-version */}

## 原因

Python 3.10 已于 2026 年 10 月终止生命周期（end of life），不再收到安全修复。LiteLLM 的一部分依赖（`tornado`、`dnspython`、`Pillow` 与 `filelock`）如今只为 Python 3.11 及以上提供安全修复，这意味着 Python 3.10 的安装将停留在带有已知 CVE 的版本上。{/* keep-python-version */}

## 哪些人受影响

如果你用 `pip` 或 `uv` 把 LiteLLM 安装进 Python 3.10 环境（无论作为 SDK 还是代理），你就会受影响。检查方法：{/* keep-python-version */}

```shell
python --version
```

如果你运行的是 LiteLLM Docker 镜像（自带更新的 Python），或者已经在用 Python 3.11 及更高版本，则不受影响。{/* keep-python-version */}

从首个带此提示的版本开始，在 Python 3.10 上执行 `import litellm` 会打印一条包含移除日期的 `FutureWarning`。在正式移除之前，其他行为不变。{/* keep-python-version */}

## 2027 年 2 月 1 日之后会发生什么

已安装的环境仍可继续运行。安装器只会选择与你的 Python 版本和依赖约束都兼容的发布版本；两者都无法满足时安装失败。在 Python 3.10 上，这意味着在你升级 Python 之前不会有新模型、新功能和安全修复，除非你固定在 1.108 LTS 版本线上。1.108 LTS 版本线会保留 Python 3.10 支持，直到其支持窗口在 2027 年 2 月 10 日前后结束，除非安全问题要求提前放弃。{/* keep-python-version */}

## 如何迁移

把环境迁移到 Python {{python_version}}（LiteLLM 推荐的版本）或任意 3.11 及以上版本，然后重新安装 LiteLLM。{/* keep-python-version */}

使用 uv 时，在新解释器上重建虚拟环境并同步：

```shell
uv venv --python {{python_version}}
uv sync
```

以 uv tool 方式安装的代理，在新解释器上重新安装：

```shell
uv tool install --python {{python_version}} --force 'litellm[proxy]'
```

使用 pip 时，从新解释器创建新的虚拟环境并安装进去：

```shell
python{{python_version}} -m venv .venv
source .venv/bin/activate
pip install 'litellm[proxy]'
```

如果代理使用了数据库，请按[升级 LiteLLM 代理（uv/venv）](./pip_venv_upgrade.md)在新环境中重新生成 Prisma client，因为生成的 client 存在于旧环境中。

如果你的项目固定了特定解释器，还需要同步更新这些固定项：`pyproject.toml` 里的 `requires-python`、`.python-version`、Dockerfile 中的基础镜像，以及 CI 矩阵中的 Python 版本。

## 暂时无法升级 Python 时

在规划 Python 升级的同时，持续更新到最新的 1.108.x 补丁。请把这当作临时措施：我们计划对 1.108 的支持只持续到 2027 年 2 月 10 日前后，之后不再提供任何修复。{/* keep-python-version */}
