---
title: "OKF 一致性（2.0）"
description: "你的记忆可移植到 ai-memory 之外：`export-okf` 产出的项目包可交给运行其他 OKF 工具或不用任何工具的队友，作为带标准元数据的普通 markdown 读取；自 2.0 起，wiki 原生就是一个合规的 OKF v0.3 包。"
source: "https://github.com/akitaonrails/ai-memory/blob/main/docs/okf.md"
---


## 这能给你带来什么

你的记忆可以移植到 ai-memory 之外。把一个项目包交给一个运行*不同的* OKF 工具、或者根本不用工具的队友，他们就能把你的决策、gotcha 与流程当作带有标准元数据的普通 markdown 来读：

```bash
ai-memory export-okf --project myproject -o myproject-bundle.tar.gz
```

接收方解开的是一个 `.md` 文件目录，其中每个页面都用 Google 的 Open Knowledge Format 标准化过的词汇声明自己的 `type`、出处（`generated`、`sources`）与新鲜度（`stale_after`）。这些文件可被 grep、可在 Obsidian 中打开，也可导入任何认识 OKF 的东西。没有任何东西被锁死：导出的就是 ai-memory 存储记忆所用的那些文件的一份经校验的副本。

本地的 wikilink 在导出的包里变成普通的 Markdown 链接，包括那些显式点名包的 workspace 与项目的链接。带方括号或反斜杠的标签仍是合法的链接文本。对解包出来的 concept 文件重建索引会保留它们的链接目标。在嵌套页面上，指向同目录或更低目录页面的链接以 `./` 开头，其他任何情况都以 `../` 攀升，所以无论读者从 concept 的目录还是从包根解析它，指到的都是同一个页面。

以感叹号开头的页面链接，比如 `![[notes/setup|Setup]]`，在 Web UI 与导出的 Markdown 里都保持可点击。导出会转义 `!`，让 Markdown 阅读器既保留标点又跟随链接。像 `![map](map.png)` 这样的普通图片保持其图片语法。

备份与 OKF 导出下载只在整个响应到达、且其前几个字节匹配 gzip 签名之后，才替换输出。一次被中断的下载，或一个没有该签名的响应，会让上一个归档原样保留。新文件与替换的符号链接是私有的；既有普通文件保留其权限并仍要求写权限。只读文件与目录目的地会被拒绝。符号链接的目标从不被改动。

本页其余部分是设计：一致性如何被强制执行，以及既有存储如何迁移。

---

ai-memory 的 wiki 自 2.0 起原生就是一个 **Open Knowledge Format** 包（bundle）：消费者从磁盘读到的每个页面，都是一个合规的 OKF concept 文件，而一个项目的 wiki 目录就是一个合规的包。「原生」意味着 wiki 文件*就是* OKF 文件，所以没有哪个导出步骤会分叉事实真相（`export --okf` / `import --okf` 这一对仍然存在，用于在工具之间搬移包）。

## 目标：OKF v0.3

规格：`open-knowledge-format/open-knowledge-format` 的 `SPEC.md`（OKF v0.3，2026-11-18；从 `GoogleCloudPlatform/knowledge-catalog` 的 `okf/SPEC.md` 毕业）。一致性与校验所覆盖内容的摘要：

