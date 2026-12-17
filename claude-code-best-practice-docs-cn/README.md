# claude-code-best-practice-docs-cn

Claude Code 最佳实践中文文档站（非官方翻译）。上游：[shanraisshan/claude-code-best-practice](https://github.com/shanraisshan/claude-code-best-practice)（纯 Markdown 仓库，无站点工程），快照 `cee187ab`（v2.1.348，2026-12-16）。

## 站点形态

- **Astro 7 + Starlight 0.41** 自建（hub CI 标准变体）；设计方向 **M「手绘速写本」**：暖纸面 + 手绘歪斜框 + 便利贴 aside + 方格纸代码卡 + 便签 stats 首页；默认标准可读字体（Noto Sans SC），头部「字体：标准/手写」按钮切换 Long Cang 手写点缀（localStorage 持久化）
- 单语言中文：`defaultLocale: 'root'` + `lang: 'zh-CN'`（写 `'zh'` 会强制 `/zh/` 前缀搞挂 sidebar）

## 内容口径（124 篇 md 全部入站）

| 分区 | 页数 | 处理 |
|---|---|---|
| 开始（README/CLAUDE.md） | 2 | 全译（README 含 253 行表格与全部徽章） |
| 新手教程（Day 0/Day 1） | 5 | 全译 |
| 最佳实践 | 8 | 全译（settings 172KB / commands 41KB 大页分节翻译） |
| 技巧与窍门 / 工作流 / 实现示例 / 研究报告 | 35 | 全译 |
| 参考资料（changelog 12 + 逐字稿 8 + 演示 1） | 21 | 英文原文收录，页首「未译」说明条 |
| 附录（`.claude/`、`.codex/`、rpi、agent-teams 工具配置） | 53 | 4 反引号围栏原样收录，不翻译 |

路径映射：`tutorial/day0/README.md`→`tutorial/day0/index.md`、`changelog/**/changelog.md`→同名目录 `index.md`、`.claude/X`→`appendix/claude/X`、`development-workflows/rpi/.claude/X`→`appendix/rpi/X`、`agent-teams/.claude/X`→`appendix/agent-teams/X`、`!/video-presentation-transcript/1-video-workflow.md`→`presentation/1-video-workflow.md`。

## 本地运行

```bash
npm install
npm run dev                        # base '/'，http://localhost:4321/
DOCS_BASE=/docs-cn/claude-code-best-practice/ npm run build   # 带前缀构建（CI 同款）
```

GitHub Pages 部署由 hub 的 `deploy-pages.yml` 处理：CI 先对 `src/content/docs` 的 md 做三模式 sed（`](/`、`src="/`、`href="/` 统一补 `/docs-cn/claude-code-best-practice/` 前缀——README 的 HTML 徽章行是 `src/href` 形态，单靠 `](/` 一种盖不住），再 `DOCS_BASE=… npm run build`，产物 `mv dist ../_site/claude-code-best-practice`。

## 说明

- 翻译规范与术语见 `GLOSSARY.md`；每篇锚点映射在 `.translation-state/anchor-maps/`（原英文标题 | 中文标题 | 新锚点）
- 图片资产在 `public/!/`（上游徽章/缩略图全量，去 `.psd`）；正文引用一律根绝对 `/!/…`，由 CI sed 补前缀
- 非官方中文翻译，仅供学习参考；上游内容版权归原仓库作者所有
