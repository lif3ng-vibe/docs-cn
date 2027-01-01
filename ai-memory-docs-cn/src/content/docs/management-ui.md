---
title: "管理控制台（management console）"
description: "`/manage` 的可选服务器端渲染管理控制台：askama + vendored Tailwind，普通构建无需 Node；复用 Argon2id 人类密码引导与浏览器会话认证，提供用户管理、会话检视与清除及个人 key 管理，构建期与运行期默认都关闭。"
source: "https://github.com/akitaonrails/ai-memory/blob/main/docs/management-ui.md"
---


`/manage` 的可选控制台由 `ai-memory-web` 里的 askama 做服务器端渲染，使用既有的 vendored Tailwind 样式表。普通 Cargo 构建不需要 Node、npm、打包器或任何 JavaScript 框架。一个小的、经哈希授权的内联脚本增强主题选择与密码校验；登录、账号管理与会话/key 操作在无 JavaScript 时也能工作。

## 启用它

```bash
cargo build --locked --release -p ai-memory-cli --features management-ui
./target/release/ai-memory serve --transport http --enable-management-ui
```

运行期设置是 `AI_MEMORY_ENABLE_MANAGEMENT_UI=true`。构建期与运行期两个开关默认都是关的。缺了任何一个，控制台就不存在。UI 构建包含可独立评审的 `session-management` 与 `self-service-keys` feature；启用 UI 也会启用它们的 HTTP 路由。它们也可以不带 UI 单独构建与启用；见[会话管理](/session-management/)与[自助密钥](/self-service-keys/)。

设 `AI_MEMORY_BASE_PATH=/memory` 时，打开 `/memory/manage`。不需要 `--enable-web` 或 `--enable-api`。如果 wiki 浏览器也启用了，它的 `--web-slug` 必须与 `/manage` 不同。

Docker 源码构建请传 `--build-arg AI_MEMORY_FEATURES=management-ui`，并在运行镜像时设 `AI_MEMORY_ENABLE_MANAGEMENT_UI=true`。标准 release 镜像不含该可选控制台。

## 认证与部署

使用[安装文档](/install/#人类密码引导与恢复)里描述的既有的人类密码引导/恢复。控制台复用 Argon2id 校验、浏览器会话、CSRF 哈希、原生凭据哈希、能力门控（capability gate）与同一个 SQLite 数据库。它不新增任何身份提供方、凭据格式、认证实现或数据库 schema。

既有的 `root` 角色显示为 Admin，`user` 显示为 User。Admin 创建用户、改角色、重置密码、禁用/启用账号、签发与吊销 key，并检视或清除任何会话。User 检视自己与共享的遗留会话，清除确切归自己所有、且当前有项目写权限的会话，修改密码，并管理自己的 key。「最后一名启用的 root」保障仍然生效。新用户必须先替换临时密码才能使用控制台。密码表单要求 12 个 Unicode 码点；引擎底层的 UTF-8 字节策略不变。

浏览器凭据认证不了 MCP 或钩子。MCP 连接请用一把个人 `aim_` key。即便所有者是 Admin，原生 key 也保持 User 级。禁用账号会移除浏览器访问，但既有的机器 key 保持活跃、直到被显式吊销，与既有 CLI 的行为一致。

使用既有的 [HTTPS 反向代理设置](/https-via-proxy/)、secure cookie 与 `AI_MEMORY_ALLOWED_HOSTS`。VPN 是可选的。转发原始 `Host` 头：纯 POST 表单要求 HTTP(S) Origin 与请求的 authority 相同，且当该浏览器元数据存在时只接受 `Sec-Fetch-Site: same-origin` 或 `none`；`same-site`、`cross-site`、畸形与源不匹配的请求一律被拒。在把 HTML 表单数据转换到既有 JSON 认证处理器时，这保住了登录 CSRF 屏障。变更表单还携带既有的 CSRF token。机器 Bearer 用不了控制台。

模板对存储的文本自动转义（autoescape）。表单从固定的操作与类型化的会话/key id 中选择，并在进程内委托给同一批已认证的引擎路由器。请求扩展里只转发传输层对端身份，因此登录限流保留真实对端，过期的路由/认证元数据无法改变被委托的请求。不创建任何 localhost HTTP 代理。每个控制台响应都拒绝被框（framing）并使用 `private, no-store`；内联增强脚本带 CSP SHA-256 哈希。密码与新 key 绝不出现在 URL 或浏览器存储里。

## 会话删除

删除先预览计数，再要求一次显式确认。预览没有文件、墓碑、审计或准入副作用。确认走既有的 wiki 变更守卫、准入 webhook、前置/后置 git 检查点与单写入器事务。所有权与当前写权限在该事务里复查。无所有者（ownerless）的共享会话与跨项目波及（collateral）要求 Admin；只有 Admin 收到波及预览。波及的观察与交接都出现在预览里。

清除会移除捕获的观察、编写的交接、生成的会话页面版本与评审记录。被维护的知识与之后的手工页面版本保留；该会话接受、但由别处编写的交接也保留。Git 历史、备份与原生转录可能保留更早的内容。部分文件清理无法回滚数据库清除；UI 会报告它，重放与重建索引都会尊重清除墓碑。

## 界面与开发

控制台与 Web 界面共享「记忆档案（Memory Archive）」配色与字体排印（[ui-design-system.md](https://github.com/akitaonrails/ai-memory/blob/main/docs/ui-design-system.md)）：mineral-paper（矿物纸）与 graphite（石墨）表面、amber（琥珀）主操作与 copper（铜）焦点描边。System 是默认主题；显式的 Light/Dark 偏好本地持久化。字体从 `static/fonts/` 嵌入，由与 `/web` 共享的一张表服务；其许可声明由控制台在 `static/font-licenses.txt` 服务。

模板位于 `templates/management/`。`src/management/views.rs` 构建已转义的视图模型，`forms.rs` 映射纯 POST 操作，`backend.rs` 委托给引擎路由器。正常的 wiki 浏览器保持只读。会话与事件分页使用引擎 API 返回的页大小。

```bash
TAILWIND_BUILD=1 cargo build -p ai-memory-web --features management-ui
cargo fmt --all -- --check
git diff --check
cargo clippy --workspace --all-targets --features ai-memory-cli/management-ui -- -D warnings
cargo tf --features ai-memory-cli/management-ui
```

模板或样式变更时提交再生的 `static/tailwind.css`。固定版本的独立 Tailwind CLI 是该项目既有的再生例外；正常构建拷贝 vendored 的 CSS，无需任何下载。

Rust 集成测试覆盖真实人类会话、cookie 转发、同源纯表单登录、CSRF 拒绝、待改密门、外来的会话/作用域/凭据、HTML 转义、类型化的操作 id、准入拒绝、自有清除的清理/恢复、可选资产与子路径挂载。同样的测试在启用了该 feature 的 CI 任务里运行；那里不需要任何 JavaScript 工具链。
