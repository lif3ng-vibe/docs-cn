# B9 锚点映射——design-windows-code-signing.md（B9 新增页翻译，无既有中文版）

行格式：`原英文标题 | 中文标题 | 新锚点`（新锚点 = 中文标题的 github-slugger slug：CJK 保留、拉丁小写、空格转 -、去全角标点；已用项目内 node_modules/github-slugger 实测）。
上游 docs/design-windows-code-signing.md（144 行英文，段落硬换行）为新增页：H1 `Design: signing the Windows release in CI` 落进 frontmatter title「设计：在 CI 中为 Windows 发行签名」，H1 不在正文重复。结构 = 状态粗体段 1 段 + 8 个 ## 节（签哪些东西：4 列表头为 3 列 × 5 行（`Artifact`/`Sign it?`/`Why` 列保留原文取值，说明列翻译）；首次签名请求前 2 段；release.yml 位置 1 段 + 3 步编号 + 2 段；审批 4 段；标识符与密钥 2 项列表 + 2 段；Windows 预期 2 段；实施差异 5 项；SignPath 问题 3 项），全部逐段完整翻译，无跳段、无删行。
本页自锚链接 1 处：`#where-the-implementation-differs` → `#实施与设计的差异`（本页中文标题 slug，末节标题与之一致）。站内出链 1 处：[code-signing-policy.md](code-signing-policy.md) → `/code-signing-policy/`（落地页）。清单外目标 0 处；signpath.org/terms、docs.signpath.io、learn.microsoft.com（Smart App Control/SmartScreen）、ccadb.my.salesforce-sites.com、GitHub issue #2772 均为上游原文外链，保持绝对链接原样。
术语：受信任发布（trusted publishing）、版本偏差无涉；Authenticode、SignPath Foundation、Smart App Control、SmartScreen、GlobalSign、Scoop、NSIS、PE、SBOM、OIDC、attestation、zip、tag、job、runner、workflow、fork、organization id、origin verification、Trusted Root Program 不译或按机构名保留；`ai-memory.exe`、`ai-memory-windows-x86_64.zip`、`install.ps1`、`ai-memory-hooks.tar.gz`、`.msi`、`-setup.exe`、`.sha256`、`unsigned-windows-exe`/`signed-windows-exe`、`signpath/github-action-submit-signing-request`、`wait-for-completion-timeout-in-seconds`、`needs`、`docker-manifest`、`test-signing`/`release-signing`/`unsigned`、`SIGNPATH_API_TOKEN`、`check-secrets`、`cargo-nextest` 0.9.154、`Swatinem/rust-cache`、`windows-cross`、`windows-build`/`windows-sign`/`windows`、`github-release`/`scoop`/`aur`、`Get-AuthenticodeSignature`、`Valid`、`v*`/`v*.*.*`、`workflow_dispatch`、`.github/workflows/windows-release.yml`、`release.yml`、`ai-memory-cli`、`ai-memory setup`、`ai-memory upgrade`、v3.7.5/3.8.1–3.8.5 版本号均不译。
粗体闭合红线核对：状态句按红线改写为「**状态：已实施；证书待发期间，3.8.1、3.8.2、3.8.3、3.8.4 与 3.8.5 均未签名发布**。这是……」——句号移出粗体；正文其余粗体仅此 1 处，无 `**……。**后文` 违规。表内「初期不签」等取值列译文置于「签吗」列，属说明性译文而非代码取值。

## What to sign | 签哪些东西 | 签哪些东西
## Work to finish before the first signing request | 第一次签名请求前要完成的工作 | 第一次签名请求前要完成的工作
## Where it goes in `release.yml` | 它在 release.yml 中的位置 | 它在-releaseyml-中的位置
## Approval | 审批 | 审批
## Identifiers and the secret | 标识符与密钥 | 标识符与密钥
## What to expect on Windows | 在 Windows 上可以期待什么 | 在-windows-上可以期待什么
## Where the implementation differs | 实施与设计的差异 | 实施与设计的差异
## Questions for SignPath | 提给 SignPath 的问题 | 提给-signpath-的问题
