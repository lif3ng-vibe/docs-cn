# codegraph 增量同步进度（issue #12）

- 上游：colbymchenry/codegraph，基线 c6aaa20358cd6adcd04b87bdef8e5803ad146f3a → 当前 9eb93750a29fdb5828935cb4988b71dc7406df75
- 范围：上游 `site/src/content/docs/**` 页级口径（初译口径 18 页不变）；清单内另含 `site/astro.config.mjs`（侧栏新条目）与 `site/src/pages/index.astro`（落地页一行文案）
- 仓库级 md（docs/design/*、README、AGENTS.md 等 67 个）非站点发布内容，初译未覆盖，本次不译（与初译口径一致）
- 上游 removed：仅 `vitest.config.ts`（非站点文件，无页面删除）

## 批次表

| 批次 | 内容 | 页数 | 状态 |
|---|---|---|---|
| B1 | getting-started 6 页 + core-concepts 2 页 + troubleshooting | 9 | ✅ |
| B2 | guides 3 页修订 + guides/viewer 新页全译 + astro.config 侧栏条目 + index.astro 落地页文案 | 5 | ✅ |
| B3 | reference 4 页（cli.md 重写级） | 4 | ⬜ |
| 收尾 | 带 base 构建演练 → progress 对齐 → STATUS=done | - | ⬜ |

## 下一步

B3：reference/cli.md 按 EN 重写级 diff 重建中文（新增 status/implementations/context/cycles/ui 节与「命名符号」「callers 与 impact」「files」小节）；integrations.md 支持列表改为带配置路径的详表；languages.md 补 8 个新语言行；mcp-server.md 增补升级/服务器选项/敏感文件夹节。
