# B3 锚点映射——companion-crates.md（上游 77e8907 → 29d4950）

行格式：`原英文标题 | 中文标题 | 新锚点`（新锚点 = 中文标题的 Astro/github-slugger slug：CJK 保留、拉丁小写、空格转 -、去全角标点；已用项目内 node_modules/github-slugger 按文档顺序实测，同名小节由 slugger 去重加 `-N`）。
本章为净扩写（292 → 788 行，diff +509/−13）：新增 ## 节 8 个、### 节 14 个、#### 节 2 个，删除节 0 个（## 4 → 12，### 11 → 25）；既有节全部保留，其中「Integration rules for companions」加 2 段与 1 个新 ### 小节、importer 的 Goal/Write/安全要求/实施计划第 6 步改写、末节末句微调。中文成品 428 行（原 221 行）。
本页自锚链接（站内引用用）：`#ai-memory-wikisync团队-wiki-导出与同步`（团队 wiki 同步一节引用）、`#团队-wiki-同步986`（wikisync 一节引用）；两者均指向本页首次出现的标题，无去重后缀。

## Optional companion crates and projects | 可选伴随 crate 与项目 | 可选伴随-crate-与项目（frontmatter title，正文无 h1）
## Integration rules for companions | 伴随项目的集成规则 | 伴随项目的集成规则
### Team-wiki sync (#986) | 团队 wiki 同步（#986） | 团队-wiki-同步986
## `ai-memory-client`: shared private capture privacy | `ai-memory-client`：共享私有捕获的隐私 | ai-memory-client共享私有捕获的隐私
## `ai-memory-relay`: external lifecycle delivery | `ai-memory-relay`：外部生命周期交付 | ai-memory-relay外部生命周期交付
## `ai-memory-importer`: migration and ingestion companion | `ai-memory-importer`：迁移与摄取伴随项目 | ai-memory-importer迁移与摄取伴随项目
### Goal | 目标 | 目标
### Validation | 验证 | 验证
### Product shape | 产品形态 | 产品形态
### How it talks to ai-memory | 它怎么对话 ai-memory | 它怎么对话-ai-memory
### Safety requirements | 安全要求 | 安全要求
### Implementation plan | 实施计划 | 实施计划
## `ai-memory-wikisync`: team-wiki export and sync | `ai-memory-wikisync`：团队 wiki 导出与同步 | ai-memory-wikisync团队-wiki-导出与同步
### Goal | 目标 | 目标-1
### How it talks to ai-memory | 它怎么对话 ai-memory | 它怎么对话-ai-memory-1
### Safety requirements honored | 已满足的安全要求 | 已满足的安全要求
### Validation | 验证 | 验证-1
### Roadmap (#986) | 路线图（#986） | 路线图986
## `ai-memory-macos`: menu bar wrapper | `ai-memory-macos`：菜单栏包装器 | ai-memory-macos菜单栏包装器
### Goal | 目标 | 目标-2
### How it talks to ai-memory | 它怎么对话 ai-memory | 它怎么对话-ai-memory-2
### Data vs bundle | 数据与捆绑包 | 数据与捆绑包
### Safety requirements | 安全要求 | 安全要求-1
## `ai-memory-desktop`: desktop installer | `ai-memory-desktop`：桌面安装器 | ai-memory-desktop桌面安装器
### How it talks to ai-memory | 它怎么对话 ai-memory | 它怎么对话-ai-memory-3
### Safety requirements | 安全要求 | 安全要求-2
### Not done: signing | 未完成：签名 | 未完成签名
## `ai-memory-ts`: TypeScript client SDK | `ai-memory-ts`：TypeScript 客户端 SDK | ai-memory-tstypescript-客户端-sdk
## `ai-memory-hermes`: Hermes memory-provider plugin | `ai-memory-hermes`：Hermes 记忆提供方插件 | ai-memory-hermeshermes-记忆提供方插件
## `ai-memory-web-editor`: browser chat/editor companion | `ai-memory-web-editor`：浏览器聊天/编辑器伴随项目 | ai-memory-web-editor浏览器聊天编辑器伴随项目
### Goal | 目标 | 目标-3
### Product shape | 产品形态 | 产品形态-1
### How it talks to ai-memory | 它怎么对话 ai-memory | 它怎么对话-ai-memory-4
### Safety requirements | 安全要求 | 安全要求-3
### Implementation plan | 实施计划 | 实施计划-1
### Appendix: browser constraints and prerequisites (not approved) | 附录：浏览器约束与前提条件（未批准） | 附录浏览器约束与前提条件未批准
#### Browser constraints | 浏览器约束 | 浏览器约束
#### Prerequisites requiring separate evaluation | 需要单独评估的前提条件 | 需要单独评估的前提条件
## Two kinds of companion: data-seam vs. independent hook consumer | 两类伴随项目：数据接缝 vs. 独立钩子消费者 | 两类伴随项目数据接缝-vs-独立钩子消费者
## When to move a seam into core | 何时把接缝挪进核心 | 何时把接缝挪进核心

## 站外/跨页链接备查（本页引用、锚点归属他页）

- `external-lifecycle.md` → `/external-lifecycle/`（本批新增页，页级链接，无锚点）
- `programmatic-memory.md` ×2 → `/programmatic-memory/`（本批新增页，页级链接）
- `usage.md#writing-page-metadata` → `/usage/#编写页面元数据`（现网 usage.md 既有 `## 编写页面元数据`，slug 已核对）
- `macos.md#scenario-d-menu-bar-app` → 降级为页级 `/macos/`：现网 macos.md 译自旧基线，只有场景 A/B/C 与钩子平台/故障排查，没有「场景 D：菜单栏应用」小节，待该页批次落地后可回填 `#场景-d菜单栏应用` 一类锚点
- `design-client-sdk.md`、`design-hermes-memory-provider-plugin.md` → `/design-client-sdk/`、`/design-hermes-memory-provider-plugin/`（本批新增页，页级链接）
- `../companions/ai-memory-client`、`../companions/ai-memory-relay`、`../companions/ai-memory-importer`、`../companions/ai-memory-wikisync`、`../companions/ai-memory-macos`、`../companions/ai-memory-desktop`、`../companions/ai-memory-ts`、`../companions/ai-memory-hermes` → `https://github.com/akitaonrails/ai-memory/tree/main/companions/<name>`（源码树目录，清单外目标）
- `../companions/ai-memory-ts/README.md`、`../companions/ai-memory-hermes/README.md`（含 `#release-maintainers` 上游锚点）→ `https://github.com/akitaonrails/ai-memory/blob/main/companions/<name>/README.md`（源码树文件，清单外目标）
- 外链保持原样：`https://v2.tauri.app`、`https://github.com/NousResearch/hermes-agent`
