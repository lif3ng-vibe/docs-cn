---
title: "ai-memory 使用食谱（cookbook）"
description: "任务导向的速查表：「我想做 X」→ 怎么做——覆盖把 ai-memory 用作工具记忆、项目规则、代码漂移检查、跨项目画像、知识库导入、保留与整编调控、多账号与无人监督运行，以及排障清单。"
source: "https://github.com/akitaonrails/ai-memory/blob/main/docs/cookbook.md"
---


任务导向的速查表：「我想做 X」→ 怎么做。完整参考见 [`ARCHITECTURE.md`](/architecture/)；安装见 [`install.md`](/install/)（含 [macOS 菜单栏应用](/install/#macos-菜单栏应用)）；工具路由表见 [`usage.md`](/usage/)。

## 一段话说清 ai-memory 是什么

ai-memory 给你的 AI 编码智能体长期、跨会话的记忆。它以一个服务器的形式运行；你的智能体经 MCP（`memory_query`、`memory_write_page` 等工具）与那些自动捕获你所做之事的生命周期钩子与它对话。记忆是一个 **git 里的 markdown wiki**（事实来源，可手工编辑）外加一个派生的 SQLite 索引用于搜索。一切都**按项目划定作用域** `(workspace, project)`，从标记文件/home 路由解析，默认则按规范化的仓库路径（先 `upstream` 后 `origin`；没有有效远端时只用目录基名）。它完全不用 LLM 也能工作（捕获 + 全文搜索 + 基于规则的摘要）；加一个提供方（provider）即可启用整编与自动改进。

## 食谱：把 ai-memory 用作你工具的记忆

调用既有的 MCP 工具来保存页面、查询知识，并在两次执行之间传递交接（handoff）。原生钩子是可选的。[程序化记忆指南](/programmatic-memory/)含完整的 HTTP 请求、作用域规则与机器认证。如果你的工具本身还承载一个外壳（harness），请遵循[外部生命周期契约](/external-lifecycle/)。

## 日常任务（经你的智能体、走 MCP）

多数时候你只是跟智能体说话；它会调对工具。常见的有：

| 你想要 | 对你的智能体说 | 它用的工具 |
|---|---|---|
| 回忆之前的工作 | 「我们讨论过 X 吗？」/「关于 Y 我们定了什么？」 | `memory_query` |
| 离开一阵后补进度 | 「我们上次进行到哪了？」/「给我补个进度」 | 交接（handoff）块 / `memory_explore` |
| 记住一个持久事实 | 「记住我们这里总是用 pnpm」 | `memory_write_page` |
| 记到某天为止 | 「记到迁移上线为止」 | `memory_write_page` + `expires_at` |
| 对*每个*项目都成立的长期规则 | 「永远：不要强推」 | `memory_write_page` 带 `scope: "global"` |
| 完整读某一页已存页面 | 「读 `_rules/deploy` 那页」 | `memory_read_page` |
| 为下一个会话保存上下文 | 「收尾吧——把上下文存下来」 | `memory_handoff_begin` |
| 看项目统计 | 「我们有多少记忆了？」 | `memory_status` / `memory_briefing` |

你很少手工写页面：生命周期钩子自动捕获提示词与工具调用，（有 LLM 时）整编（consolidation）把它们编成页面。

## 食谱：让项目守住一条必须遵守的规则

> 「记住：碰支付代码之前，先读 PCI 笔记。」

你的智能体调用 `memory_write_page`，它落成一条持久 wiki 页面（是规则时路由到 `_rules/` 之下）。下一个会话，`memory_query` 会把它浮上来；如果项目的 `.ai-memory.toml` 选择启用启动简报（on-start brief），规则会自动前置到智能体上下文里：先给每条规则的节选，预算允许时给全文，其余交给 `memory_read_page`。把规则置顶（pin），让它排在其余规则之前完整展示。要让它对你**所有**项目生效，请把它说成一条长期偏好。它会进入你的跨项目画像（profile，见下一个食谱），或经 `scope: "global"` 进入共享的 `_global` 作用域。在多用户服务器上，写全局规则需要 root 或 `_global` 上的 `write` 授权。从另一个项目的页面里，用 `[[_global:path]]` 链接那条长期页面——它总是指默认工作区里保留的 `_global` 项目。同级项目用 `[[project:path]]`；另一个工作区用 `[[workspace/project:path]]`。裸 `[[name]]` 留在当前项目之内。
## 食谱：别让智能体重复你否决过的做法

> 「不，这条集成测试里不要 mock 数据库。上个月一个 mock 掩盖了一次损坏的迁移；用共享的测试 Postgres。」

配置了 LLM 提供方之后，这类事不必特意要求记住。会话完成之后，自动改进（auto-improvement）评审器会拾起一条带理由的纠正，无论你用什么语言写。它会提案一个 `_rules/` 页面，或给该主题已有页面打补丁，写明要避免什么、为什么、该改做什么，并引用你的原话作为证据。提案走你 `[auto_improve]` 的审批策略。一句普通的「不」或一次性的改名不会变成规则。细节与限制见 [`auto-improvement-loop.md`](/auto-improvement-loop/#用户纠正)。规则就位之后智能体仍重复错误的话，就把规则变成一个钩子或一个测试。

## 食谱：发现某页对应的代码已经变了

> 「记住这条部署坑点（gotcha）；它是关于 `bin/deploy.sh` 的。」

你的智能体可以给 `memory_write_page` 传 `source_files`：该页面所描述的仓库文件，各带它核对时所在的提交（`[{"path": "bin/deploy.sh", "commit": "3f2a9c1"}]`，最多 16 个）。开 PR 之前或重构之后，从你本地的 Git 检出跑这些命令。服务器必须经 `serve --enable-api` 或 `serve --enable-web` 暴露[源文件 API](/programmatic-memory/)。CLI 在本地核对 Git 历史，所以服务器可以跑在远端。

```bash
ai-memory check-diff --base origin/main...HEAD
ai-memory lint
```

`check-diff` 列出链接到自你的分支从 `origin/main` 分叉以来有变更文件的页面。`_rules/`、`decisions/`、`gotchas/` 里的命中排在最前。链接文件缺失或相对其记录提交已变更时，`lint` 报告 `code_stale`。

想从检出手工核对一次，就换成该页面记录的提交与源文件路径。

```bash
git --literal-pathspecs diff --quiet 3f2a9c1 -- bin/deploy.sh
```

链接文件变更之后，更新页面（连同它的提交），或带 `signal: "stale"` 记一条 `memory_feedback`，理由写类似 `source-changed: bin/deploy.sh since 3f2a9c1`。被标记的页面排名下降，并在 `memory_lint` 的 `feedback_flagged`（或 `code_stale`）之下出现；带着新提交重写页面即可同时清除两者。

## 食谱：不必在每个新项目里重新解释你的习惯

> 「在我所有项目里：用 pnpm，集成测试放 tests/suite。」

你的智能体把每一条写进跨项目画像（profile），即 `memory_write_page` 带 `scope: "profile"`。从那时起，每个项目、每个外壳（harness）都在会话开始时得到一小节「你惯常的选择」，而只要仓库的规则文件与你自己都不吭声，智能体就套用这些选择。全新仓库会拿到整套基线，外加一个指向 `ai-memory profile apply` 的提示，用于把它写进那个仓库的规则文件。

- 你不必开口要求：你在提示词里陈述的习惯（「always…」「prefer X over Y」「from now on…」）会自己学出来——只要把它们作为一条通用规则说出，或跨 `[profile] min_projects`（默认 `2`）个项目与 `[profile] min_sessions`（默认 `2`）个不同会话或精选来源重复。`ai-memory profile review` 显示学到了什么、来自哪些话、还有什么在等另一个会话或项目。
- 看它装了什么：`ai-memory profile list`；丢弃一条：`ai-memory profile forget tools/pnpm.md`（在你再次说出之前保持丢弃）。用 `config.toml` 里的 `[profile] do_not_record = [...]` 或每作用域的 `profile/_do_not_record.md` 永久封禁某话题，跨各次采收（harvest）生效。
- 让某个客户项目不掺和：在那个仓库的 `.ai-memory.toml` 里设 `[profile] contribute = false`；不让摘要进某个项目：`consume = false`。
- 用 `memory_write_page` 上的 `applies_to: ["rust"]`（`write-page` 上是 `--applies-to rust`）把条目限定到某个技术栈，或标 `enforced_by` 把它挡在摘要之外。
- 单用户默认开启（所有工作区共用一份画像）。共享服务器上默认关闭，直到运维设 `[profile] enabled = true`，此后每人得到一份私有画像。

详情：[`cross-project-profile.md`](/cross-project-profile/)。

## 食谱：让项目在实现前先读指定的文档

按文档所在位置分两种方式：

1. **它已经是 wiki 页面**（你存过，或按下文所述导入过）：告诉智能体「实现前先读 `norms/gdpr-retention` 那页」，它会带该路径调 `memory_read_page`，基于全文工作。
2. **它是外部文件**（磁盘上的规范/规格）：先把它存成页面（「把这份规格记成 `norms/gdpr-retention`」，粘贴或指给它），再按 (1) 引用。大块引用最好按文档一页拆开，这样检索可以只拉相关的那份。

## 食谱：导入既有知识库（如 OKF 规范/法规/规格）

ai-memory 的 wiki **就是** OKF（Obsidian 兼容的 markdown + frontmatter）。要把既有的一批文档纳入为项目记忆：

- **少量文档**：逐份经你的智能体（`memory_write_page`）或 CLI（`ai-memory write-page`）存成持久页面，一文档一页，放在 `norms/…` 这类稳定前缀之下。之后任何项目都能在实现前读特定的一份（见上面的食谱）。
- **整个 OKF/Obsidian vault、本地文档、或另一工具的导出**：用伴随（companion）导入器（见 [`companion-crates.md`](/companion-crates/)）。它把 OMC wiki、外部对话 JSON、`agentmemory` vault 与导出、`claude-mem` SQLite 数据库、以及单个本地文档（`document`：PDF、DOCX、PPTX、XLSX、Markdown、VTT/SRT）摄取进存储。`ai-memory export-okf` 是逆操作（把你的 wiki 导出为 OKF v0.3 包），可以用来查看你的文档在磁盘上应有的确切形态。
- wiki 位于 `<data_dir>/wiki/<workspace>/<project>/…`，是 git 里的普通 markdown，所以你也可以直接把文件放进去，让文件监视器 + 重建索引把它们收进来。保持在清晰的前缀之下并提交。

材料按正确作用域存成页面之后，任何项目都能搜索它（`memory_query`），并在对照它实现之前完整读取特定文档（`memory_read_page`）。

## 食谱：一次引导多个仓库

`ai-memory bootstrap` 从项目的 git log、README 与 docs 里播种。从多个 shell（或用 `&` 的循环）跑它即可播种多个仓库；服务器用 `bootstrap_max_concurrent`（默认 1）决定一次让多少个调 LLM。同一项目的多次运行总是互相等待，一次运行之内的分块保持串行，所以最大的仓库决定下限。

- **本地 GPU（vLLM、llama.cpp server）**：服务器会把并发请求批量合并，所以单次运行多半让它闲着。把上限调高，直到引擎开始排队（vLLM 的 `num_requests_waiting` 指标）或它的 KV cache 填满；每 GPU 4–8 是合理的起点。
- **托管 API（DeepSeek、OpenAI 等）**：每次调用受延迟约束，所以提速接近线性，直到撞上你账号的速率或并发上限。把上限设在该配额之下。
- **带回退的托管 API**：加一个 `[[llm_fallbacks]]` 条目。主提供方回答 `429` 时，它的熔断器按该提供方的 `Retry-After` 打开，其余运行转给下一个候选而不是失败。

```toml
llm_provider = "openai-compat"
llm_model = "deepseek-chat"
llm_base_url = "https://api.deepseek.com/v1"   # 密钥来自 LLM_API_KEY 环境变量
bootstrap_max_concurrent = 8

# 主提供方被限流时接住溢出。
[[llm_fallbacks]]
provider = "openai-compat"
model = "<another-model>"
base_url = "<another OpenAI-compatible endpoint>/v1"
api_key_env = "FALLBACK_API_KEY"
```
## 来自 agentmemory

数据随伴随（companion）导入器（[`ai-memory-importer`](https://github.com/akitaonrails/ai-memory/tree/main/companions/ai-memory-importer)，边界见 [`companion-crates.md`](/companion-crates/)）迁移。大部分工作是给每个外壳重新接线。按这个顺序做：

1. **趁 agentmemory 还在跑，先从它导出**。它的导出命令写一个 `ExportData` JSON 文件；它的 Obsidian 导出写一个 vault 目录。JSON 是完整路线（记忆版本、TTL、会话、摘要、经验教训、洞见）。导入器只读那个文件，从不联系 agentmemory。
2. **停掉 agentmemory 并解除接线**。删掉它的 MCP 服务器条目、它给每个外壳装的插件与技能，以及它的 `connect` 命令写进规则文件（`AGENTS.md`、`GEMINI.md`、`.cursor/rules/`、`.kiro/steering/` 等）的记忆准则块。留着不动的话，那个块会让智能体继续调用已不存在的工具，其中 `memory_consolidate` 还是 ai-memory 里同名但参数不同的工具。`ai-memory doctor` 把它能看到的所有残留一一列出，带文件、行号与修法，且不做任何改动：

   ```text
   ⚠ agentmemory configuration is still present (2 place(s)). ...
     - MCP server entry in /home/me/.cursor/mcp.json (mcpServers.agentmemory)
         fix: remove the `mcpServers.agentmemory` entry from /home/me/.cursor/mcp.json; ...
     - guideline block in /home/me/work/api/AGENTS.md (lines 5-10)
         fix: delete the agentmemory guideline block (lines 5-10) from ...
   ```

   存在文件之外的规则（比如 Warp 的）需要人工过一遍。
3. **把 ai-memory 接进每个外壳**：`ai-memory install-hooks --agent <name> --apply`、`ai-memory install-mcp --client <name> --apply` 与 `ai-memory install-skills --agent <name>`。
4. **映射项目、试跑、再导入**。agentmemory 用目录基名命名项目，所以导入器需要一个映射文件对应到 ai-memory 的 `workspace`/`project`（按基名，或两个仓库同名时按会话的精确 `cwd`）。试跑会列出每个未映射的项目与它跳过的每种记录类型，并带计数；还有未映射项时 `--apply` 拒绝运行：

   ```bash
   cargo run --manifest-path companions/ai-memory-importer/Cargo.toml -- \
     agentmemory-export --file agentmemory-export.json --mapping mapping.json
   cargo run --manifest-path companions/ai-memory-importer/Cargo.toml -- \
     agentmemory-export --file agentmemory-export.json --mapping mapping.json \
     --apply --manifest-out agentmemory-manifest.json
   ```

   页面落在映射项目的 `imported/agentmemory/` 之下。一个记忆的多个版本变成一页并带其新版本取代（supersession）历史，`forgetAfter` 变成 `expires_at`，除非传 `--replay-observations` 否则观察（observation）会被丢弃。重跑是安全的：已导入的页面会被跳过。对 vault 用 `agentmemory-vault --dir <vault> --workspace W --project P`。
5. **核验**。问你的智能体一个旧记忆能答的问题，或在每个项目里对已知标题调 `memory_query`，再跑 `ai-memory doctor` 直到它报告没有残留。

没有 ai-memory 对应物的东西（图节点与边、动作、信号、例程、哨兵、草图、检查点）会计入清单的 `dropped` 一节，不被导入。ai-memory 从导入的页面推导自己的实体图。

## 食谱：把团队 wiki 镜像进仓库（团队 wiki 同步）

想让团队的共享记忆在它所记录的代码旁边保持可评审，就用 [`ai-memory-wikisync`](https://github.com/akitaonrails/ai-memory/tree/main/companions/ai-memory-wikisync) 伴随项目（边界见 [`companion-crates.md`](/companion-crates/)）。它把服务器只读 `/api/v1` 面上显式列入白名单的页面族（page family）导出到你仓库的一个目录。默认是试跑：

```bash
ai-memory-wikisync plan   --server http://127.0.0.1:49374 \
    --workspace demo --project app --dest ./wiki \
    --include _rules --include decisions     # 列出新建/更新/未变；从不写入
ai-memory-wikisync export ...same args... --apply   # 写入；打印要跑的 git 命令
```

一切都是选择启用且失效安全的：页面族白名单必须显式（`*` 被拒绝），上次导出之后在本地改过的文件会带 diff 摘要上报，没有 `--force` 就拒绝，不伪造任何 frontmatter，工具自己也从不跑 git。`sync` 把评审过的仓库修改经 MCP 送回（每次写入都以其计划所依据的版本为条件；需要 ai-memory 3.0+），删除只在带 `--propagate-deletes` 时传播。

### 合并与 CI 之后保持同步

`install-hook` 写一个 git `post-merge` 钩子，在每次 merge 或 pull 之后跑 `sync`：默认给试跑报告，或带 `--on-merge apply` 写入。它从不存 token（钩子在运行时读 `AI_MEMORY_AUTH_TOKEN`），也从不传 `--prefer`，所以冲突仍然等人来处理：

```bash
ai-memory-wikisync install-hook --workspace demo --project app \
    --dest docs/wiki --include _rules --include decisions
ai-memory-wikisync uninstall-hook --dest docs/wiki   # 只删它自己的块
```

在 CI 里，`sync --check` 什么都不写：同步时退出 `0`，仓库与服务器不一致时 `3`，有冲突或被拒绝时 `4`。CI 检出没有同步状态，所以它直接拿仓库与服务器比较。如果贡献者或 runner 用 `core.autocrlf`，在提交第一次导出之前先配置 Git [保留 wiki 的行尾符](https://github.com/akitaonrails/ai-memory/blob/main/companions/ai-memory-wikisync/README.md#preserve-page-line-endings-in-git)。一个在 wiki 拉取请求上标记漂移的 GitHub Actions 作业：

```yaml
name: team-wiki
on:
  pull_request:
    paths: ["docs/wiki/**"]
jobs:
  wiki-drift:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: cargo install --locked --git https://github.com/akitaonrails/ai-memory ai-memory-wikisync
      - name: Compare docs/wiki with the team's ai-memory server
        env:
          AI_MEMORY_SERVER_URL: ${{ secrets.AI_MEMORY_SERVER_URL }}
          AI_MEMORY_AUTH_TOKEN: ${{ secrets.AI_MEMORY_AUTH_TOKEN }}
        run: |
          ai-memory-wikisync sync --check \
            --workspace demo --project app --dest docs/wiki \
            --include _rules --include decisions
```

服务器必须能被 runner 访问（`serve --enable-api` 加 token 保护）。想容忍漂移、只在被拒绝时失败，把命令结尾改成 `|| [ $? -eq 3 ]`。

## 食谱：控制什么被保留、老化或整编

默认情况下没什么可想：记忆沿一条平缓的单曲线衰减，升级到 2.4 不改任何分数、不驱逐任何东西。当你*确实*想调老化时，它是全部选择启用且可逆的。被压缩或合并的东西的原件留在 git 与新版本取代（supersession）链里，可用 `ai-memory restore-page` 找回。

- **永久保留某物**：置顶（pin）它。置顶页面无论层级或年龄都豁免遗忘清扫。语义页面与程序性页面也永不衰减；只有工作/情节性（episodic）记忆会老。
- **让一条笔记到期限过期**：让智能体把它记成「直到 <日期>」（一个 `expires_at`）；时间一过，遗忘清扫就删掉它，无论它被读过多少次。TTL 高于置顶。
- **调各层级的存续时长**：在项目的 `.ai-memory.toml` 里给 `[decay.half_life_days]` 设分层半衰期（比如让情节性历史留得更久、工作层草稿更短）。不设就是默认单曲线。
- **压缩而非驱逐，并去重**：`[decay] compact_cold_episodic` 保留冷页面的持久事实（路径、错误码、决策）而丢掉叙述文字；`[decay] dedup_cold_clusters` 把近似重复的冷页面折叠成一个幸存者。两者都是零 LLM、默认关闭，且是新版本取代而非删除。
- **让用过的记忆留得更久**：无需配置。你打开、搜索、或经相关页面游走抵达的页面会被自动加固，抵抗衰减。
- **按计划检查矛盾**：设 `[maintenance] lint_llm_interval_secs = 604800`，用 `lint` 提供方（`[llm.lint]` 或默认那个）每周跨所有项目跑一次 LLM 矛盾检查。之后 `memory_briefing` 报告每个项目 `_lint/report.md` 的警告数，有警告的项目在会话开始时得到一行指向报告的提示。重复标题的发现按规范化标题排序，页面路径在各组之内排序。零 LLM 的 `memory_lint` / `ai-memory lint` 运行还会标记 `ungrounded` 的已编译页面（其引用的 `page_sources` 观察全部被修剪或清除），以及 `source_files` 在 git 里漂移了的 `code_stale` 页面。
- **评审相似知识**：跑 `memory_lint`（经你的智能体或 CLI）；配置了嵌入（embedding）时，它对同主题页面对发出 `similarity_candidate` 发现，仅供参考。相似度读到的共同词汇不亚于分歧，所以把每个候选当一对待核对的配对看，而不是当成矛盾或取代指令。显式 `contradicts` 边仍是 `contradiction` 发现。嫌噪音太高就把 `contradiction_band_min` 调高（`config.toml` 或 `AI_MEMORY_CONTRADICTION_BAND_MIN`，默认 `0.4`）。在这样的存储上，这个带宽度量的更多是领域接近度而非冲突，更高的下限会剪掉同领域但不相关的配对。
- **让 LLM 在空闲时整编（「做梦」dream）**：同时配置了提供方*和*嵌入器（embedder）时，`[dream] enabled` 打开一个后台环节，在你空闲时把冷笔记簇重写成单一连贯页面，你一回来就取消。默认关闭，从不删除来源，且在它可能成为默认行为之前先由内部召回评测门控。
## 食谱：小上下文窗口上的长会话

上下文窗口 200k token 左右的本地模型，或任何长程会话，都会反复压缩。每次压缩保留一份有损摘要，而它最先丢掉的就是会话的开头：你交代的任务、它的约束、早期决策。ai-memory 有你实际敲过的提示词，智能体可以据此重新落地。

- 在 Claude Code、Codex、Factory Droid 与 OpenCode V1/V2 上，每次压缩之后钩子注入一条小的压缩后锚点（post-compaction anchor，默认约 2,000 字符），内含会话的第一条与最新提示词，已安装的指令让智能体信它而不是摘要。
- 在 Gemini CLI、Cursor、Copilot CLI、Kimi Code、Grok、Kiro、Cline、Muse 及其余外壳上，什么都不注入：路由块与交接技能让智能体在压缩之后用 `memory_read_session_observations` 读自己会话的提示词。装上托管路由（`ai-memory install-instructions`，或说「install ai-memory routing」），让每个会话都拿到这条规则。
- 凡钩子能应答提示词的地方，你都可以用 `reload context` 开头起一个提示词，拿回上一次压缩丢掉的那一段，例如 `reload context, then finish the migration`。

Codex 的 `compact_prompt` 设置替换 Codex 的整个压缩提示词，且只对本地提供方生效，所以它不能像 OpenCode 钩子那样加一行。除非你真想重写 Codex 的摘要方式，否则不要动它。各外壳细节见 [`usage.md`](/usage/#压缩后重载上下文)。

## 食谱：两个智能体／两个仓库协同

- **同一项目里跨智能体的连续性**（退出 Claude Code、在同一仓库打开 Codex）：自动。会话结束时捕获一条交接（handoff），下一会话的启动钩子把它前置。问一句「我们上次进行到哪了？」。
- **请另一个项目的智能体做事**而不在这里加载那个项目的上下文：用跨项目消息。说「给 project-b 发一个加导出端点的请求」（`memory_message_send`），在那边说「看看我的收件箱」（`memory_message_pop`）。见 [`agent-messaging.md`](/agent-messaging/)。

## 食谱：请运维来做决定

编排器（orchestrator）必须停下来等人的时候，发一条普通的跨项目消息，然后轮询一条普通的回复。subject 行是共享约定；`memory_message_send` 与 `memory_message_list` 是工具。

1. 发到运维会读的那个项目。`subject` 写 `decision: <short question>`。body 写明问题、每个选项的 `id` 与标签，以及 `reply_project: <your workspace>/<your project>`。把返回的 `message_id` 存下来。你需要那个邮箱项目的 write 权限，且它必须已经存在。
2. 运维、或一个伴随程序，用 `memory_message_send` 回到 `reply_project`。`subject` 写 `decision-reply: <message_id>`。body 带 `option: <id>`。发送回复需要你项目的 write 权限。
3. 在你的收件箱上轮询 `memory_message_list`，直到某条待处理行的 subject 正是那行 `decision-reply:`。最老的匹配就是答案。取走时把它弹出（pop），然后 `memory_message_cancel` 那个问题。

执行 `requires_root: true` 的决定之前，把回复上的 `from_owner_user` 与你被配置的 root 身份比对。它是归属标注（attribution），不是角色，在匿名与单运维服务器上为空，所以空值按非 root 处理。服务器本身不检查谁在回答。`/web` 展示邮箱，且把每条消息都留在待处理状态。

列表最老在前，默认每页 50 行、至多 200。整页都没有匹配时，把该页最后一个 `id` 作为 `after_id` 传给 `memory_message_list`，到下一页继续找。伴随程序可以在 `message_send` 观察者 webhook 上被唤醒，然后列出。webhook 带作用域与行为者（actor），编排器仍要轮询。

完整布局与限制：[`agent-messaging.md`](/agent-messaging/#操作者决策靠-subject-与-body)。

## 食谱：多个账号或外部启动器

给每个账号或提供方自己的配置家目录，并用 `--env` 传入，这样外壳、它的钩子与 MCP、以及转录导入都用这一个家目录：

```bash
ai-memory run --env CLAUDE_CONFIG_DIR="$HOME/.claude-work" claude
ai-memory run --env CODEX_HOME="$HOME/.codex-work" codex   # 目录必须已存在
```

- `--env` 与 `--env-file` 属于 `ai-memory run`，所以要放在外壳名之前。
- 用自己的环境（提供方密钥、某账号的配置目录）启动外壳的启动器或编排器，可以把它写进一个文件并传 `--env-file <path>`，每行一个 `KEY=VALUE`。值按字面处理，所以文件里用绝对路径。
- 想一次性命名账号而不是反复 `--env`，在 `config.toml` 里加一个 profile 并用 `--profile` 选中（放在外壳名之前）：

  ```toml
  [run.profiles.work.env]
  CLAUDE_CONFIG_DIR = "/home/me/.claude-work"
  ```

  然后 `ai-memory run --profile work claude`。用绝对路径：profile 值不做展开。`--env-file` 与 `--env` 仍会覆盖 profile 条目，未知名字在任何接线或启动之前就失败。外壳名之后的 `--profile` 属于外壳（OMP 与 Codex 有自己的）。
- 自动接线（auto-wire）按配置家目录各跑一次，所以第二个账号在自己首次启动时拿到钩子 + MCP。想手工给一个接线，为安装器导出该变量：`CLAUDE_CONFIG_DIR="$HOME/.claude-work" ai-memory install-hooks --agent claude-code --apply`，`install-mcp --client claude-code --apply` 同理。

见 [`managed-workstreams.md`](/managed-workstreams/)。
## 食谱：安全运行无人监督的智能体（`--yolo` + ai-jail）

`--yolo` 映射到每个外壳的危险模式旗标（Claude Code → `--dangerously-skip-permissions`，外加 `--settings` 强制 `bypassPermissions`），后者不带确认地运行每个工具调用。`ai-memory run --yolo` 在其外再加护栏，完全由真实交互终端（stdin 与 stderr 都是 TTY）门控，所以脚本、钩子与 CI 永远不会被提问：

```bash
ai-memory run --yolo claude
```

- **警告**。智能体孵化之前会要求你确认：`Enter`/`y`/`yes` 继续（默认）；`n`/`no` 在任何东西启动之前中止。
- **ai-jail 提议**。如果 [ai-jail](https://github.com/akitaonrails/ai-jail) 可用（Linux/macOS 上、装在 `PATH` 或 `~/.local/bin/ai-jail`、且其沙箱后端在场：Linux 是 `bwrap`、macOS 是 `sandbox-exec`），而你已经不在它里面，第二个问题会提议把会话在它里面重跑。不可用时（或 Windows 上）没有第二个问题，运行直接继续。ai-jail 早于 3.0.1 时，接受会在 `ai-jail --network --agent-state --env <NAME>... --` 之下重执行原始命令，只转发那些已设置的凭据/配置环境变量（服务器/钩子 URL、`CLAUDE_CONFIG_DIR`、提供方 API 密钥等）。`--network` 在沙箱化文件系统的同时保持回环 ai-memory 服务器可达。拒绝则本次运行不加沙箱（你的选择，已警告过）。
- **选择沙箱拿到什么**。接受提议之后，一份清单列出这台宿主能挂载的东西，并预标记成让 `Enter` 做出友好选择：存在的每份凭据（`~/.config/gh`、`~/.aws`、`~/.kube`、`~/.config/gcloud`、`~/.docker/config.json`）、你的 `origin` 是 SSH 远端时的 SSH 密钥 + agent、以及链接 worktree 里的 worktree 元数据。Docker socket（等于授予宿主 root）、GPU、显示、图片与 Tailscale 列为不勾选。敲行号翻转（`2 4`），或 `all` / `none`。挂载进去的凭据无人监督的智能体就能用，所以不该它碰的请取消勾选。所见即所得：不勾的行以 `--no-X` 传入，所以即使你的全局 `~/.ai-jail` 启用了它们也保持关闭。
- **你的选择下次还在**。清单记住你对每个检出的选择，所以下次启动显示同样的标记，Enter 就够。每个预勾行都说明它被推荐的理由（`found on this machine`、`origin pushes over SSH`），头部说明你的选择何时保存、之后变了什么（`new: …`、`no longer offered: …`）。敲 `reset` 回到推荐标记。答案存在 ai-memory 的数据目录，从不进你的仓库。
- **让智能体读相邻项目**。在清单里按 `f` 挑额外文件夹。选择器从你检出上层的文件夹开始：打字过滤、Space 选中（只读）、Ctrl+W 把选中的改成可读写、Tab 或 → 进入文件夹、← 返回上层、Enter 结束。命令行上，`ai-memory run --jail --jail-map ../ai-jail claude` 把一个文件夹只读挂载，`--jail-rw-map DIR` 可读写挂载；两者都可重复。你的家目录、`/`、凭据文件夹（`~/.ssh`、`~/.aws`、`~/.config/gh` 等）与 ai-memory 自己的数据目录都被拒绝，报错会说明原因。智能体在可读写相邻目录里做的修改会记到当前项目名下，因为捕获跟随会话。这需要 ai-jail 2.15。
- **下次同样选择**。沙箱会话结束时，ai-memory 打印重复你选择的 `ai-memory run …` 那一行，含 `--jail=…` 列表、文件夹与外壳。粘贴它，或存成别名，即可跳过提问。从运行后菜单切换外壳时保留同一沙箱与选项。
- **跳过提问**。`ai-memory run --jail claude` 直接在 ai-jail 里重跑，打开那些预标记默认项，其余交给你的 ai-jail 配置。有无 `--yolo` 都行，脚本里也行；ai-jail 不可用时它直接失败，不会裸跑。`--jail=github,ssh,no-mise` 是精确模式：列出的开关生效（`no-X` 强制关掉某项），清单其余行全部强制关闭；`all` 全开、`none` 全关。`--no-jail` 永不进沙箱并跳过提议（`--yolo` 警告仍在）。故意不提供裸 `--github` 风格旗标：它们会与外壳自己的旗标相撞（Claude Code 有 `--worktree`）。凭据挂载需要 ai-jail 2.5.0；你装的 ai-jail 没有的开关会被隐藏，点名它们是一个错误。`--jail=protect-git-metadata`（ai-jail 3.8.0）阻止智能体写 `.git/hooks`、`.git/config` 与 `.gitmodules`，同时它仍能提交。它只能开：`no-protect-git-metadata` 被拒绝，所以 ai-memory 永不关掉你自己的 ai-jail 配置开启的保护。
- **接回 ai-memory**。被沙箱化的进程自动收到解析出的服务器 URL 与 URL 基路径，包括 `config.toml` 里的远程服务器。从 `config.toml` 或 `bearer_token_file` 读出的 root bearer 不暴露给托管外壳；启动会就此停止。对开了认证的服务器，给启动一个最小权限 API token：`AI_MEMORY_AUTH_TOKEN=... ai-memory run --jail ...`，或不带沙箱运行。显式提供的环境 token 本就属于子进程边界，会被转发。
- **项目 `.ai-jail` 优先**。你启动所在的目录若有自己的 `.ai-jail`，ai-jail 原样加载它：没有清单，裸 `--jail` 不加任何开关；`--jail=…` 仍把它的列表叠加其上。项目文件不能启用凭据（ai-jail 把它当不受信任处理），想在那里自动挂载凭据，就在你的全局 `~/.ai-jail` 里启用，或传 `--jail=github,…`。ai-memory 总是传 `--no-save-config`，所以沙箱运行从不把自己的旗标写进你仓库的 `.ai-jail`。
- **ai-jail 3.0.1 及更新版本**。ai-jail 自己审查访问，每项目一次，所以 ai-memory 的筛只留额外文件夹（`f`）。ai-memory 向 ai-jail 报出外壳名，把会话所需作为普通授权（grant）传入，没有额外提问：外壳的登录状态、`AI_MEMORY_*` 变量、以及只有该外壳自己的 API key（Claude 沙箱永远拿不到你的 OpenAI key）。本机上的记忆服务器经一个转发端口访问，所以网络保持被过滤，除非你在 ai-jail 的审查里打开它；另一台机器上的服务器保留完整网络，ai-jail 标记为 OPEN。ai-jail 没有预设的 Copilot 与 Command Code 保留上面的清单。
- **已在 ai-jail 里**。两个提问都跳过，运行直接进行，所以 `ai-jail ai-memory run … --yolo` 不会感到额外摩擦。检测方式是 Linux（`ai-sandbox` 主机名）/ macOS（`PS1` 以 `(jail) ` 开头）；检测不到时它失败开放（显示警告），绝不放行静默跳过。
- **Claude 自己的权限设置**。对 Claude，`--yolo` 还会压过你设置里任何 `defaultMode` 强制 `bypassPermissions`，所以 `auto` 或 `acceptEdits` 默认值收窄不了这次运行。直到 3.4.2 这要单独的 `--true-yolo`；现在它是 `--yolo` 的隐藏别名（打印一行说明），`config.toml` 里的 `claude_true_yolo` 被忽略（删掉它）**它18952移除不了你自己的 `ask` 规则**：Claude Code 在每种模式下都尊重显式 `permissions.ask` 规则（以及它内建的命令安全检查），所以 `~/.claude/settings.json` 里 `Bash(docker run *)` 这样的规则仍会让运行暂停。想要无暂停的沙箱，删掉那些 `ask` 条目；`deny` 规则直接拦截不暂停，可以留着。最好与 ai-jail 搭配。
- **传额外环境变量，如 GitHub token**。`ai-memory run claude --yolo --env GH_TOKEN="$(gh auth token)"` 把它转发进沙箱内的智能体（接受沙箱提议时需要 ai-jail 2.4.2 或更新）。这等于把你的 token 交给一个被沙箱的智能体，所以只对你信得过它的工作这么做；它被刻意设计成绝不自动转发。

### 在单人服务器上为 `--jail` 签发最小权限 token

在服务器使用 `[auth].bearer_token_file` 的单运维安装上，`ai-memory run --jail` 会停下，直到环境里设了 `AI_MEMORY_AUTH_TOKEN`。签发一个原生（native）`aim_` API key（需要 `[auth].token_pepper`，由 `ai-memory init` 生成；见 [`users.md`](/users/)）即可满足该检查，而不把 root bearer 暴露给沙箱：

```bash
ai-memory user add-human --username <you> --role root
ai-memory api-key add --username <you> --label ai-jail
```

把打印出的 `aim_` token 存进仅属主可读的文件（例如 `chmod 600 ~/.config/ai-memory/jail.token`）。

创建数据库用户会激活人类认证与多用户模式，这在单人服务器上有三个后果：

- **保住可恢复的 root**。`user add-human` 默认 `--role user`，而一旦任何用户有了密码，除非存在可恢复的 root 或设了 `[auth].recovery_token`（`AI_MEMORY_AUTH__RECOVERY_TOKEN`），`ai-memory serve` 拒绝重启。用 `--role root` 创建 `<you>` 直接满足该启动检查，且服务器拒绝禁用最后一个启用中的带密码 root。不想让 `<you>` 能网页登录的话，用 `--role user` 创建它，跑 `ai-memory user disable <you>`（`aim_` key 仍有效），并设 `AI_MEMORY_AUTH__RECOVERY_TOKEN` 让 `ai-memory serve` 能启动。
- **对齐归属并保住跨项目画像**。加一个数据库用户会把服务器切到多用户模式，那里 `[profile]` 默认关闭，`share = "auto"` 移到每用户私有画像（`_profile.<user_id>`），root-bearer 会话读不到（且 `ai-memory profile` 需要 `--user <you>`）。在 `enabled = true` 旁边设 `share = "global"` 会把一份画像保持在 `default/_global/profile/`，root 与 `aim_` 启动都能读（root 或 `_global` write 授权可写；见 [`cross-project-profile.md`](/cross-project-profile/)）。把 `[auth].root_username` 设为 `<you>` 让非沙箱 root 写入与交接落在 `user:<you>` 名下，交接因此能在 root 与沙箱会话之间互通。编辑 `config.toml` 之后重启 `ai-memory serve`：

  ```toml
  [profile]
  enabled = true
  share = "global"

  [auth]
  root_username = "<you>"
  ```

- **不要在 shell 里全局导出 `aim_` key**。原生 `aim_` key 总是以 `AuthLevel::User` 认证（即使对 `root` 用户），在仅 root 的 `/admin/*` 端点上收到 `403 Forbidden`。导出 `AI_MEMORY_AUTH_TOKEN` 会让每条 CLI 命令都用它而不是 `bearer_token_file` 认证，这会弄坏仅 root 的子命令（`api-key`、`profile`、`user`、`move-session`）。活过命令本身的凭据（`run` 自动接线与 `upgrade` 钩子刷新）仍来自 `bearer_token_file`，除非 `AI_MEMORY_SERVER_URL` 也被导出：那时环境 URL 与环境 token 成对保留。用一个小的 bash 函数，只给 `--jail` 或 `--yolo` 的 `run` 启动（除非设了 `--no-jail`）注入该 key：

  ```bash
  ai-memory() {
      local want_jail=0 no_jail=0 arg
      if [ "${1:-}" = "run" ] && [ -z "${AI_MEMORY_AUTH_TOKEN:-}" ] && [ -r "$HOME/.config/ai-memory/jail.token" ]; then
          for arg in "${@:2}"; do
              case "$arg" in
                  --) break ;;
                  --no-jail) no_jail=1 ;;
                  --jail|--jail=*|--yolo) want_jail=1 ;;
              esac
          done
      fi
      if [ "$want_jail" -eq 1 ] && [ "$no_jail" -eq 0 ]; then
          AI_MEMORY_AUTH_TOKEN="$(<"$HOME/.config/ai-memory/jail.token")" command ai-memory "$@"
      else
          command ai-memory "$@"
      fi
  }
  ```

  带 `--jail` 或 `--yolo`（不带 `--no-jail`）的启动只收到 `aim_` key，管理命令与普通运行继续用 `bearer_token_file`。`ai-jail` 私有家目录里的重执行以 `AI_MEMORY_RUN_AUTOWIRE=false` 运行，所以它绝不改写经 `--agent-state` 挂载的宿主外壳配置，而自动接线保留既有 `mcp-bridge` 条目，不把它们降级成带内联 token 的静态 HTTP 条目。保留的 bridge 指向的不是配置的 `server_url` 时，启动会打印它的 URL 与要编辑的文件。在 `--jail` 之外给每个外壳接一次线（或用 `ai-memory install-mcp --client <harness> --apply`），这样非沙箱运行用 `bearer_token_file`、沙箱运行用 `AI_MEMORY_AUTH_TOKEN`。

完整契约见 [`design-yolo-safety-ai-jail.md`](/design-yolo-safety-ai-jail/)。

## 食谱：只捕获部分仓库

`install-hooks --agent claude-code --apply` 把钩子接到用户级（`~/.claude/settings.json`），于是每个 Claude Code 会话都被捕获，你在 `.ai-memory.toml` 里用 `[capture] ignore_paths` 排除路径。想改成按仓库选择启用，从检出内部运行：

```bash
ai-memory install-hooks --agent claude-code --scope project --apply
```

这会写仓库里被 gitignore 的 `.claude/settings.local.json`，位置是 Claude Code 读取它的地方（git 根；Windows 上、或仓库根是你的家目录时为当前目录），用户级文件保持不动。更新文件的备份放在数据目录之下，不进检出。每台机器选一种作用域：Claude Code 会合并项目与用户钩子。文件没有被 git 忽略时安装器会警告，从检出内部跑 `ai-memory uninstall --only hooks --apply` 可再次移除这些条目。仅限 Claude Code；其他外壳保留它们的用户级钩子文件。

## 食谱：自动化运行跳过钩子捕获

脚本或编排器在批处理作业或临时 worktree 里跑 `claude`、`codex` 或其他已接线外壳时，在启动器的子环境里把 `AI_MEMORY_CAPTURE_OWNER` 设成任意非空白标签：

```bash
AI_MEMORY_CAPTURE_OWNER=automation claude -p "Summarize the failing test"
AI_MEMORY_CAPTURE_OWNER=automation codex exec "Verify the schema diff"
```

四个钩子前门（原生 `ai-memory hook`、POSIX shell 脚本、PowerShell 脚本、以及生成的 OpenCode、OpenCode 2、OMP、Pi 与 OpenClaw 插件）都在运行时检查这个变量。因为 `~/.claude/settings.json` 或 `~/.codex/hooks.json` 没有被加自定义 shell 前缀，这个设置能挺过 `ai-memory install-hooks --apply`、`ai-memory setup` 与升级。

自动化的子进程不记录任何会话、观察（observation）、暂存（spool）文件或整编作业。MCP 召回保持可用，启动交接请求带 `claim=0`，所以留给你下一个交互会话的未认领交接绝不会被消费。只给自动化的子进程导出这个变量，普通交互终端继续捕获。完整契约：[`external-lifecycle.md`](/external-lifecycle/)。
## 食谱：不同仓库发往不同服务器

一台机器、多个组织，各自有自己的 ai-memory 服务器。把每台服务器按名字注册一次，附上它被允许服务的目录，然后让每个仓库的标记文件（marker file）选中它：

```bash
ai-memory server add team-a --url https://memory-a.example.com --root ~/work/team-a --auth-token-stdin
ai-memory server add team-b --url https://memory-b.example.com --root ~/work/team-b --auth-token-stdin
```

```toml
# ~/work/team-b/.ai-memory.toml
workspace = "team-b"
server = "team-b"
```

没有 `server` 键的仓库继续用 `install-hooks` 配置的服务器。标记只可能指名一个 profile；解析不了的 profile 会丢弃事件，而不是发去别处。你在仓库里跑的命令（`run`、`workstreams`、`doctor`、`search` 等）用同一个 profile。细节、fail-closed 规则、以及哪些集成支持它：[`marker-file.md`](/marker-file/#把捕获路由到另一台服务器server)。

## 食谱：在 Mac 上运行服务器

想要一个 `.app` 既能启动服务器又能打开既有工具（web UI、`ai-memory status`、配置、日志）时，用菜单栏应用（menu bar app）。它不用第二块仪表盘取代那些工具。

```bash
./companions/ai-memory-macos/build.sh
open "companions/ai-memory-macos/dist/AI Memory.app"
```

把 **AI Memory.app** 拖进 `/Applications`，再从菜单栏扩展里点 **Install & Start Server**。用随附的二进制接线一个智能体：

```bash
BIN="/Applications/AI Memory.app/Contents/Resources/runtime/ai-memory"
"$BIN" install-mcp --client claude-code --apply
"$BIN" install-hooks --agent claude-code --apply
```

记忆留在 `~/Library/Application Support/ai-memory`。替换 `.app` 不会改写它。完整路径（tarball、源码、Docker、launchd）：[`macos.md`](/macos/)。

## 从终端（CLI）

其中多数由你的智能体替你跑；`run` 与 `continue` 是你启动它的方式：

```bash
ai-memory run <harness>              # 启动一个外壳，钩子 + MCP 自动接线
ai-memory continue                   # 恢复最新的托管检出
ai-memory resume --search auth       # 只在本检出里挑匹配的工作流（workstream）
ai-memory resume --all               # 从本机每个已链接的检出里挑
ai-memory workstreams                # 列出本检出的托管工作流
ai-memory status                     # 计数、路径、健康
ai-memory recover                    # 安全重放故障期间的暂存（spool）/转录
ai-memory list-projects              # 服务器知道的每个 workspace/project
ai-memory list-projects --workspace team  # 单个工作区。空名字是一个错误
ai-memory project init               # 把本检出的作用域固定进 .ai-memory.toml
ai-memory doctor                     # 在这里跑过的每个外壳都被捕获了吗？
ai-memory backfill                   # 把既有本地历史导入空存储
ai-memory search "wal mode"          # 本项目内的 FTS5 查找
ai-memory recent                     # 本项目最新的 wiki 页面
ai-memory write-page …               # 保存一页持久页面
ai-memory check-diff                 # 把变更的 git 文件与链接了 source_files 的页面对上
ai-memory lint                       # 零 LLM 的过期/重复/ungrounded/code_stale（+ 可选 LLM）检查
ai-memory handoffs                   # 列出本项目的未认领交接
ai-memory message list               # 跨项目收件箱
ai-memory server list                # 标记可路由到的服务器 profile
ai-memory export-okf …               # 把 wiki 导出为 OKF v0.3 包
ai-memory healthcheck                # 轻量 /healthz 存活探测
ai-memory serve                      # 运行服务器
```

在交互终端上，`status` 与 `doctor` 会为可读性分组并折行输出。重定向输出、JSON、`NO_COLOR` 与 `TERM=dumb` 保持纯文本；确切契约见 [诊断报告呈现](/diagnostics/)。

## 当它不符合你的预期时

- **服务器/家庭实验室（homelab）宕机**：服务器不可达时，基于名字的 `ai-memory run` 可以警告并以离线方式启动外壳。使用显式项目 ID 或缓存检出绑定的启动则要求服务器在场。钩子继续捕获到本地暂存（spool）（服务器回来后自动排放），既有 MCP 注册在该会话降级为不召回，子进程的退出码会被返回。这次运行失去的是工作流（workstream）租约/上下文、即时转录导入与交接投递；会话只能经显式原生选择器恢复，因为没有租约就没有互斥。显式恢复会连同其启动前精确的原生游标（cursor）一起记入日志，恢复只导入追加的增量；无法证明的游标需要手工修复。全新运行只在能关联恰好一个新的原生会话时才记入日志；有歧义则打印一个手工补跑（catch-up）动作。服务器回来之后跑 `ai-memory recover`：对支持转录的外壳，它隔离已关联的暂存条目、排放无关事件、并经净化后的 `/hook/batch` 重放有界的精确转录；Antigravity 没有受支持的转录导出器，所以它的降级运行按仅暂存记日志，只有其关联钩子证据拿到持久投递确认之后才清除；恢复从不调用它的导出器。空或此前已关联丢失的暂存状态保持记日志以供手工修复。属主授权的恢复只在原托管运行未被取代时收尾一个已过期的原托管运行。日志满了会拒绝新条目而不是驱逐旧工作，暂存事件被丢弃会让命令失败，同时保留每条日志条目以供之后干净重跑。重跑是安全的。见 [managed-workstreams 的降级离线启动](/managed-workstreams/#降级离线启动)。想强制基于名字的启动依赖服务器，传 `--require-server`（或设 `run.require_server = true` / `AI_MEMORY_RUN_REQUIRE_SERVER=true`）。计划内停机可考虑 `AI_MEMORY_HOOK_SPOOL_MAX_ATTEMPTS=0`，让暂存事件绝不因重试次数而被丢弃。

- **什么都没被记住**：钩子可能没装。`ai-memory run <harness>` 按外壳、ai-memory 版本与配置家目录的组合在首次启动时装上它的钩子 + MCP，并在 `ai-memory uninstall` 之后再次安装。如果那个外壳已经通过 `run` 启动过而钩子又因别的方式丢了（手工删除、首次接线失败），手工装上：`ai-memory install-hooks --agent <your-agent> --apply` 与 `ai-memory install-mcp --client <client> --apply`。然后查 `ai-memory status` / `ai-memory doctor`。

- **当前检出解析到了意外的项目**：跑 `ai-memory doctor`。它的项目坐标块展示生效的本地标记文件、去掉凭据的仓库身份来源/风格、规范与旧版候选名、服务器精确/兼容/缺失/歧义的结果、以及一次授权写入能否就地提升既有名字。该检查只读：未知坐标会被报告，绝不创建。服务器坐标有歧义时，返回的 UUID/当前名只是供参考的首选身份支撑候选，不是唯一解析，也不是改名许可。本地外壳行保持可见，其捕获计数显示为不可用而非零。

- **只有*部分*智能体被记住**：跑 `ai-memory doctor`。它列出在本项目有本地会话的每个外壳、以及服务器是否捕获了它们。你换上来却没装钩子的外壳（一个静默缺口：它保留自己的本地历史却不捕获任何东西）会以警告出现，并带确切的 `install-hooks` 修法。对 Claude Code，它还报告探测到的默认 auto-memory 目录、以及仓库的捕获排除（capture exclusion）是否覆盖它。自定义 `autoMemoryDirectory` 无法从 Claude 的会话转录里发现，因此不报告。`excluded` 判定只适用于原生/生成的钩子；shell 与 PowerShell 兼容钩子不强制捕获策略排除。

- **新东西完全没被记住**：跑 `ai-memory doctor`。服务器宕机时它照常工作并说明这一点；它报告本地钩子暂存（在等服务器的事件，以及暂存满载、新捕获事件被丢弃到有空位为止时的警告）；ai-memory 的 Codex 钩子已安装时，它会问 Codex 会不会运行它们。Codex 会跳过你没信任过的钩子，并在其命令变化之后再次跳过，且不告诉你：打开 Codex，跑 `/hooks`，信任它们。

- **智能体一直调 `memory_recall`、`memory_save` 或 ai-memory 没有的其他工具**：agentmemory 的 MCP 条目或其规则文件准则块还在。`ai-memory doctor` 逐一点名并给修法（见 [来自 agentmemory](#来自-agentmemory)）。

- **刚在一个用了很久的项目里装了钩子**：装完之后第一次打开该项目时，ai-memory 把你既有的本地会话历史一次性导入（有界、在服务器上净化、只进空存储），让它不是从零开始。它在后台自动跑；你可以自己用 `ai-memory backfill` 触发或预览（`--dry-run` 看会导入什么），或用 `AI_MEMORY_BACKFILL_ON_START=false` 关掉。超过 1 MiB 的单条转录记录（通常是工具结果里的截图）被跳过并计入 stderr；该会话的其余部分仍被导入。

- **搜索漏掉了你存过的东西**：确认作用域。记忆按项目隔离；存在项目 A 的页面不会在项目 B 返回，除非它写进了全局作用域，或你用显式作用域查询。

- **你想要某个 LLM 功能（整编、摘要）**：设一个提供方（`AI_MEMORY_LLM_PROVIDER=…`）；没有它，捕获 + 搜索仍然工作。
