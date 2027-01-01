---
title: "自助会话管理"
description: "以 `--enable-session-management`（`AI_MEMORY_ENABLE_SESSION_MANAGEMENT=true`，默认关、要求 `--transport http`）为既有的人类浏览器会话开放 `/management/v1` 的会话检视与清除路由；机器 Bearer 与待改密会话被拒，清除走 `dry_run` 预览加显式 `confirm`。"
source: "https://github.com/akitaonrails/ai-memory/blob/main/docs/session-management.md"
---


以 `--enable-session-management`（`AI_MEMORY_ENABLE_SESSION_MANAGEMENT=true`）启动 HTTP 服务器。它默认关闭，且要求 `--transport http`。这会为既有的人类浏览器会话开放 `/management/v1/projects`、`/management/v1/sessions`、`/management/v1/sessions/{id}/observations` 与 `/management/v1/sessions/{id}/purge`。机器 Bearer 与仍欠一次密码修改的会话会被拒绝；变更操作要求既有的 CSRF cookie/头配对。

列表类路由要求显式的 workspace/project 作用域，并返回 `page_size`。用户看得到自己与共享的遗留会话，但只能删除确切归自己所有、且当前具有项目写权限的会话。Admin 可以检视并清除任何会话。所有权与授权（grant）会在写入器事务里再查一遍；共享会话与跨项目波及（collateral）要求 Admin。页面在已授权项目内保持共享；归因永远不会变成页面读取过滤器。

POST 清除路由时带 `dry_run: true` 做预览，或带 `confirm: true` 执行删除。预览没有磁盘、审计或准入副作用。确认后的清除使用规范的 wiki 变更锁、准入 webhook（admission webhook）、前置/后置 git 检查点与重放墓碑（replay tombstone）。被维护的知识与之后的手工页面版本得以存活。文件清理失败之后，数据库清除无法回滚：`files_failed` 报告剩余路径，恢复流程会尊重墓碑。Git 历史、备份与原生转录可能保留更早的内容。

运行 `cargo t -p ai-memory-mcp -E 'test(/session_management/)'`、`cargo t -p ai-memory-store -E 'test(/owned_session_purge/)'` 与 `cargo t -p ai-memory-wiki -E 'test(/owned_session_purge/)'` 即可跑边界测试。
