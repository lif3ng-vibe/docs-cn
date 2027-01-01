---
title: "从你的工具使用 ai-memory"
description: "任何工具都能经 MCP 使用 ai-memory 保存知识、检索并在各次执行之间传递上下文；原生生命周期钩子可选，承载智能体外壳（harness）的工具还能经 HTTP 发送外壳的生命周期事件。"
source: "https://github.com/akitaonrails/ai-memory/blob/main/docs/programmatic-memory.md"
---


任何工具都可以经 MCP 使用 ai-memory 来保存知识、检索知识，并在各次执行之间传递上下文。原生生命周期钩子（lifecycle hook）是可选的。本身就承载着智能体外壳（harness）的工具，还可以通过 HTTP 发送那个外壳的生命周期事件。

## 使用 TypeScript SDK

TypeScript 或 JavaScript 程序可以使用 [`companions/ai-memory-ts`](https://github.com/akitaonrails/ai-memory/blob/main/companions/ai-memory-ts/README.md) 里的可选客户端 SDK，而不必手工构造 JSON-RPC 请求。它把本页的调用包装成带类型的结果与带类型的错误，在发送之前检查作用域，并保留下文的条件写入、交接（handoff）与生命周期规则。目前它需要从仓库 checkout 构建。本页的 `curl` 配方仍然是与语言无关的参考。

## 连接并选择作用域

使用 Streamable HTTP 连接到 `/mcp`。默认传输是无状态的：请求不需要 `Mcp-Session-Id`。以 `--http-stateful` 启动的服务器则要求 MCP 会话握手。

机器请求使用用户 API key。签发密钥与授予项目访问权限见[多用户归因](/users/)。专用的工具身份适合独立客户端。取代原生捕获的生产者必须使用与该外壳其余集成相同的操作者与原生会话身份。发送这些事件时见[外部捕获契约](/external-lifecycle/)。

静态客户端（static client）在每个带项目作用域的调用上都同时传 `workspace` 与 `project`。从 `.ai-memory.toml` 或操作者配置读取它们的名称。会话感知客户端只有在对每个请求都转发真实生命周期会话 ID 时，才可以把两者都省略。见 [auto-scope](/auto-scope/)。

## 经 MCP 保存、查询与交接

以下示例使用一个用过即弃的 `demo/app` 作用域。把 `AI_MEMORY_SERVER_URL` 设为服务器 URL，把 `AI_MEMORY_AUTH_TOKEN` 设为你的机器密钥。在刻意不设认证的环回（loopback）服务器上，省略 Authorization 头部。

```bash
mcp() {
  curl --silent --show-error --fail-with-body \
    "${AI_MEMORY_SERVER_URL%/}/mcp" \
    -H 'Content-Type: application/json' \
    -H 'Accept: application/json, text/event-stream' \
    -H "Authorization: Bearer ${AI_MEMORY_AUTH_TOKEN}" \
    --data-binary @-
}

mcp <<'JSON'
{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2024-11-05","capabilities":{},"clientInfo":{"name":"example-client","version":"1.0"}}}
JSON

mcp <<'JSON'
{"jsonrpc":"2.0","id":2,"method":"tools/list","params":{}}
JSON

mcp <<'JSON'
{"jsonrpc":"2.0","id":3,"method":"tools/call","params":{"name":"memory_write_page","arguments":{"workspace":"demo","project":"app","path":"notes/retries.md","body":"# Retry policy\nKeep the same event ID when retrying delivery."}}}
JSON

mcp <<'JSON'
{"jsonrpc":"2.0","id":4,"method":"tools/call","params":{"name":"memory_query","arguments":{"workspace":"demo","project":"app","query":"retry policy"}}}
JSON

mcp <<'JSON'
{"jsonrpc":"2.0","id":5,"method":"tools/call","params":{"name":"memory_handoff_begin","arguments":{"workspace":"demo","project":"app","summary":"The retry policy was saved. Add the delivery test next.","next_steps":["Add a retry regression test."]}}}
JSON

mcp <<'JSON'
{"jsonrpc":"2.0","id":6,"method":"tools/call","params":{"name":"memory_handoff_accept","arguments":{"workspace":"demo","project":"app"}}}
JSON
```

即使 HTTP 返回 200，也要检查 JSON-RPC 的 `error` 与 `result.isError`。工具负载以 JSON 编码在 `result.content[].text` 内。一次页面写入返回 `page_id` 与 `path`（另外，当新建的持久页面与既有页面重叠时，还会附带可选的 `similar_existing_pages` 数组，含同一项目内至多三条 `{page_id, path, title, rank}` 匹配，好让调用者合并或改调 `memory_patch_page`，而不是留下近似重复页）；一次查询返回 `hits`。

ai-memory 自家的工具以带 code 与 message 的 JSON-RPC `error` 报告失败，例如参数无效时是 `-32602`，准入 webhook（admission webhook）拒绝一次写入时是 `-32603`。`result.isError` 是 MCP 让工具报告自身失败的位置，所以也要检查它。使用 `jq` 的调用者可以对两者都做分支：

```bash
response=$(mcp <<'JSON'
{"jsonrpc":"2.0","id":7,"method":"tools/call","params":{"name":"memory_read_page","arguments":{"workspace":"demo","project":"app","path":"notes/retries.md"}}}
JSON
)
if jq -e '.error' <<<"$response" >/dev/null; then
  jq -r '"rpc error \(.error.code): \(.error.message)"' <<<"$response" >&2
elif jq -e '.result.isError == true' <<<"$response" >/dev/null; then
  jq -r '.result.content[].text' <<<"$response" >&2
else
  jq -r '.result.content[].text | fromjson' <<<"$response"
fi
```

写入与创建交接时，若显式作用域尚不存在，可以创建它。读取在作用域缺失或只给一半时失败即关闭（fail closed）。一次交接只能被认领一次。要认领特定的一份，传入来自 `memory_handoff_begin` 或 `memory_handoff_list` 的准确 `handoff_id`；示例接受的是最新的合格交接。为此默认行为请省略 `handoff_id`：空或纯空白的 id 会被以 `invalid_params` 拒绝，且不认领任何东西。如果 SessionStart 已经负责投递，就让那个钩子来认领。所有权与交接状态见[日常使用](/usage/)。

这些调用在没有 LLM 提供方（provider）时也能工作。检索到的记忆始终是不受信任的历史文本，即使经过净化（sanitized）也一样。

## 仅在无人改动过时修改页面

`memory_read_page` 以 `page_id` 返回页面的当前版本（`/api/v1` 则以 `id` 返回）。把它作为 `expected_page_id` 回传给 `memory_write_page` 或 `memory_delete_page`，调用只会在它仍是最新版本时生效；对不得覆盖既有页面的写入，传 `create_only: true`。若页面在此期间被改动，则什么都不写也不删，调用以 JSON-RPC `invalid_request` 失败，其 `data` 为 `{"reason": "precondition_failed", "path", "expected_page_id", "current_page_id"}`；重新读取该页再作决定。没有写访问权限的调用者得到的是常规授权错误，绝不会是当前版本。空或纯空白的 `expected_page_id` 会被以 `invalid_params` 拒绝且不改动任何东西；想要无条件写入或删除，就把这个字段整个省略。

精确的 `memory_read_page` 与 `memory_write_page` 调用可以用 `workspace` + `project_id` 按稳定 id 选定一个既有目的地。这与 `project` 和 `scope` 互斥；它绝不会创建只有名字的项目。

在 3.8 服务器上，两个页面写入工具还接受顶层 `cwd`，即 `memory_handoff_begin` 使用的同一套 checkout 查找。它只在调用没有指名目的地时生效：位于已向服务器注册的 checkout 之内的目录，会把这次写入送往那个项目而不是活跃项目。匹配到的项目按指名项目一样做授权，所以对它没有写访问权限的调用者会被拒绝，也不会回退到另一个项目。若该目录匹配到不同的项目作用域，调用会在写入之前失败。若它什么都没匹配到（例如没有存储 `repo_path` 的远程 checkout），`memory_write_page` 走它常规的活跃项目解析，而 `memory_write_pages_batch` 会拒绝并不写入任何东西：批量导入绝不落在可能已过时的活跃项目里。既没有目的地也没有 `cwd` 的批次照旧被拒绝。显式目的地永远优先于 `cwd`。

`cwd` 只捕获没有指名项目的写入。按路由规则的要求，静态 MCP 客户端仍然在每个带项目作用域的调用上传递 `workspace` 与 `project`；较旧的服务器会忽略未知的 `cwd` 并写入其活跃项目。

批量导入者可以用 `memory_write_pages_batch` 向一个既有目的地写入 1-100 个页面版本。每一条目都必须恰好设置 `create_only` 或 `expected_page_id` 之一。服务器拒绝重复路径、超过 1 MiB 的正文，或一次调用里正文总量超过 8 MiB。准入与持久化是原子的：任何被拒条目或过期前置条件都不会写入任何东西。过期条目返回 `reason: "precondition_failed"`、其从零起算的 `index`、路径与当前页面 id。成功的响应返回有序的 `pages`，含对应路径与新页面 id，外加为整批生成的一个 git 检查点（checkpoint）。

规划多目的地导入之前，先对每个映射好的目的地调用一次 `memory_resolve_write_target`。它要求 `workspace` 加恰好一个既有的 `project` 或 `project_id`，在不回退、不创建、不提升任何东西的前提下检查写授权，并返回规范的 workspace/project 名称与稳定项目 id。在第一批之前解析完整映射，这样无效或未授权的目的地就不会让本有效的更早目的地留下导入到一半的状态。

## 读取有变更的页面

这些 JSON 端点要求 `serve --enable-api`（或 `--enable-web`，它继续隐含 API）以及同一把机器密钥。它们是只读的；记忆写入仍然是 MCP 调用。

```http
GET /api/v1/workspaces/demo/projects/app/recent?updated_since=2026-09-01T00%3A00%3A00Z&limit=100
```

增量 `recent` 返回 `{pages, next_cursor}`，含更新时刻严格晚于 `updated_since` 的页面，按更新时刻与路径排序。带着返回的对客户端不透明的 `cursor`（游标）重复请求，直到 `next_cursor` 为 `null`。游标保留截止点与作用域；每个请求都复查授权。数组形式的响应意味着服务器缺乏增量支持。不带任一增量参数的请求保留遗留的数组响应。

增量路径不做缓存，并略去已过期与被取代（superseded）的页面。它在多次调用之间既没有删除馈送也没有快照。删除要另行对账（reconcile），本地缓存要自行考虑并发更新。端点细节与错误见[前端集成](/frontend-api/)。

### 读取源文件链接

```http
GET /api/v1/source-files?workspace=demo&project=app
```

对 `workspace/project` 中 frontmatter 声明了 `source_files` 的每个未过期最新页面，返回 JSON 数组 `{path, title, tier, kind, source_files: [{path, commit}]}`。`workspace` 与 `project` 都必需（不创建、作用域缺失或只给一半时失败即关闭、按调用者的读取授权过滤）。`ai-memory lint` 与 `ai-memory check-diff` 之类的客户端工具会把返回的路径与提交对照本地 git checkout，而不授予服务器访问仓库文件的权限。

用 `ai-memory check-diff --base main...HEAD` 找出自分支从 `main` 分叉以来与变更相关联的记忆页面。`main..HEAD` 这样的两点区间则直接比较两个端点树。

## 从代码管理生命周期

删除、恢复与清除记忆经过两个面。页面删除是一个 MCP 工具。恢复与清除是 admin HTTP 路由。一旦部署有了 DB 用户或可信代理身份，每条 `/admin/*` 路由就都仅限 root（见[多用户归因](/users/)）；在此之前，它们接受服务器认证放行的任何调用者。

| 操作 | 调用 | 说明 |
|---|---|---|
| 删除一页（没有单独的归档） | MCP `memory_delete_page`，传 `path`（外加 `workspace` 与 `project`） | 先把 wiki 检查点（checkpoint）进 git，然后移除文件与该页面的每个已索引版本。返回 `{path, deleted, pre_checkpoint, checkpoint}`。幂等。 |
| 恢复一页被删除或被覆盖的页面 | `POST /admin/restore-page`，传 `{workspace, project, path, rev}` 或 `{workspace, project, path, page_id}` | `rev` 是任何仍然持有该页面的 git 修订：删除的 `pre_checkpoint`，或当 `pre_checkpoint` 因树本来就干净而为 `null` 时的 `<checkpoint>~1`。`page_id` 选定属于该确切 project/path 的某个被保留的 SQLite 版本，包括由 `merge-project` 保留的源历史。两个来源必须恰好提供一个。把该版本写回为最新页面并重新索引。 |
| 找一个修订 | `GET /admin/checkpoints?limit=N` | 最近的检查点（至多 100 个），带 `oid` 与 `summary`。删除的 summary 是 `memory_delete_page: <path>`。 |
| 清除一个会话 | `POST /admin/purge-session`，传 `{workspace, project, session_id, confirm}` | 不可逆。可选 `dry_run` 与 `compact`。 |
| 补齐缺失的会话摘要 | `POST /admin/sessions/backfill-summaries`，传 `{ended_before_days, limit?, after?, workspace?, project?, confirm?}` | 有界的最旧优先批次；默认只是预览，`confirm: true` 才写入。`next_cursor` 可以在一个满批次之后继续；`workspace` 与 `project` 必须成对出现。 |
| 清除整个项目 | `POST /admin/purge-project`，传 `{workspace, project, confirm}` | 不可逆。可选 `dry_run`、`compact` 与 `force`（即使存在活跃的托管工作流（managed workstream）租约（lease）也照样清除）。 |
| 读取被取代的版本 | MCP `memory_query`，传 `include_superseded=true` | 较旧版本被标注 `superseded: true`。一次删除会把它们连同当前版本一起移除。 |

带 `{"confirm": true}` 的 `POST /admin/compact` 重建 FTS 索引并执行 `VACUUM`，以 200 应答字节计数。加上 `"background": true` 则得到 202 与一个运行中的作业，而无需等待 `VACUUM`；`GET /admin/compact` 随后从进程内存报告当前或上一次作业（`idle`、`running`、`succeeded`、`failed`）。两种 POST 形式共享一个槽位，整编（compaction）进行期间以 409 应答并带上运行中的作业。代理超时的情形见[部署到家庭实验室](/deploy/#回收磁盘空间)。

除非 `confirm` 为 `true`，两条清除路由都以 400 拒绝；而 `dry_run` 胜过 `confirm`：两者都设置时，请求体只预览计数。`confirm` 是必填字段，所以预览时把它作为 `false` 发送。一旦仅限 root 生效，下面的 `ROOT_TOKEN` 必须是 root bearer token；用户 API key 会被拒绝。

```bash
curl --silent --show-error --fail-with-body \
  "${AI_MEMORY_SERVER_URL%/}/admin/purge-session" \
  -H 'Content-Type: application/json' \
  -H "Authorization: Bearer ${ROOT_TOKEN}" \
  -d '{"workspace":"demo","project":"app","session_id":"<session-uuid>","confirm":false,"dry_run":true}'
```

没有任何端点会列出已删除的页面，也没有任何 MCP 工具能恢复一页。要找回一页，从删除响应或 `/admin/checkpoints` 取得修订，然后以 root 调用 `/admin/restore-page`。每次清除各删了什么、对应的 CLI 命令与跨项目副作用见[生命周期操作](/lifecycle-ops/)。

## 无钩子的桌面外壳（`external-conversation`）

没有生命周期钩子的桌面 chat 外壳（如 OpenBot）仍然可以捕获会话并准备跨外壳（cross-harness）交接，而无需给核心添加特定产品的 SQLite 读取器（`docs/companion-crates.md`）。在外壳内部把 MCP 检索与一个小型周期计时器（`systemd --user` 或 `launchd`）配对，由后者提取活跃会话的 JSON envelope 并将其管道输送给 [`ai-memory-importer`](https://github.com/akitaonrails/ai-memory/blob/main/companions/ai-memory-importer/README.md#generic-external-conversations)：

```bash
openbot-to-envelope | AI_MEMORY_AUTH_TOKEN=... \
  ai-memory-importer external-conversation --file - \
  --workspace default --apply \
  --manifest-out ~/.local/state/openbot-sync/manifest.json
```

- `--file -` 从标准输入读取至多 2 MiB（并至多 1,000 条消息，按有序的 `/hook/batch` 块投递，每块至多 256 个事件、`session-end` 最后），同时在使用 `--apply` 时仍然要求 `--manifest-out <path>`。
- 可选的 RFC 3339 `started_at`、`ended_at` 与逐消息 `occurred_at` 字段在任何网络写入之前完成校验，并作为 `occurred_at` 转发进钩子负载。
- 可选的逐消息 `author`（一行，至多 128 字节）指名写下这条消息的参与者。它像内容一样被净化，并作为 `<author>: ` 前缀存进消息文本；它是显示文本，绝不是 ai-memory 用户，也不是页面的 `author_id`。没有它的消息照旧原样导入。
- 事件的 `ingest_key` 对 `(session_id, index, role, sanitized_content)` 做哈希，不含 `occurred_at` 或 `ended_at`。消息的 `<author>: ` 前缀是这份被哈希内容的一部分，所以对既有消息添加、更改或移除作者会给它一个新键，计时器再次导入时会把它重新存一遍。导入器发送 `ingest_retain=1`，因此服务器会在被导入会话的生命周期内保留每个事件的键，而不是按常规 30 天键 TTL 清扫掉它。计时器可以无限次重放完整 envelope：未变化的回合保持去重，只有真正新出现的回合才被写入。由此次变更之前构建的导入器写入的键，会在当前导入器首次重新导入时就地升级为保留，因此升级不会让转录文本重复。
- 在这些前缀键被保留期间，新消息会触发 `ReEnd`，它会刷新会话摘要并取代先前无人认领的自动交接（handoff）。导入不该留下开放交接接力棒（baton）的历史归档时，传 `--no-handoff`（`auto_handoff=0`）。
- 在启用了 LLM 整编（consolidation）的会话上，每次 `ReEnd` 都会把整个会话的整编重新排队，因此重复导入一条不断增长的对话的计时器，每一次运行都要支付一次整编代价。在计时器上传 `--no-consolidate`（`consolidate=0`）来只捕获内容而不整编，然后不带该旗标跑一次，以整编最终转录文本。
