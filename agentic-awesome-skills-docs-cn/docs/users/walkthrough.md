# 演练：v8.2.0 发布版本维护清扫

## 概览

本演练记录了 2026-03-18 维护清扫之后，维护者侧针对 **v8.2.0** 完成的文档更新与发布版本发布工作。

## 已核验的变更

### 1. 社区 PR 批次已合入

- **PR #333**：修复了 `skill-anatomy` 与 `adapter-patterns` 中缺失的必需 frontmatter 字段
- **PR #336**：新增了 `astro`、`hono`、`pydantic-ai` 与 `sveltekit`
- **PR #338**：修复了 `browser-extension-builder` 中格式错误的 markdown
- **PR #343**：为 `devcontainer-setup` 补充了缺失的元数据标签
- **PR #340**：新增了 `openclaw-github-repo-commander`
- **PR #334**：新增了 `goldrush-api`
- **PR #345**：在 README 的来源致谢中加入了 `Wolfe-Jam/faf-skills`

### 2. 面向发布版本的文档已刷新

- **README.md**：
  - 当前发布版本更新为 **v8.2.0**
  - 发布版本摘要文字与已合入的 PR 批次保持一致
  - 贡献者致谢与最新合并集合保持同步
- **docs/users/getting-started.md**：
  - 版本标题更新为 **v8.2.0**
- **CHANGELOG.md**：
  - 新增了 **8.2.0** 的发布版本说明小节

### 3. 维护修复已核验

- **Issue #344**：将 `.claude-plugin/marketplace.json` 修正为使用 `source: "./"`，并为 Claude Code marketplace 条目补充了回归测试
- **.github/MAINTENANCE.md**：记录了 fork 门控工作流与过期 PR 元数据的维护者流程

### 4. 发布流程已执行

- `npm run release:preflight`
- `npm run security:docs`
- `npm run validate:strict`（诊断用，可选的阻塞项）
- `npm run release:prepare -- 8.2.0`
- `npm run release:publish -- 8.2.0`

## 预期结果

- 文档、changelog 与生成的元数据对发布版本状态的描述完全一致。
- 仓库已成功发布 `v8.2.0` 标签及对应的 GitHub Release。
