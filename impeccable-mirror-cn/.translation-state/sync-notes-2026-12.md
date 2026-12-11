# 2026-12 增量同步工作说明（各批 agent 必读）

上游全站重建。模板层已由脚本统一处理（header/footer/consent/docs 侧栏已注入译文），
agent 只负责：**head 区 + main 正文 + 页面专属 UI**。

## 每页输入

- `site/<page>/index.html.scaffold` — 编辑目标（模板区已中文，head+正文仍英文）
- `site/<page>/index.html` — 旧中文页（**只读参考**，同句复用其措辞）
- 机械分类提示：`template-only`（正文结构/代码与旧版全等，只需核对+翻译 head）
  或 `content-changed`（正文有实质变更）

## 铁律（同 TRANSLATION-BRIEF.md，另加同步特有项）

1. 只 Edit scaffold 文件，小片段替换，绝不整文件重写；标签/class/id/href/data-*/`<script>` 逻辑/`<style>` 一律不动。
2. **逐段对照**：先读英文原文，再对照旧中文译文——语义一致（允许措辞差异）→ 中文原样保留；英文有旧译未覆盖的实质变化 → 按旧风格改写该段。不许因为「英文和中文措辞不逐字对应」就重写旧译文。
3. `<pre><code>` 代码块内容以 scaffold 里的**新英文**为准（上游可能改了命令/输出），逐字复制不译；**prompt 式示例**（代码块里的自然语言指令）沿用旧页处理法：命令 token（`/impeccable polish`、`$impeccable`）保留英文，自然语言部分译中文。
4. `<title>`：命令页 `polish 命令 | Impeccable（汉化版）`；普通页 `<原题中文> | Impeccable（汉化版）`。
   meta description、og:title、og:description、twitter:*、JSON-LD 的 name/description 译文案，URL 不动。
5. 「On this page」→「本页内容」，「N sections」→「N 个小节」，目录项随章节标题译。
6. 术语（新增定稿）：Pro/Loop/Slop/Live 保持英文；Team（产品名）→ 团队；Pricing → 定价；Brand → 品牌；
   credits → 额度；personas → 人物画像；journeys → 旅程；pull request → 拉取请求；sign in → 登录；
   critique → 评审；detector → 检测器；harness → 宿主。其余按 TRANSLATION-BRIEF.md 译法表。
7. **清单外页面不许创建**：侧栏/页脚里的 /docs/pro、/pricing 等 14 个链接保留现状（脚本已加前缀），
   不翻译、不删除、不改为官方 URL——等 issue #11 用户裁决。
8. slop 目录磁贴（`.slop-tile`）：名称与 meta 文字照常翻译；href 已由脚本指向官方绝对 URL，不碰。
9. consent 横幅、header、footer、docs 侧栏均已注入中文译文——**不要动这些区域**；
   若发现区域里有漏译的英文（不该发生），报告而不是自行改。

## 完成后（agent 自检）

`node tools/sync-check.mjs <page>` 必须 PASS；再跑
`node tools/residue-check.mjs site/<page>/index.html` 把残余英文清到合理范围
（工具名/命令/代码 token 属白名单，允许保留）。

## 批次划分

B1 资源+模板+工具（本说明所在批）；B2 docs 索引+命令页×10；B3 命令页×11；
B4 命令页×10；B5 tutorials×4；B6 designing/live-mode/slop/privacy/cases/neo-mirai/brand；
B7 sitemap 补 brand + 全站校验收官。首页（root）本轮**不动**（不在清单，已随问题提交 issue）。
