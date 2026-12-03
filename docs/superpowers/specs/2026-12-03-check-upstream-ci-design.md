# 源站更新检查 CI（页级 + 站点元数据字段）设计

日期：2026-12-03
状态：已确认（brainstorming 定稿，待实施计划）

## 背景与目标

hub 已收录 34+ 个汉化站点（`sites.json`），上游文档站持续演进，现有管线只在「新收录」时工作，没有任何机制回答「哪个站的源站更新了、更新了多少」。本设计交付一个手动触发的 CI：按站点检查上游更新，报告到**页面级**（新增/修改/删除页清单），并为后续「增量重译（复用未变页译文）」预留机器可读接口。

同时给 `sites.json` 增加结构化维护字段（翻译时间 / 更新时间），替代目前只在 `meta.snap` 自由文本里记快照的做法。

## 范围

**做：**

1. `sites.json` 新增 `meta.translatedAt` / `meta.updatedAt` / `meta.upstreamSha` 结构化字段 + 存量 34+ 站回填
2. 新 workflow `check-upstream.yml`（手动 dispatch），页级变更检测报告
3. HTML 闭源站页面指纹清单（`upstream-manifest.json`）机制 + 存量站初始化
4. 翻译管线（translate-on-issue.yml）交付时写基线数据 + 自动维护检查 CI 的下拉选项
5. 页级变更清单以 JSON artifact 上传（v2 增量重译的消费接口）

**不做（明确排除）：**

- 增量重译的执行（只译变更页的同步模式）——v2 后续做，本次只留接口
- 定时（cron）批量检查——用户要的是手动触发，`site=all` 已覆盖批量
- 检查发现更新时自动开 issue / 自动回帖——只写 run summary + artifact

## ① 触发与参数

新 workflow `.github/workflows/check-upstream.yml`，名字「检查源站更新」，**仅 `workflow_dispatch`**：

- inputs 只有一个 `site`（`type: choice`）：`all` 置顶 + 各中文站 slug（按 `sites.json` 顺序）。`lang: "en"` 的英文镜像条目（agency-agents-en、openrig-en）不进下拉
- GitHub choice 无法动态生成，选项块用 `#` 注释标记区间包裹（`# CHECK_SITE_OPTIONS:BEGIN` / `# CHECK_SITE_OPTIONS:END`；YAML 不支持 HTML 注释），由翻译 CI 自动重写；本地可跑 `scripts/gen-check-options.cjs` 手动重生成兜底
- 运行时仍校验 `site` 值命中 `sites.json`（或 `all`）：下拉过时或手输错值时，错误信息列出全部合法 slug（自愈）
- 门禁：`workflow_dispatch` 本身要求写权限才能触发，无需额外校验（与 issue 事件不同，外部不可触发）
- `concurrency: { group: check-upstream, cancel-in-progress: true }`
- `timeout-minutes: 15`
- **零 claude 调用、零 token 消耗**：纯 GitHub API + HTTP 抓取，与翻译管线完全隔离

## ② sites.json 字段与存量回填

每个站点 `meta` 增加：

| 字段 | 语义 | 写入时机 |
|---|---|---|
| `translatedAt` | 中文交付完成日期（ISO `YYYY-MM-DD`） | 交付步写当天；存量回填 = hub master git log 中该 slug 条目首次进 sites.json 的合并日期 |
| `updatedAt` | 译文所基于的**上游内容时间**（快照基准日，ISO 日期）——用于一眼看出站点落后上游多久 | git 站 = 上游 HEAD commit 日期；HTML 站 = 抓站当天 |
| `upstreamSha` | git 站基线：交付时点上游 default branch HEAD SHA | 仅 git 站写；存量回填 = `meta.snap` 正则提取 `[0-9a-f]{7,40}` |

- `meta.snap` 原样保留（hub index 渲染、人工阅读习惯不受影响），新字段是叠加不是替代
- 回填脚本一次性本地跑：`scripts/backfill-site-meta.cjs`，输出回填报告（哪些站从 snap 提取到了 SHA / 哪些缺失）
- `gen-index.cjs` 不改：JSON 多余键无害，渲染键未变

## ③ 页级变更检测（scripts/check-upstream.mjs）

每个选中站点按形态自动二选一。**判定规则**：站点条目可选字段 `check`（`"git"` / `"html"`）优先；缺省按 `repo` 的 host 是否代码托管域名（github.com / gitlab.com / gitee.com 等）判定——是 → git 站，否则（如 aihero 的 `repo` 是 `https://www.aihero.dev/`）→ HTML 闭源站。注意 repo 指向的仓库**并非站点源码**的闭源站（herdr、diagram-design、impeccable-mirror 的 repo 虽是 GitHub URL 但站点本身闭源），自动规则会误判为 git，回填脚本对这四个站（含 aihero）显式写 `check: "html"`。

### git 站（`repo` 是代码仓库 URL）

