---
title: "自助密钥（self-service MCP API key）"
description: "以 `--enable-self-service-keys` 启动的选择启用面（要求 `--transport http`，默认关闭）：人类浏览器会话经 `/management/v1/credentials` 签发、列出并吊销自己的 `aim_` key，机器 Bearer 与待改密会话被拒，变更一律要求 CSRF cookie/头配对。"
source: "https://github.com/akitaonrails/ai-memory/blob/main/docs/self-service-keys.md"
---


以 `--enable-self-service-keys`（`AI_MEMORY_ENABLE_SELF_SERVICE_KEYS=true`）启动 HTTP 服务器。它默认关闭，且要求 `--transport http`。既有的人类浏览器会话可以 GET 或 POST `/management/v1/credentials`，并 POST `/management/v1/credentials/{id}/revoke`。机器 Bearer 与仍欠一次密码修改的会话不能使用这些路由；变更操作要求既有的 CSRF cookie/头配对。

POST 一个 `label`，即为已认证的不可变用户 id 创建一把 key。服务器只返回一次 `aim_` key，并只存储其掺 pepper 后的哈希。标签会先去首尾空白，长度必须在 1 到 128 个字符之间（否则 400）。每个用户至多持有 20 条活跃 key；在吊销一条之前，第 21 条会被 409 拒绝。照既有的原生 key 管理命令那样配置 `[auth] token_pepper`。吊销对另一用户的凭据 id、未知 id 或已经吊销的 key 一律答复 404，因此它绝不会确认别人的 key 存在。列出返回的是元数据与预览，绝不是 token 本体。响应使用 `Cache-Control: private, no-store`。

把这条 key 用作 `/mcp` 与生命周期钩子（lifecycle hook）的 `Authorization: Bearer` 凭据。即便其所有者是 Admin，它也保持 User 级。密码重置或禁用账号会结束浏览器会话，但不吊销自签的 key；要单独吊销它们。不新增任何身份提供方（identity provider）、密码实现、数据库或 schema。

运行 `cargo t -p ai-memory-mcp -E 'test(/self_service_keys/)'` 即可跑齐对抗性测试：匿名、机器、CSRF、待改密、禁用用户、他人凭据、未知 id、已吊销 id、标签、key 数量上限，以及合法所有者。
