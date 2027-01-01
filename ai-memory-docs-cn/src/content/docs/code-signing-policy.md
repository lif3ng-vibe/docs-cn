---
title: "代码签名政策"
description: "签名已配置完成、正在等待证书：Windows 发布将携带经 SignPath Foundation 签名的 `ai-memory.exe`；本页给出签名发布遵循的政策，以及基金会条款要求的隐私与卸载信息。"
source: "https://github.com/akitaonrails/ai-memory/blob/main/docs/code-signing-policy.md"
---

**状态：签名已配置完成，正在等待证书**。Windows 发布将携带一个经 SignPath Foundation 签名的 `ai-memory.exe`——该基金会免费为开源项目提供证书。项目已于 2026-12-20 提交申请，基金会已接受；证书签发后，签名发布即开始。截至 3.8.5（含）的发布均未签名，请[校验它们的校验和](#今天如何校验一个下载)。进度在 [#2772](https://github.com/akitaonrails/ai-memory/issues/2772) 追踪。

本页其余部分是签名发布所遵循的政策，以及 [基金会条款](https://signpath.org/terms)所要求的隐私与卸载信息。

## 署名

签名发布带有如下声明：

> Free code signing provided by [SignPath.io](https://about.signpath.io),
> certificate by [SignPath Foundation](https://signpath.org)

（即：由 [SignPath.io](https://about.signpath.io) 提供免费代码签名，证书由 [SignPath Foundation](https://signpath.org) 颁发。）

Windows 显示「SignPath Foundation」为 `ai-memory.exe` 的发布者，因为证书颁发给了基金会。

## 团队角色

| 角色 | 成员 | 该角色做什么 |
|---|---|---|
| Authors（作者） | [@akitaonrails](https://github.com/akitaonrails) | 无需他人评审即可更改仓库。这是唯一拥有写权限的账号。 |
| Reviewers（评审者） | [@akitaonrails](https://github.com/akitaonrails) | 评审其他任何人的每个 pull request，并在合并之前把结果记录为一条 GitHub review，自 2026-12-20 起执行。 |
| Approvers（批准者） | [@akitaonrails](https://github.com/akitaonrails) | 逐一手动批准或拒绝每个签名请求。 |

其他所有人经由 [pull request](https://github.com/akitaonrails/ai-memory/pulls) 贡献。评审覆盖构建脚本与 CI workflow，也覆盖源代码，因为签名是在为这些东西的产物作保。在该日期之前合并的 pull request 可能没有记录 GitHub review。

表中每个账号都必须使用多因素认证（multi-factor authentication）。GitHub 账号已开启；SignPath 账号就用该 GitHub 账号登录。签名请求由一个只能提交的 SignPath CI 用户提交，批准者逐一手动批准每个发布签名请求。

## 哪些东西会被签名

- 只有 `ai-memory.exe`：由 [`release` workflow](https://github.com/akitaonrails/ai-memory/blob/main/.github/workflows/release.yml) 调用的 [`windows-release` workflow](https://github.com/akitaonrails/ai-memory/blob/main/.github/workflows/windows-release.yml) 从一个版本 tag、在 GitHub 托管的 runner 上、从本仓库构建。
- 每个发布都需要自己的手动批准。批准者核对该请求来自那个 workflow，以及该发布的 tag 与 commit。
- 其他项目的二进制绝不用这张证书签名。ai-memory 所用的 Rust 与 C 库都从源码编译进 `ai-memory.exe`。
- 桌面安装器是一个未签名的预览版，不随发布附上，因此暂时不在范围内。

## 隐私政策

ai-memory 记录你的编码会话，供之后的会话使用。它没有遥测、分析或崩溃上报，也从不在后台检查更新。它记录的内容发送给你配置的 ai-memory 服务器，该服务器默认在你自己的机器上 `127.0.0.1:49374` 运行。

默认会发生一次传输：首次服务器启动会从 Hugging Face 下载一个嵌入模型。它不发送你的任何数据，但 Hugging Face 及其 CDN 会看到你的 IP 地址与请求时间。`ai-memory setup` 与 `ai-memory init` 会在那次启动之前说明这一点，并给出关闭它的设置。截至 3.7.6（含）的发布不显示该提示。

| 连接 | 默认 | 发送什么 | 如何关闭 |
|---|---|---|---|
| 通向你配置的 ai-memory 服务器的生命周期钩子（lifecycle hook） | 对你用 `setup`、`install-hooks` 或 `ai-memory run` 接线的每个智能体开启 | 你的提示词与有界的工具活动，先经[尽力而为的凭据脱敏（redaction）](/security/) | `ai-memory uninstall --only hooks --apply`，或用 [`[capture] ignore_paths`](/marker-file/) 排除路径 |
| 把磁盘上已有的智能体历史导入同一台服务器 | 开启，每个空项目一次 | 该项目更早的本地会话，以同样方式脱敏 | `backfill_on_start = false` |
| 来自 `huggingface.co` 的本地嵌入模型（约 87 MB，一次） | 开启 | 一次文件下载，不含你的数据 | `embedding_provider = "none"`，或[离线安装这些文件](/airgapped-install/) |
| 语言模型提供方（provider） | 关闭 | 会话记录与页面文本 | 保持 `llm_provider`、`llm_fallbacks` 与 `[llm.<task>]` 各表不设置 |
| 托管嵌入提供方 | 关闭 | 每个已存储页面的文本 | 保持 `embedding_provider` 不设置或设为 `"local"` |
| 搜索重排器（reranker） | 关闭 | `llm` 与 `decisions-choice` 把查询与候选片段发给提供方；`local` 只从 `huggingface.co` 下载一个模型 | 保持 `reranker` 不设置 |
| 准入 webhook（admission webhook） | 关闭 | 页面路径、元数据与文本，发往你设置的 URL | 一个都不配置 |
| `ai-memory upgrade`、`install.ps1`、`install.sh` | 仅在你运行它们时 | 一次版本查询与一次从 GitHub 的下载 | 不要运行它们 |
| 提供方与 OIDC 登录（`ai-memory auth login`） | 仅在你运行它们时 | 凭据，发往你登录的服务；token 刷新时会再次发送 | 不要登录，或移除该凭据 |
| Claude Desktop 连接（`npx mcp-remote`） | 仅在你接线 Claude Desktop 时 | Claude Desktop 启动它时从 npm registry 下载一个包，不含你的数据 | `ai-memory uninstall --only mcp --apply` |

如果你把 ai-memory 指向别人运行的服务器，那个人就能读到你的会话记录在那里的内容。你 clone 的仓库无法把捕获重定向到你未曾自己注册的服务器。

[`DATA_HANDLING.md`](https://github.com/akitaonrails/ai-memory/blob/main/DATA_HANDLING.md) 有完整说明，包括存储、保留与删除。你连接的服务遵循它们自己的政策：[Hugging Face](https://huggingface.co/privacy)、[GitHub](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement)、[npm](https://docs.npmjs.com/policies/privacy)，以及你配置的任何模型提供方。你与 ai-memory 一起使用的编码智能体有自己的连接与自己的隐私政策。

## 系统改动与卸载

`ai-memory setup` 会打印它将改动什么，并等待你确认。`ai-memory setup --plan` 打印同一份计划后退出。在 Windows 上，setup：

- 创建数据目录；
- 在 `HKCU\Software\Microsoft\Windows\CurrentVersion\Run` 下添加一个 `ai-memory` 值，在你登录时启动服务器（`--no-service` 跳过它）；
- 改动你选中的每个智能体的配置，且在改动前先为每个被触碰的文件写一份带时间戳的备份。

`install.ps1` 会把安装目录加进你的用户 `PATH`，除非设置了 `AI_MEMORY_NO_MODIFY_PATH=1`。第一次 `ai-memory run <agent>` 会在该智能体尚未接线时接线它；`--no-autowire` 阻止这一点。

`ai-memory uninstall` 会列出它将移除什么，`ai-memory uninstall --apply` 执行移除。你存储的记忆会保留，除非加上 `--purge-data`——它还会删除 wiki、数据库与原始记录。删除数据目录本身即可清掉剩下的东西，例如配置、token 与下载的模型。然后删除 `%LOCALAPPDATA%\Programs\ai-memory` 及其在用户 `PATH` 里的条目；如果用 Scoop 安装，则运行 `scoop uninstall ai-memory`。

## 今天如何校验一个下载

签名发布也可以用 `Get-AuthenticodeSignature` 校验；发布者显示为 SignPath Foundation。校验和仍然适用于每个发布。每个发布压缩包旁边都有一个 `.sha256` 文件，`install.ps1`、`ai-memory upgrade` 与 Scoop 都会拒绝不匹配的压缩包。要手工校验一个，请按 [`docs/windows.md` 里的 PowerShell 步骤](/windows/#当-smart-app-control-拦截-ai-memoryexe-时)操作。校验和只能证明文件就是该发布所发布的那一个，不能像签名那样指认发布者。

## 报告问题

漏洞请按 [`SECURITY.md`](https://github.com/akitaonrails/ai-memory/blob/main/SECURITY.md) 所述私下报告。如果你发现某个签名文件违反基金会规则，也可以报告给 [support@signpath.io](mailto:support@signpath.io)。