- 基线解析链：`meta.upstreamSha` → `meta.snap` 正则提取 → 都无则该行报「基线缺失」并附当前 HEAD SHA 供手动补录（不阻塞其他站）
- 当前 HEAD：`gh api repos/{o}/{r}/commits/{default_branch}`（default_branch 从 API 取）
- 相等 → ✅ 无更新；不等 → `gh api repos/{o}/{r}/compare/{基线}...{HEAD}` 拿 files 清单：**逐文件列出**（md/mdx 即页级），标注新增/修改/删除；>300 文件标注「已截断」；统计 docs 相关变更文件数

### HTML 闭源站（`repo` 非代码仓库，如 herdr、diagram-design、aihero、impeccable-mirror 等）

基线 = `<slug>-docs-cn/.translation-state/upstream-manifest.json`：每页 `{ url, hash }`，hash 为正文归一化指纹（去 script/style/noscript/HTML 注释 → 去标签取文本 → 折叠空白 → sha256）。

检查流程：

1. **URL 集合对比（便宜）**：抓上游 sitemap（`orig` 已带尾斜杠则拼 `<orig>sitemap.xml`，否则 `<orig>/sitemap.xml`），与镜像站 sitemap 做 URL 集合差 → 新增页 / 消失页。镜像 URL 解析：slug 以 `http` 开头（copilotkit 数据 quirk）直接用 slug；否则 `https://lif3ng-vibe.github.io/docs-cn/<slug>/sitemap.xml`。URL 归一化：去 origin、去 base 前缀、去尾 `/` 与 `index.html`
2. **内容指纹对比（逐页）**：清单内页面并发 GET（并发 8、单页超时 20s、失败重试 1 次）→ 归一化哈希对比清单 → 变更页
3. 「消失页」单列并注明可能是刻意不收录（如 herdr TUI、范围裁剪），**不计为更新信号**
4. 降级链：上游无 sitemap → 全靠清单逐页对比；清单缺失（存量站未初始化）→ 首次运行报「清单缺失」，CI 抓上游生成清单并提交作为基线（从此刻起可检测后续变更；翻译时点与现在之间的历史变更不追溯，接受）

### 存量站清单初始化与凭据说明

- check workflow 的 checkout 用 `DOCS_CN_PAT`（同 translate 管线），并配置 git 身份——**常规检查是纯只读，唯一会产生 push 的场景是「清单缺失初始化」**
- 初始化提交合并为**单 commit 单 push 到 master**（一次 `all` 检查为所有缺清单站生成基线后一次性提交），避免逐站 push 触发多次 deploy-pages
- 手动兜底：本地跑 `scripts/check-upstream.mjs` 也可生成清单，随本地提交入库

## ④ 翻译管线改动（translate-on-issue.yml）

产物校验通过后、最终 push 前新增一步（node 脚本）：

- git 站：写 `meta.upstreamSha` + `meta.updatedAt`（上游 HEAD commit 日期）
- HTML 站：抓上游生成 `upstream-manifest.json` 页面指纹清单（与检查 CI 复用同一脚本）
- 写 `meta.translatedAt`（当天）
- 重写 check-upstream.yml 标记区间选项块（幂等替换，收录新站的同一次交付里下拉即带上新站）

以上改动都在 translate 分支随批 commit，合并 master 即生效——不额外增加 push/权限面（PAT 已有 workflows 写权限，preflight 已验证）。

## ⑤ 结果呈现与错误处理

- 结果写 run 的 **step summary**：一张表，每站一行——站点 / translatedAt / updatedAt / 结论（✅ 无更新 / 🔔 有更新 / ⚠️ 无法检查）/ 变更页数（新增 X · 修改 Y · 删除 Z）/ 明细（`<details>` 折叠页级清单）
- **发现更新不算失败**（run 绿，看 summary）；单站检查异常只标 ⚠️ 不阻塞其他站；全部站异常才转红
- 页级变更清单以机器可读 JSON artifact 上传（`actions/upload-artifact@v4`，`changes-report.json`）：

```json
{
  "generatedAt": "ISO 时间",
  "sites": [
    {
      "slug": "ollama",
      "mode": "git",
      "verdict": "updated | clean | baseline-missing | manifest-missing | error",
      "baseline": { "from": "sha|manifest 版本", "to": "sha|now" },
      "added": ["..."],
      "changed": ["..."],
      "removed": ["..."]
    }
  ]
}
```

v2 增量重译直接消费此清单：只译 `changed + added` 页，其余复用既有译文。

## 与现有系统的关系

- `deploy-pages.yml`、docs-compare 登记流程、`gen-index.cjs`：不动
- `meta.snap`：保留不动，新字段叠加
- check-upstream.yml 是独立 workflow，不与 translate 的 concurrency group（`translate`）共享——检查与翻译可并行，互不取消

## 验收标准

1. dispatch 单站（如 `ollama`）与 `all` 均能跑绿，step summary 表格正确渲染
2. 对一个上游已知有更新的站验证能检出（页级清单与上游实际变更吻合）
3. `sites.json` 全部条目带 `translatedAt` / `updatedAt`；git 站带 `upstreamSha`（能从 snap 提取的）
4. HTML 存量站跑一次 `all` 后全部生成 `upstream-manifest.json` 基线
5. 新站翻译交付后，check-upstream.yml 下拉自动出现新 slug
6. 全流程零 ANTHROPIC 调用、零 token 消耗
