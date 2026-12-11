# impeccable-mirror-cn 增量同步进度（2026-12-11）

上游 https://impeccable.style 全站重建：42 个受跟踪页全部变更 + 新增 brand 页；
模板层大改（页头加 Pro/Pricing、页脚重构为 Product/Company/Legal 三组、
docs 侧栏重组并新增 Pro and Team / Loop 分区、新增 cookie 同意横幅、全部资源 hash 更新）。

## 任务参数

- issue #11（label sync），DEPLOY_MODE=auto，范围过滤=无，OVER_THRESHOLD=0
- 变更清单 = sync-changes.json：added=[brand]，changed=42，removed=[]（无删除）
- 站点目录：`site/`（产物镜像，就地替换，无构建）

## 批次

| 批 | 内容 | 页数 | 状态 | commit |
|---|---|---|---|---|
| B1 | 资源抓取 + 模板汉化表 + 脚手架/改写工具（试点拼接验证通过，未产出页面译文） | 0 页 | ✅ | b2e70514 |
| B2 | docs 索引页 + docs 命令页 1–10（impeccable,init,document,extract,shape,critique,audit,polish,bolder,quieter） | 11 | ⬜ | — |
| B3 | docs 命令页 11–21（distill,harden,onboard,animate,colorize,typeset,layout,delight,overdrive,clarify,adapt） | 11 | ⬜ | — |
| B4 | docs 命令页 22–31（optimize,live,generate,context,new-work,improve-design,config,detector,hooks,doctor） | 10 | ⬜ | — |
| B5 | tutorials 索引 + 3 教程页 | 4 | ⬜ | — |
| B6 | 营销页：designing、live-mode、slop、privacy、cases/neo-mirai + 新增 brand 页 | 6 | ⬜ | — |
| B7 | 集成收尾：sitemap.xml 补 brand、全站校验（residue/link/smoke）、progress 终态 | — | ⬜ | — |

（上表由各批完成后回填 commit 号）

## 下一步

**已暂停：needs-input**（issue #11 已回帖提问，等用户 /reply 裁决清单外变更后 RESUME=1 续跑）：

1. 按裁决执行清单外部分（14 新页 + 首页收录与否 / slop 目录链接策略 / 6 个模板外页是否刷模板）
2. B2–B7 按既定批次推进：docs 索引+命令页 ×31 → tutorials ×4 → 营销页 ×5 + brand 新页 → sitemap 补 brand + 全站校验
3. 每批 commit+push+回帖；全部完成后 progress 与 git log 对齐 → STATUS=done

## 清单外事项（issue #11 已提问，等 /reply）

- 上游 sitemap 滞后：侧栏/页脚新增链接指向 14 个清单外新内容页
  （/docs/cli|pro|pro-setup|loop|personas|account|teams|reviews|credits + /pro|/team|/loop|/pricing|/terms）——本轮链接保留镜像内前缀，等用户裁决是否下轮收录翻译
- 首页（/）不在检查器跟踪范围（根路径被归一化丢弃），上游同样重建——本轮不动，随上条一并提问
- slop 新版静态目录 ~90 个 /slop/* 样例详情页链接 → 指回官方绝对 URL（沿旧页 CTA 先例）
- sitemap 外既有镜像页（gallery/research/changelog/neo-mirai/docs/design-system/docs/image-generation）本轮不动（清单保护）
