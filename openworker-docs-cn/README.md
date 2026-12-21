# openworker-docs-cn — OpenWorker 中文文档（非官方汉化镜像）

对 [OpenWorker](https://openworker.com/)（上游仓库 [andrewyng/openworker](https://github.com/andrewyng/openworker)，快照 commit `83dc779`，快照日期 **2026-12-08**）的**非官方中文翻译**，部署于 `/docs-cn/openworker/`。

## 站点构成

| 部分 | 来源 | 形态 |
|---|---|---|
| 营销首页 + Desktop 产品页 | https://openworker.com/（闭源） | 静态 HTML 就地翻译（`marketing/`，资产 53 件已本地化，路径相对化） |
| Harness SDK 文档（26 页） | 上游仓库 `docs/harness/guides/` | 上游原班 Astro 工程（`docs-site/`）构建，`OW_DOCS_BASE=/docs-cn/openworker/docs/sdk` |
| Desktop 用户指南（21 页） | 上游仓库 `docs/desktop/guides/` | 同上，`OW_DOCS_BASE=/docs-cn/openworker/docs/desktop` |

## 本地构建

前置：Node ≥ 22（读自 astro 5 engines）。

```sh
cd docs-site
npm ci
# SDK 文档（dist/）
OW_DOCS_PRODUCT=sdk OW_DOCS_BASE=/docs-cn/openworker/docs/sdk npm run build
# Desktop 文档（dist-desktop/；顺序执行，public/examples 按产品刷新；desktop:build 同步为 dist-desktop 生成 pagefind 索引）
OW_DOCS_PRODUCT=desktop OW_DOCS_BASE=/docs-cn/openworker/docs/desktop npm run desktop:build
```

校验：`python3 scripts/verify-built.py dist /docs-cn/openworker/docs/sdk sdk`、`python3 scripts/verify-built.py dist-desktop /docs-cn/openworker/docs/desktop desktop`（已加镜像适配：跨产品内链 `/docs-cn/openworker/docs/sdk` 跳过单产品 dist 存在性检查）。

组装部署（hub CI）：

```
_site/openworker/
├── index.html                  # marketing/index.html（+ desktop/、assets/）
├── docs/sdk/…                  # docs-site/dist
└── docs/desktop/…              # docs-site/dist-desktop
```

## 翻译范围与已知限制

- **全站汉化**：文档 47 页正文/标题/表格/锚点、站点 UI 文案（布局/搜索/源码抽屉/404/复制反馈）、两个营销页可见文本与 aria 属性。
- **保持英文**（按约定不译）：代码块与代码示例、行内代码、命令、环境变量、配置键、报错原文、产品/供应商名；营销页点「Code」后由 JS 注入的代码示例与说明（数据在 JS 内，按闭源镜像红线不动 JS）；`docs/` 中未被 `pages.json`/`desktop-pages.json` 收录的仓库内部文档与链接到的子仓库 README（指向 GitHub 原文）。
- **法务页**：隐私条款/服务条款（/privacy.html、/terms.html）不在翻译范围，链接指回源站原文（法律文本不宜机翻）。
- 上游一致性测试 `product.test.mjs` 已随汉化适配（英文 UI 标签交叉校验移除，示例数据校验保留）；`verify-built.py` 增加跨产品内链豁免。锚点映射逐文件存于 `.anchor-maps/`，跨页 fragment 已统一 resolver 对齐并经构建校验。
- 一次性快照翻译，不做上游持续同步；后续同步以上述 commit 为基线手动 diff。
