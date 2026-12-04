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
| B0 | 探测+工具（sync-fetch/sync-diff/apply-pages）+ 全站 226 页 staging 取证 + twins + 工作清单 | - | ✅ |
| B1 | _chrome 共享串 + sandcastle 板块（索引 + 12 新页） | 13 | ⬜ |
| B2 | home + 新增 4 页（2 posts + 1 词典页 + the-home-repo-pattern）+ changed 11 页新串 | 12 | ⬜ |
| B3 | 收尾：sitemap/README/GLOSSARY + verify 全绿 + STATUS=done | - | ⬜ |

## 关键发现（B0）

- 更新集 = 清单 27 页 + **home**（首页不在上游 sitemap → 检查清单无指纹、真实可见变化漏报，本轮顺手纳入）
- **flight 层全站漂移**：检查脚本剥 script 哈希可见文本，探测不到客户端渲染层——上游全站换了促销横幅（Join the cohort→Get the course 等）、各页文章卡片列表、sandcastle 文档侧栏重构。按增量契约未列入清单的 199 页不动（旧 chunk+旧 flight 自洽，无死链）；此为系统性盲区，已回帖上报建议后续升级检查脚本（对 flight 子串层也做指纹）
- 工作量：28 页 need 2048 处填充 / 去重 1380 串（共享侧栏/促销/卡片标题归 _chrome 一次译好）
- 上游重新部署过（staging 抓取补了 100 个新 chunk 资产）

## 下一步

B1：_chrome 共享串 + sandcastle 板块翻译 → apply-pages 回填 → verify → commit/push/回帖。
