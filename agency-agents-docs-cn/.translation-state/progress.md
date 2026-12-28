# progress — agency-agents 增量同步（issue #36）

- 基线：9961388 → fd23acf（sync-changes.json，2026-12-28 生成）
- 页级口径：md；58 篇 changed + 5 篇 added + 0 removed = 63 篇
- 非 md 变更（scripts/*.sh|py、tools.json、workflows、LICENSE、.gitignore、convert-outputs.sha256）：仅参考不译
- 路径映射：README.md→catalog.md、CONTRIBUTING.md→contributing.md、integrations/*/README.md→integrations/*/index.md、integrations/README.md→integrations/index.md、SPONSORS.md→sponsors.md（新增映射）
- RESUME=0 全新开工；RUN_STARTED=2026-12-28T16:35:06Z

## 批次表

| 批 | 内容 | 页数 | 状态 | commit |
|---|---|---|---|---|
| B1 | 新增智能体：electrical-engineer、fea-abaqus-engineer | 2 | ✅ | 见 git log B1 |
| B2 | 集成+根级页：mcode、trae、sponsors 新增；integrations/index、aider、hermes、qwen、vibe、contributing、catalog 就地增量；astro.config 侧边栏+sponsors；落地页计数 326→331 | 10 | ✅ | 见 git log B2 |
| B3 | engineering modified 14 篇（frontend/pdf/data/database/realtime+email+voice+backend+network 组/rag+devops+mobile+incident+feishu 组） | 14 | ✅ | 2c5652dfe |
| B4 | marketing 3 + paid-media 1 + product 1 + project-management 2 | 7 | ⬜ | - |
| B5 | security 6 + testing 4 | 10 | ⬜ | - |
| B6 | support 5 + specialized 6 | 11 | ⬜ | - |
| B7 | design 3 + game-development 6 | 9 | ⬜ | - |
| 收官 | 全量构建+锚点校验+残留检查+README 计数刷新+终态 | - | ⬜ | - |

## 下一步

B1 开工。
