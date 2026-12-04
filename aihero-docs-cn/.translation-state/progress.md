# aihero 增量同步 progress（issue #7，2026-12-04）

上游 2026-10-30 基线 → 2026-12-04 检查（sync-changes.json）：added 16 / changed 11 / removed 0。

## 形态与增量口径

- html 站（闭源 Next.js 镜像）：`site/` = 翻译产物（tracked）；英文底稿 baseline gitignore 且本地缺失
- **增量方案**：定向更新——只有清单内页面（+邻接 drift 页）被重抓重译重 apply；其余 187 页字节不动
- 新英文 HTML 存 `data/sync-staging/`（gitignore）；每批「staging→site/ 覆盖→apply-pages 回填」原子提交
- `data/strings/`（全量 tracked）做新旧英文字符串 diff = 翻译工作清单
- 不跑全量 apply.mjs（baseline 缺失会误把译文当英文底稿快照）；用 `pipeline/apply-pages.mjs` 定向回填

## 批次表

| 批次 | 内容 | 页数 | 状态 |
|---|---|---|---|
| B0 | 探测+工具（sync-fetch/sync-diff/apply-pages）+ 全站 226 页 staging 取证 + twins + 工作清单 | - | ✅ 2e8876e5 |
| B1 | _chrome 共享串 + sandcastle 板块（索引 ✅ + core-concepts ✅ 锚点页；其余 10 页子代理翻译中） | 13 | 🔄 |
| B2 | home ✅（chrome 覆盖）+ changed 11 页 ✅ + 新增 4 内容页（待翻译） | 12 | 🔄 |
| B3 | 收尾：sitemap/README/GLOSSARY + verify 全绿 + STATUS=done（README/GLOSSARY 已就绪） | - | 🔄 |

## B1 进展备注

- 工具链已验证端到端：spec→merge-tr→apply-pages→verify（core-concepts 锚点页通过：apply html=158/attr=26/flight=142，无 CJK 词中切割，残留=既有噪音同类）
- 修复：sync-fetch 资产过滤器（无扩展名页面链接误下载成文件）；apply-pages 增加 EXTERNAL_PAGES（training-partners/boss/landing 营销页指回原站）
- 排版统一：引号 ""（GLOSSARY 约定），「」已清零
- 家具块（侧栏/页脚）已按既有表口径合并进 13 个 sandcastle 页表

## 下一步

等子代理产出 glossary/agent-providers spec → merge → 继续剩余 sandcastle 页与 4 个内容页 → 全量 apply + verify → B1/B2 提交。
