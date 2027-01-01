# B6 锚点映射——code-signing-policy.md（B6 新增页翻译，无既有中文版）

行格式：`原英文标题 | 中文标题 | 新锚点`（新锚点 = 中文标题 github-slugger slug：CJK 保留、拉丁小写、空格转 -、去全角标点；已用项目内 node_modules/github-slugger 实测）。
上游 docs/code-signing-policy.md（136 行英文）为新增页：H1 `Code signing policy` 落进 frontmatter title「代码签名政策」，H1 不在正文重复。中文成品 63 行，含 2 张表与 1 个引语块，全部逐段完整翻译（表格表头与说明列翻译，命令/取值列保留原文）。
SignPath 署名引语块保留英文原文（法律声明文本），紧随其后给出中文释义括注；「SignPath Foundation」「SignPath.io」产品名不译。
本页自锚链接 1 处：`#checking-a-download-today` → `#今天如何校验一个下载`（页首段），见下表。
站内出链：`](/security/)`、`](/marker-file/)`、`](/airgapped-install/)`（B6 本同步新增页，可链接尚未落地）、`](/windows/#当-smart-app-control-拦截-ai-memoryexe-时)`（锚点取自 B3 windows.map.md）；清单外目标已改为上游 GitHub blob 绝对链接：`DATA_HANDLING.md`、`SECURITY.md`、`.github/workflows/release.yml`、`.github/workflows/windows-release.yml`；SignPath/GitHub/npm/Hugging Face 外链保持上游原绝对链接。
粗体引导句按 CJK 粗体闭合红线改写：`**Status: signing is set up and waits on the certificate.**` → `**状态：签名已配置完成，正在等待证书**。`（句号移出粗体）。

## Attribution | 署名 | 署名
## Team roles | 团队角色 | 团队角色
## What gets signed | 哪些东西会被签名 | 哪些东西会被签名
## Privacy policy | 隐私政策 | 隐私政策
## System changes and uninstall | 系统改动与卸载 | 系统改动与卸载
## Checking a download today | 今天如何校验一个下载 | 今天如何校验一个下载
## Reporting a problem | 报告问题 | 报告问题
