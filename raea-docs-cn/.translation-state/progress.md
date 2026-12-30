# raea 镜像汉化进度（issue #42）

## 状态
- 阶段：**全部完成（A→B→C）** · STATUS=done
- SITE_MODE=mirror · DEPLOY_MODE=auto · SCOPE=全站（157 页）
- 交付物：`site/` 724 文件 53MB（159 个翻译页面 + 全量资产/懒加载 chunk），CI 纯拷贝零构建

## 批次表

| 批次 | 内容 | 页数/量 | 状态 | commit |
|---|---|---|---|---|
| P0 脚手架 | gitignore + 状态目录 | - | ✅ | cd542e363 |
| P1 探边+抓站 | sitemap 157 页 + hero-stage 应用 + 资产（视频 43-57MB 级不抓） | 284 文件 26MB | ✅ | 65679fec1 |
| P2 TM 抽取+分片 | 11,498 唯一串 / 38 分片 + GLOSSARY | ~91 万字符 | ✅ | 65679fec1 |
| P3 工具链补全 | 验证三件套 + serve + progress 初始化 | - | ✅ | d092de90b |
| P4 翻译·共区 | chrome/docs/start/ref-settings | 592 串 | ✅ | 7570fe76d |
| P5 翻译·教程/概念/指南 | concepts/tutorials/guides | 1,029 串 | ✅ | 07a15f528 / 1c52686da |
| P6 翻译·whats-new | 更新日志 17 页 | 931 串 | ✅ | cf5b462f3 / 3beef34b6 |
| P7 翻译·营销页 | root 全部（首页/video/games/why/pricing/vs…） | 1,168 串 | ✅ | 2c9a9fed0 |
| P8 翻译·CLI 参考 | ref-cli 91 页 | 2,134 串 | ✅ | 6684b9b2f / 848482351 / 9ebe38264 |
| P9 翻译·SDK 参考 | ref-sdk 全部 | 5,847 串 | ✅ | 2e733d665 / eea821275 及后续 5 波 |
| P10 404 页增量 | 404 内容轮换页重抓 + 增量翻译 | 195 串 | ✅ | （见 git log「ref-cli 5-6」批次后） |
| P11 验证终态 | link-check CLEAN + residue-check CLEAN + headless 浏览器全页验证 | - | ✅ | 最终提交 |
| P12 阶段 C | sites.json + deploy-pages.yml + README×3 + gen-index | - | ✅ | 最终提交 |

## 工具链（tools/）
- download.mjs 抓站（sitemap 驱动 + 资产/懒加载 chunk 深扫；视频不抓、media.raea.io 外域指官方、404 页只抓一次防漂移）
- extract.mjs + lib-seg.mjs：保护区间 + ⟦i⟧ 行内标签 / «N» 受保护内容 双 token 抽取，11,683 唯一串
- shard.mjs：38+1 分片（chrome/root/whats-new/ref-cli/ref-sdk…）
- apply.mjs：译文回填（--strict 零缺口零 token 错位）+ URL 前缀改写（/docs-cn/raea；/download /account /api /docs/*.md /docs/reference/files/ 指官方）+ lang=zh-CN + CSS url 改写 + **JS base shim**（location.pathname 剥前缀，机械改写）+ **bundle 文案 TM 原位替换**（营销页客户端重渲染数据源）
- link-check.mjs / residue-check-html.cjs / serve.cjs：验证三件套

## 终检结论
- link-check：**LINKS CLEAN**（豁免：视频不镜像/邮件保护运行时解码/官方 301 落地页）
- residue-check：**CLEAN**（白名单：JS 渲染 UI 名、API 标识符、报错原文、引用标题）
- headless 浏览器（playwright chromium）实测带前缀镜像：首页 2127 CJK、docs 枢纽 1023 CJK、tour 页 1114 CJK、pricing 1363 CJK、why 900 CJK，全站无客户端 404 视图，主题/导航/hero-stage 正常

## GLOSSARY
已建并全程注入子代理：智能体/合成/工作区/成片/收件箱/素材库/静帧 等核心词 + 不译名单。终检无术语分歧需回写。

## 锚点状态
mirror 管线不改 URL 路径与页内 # 锚点（与上游一致），无锚点重算需求；headings slug 未动，目录跳转正常。

## 下一步（收官）
- workflow 按 DEPLOY_MODE=auto 自动合并 master 并部署 → https://lif3ng-vibe.github.io/docs-cn/raea/
- 部署后可用浏览器抽查：首页 / pricing / docs/tutorials/tour / hero-stage