- 每个 concept `.md` 文件：可解析的 YAML 1.2 mapping frontmatter，带非空的 **`type`**（§3.2，§4.1）；
- 不带 `type` 的非 concept `.md` 文件（`README.md`、`AGENTS.md`、`CONTRIBUTING.md`、`SKILL.md`，以及没有 frontmatter 的 `log.md` / `log-YYYY-MM.md` 台账）不会造成假的一致性失败（§3.2，§9，§11.1）；
- 包根的 `index.md` 声明 **`okf_version: "0.3"`**（校验同时接受 `"0.2"` 与 `"0.3"`），并且每当 `index.md` 被重新生成或导出时都**保留**既有的 `title`、`description`、`license` 与 `x-*` 扩展字段（§8.1，§13.3）；
- 保留名 `index.md` / `log.md` 在存在时遵循 §8 与 §9（子目录的 `index.md` 与 `log.md` 不带 frontmatter）；
- actor 字段（`generated.by`、`verified[].by`、`sources[].author`）支持 `human:<id>`、`team:<id>`、`process:<id>`、`<scheme>:<id>` 与 `<producer>/<version>`（§7，§13.2）；
- 动态信任层级（`unverified`、`machine-confirmed`、`human-reviewed`）只对**当前**的验证事件求值（`verified.at >= generated.at`），且只有个人的 `human:<id>` 验证者能授予 `human-reviewed`（`team:`、`process:` 与 `<producer>/<version>` 至多授予 `machine-confirmed`，§5.3，§7，§13.1）；
- 时间戳既接受带显式 UTC 偏移的 RFC 3339 `date-time`，也接受裸 `YYYY-MM-DD` 日期（UTC 当日起始 `00:00:00Z`，§5，§13.2），同时拒绝无偏移的 date-time；
- 链接与 §6.2 路径字段（`superseded_by`、`resource`、`sources[].resource`、`computation`、`executor.resource`、`attester.resource`）把 `/` 前缀路径从包根解析，把无前缀路径从 concept 自己的目录解析，`"0.2"` 包按 §12.1 从包根兜底，并严格拒绝越过包根的 `..` 逃逸；
- 消费者 MUST 容忍未知键（包括 `x-*` 扩展），所以 ai-memory 的全部扩展字段都保持规格安全（§4.1，§13.3）。

## 字段映射

普通 Markdown 链接使用 URL 路径编码：`notes/my%20note.md` 指向 `notes/my note.md`。导入与 Web UI 在解析之前先把这个路径解码一次，而且两者以同样的方式解析。以 `./` 或 `../` 开头的路径从链接所在页面的目录读取。嵌套页面上诸如 `b.md` 或 `concepts/b.md` 的裸路径，当包根存在该页面时指名包根页面，否则当链接页目录里存在时指名链接页目录中的那个页面，再否则指名包根页面（#2839）。对于像 `[setup](guide#setup)` 这样没有扩展名的链接，当匹配的 `guide.md` 页面存在时，Web UI 会打开它。带尾斜杠的 `guide/` 仍然打开目录。文件名里的字面百分号序列在 Markdown URL 里写作 `%25`，而 `[[wikilinks]]` 继续指名字面页面路径。导出的 wikilink 目标也把 `&` 编码为 `%26`，这样诸如 `notes/a&copy;.md` 的文件名在 Markdown 阅读器解释字符引用时仍保持字面拼写。

| OKF 键 | ai-memory 来源 |
|---|---|
| `type`（必需） | 由页面族（path family）+ 既有 frontmatter 推导：`sessions/` → `Session Summary`，`_rules/` → `Rule`，`gotchas/` → `Gotcha`，`decisions/` → `Decision`，`procedures/` → `Procedure`，`concepts/` → `Concept`，`notes/` → `Note`，`runbooks/` → `Runbook`，`_slots/` → `Invariant`/`State`（来自 `slot_kind`），`_lint/` → `Lint Report`，`_pending/` → `Pending Note`；`kind:` frontmatter（`fact`/`note`/`procedure`/`decision`）在存在时胜过路径默认值 |
| `title` | `conform_frontmatter` 在通用写入路径上不写它；只有显式的 `title:` frontmatter 值在那里幸存。`export-okf` 在导出时用 `derive_title`（H1 标题，否则路径词干）回填缺失/空的 `title`；磁盘上的 wiki 文件永不被触碰 |
| `description` | `conform_frontmatter` 在写入时从 `summary` 填充它（当存在时）。`export-okf` 在 `summary` 缺席时额外回退到 `abstract`，但只发生在导出的副本里，所以写入时两者皆无的页面在被导出之前仍没有 `description` |
| `tags` | 已经写入 |
| `generated.by` | actor 约定（§7）：零 LLM 整编器与系统写入者用 `process:ai-memory/<version>`；LLM 写的页面用 `<provider>/<model>`（例如 `openai-compat/qwen3:32b`）；经监视器归属的 wiki 编辑用 `human:<user>`；导入/手改 concept 上的 `team:<id>` 与其他 `<scheme>:<id>` actor 原样保留 |
| `generated.at` | 页面版本的 `updated_at`（导入的 concept 上保留合法的 RFC 3339 或裸 `YYYY-MM-DD` 时间戳） |
| `verified` | 可选的 `{ by, at }` 或 `[{ by, at }, ...]` 验证事件（§5.2）；`okf::derive_trust_tier` 只统计当前事件（`verified.at >= generated.at`），并且只把 `human-reviewed` 授予 `human:<id>`（`team:`、`process:` 与 `<producer>/<version>` 封顶在 `machine-confirmed`，§5.3） |
| `sources` | 会话出处：已经盖上 `session_id`/`agent` 戳的页面得到 `[{resource: "ai-memory://session/<uuid>", author: "process:<agent>"}]`，即 `process:<id>` actor 形式（§7），因为逐外壳的语义版本无法被可靠推导 |
| `stale_after` | 既有的 `expires_at`（TTL），当存在时：RFC 3339 值逐字保留，或裸 `YYYY-MM-DD` 的 `expires_at` 渲染为该日在 UTC 的结束时刻（`2026-10-01T23:59:59.999999Z`），让 TTL 清扫与 OKF 消费者取得一致（因为 OKF v0.3 §5 把裸 `YYYY-MM-DD` 时间戳读作 `00:00:00Z` 当日起始）；独立/导入的裸日期 `stale_after` 值合法并逐字保留 |
| `status` | TTL 过期或已退役时为 `deprecated`；否则省略（规格默认 `stable`） |
| `superseded_by` | 可选的 §5.4 / §6.2 相对路径（`/` 前缀从包根起，或相对 concept 目录），为 `deprecated` 页面指名替代 concept；针对 `..` 逃逸出包根做校验 |

