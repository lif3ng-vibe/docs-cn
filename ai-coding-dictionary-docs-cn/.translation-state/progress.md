# progress — ai-coding-dictionary 增量同步（issue #48）

基线：上游 `mattpocock/dictionary-of-ai-coding` `251fec7` → `8a56b8a`（sync-changes.json generatedAt 2027-01-01）
形态：git 源码站 md 增量；removed = 无；OVER_THRESHOLD = 0

## 批次表

| 批 | 内容 | 状态 |
|---|---|---|
| B1 | 新增 3 词条（home-repo / software-factory / dark-factory）+ 4 词条增量句 + index 目录 + sidebar + README×2 + 带基构建演练 | ✅ |

## 本轮增量明细（对照 sync-changes.json）

**added（3，全部翻译落地）**
- `dictionary/Home Repo.md` → `src/content/docs/terms/home-repo.md`（Home Repo（主仓库），Section 6）
- `dictionary/Software factory.md` → `src/content/docs/terms/software-factory.md`（Software factory（软件工厂），Section 7）
- `dictionary/Dark factory.md` → `src/content/docs/terms/dark-factory.md`（Dark factory（黑灯工厂），Section 7）

**changed（6，全部处理）**
- `dictionary/Context pointer.md` → 「指针无处不在」段补主仓库 AGENTS.md 指针例（→ home-repo 链接）
- `dictionary/Human-in-the-loop.md` → 「移出回路」段补软件工厂触发器句（→ software-factory 链接）
- `dictionary/Ticket.md` → 「依赖图并行」段补就绪即触发句（→ software-factory 链接）
- `dictionary/Vibe coding.md` → 「账单晚些到」段补黑灯工厂定义句（→ software-factory / dark-factory 链接）
- `internal/Curriculum.md` → 站内无对应页；落地为 index.md 目录（S6/S7 各补词条）+ astro.config.mjs sidebar（S6 +Home Repo、S7 +Software factory/Dark factory）
- `README.md` → 上游改动为图片 URL / 原站链接 / 目录锚，属站外内容；站内落地为项目 README 词条数 69→72 + 增量同步注记（上游 README 引言正文无实质变化，index.md 引言不动）

**removed（0）**：无删除，无引用清理。

## 术语定（增量补充）

| 原词 | 译名 | 说明 |
|---|---|---|
| Home Repo | 主仓库 | 标题保留英文原词；与 mattpocock-skills 术语口径一致（repo→仓库） |
| Software factory | 软件工厂 | |
| Dark factory | 黑灯工厂 | 正文保留「熄灯」工厂（lights-out factories）出处 |
| trigger | 触发器 | |
| lights-out factory | 熄灯工厂 | |

锚点：本轮所有页面（新旧）均为无小标题的平段落结构，标题未变，无锚点回修项；本站首轮为锚点机制前译本，不建 .anchor-maps。

## 构建演练

- ✅ 站内配方 `npm ci && npm run build` 绿（72 页）
- ✅ 带 base 演练（CI 口径：sed 内链 + `DOCS_BASE=/docs-cn/ai-coding-dictionary/`）绿；dist 内链/资源全部带前缀

## 下一步

收官：STATUS=done；基线推进（sites.json upstreamSha / manifest / updatedAt）由 workflow 收尾步完成。
