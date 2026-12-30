# raea 镜像汉化进度（issue #42）

## 状态
- 阶段：**A 翻译中**（TM 分片并行翻译）
- SITE_MODE=mirror · DEPLOY_MODE=auto · SCOPE=全站（157 页）

## 批次表

| 批次 | 内容 | 页数 | 状态 | commit |
|---|---|---|---|---|
| P0 脚手架 | gitignore + 状态目录 | - | ✅ | （见 git log） |
| P1 探边+抓站 | 157 页 + hero-stage 应用 + 资产 284 文件 26MB | 157 | ✅ | （见 git log） |
| P2 TM 抽取+分片 | 11,498 唯一串 / 38 分片 + GLOSSARY | - | ✅ | （见 git log） |
| P3 分片翻译 | chrome/docs/start/settings 已派发，其余排队 | - | ⬜ 进行中 | - |
| P4 回填 site/ | apply.mjs 全量回填 + 补译缺口 | 159 | ⬜ | - |
| P5 验证 | link-check + residue-check + serve 冒烟 | - | ⬜ | - |
| P6 阶段 C 五处同步 | sites.json/deploy-pages.yml/README×3/gen-index | - | ⬜ | - |

## 工具链（tools/）
- download.mjs 抓站（视频不抓：43-57MB 级；media.raea.io 外域指官方；/download /account /api 保持官方）
- extract.mjs + lib-seg.mjs：保护区间 + ⟦i⟧ 行内标签 / «N» 受保护内容 双 token 抽取
- shard.mjs：38 分片（chrome/root/whats-new/ref-cli/ref-sdk…），~30K 源字符/片
- apply.mjs：译文回填 + URL 前缀改写（/docs-cn/raea）+ lang=zh-CN + CSS url 改写
- link-check.mjs / residue-check-html.cjs / serve.cjs：验证三件套

## 译文产出约定
- data/shards/<name>.en.jsonl → 子代理译出 <name>.zh.jsonl（可加 .zh.2.jsonl 分卷），{h, z} 一一对应
- token 纪律：⟦i⟧ 与 «N» 原样保留（数量编号不变，位置可调）

## GLOSSARY
已建：智能体/合成/工作区/成片/收件箱/素材库/静帧 等核心词 + 不译名单。终检分歧回写「终检补充批次」表。

## 锚点状态
mirror 管线不改 URL 路径（与上游一致），无锚点重算需求；页内 # 锚点随 HTML 原样保留。

## 下一步
1. 等 chrome/docs/start/settings 分片回来 → 校验 token 完整性 → 派发其余 34 片（并发 ≤2）
2. 全部译完 → apply.mjs --strict 回填 → link-check + residue-check → serve 冒烟
3. 阶段 C：sites.json + gen-index + deploy-pages.yml（纯拷贝零构建）+ README×3 + GLOSSARY/progress 刷新 + STATUS=done