扩展字段逐字保留（未知键即合规）：`tier`、`kind`、`slot_kind`、`entities`、`pinned`、`consolidated`、`session_id`、`agent`、`summary`、`expires_at`、`source_files`。`source_files`（`[{path, commit}]`，页面所描述的仓库文件）刻意是一个独立的键：OKF 的 `sources` 放的是页面的会话出处，两者从不共享条目。

## 包边界（bundle boundary）

一个**项目作用域目录 = 一个包**：可移植的知识单元是一个项目。每个项目目录都会得到一个生成的 `index.md`（frontmatter 为 `okf_version: "0.3"`，外加按 §8.1 从既有根 `index.md` 保留的任何 `title`、`description`、`license` 与 `x-*` 键；正文 = 目录清单）。导出的 index 只链接到归档中至少含一个文件的目录，包括子目录里的文件。既有的 `_meta.md` 作用域 manifest 不变：它是 ai-memory 的身份记录，而 `index.md` 是面向 OKF 的描述。`log.md` 不被采纳：git 就是日志。

当把 v0.2 或无版本号的包导出为 v0.3 时，`export-okf` 会给那些经旧版包根兜底才到达归档文件的路径字段加上前导 `/`。既有的目录相对目标保持优先，磁盘上的 wiki 保持不变。

OKF v0.3 §3.1 在每一层保留 `index.md` 与 `log.md`。如果一个 concept 页面（带 `type` frontmatter 的页面）在任意深度占据了这两个名字之一，导出会拒绝并报出该页面的路径，而不是静默丢弃它；重命名该页面后重新导出。保留名上的无 frontmatter 文件是裸捕获（raw capture），不是 concept，会被跳过；不带 `type` 的非 concept 仓库文档（`README.md`、`AGENTS.md`、`CONTRIBUTING.md`、`SKILL.md`，§3.2）原样入包且不产生假的一致性错误，点前缀条目被忽略（§3.2）。

OKF 路径区分大小写（§6），且只有以 `.md` 结尾的名字才是 concept（§3.2）。ai-memory 接受 `notes/UPPER.MD` 这样的页面路径，所以导出会拒绝扩展名是 `.MD`、`.Md` 或 `.mD` 的页面并点名它，而不是返回一个缺了它的包。把页面重命名为以 `.md` 结尾，再导出一次。

导出排除项目的根 `_pending/` 提案暂存目录。位于某个 concept 族之下的同名目录，比如 `notes/_pending/`，装的是普通 concept 页面，会被包含进来。

钩子*确实*会在项目根写入一份裸的按月事件台账（`log-YYYY-MM.md`：`## [ts] event | title` 行，无 frontmatter）。它是捕获，不是 concept 文件，所以导出会像丢弃 `log.md` 一样丢弃它，一致性门也永远不会看到它（#748）。该排除是内容门控的，与迁移扫描的排除方式相同（#669）：一个恰好名为 `log-2026-09.md` 的普通页面仍然会进包，也仍然必须声明 `type`。

## 强制执行：一个收口点

