---
title: CI 中的受影响测试
description: 只运行某次变更真正触及的测试。
---

`codegraph affected` 会沿导入依赖传递追踪，找出一组已变更的源文件会波及哪些测试文件——CI 因此可以只运行相关的测试。

```bash
codegraph affected src/utils.ts src/api.ts          # pass files as arguments
git diff --name-only | codegraph affected --stdin    # pipe from git diff
codegraph affected src/auth.ts --filter "e2e/*"      # custom test-file pattern
```

## 选项

| 选项 | 描述 | 默认值 |
|---|---|---|
| `--stdin` | 从 stdin 读取文件列表 | `false` |
| `-d, --depth <n>` | 依赖遍历的最大深度 | `5` |
| `-f, --filter <glob>` | 用于判定测试文件的自定义 glob（[见下文](#自定义测试模式)） | auto-detect |
| `-j, --json` | 以 JSON 格式输出 | `false` |
| `-q, --quiet` | 只输出文件路径 | `false` |
| `-p, --path <path>` | 项目路径 | 当前项目 |
| `--cross-tier` | 也沿跨越进程边界的链接走：客户端到其服务器路由的 HTTP 调用、队列任务到其消费者、事件到其处理器（[见下文](#跨越进程边界)） | `false` |

## 什么算测试

不带 `--filter` 时，`affected` 使用与 search 和 `codegraph_explore` 相同的测试判定。文件名自报家门即算测试——`test_foo.py`、`foo_test.go`、`foo.test.ts`、`foo.spec.ts`、`FooTest.java`，或 Google 风格的 `foo_unittest.cc` 与 `foo_unittest.py`；位于测试目录（如 `tests/`、`test/`、`__tests__/`、`spec/`、`e2e/` 或 `unittests/`）中也算。只叫 `unittest/` 的目录不算——Python 自带的 `unittest` 包就住在这样的目录里。

## 自定义测试模式

`--filter <glob>` 会取代上述判定，且 glob 必须匹配完整的名字，而不是其中一段：

- **不含 `/`**（`*_test.go`、`test_*.py`）：匹配任意目录下的文件名。
- **含 `/`**（`e2e/*.spec.ts`）：从任意目录向下匹配路径，因此也能匹配 `apps/web/e2e/login.spec.ts`。
- **以 `/` 开头**（`/tests/**/*.py`）：只从项目根目录起匹配。
- **以 `/` 结尾**（`tests/`）：该目录下的一切。

所以 `tests/**/*.py` 也会收录直接位于 `tests/` 下的 `tests/x.py`；而 `tests/*.py` 不会匹配 `tests/x.py.bak`。

## 跨越进程边界

CodeGraph 会把客户端的 HTTP 调用链接到服务它的路由、把队列任务链接到它的消费者、把事件链接到它的处理器，`codegraph_explore` 因此能让一个请求的追踪从一侧走到另一侧。`affected` 则止步于这些链接：另一侧的测试会 mock 掉这道边界——就像 Angular 服务的 spec 会桩掉它的 HTTP 客户端那样——所以被该服务调用的 Spring 控制器即使变更，也不会波及那个 spec。当你的测试真的发起调用时（端到端测试正是如此），传 `--cross-tier` 让它把这些链接也走一遍。

## CI / 钩子示例

```bash
#!/usr/bin/env bash
AFFECTED=$(git diff --name-only HEAD | codegraph affected --stdin --quiet)
if [ -n "$AFFECTED" ]; then
  npx vitest run $AFFECTED
fi
```
