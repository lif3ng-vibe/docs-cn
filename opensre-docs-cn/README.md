# opensre-docs-cn — OpenSRE 文档中文版（非官方翻译）

[OpenSRE](https://www.opensre.com/) 官方文档站（Mintlify）的完整简体中文镜像项目。收录取自 [Tracer-Cloud/opensre](https://github.com/Tracer-Cloud/opensre) 仓库 `docs/` 目录。

> **非官方翻译声明**：本项目为社区汉化，与 OpenSRE / Tracer Cloud 官方无关。以英文原版为准；翻译问题请在 [docs-cn](https://github.com/lif3ng-vibe/docs-cn) 仓库提 issue。
>
> - 上游文档源：https://github.com/Tracer-Cloud/opensre（`docs/`）
> - 快照 commit：`d3d0af888005dd6ed29cb5a5ec7223c6150b1fdf`（2026-11 快照，一次性翻译，不做上游自动同步）
> - 翻译范围：docs.json 导航全部 125 页 + snippets 组件 2 文件；44 个孤儿页（daily-updates 日报树、工程文档等，无导航无入链）与 1 个示例运维手册资产（`snippets/runbooks/checkout-high-latency.md`，正文以其上游 GitHub URL 为引用示例）保持英文

## 本地运行

```bash
npm install
npm run dev        # http://localhost:4000
```

前置要求：Node.js ≥ 18（`package.json` engines）。

## 构建 / 校验

```bash
npm run validate   # Mintlify 结构与死链校验
npm run export     # 导出静态镜像（产物 export.zip）
```

CI 部署链（docs-cn hub）：`npm run export` → 解包 → `DOCS_BASE=/docs-cn/opensre node scripts/prefix-dist.mjs <dist>` 加 Pages 子路径前缀 → 纯拷贝进 `_site/opensre`。线上地址：https://lif3ng-vibe.github.io/docs-cn/opensre/

## scripts/ 工具

| 脚本 | 用途 |
|---|---|
| `prefix-dist.mjs` | 导出产物加 `/docs-cn/opensre` 前缀（href/src/srcset + 水合数据 assetPrefix，剔除 air-gap 启动器） |
| `verify-anchors-cn.mjs` | 对导出 dist 做全站锚点核对（页内 + 跨页，对照真实 heading id） |
| `repair-anchors-cn.mjs` | 跨页英文锚点回修（dist-en 旧 id + dist-cn 新 id + `.anchor-maps-opensre/` 映射三方核对；`--apply` 生效） |
| `smoke-serve.mjs` | 按部署前缀本地起 http server 冒烟 |

翻译逐文件标题映射存于仓库根 `.anchor-maps-opensre/<批次>/`（内容根之外，防 validate 误扫）。

## 已知限制

- 匿名导出无搜索索引（Mintlify 导出通病，搜索钮不可用）
- 页面内嵌交互（登录、云端演示）指向线上服务，镜像环境不适用