每次页面写入都汇入 `ops::upsert_page_in_tx`。一个确定性的 `okf::conform_frontmatter(path, frontmatter, meta)` 规整化在那里对每个新版本运行：按上面的映射填充 `type` / `generated` / `sources` / `stale_after`，不动任何已经存在的字段，不发明任何推导不出来的东西。确定性很重要：同内容幂等检查对 frontmatter 做哈希，所以对同一输入规整两次必须产出逐字节相同的结果。

## 既有存储的迁移

顺序固定；每一步门控下一步：

1. **主动备份，永远第一位。** 迁移把整个数据目录（wiki、SQLite DB、manifests）压缩到 `~/ai-memory-backup-pre-2.0-<date>.tar.gz`（在数据目录之外），对它 fsync，校验归档可列出且大小合理，并且**在备份无法写入或无法校验时中止**。归档路径记录在 wiki meta manifest 里。
2. **就地改写 frontmatter。** 同一页面 id、同一版本行，正文不动，`updated_at` 不动：没有版本爆炸，没有嵌入失效，也没有 `updated_at` 的一窝蜂改写。先做一次迁移前检查点提交，然后在 wiki 上做一次 git 提交（"okf-migration"）。之后再重建索引。
3. **生成标记（generation marker）**：迁移以一个 `WikiMigration` 的形式交付（记录在 `wiki_migrations` 表里），且运行器现在拒绝打开一个其表里记录了本二进制不认识的迁移的 wiki（`NewerWikiFormat`）。这是与 DB schema 超前规则互为镜像的降级守卫。`_meta.md` 作用域 manifest 只得到它们的 `type`；它们是身份记录，不是 concept 页面。
4. **幂等**：重跑一次迁移零个页面。
5. **主页提示**，直到归档被删除：路径、大小、日期，外加「一切看起来都对 → 删除归档」与「缺了东西 → 恢复步骤」（链接 `MIGRATION-2.0.md`）。

回滚：停掉服务器并运行 `ai-memory restore --from <archive> --pre-migration-package --force`（简单粗暴，不需要懂 git；提取 `wiki/`、`db/memory.sqlite`、`db/memory.sqlite-wal` 与 `config.toml`，同时跳过完整数据目录快照里的非数据条目），或者恢复迁移前的 git 检查点 + `reindex`（外科手术式）。

### 对已迁移存储的修复

存储迁移之后发现的一致性 bug 由一次幂等的启动环节修复，而不是靠新的 `WikiMigration`：注册一个迁移名会让每个更旧的二进制拒绝这个 wiki（`NewerWikiFormat`），而一个补丁级修复不应强迫的正是格式代际的跨越。该环节遵循迁移的无扰动规则（行原地不动、同一版本、`updated_at` 与 `generated.at` 不动、正文不动、一次 git 提交），存储一旦干净，它就是无操作。`conform_frontmatter` 应用同样的修复，所以受影响页面的任何后续改写（一次恢复、一次手改、一次 `reindex`）也会把它治好。

- **仅日期的 `stale_after`。** 修复之前的构建把裸的 `expires_at` 日期逐字复制进 `stale_after`。`serve` 会把等于其仅日期 `expires_at` 的 `stale_after` 改写为 TTL 所指的时刻（`2026-10-01` → `2026-10-01T23:59:59.999999Z`）；一个与 `expires_at` 不同的 `stale_after` 不是 ai-memory 推导出来的，保持原样。

## 对账删除安全网（选择启用，#929）

监视器的 300 秒对账环节默认只重建 create/modify 事件的索引：一个文件从磁盘上消失的页面会一直留在索引里，直到 `ai-memory delete-page` 显式移除它。`[maintenance] reconcile_tombstones_deleted_pages`（默认 `false`）选择加入一个填补这一空隙的后台安全网，它的设计即使在向后台循环引入一次自动变更时也要保证安全：

