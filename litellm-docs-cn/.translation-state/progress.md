# litellm 增量同步进度（issue #30）

- 任务：上游增量同步 a1378414cd700b49ae5efbc92de5d47b6555aaef（2026-10-26 基线）→ 62a186db83be9702e5a7732214652bbe2d876c60
- 变更来源：仓库根 sync-changes.json（check-upstream 产出）；完整页级清单见本目录 [sync-plan.md](./sync-plan.md)
- 口径：docs/ + src/pages/ 的 .md/.mdx/.mdoc；blog 与 release_notes 建站即裁剪不建；removed 跟随上游删除
- 规模：OVER_THRESHOLD=1，批方案已回帖 issue #30 等用户 /reply 确认后按批执行

## 批次表

| 批次 | 范围 | 页数 | 状态 |
|---|---|---|---|
| B1 | 删除清障：removed 14 页删除 + sidebars/redirects/navbar 引用清理 + SinceVersion 等组件基建移植 | 14 删 + 基建 | ⬜ 待确认 |
| B2 | docs/proxy changed 前半（assistants→health 字母序） | 119 | ⬜ 待确认 |
| B3 | docs/proxy changed 后半（high_throughput→virtual_keys）+ proxy 缺页 14 整页新译 | 132 | ⬜ 待确认 |
| B4 | docs/proxy 新增全树：lens 25 / deploy 18 / access_management 7 / agent_identity 7 / customer_management 6 / 根散页 35 / alerts·configuration·global_control_plane·guardrails 16 / security 1 + 配套静态资源 | 115 | ⬜ 待确认 |
| B5 | docs/providers 全量：changed 202 + added 20 + 缺页 6 | 228 | ⬜ 待确认 |
| B6 | docs 根散页 changed 73 + added 10 + completion 18 + 缺页散页 + src/pages 6 + 首页小改 | ~111 | ⬜ 待确认 |
| B7 | observability 57 / tutorials 44 / search 22 / troubleshoot 5 | ~128 | ⬜ 待确认 |
| B8 | 中小目录：harness 18 / pass_through 10 / auto_router 6 / enterprise 8 / secret_managers 4 / learn 3 / guides 3 / integrations 17 / self_hosted 9 / 其余小目录与散页 | ~93 | ⬜ 待确认 |
| B9 | projects 54 / errors 23 / router 15 / skills_gateway 9 / artifacts 5 | ~106 | ⬜ 待确认 |
| B10 | 收官：全站带 base 构建 + 终检（CJK 粗体闭合 / 译态残留 / 锚点 / 死链）+ progress 对齐 → STATUS done | 0 | ⬜ 待确认 |

## 关键执行口径（待用户确认后生效）

1. 组件移植：新页引用的缺失组件（SinceVersion 270 页依赖、GitHubSourceCard、LensReports、架构图组件、EndpointCatalog/EndpointPaths、ProviderCatalog/ProviderDirectory、Conversion 增量导出等）随批移植上游代码（非翻译文件），MDXComponents 挂载 SinceVersion；配套静态资源（SVG/PNG/JSON）随批复制
2. 不移植：RouterPlayground（Rust/WASM 重交互页，docs 无链接依赖）、search/ 子系统（镜像已自建中文搜索）、AskAI / 遥测类组件（建站裁剪原则）
3. changed 页做法：diff 基线→HEAD 英文（基线内容取上游 a1378414），把等价变更落到现有中文页；未列入清单的页面一个字不动
4. removed 页：删除文件 + sidebars.js / docusaurus.config.js（redirects/navbar/announcement）/ 译文页引用清理；正文链接指上游官方站（既有口径）
5. 基线推进（upstreamSha/manifest/updatedAt）由 workflow 收尾步自动完成，本任务不改

## 下一步

等 issue #30 用户 /reply 确认批方案 → RESUME=1 从 B1 开始，每批 commit+push+回帖进度。