- 页面文件必须在**连续两次**对账环节中被观察到缺失（不是一次），并且在行动之前立即针对活动文件系统重新核实。
- 只有遍历（walk）本来就可能返回的页面才有资格。不带小写 `.md` 扩展名的文件与名为 `.ai-memory-tmp.*` 的临时文件不计入缺失页面阈值。遍历还排除 `bootstrap.md`、`_meta.md` 与 `_pending/` sidecar。一个遍历命中 `NotFound` 的项目（一个消失的子目录、一个整个项目目录在半途消失）在该环节不贡献任何「缺失」证据。`sessions/*.md` 页面也被排除，但出于无关的原因：同 workspace 的一次 `move-session` 重新安家，可能在新作用域留下一个正确的 DB 行却没有文件（这是 `move-session` 文件搬移里一个独立的、先已存在的 bug，作为后续事项跟踪，此处不修复）。本机制只面向 OKF 导入的内容页面。
- 一个熔断器在以下情形拒绝作用于整个作用域：当一次环节里其候选页面中超过 `max(3, 50%)` 看起来缺失，或者当一次非部分的（non-partial）遍历在一个有候选的作用域里什么都没找到。后者捕捉的是「目录存在但回来是空的」这一挂载失败签名，用于那些小到永远不会触发百分比计算的作用域。这两种形态都远更可能是遍历/挂载问题（一个未挂载的卷、遍历中途的一次 git checkout），而不是真正的批量删除，并以 `warn` 记录。
- 行动本身是一次软墓碑（tombstone）（`is_latest = 0` + `superseded_at`），与衰减驱逐已经在用的行形状相同，并由衰减驱逐所用的同一个按龄墓碑硬删除清扫拾取（`hard_delete_after_days`，与层级/置顶无关）；它不豁免于该清扫。精确的保证是：**只要其链上还没有后继，对账墓碑自己绝不被销毁；如果文件回来了，新版本会重新链接到被墓碑化的那条链，而不是另起炉灶，所以没有任何东西被孤立出来供 180 天清扫去销毁**。具体而言，在被墓碑化路径上的一次新写入（`upsert_page_in_tx`）经 `supersedes` 取代被墓碑化的行并清除其 `superseded_at`，把它变成一个普通的、受保护的取代链成员。这正是已经把正常编辑历史挡在该清扫之外的那个机制。它也从不派发 BLOCKING 准入门（没有任何东西能拒绝它，因为这是对一个已经消失的文件作出反应的后台安全网，不是用户发起的删除），也从不触碰文件系统（没有东西可写；文件已经没了）；它*确实*会在成功后即发即忘地派发任何非阻塞的观察者/镜像 webhook，于是镜像得知墓碑的存在，而不是静默分叉。`restore-page` 与页面的版本历史保持完好。
- 标志关闭时（默认值），行为与该功能存在之前逐字节一致：不记录任何新东西，对账也从不变更存储。

## 测试（每一项都带一个在构建损坏时必须失败的对照）

- 往返：页面 → 磁盘上的 OKF 文件 → 解析回来完全一致。
- 一致性：迁移后的存储中每个文件都有可解析的 frontmatter + 非空 `type`；包根携带 `okf_version`。
- 无扰动：页面 id、版本行与 `updated_at` 在迁移前后逐字节一致（对照：一个会取代页面的迁移必须失败）。
- 幂等：第二次运行迁移零个页面。
- 备份门：归档环节损坏 → 迁移拒绝运行。
- 主页提示渲染记录下来的归档路径，并在文件消失后清除。
- 外来的 OKF v0.2 与 v0.3 包导入进一个项目；`export-okf` 产出一个严格阅读器接受的 OKF v0.3 包（`okf_version: "0.3"`，保留根 `index.md` 的 `title`、`description`、`license` 与 `x-*` 元数据）（一个不合规的页面或一个逃逸的路径字段会让导出失败）。单元与集成测试还覆盖 `team:<id>` actor 校验、动态 `derive_trust_tier` 的当前性（`verified.at >= generated.at` 对照过时的验证）、裸 `YYYY-MM-DD` 日期，以及带 §12.1 v0.2 包根兜底的 `superseded_by` / §6.2 目录相对路径解析。导入刻意没有专用命令：格式是原生的，把一个包的 concept 文件解进项目的 wiki 目录并让监视器（或 `reindex`）摄取它们，*就是*导入路径。覆盖一个已导入的 concept 文件，会像全新文件一样获得其新版本的嵌入，不需要手动 `ai-memory embed`。删除一个则默认不会把它从索引移除：监视器只对 create/modify 事件做对账，所以被删除的 concept 文件需要显式的 `ai-memory delete-page`，除非启用了上文那个选择启用的安全网（#929）。
- 检索回归：重跑 LongMemEval 基线；没有实质性下降。
