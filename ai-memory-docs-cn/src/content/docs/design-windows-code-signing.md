---
title: "设计：在 CI 中为 Windows 发行签名"
description: "把 `ai-memory.exe` 的 Authenticode 签名接进 `release.yml` 的 SignPath Foundation 方案：工件取舍、三作业拆分、人工审批等待、标识符与密钥、Smart App Control/SmartScreen 预期，以及实施与设计的差异。"
source: "https://github.com/akitaonrails/ai-memory/blob/main/docs/design-windows-code-signing.md"
---

**状态：已实施；证书待发期间，3.8.1、3.8.2、3.8.3、3.8.4 与 3.8.5 均未签名发布**。这是 SignPath Foundation 接受本项目（2026-12-20 提交申请，[#2772](https://github.com/akitaonrails/ai-memory/issues/2772)）之后跟进的 CI 工作。下文是设计记录；实施差异见[实施与设计的差异](#实施与设计的差异)。公开政策见 [`code-signing-policy.md`](/code-signing-policy/)。下文的 SignPath 行为出自其[条款](https://signpath.org/terms)与 [GitHub 集成文档](https://docs.signpath.io/trusted-build-systems/github)，读于 2026-12-20。

## 签哪些东西

| 工件 | 签吗 | 为什么 |
|---|---|---|
| `ai-memory.exe` | 是 | 它是发行物里唯一的 PE 文件，也是 Smart App Control 会拦的文件。 |
| `ai-memory-windows-x86_64.zip` | 否 | Authenticode 不覆盖 zip。它携带已签名的 exe，并保留自己的 `.sha256`。 |
| `install.ps1` 与包装器、钩子的 `.ps1` 文件 | 初期不签 | 它们可以带签名，但也会从 Linux job 发布，并出现在 `ai-memory-hooks.tar.gz` 里，所以签它们意味着挪动那些步骤。 |
| 桌面安装器（`.msi`、NSIS `-setup.exe`） | 初期不签 | 条款说项目「必须已经以应被签名的形态发行」，而这些预览版未附加到发行上。等到那时，安装器所捆绑的 `ai-memory.exe` 必须先成为已签名版本，其外的安装器才能签。 |

## 第一次签名请求前要完成的工作

嵌入一个版本资源。v3.7.5 的 `ai-memory.exe` 没有 resource 节，而条款要求每个已签名二进制都带产品名与产品版本，并经 SignPath 的元数据限制强制执行。这需要在 `ai-memory-cli` 里加一个 Windows 专属的构建步骤，且在 `windows-cross` job 里也能工作。

条款还要求：当用户数据流向用户未指定的系统时，须在安装中披露并提供关闭开关。嵌入模型下载不发送任何用户数据，且 `ai-memory setup` 现在已在计划里点名它及其关闭开关，因此这里没有遗留事项。

## 它在 release.yml 中的位置

`windows` job 目前负责构建、打包、哈希、冒烟测试并上传。把它拆成三个 job：

1. `windows-build` 构建 exe 并把它单独上传为一个名为 `unsigned-windows-exe` 的工件。名字不能匹配 `ai-memory-*`，因为 `github-release` 会下载所有匹配该模式的文件，从而把未签名文件附上去。
2. `windows-sign`（`ubuntu-latest`）用 `signpath/github-action-submit-signing-request` 提交该工件（与其他 action 一样钉在某个 commit 上），等待批准，然后把结果上传为 `signed-windows-exe`。
3. `windows` 下载已签名的 exe，校验它，然后运行今天的打包、哈希、冒烟与上传步骤。校验要求 `Get-AuthenticodeSignature` 报告 `Valid`、签名者为 `SignPath Foundation`、存在时间戳、且产品版本等于 tag。

没有任何东西单独给 exe 做哈希。所有给 zip 做哈希的东西在步骤 3 之后原样运行：`.sha256` 文件、发行说明里的校验和、Scoop manifest（它读取已发布的 `.sha256`）、`install.ps1` 与 `ai-memory upgrade`。该工作流今天不产出 SBOM 或 attestation。如果以后加上，它必须描述已签名的 exe 与最终 zip，所以同样属于步骤 3 之后。

发行说明在同一变更里加上署名行；政策页的状态段落则在首个签名发行发布时更新。

## 审批

SignPath 要求每个发行都由人审批。该 action 默认等待 600 秒，因此把 `wait-for-completion-timeout-in-seconds` 设为 18000（5 小时），在 GitHub 6 小时的 job 限额之内。

若审批迟到或被拒，`windows-sign` 失败，于是 `windows`、`github-release`、`scoop` 与 `aur` 都不运行。重跑失败的 job 应当为同一个 exe 提交新请求，只要 SignPath 政策不禁止重跑。不要回退到发布未签名的 zip。一旦用户被告知发行已签名，一个未签名的发行看起来就像被篡改；而事后替换 zip 会破坏其已发布的校验和与 Scoop 哈希。

Docker job 不等待 `github-release`，所以在 Windows 审批待决期间 `latest` 就会移到新版本。把 `windows-sign` 加进 `docker-manifest` job 的 `needs`，让两者保持同步。

用 SignPath 的 `test-signing` 政策做一次预发行运行（它通常用不受信任的证书且没有审批步骤）可以检查路径的其余部分。

## 标识符与密钥

SignPath 在接受之后分配这些：

- Organization id、项目 slug、签名政策 slug（通常是 `release-signing`）与工件配置 slug。没有一个是秘密，所以可以放在工作流里。
- `SIGNPATH_API_TOKEN`，属于一个 SignPath CI 用户的秘密，该用户只被允许提交请求。审批者是一个独立的、交互式的账号。把 token 存在一个限于 `v*` tag 的 GitHub environment 里。

SignPath 把私钥保存在其硬件模块里，CI 永远看不到它。预定义的 GitHub.com 受信任构建系统（trusted build system）必须链接到 SignPath 项目，且通向请求的每个 job 都必须运行在 GitHub 托管的 runner 上——现状已然如此。

在本仓库里，缺 token 必须让发行失败，这与 `check-secrets` 里可选的发布秘密不同。

## 在 Windows 上可以期待什么

微软说：当签名证书来自[受信任根计划（Trusted Root Program）中的 CA](https://learn.microsoft.com/en-us/windows/apps/develop/smart-app-control/overview) 时，Smart App Control 会放行它尚无裁定的应用。`cargo-nextest` 0.9.154 Windows 构建（该基金会在册项目之一）里的证书由 GlobalSign 签发给 `SignPath Foundation`，其链终止于 GlobalSign Code Signing Root R45——[微软的内置根列表](https://ccadb.my.salesforce-sites.com/microsoft/IncludedCACertificateReportForMSFTCSV)将其标记为可用于代码签名。所以已签名的 `ai-memory.exe` 应当能通过。但 SignPath 与微软都没有专门针对 Foundation 证书这么说，这里也没人在 Smart App Control 强制开启的状态下试过，所以要在第一个签名构建上验证这一点。

SmartScreen 是另一回事。微软说，新签名的文件[仍可能触发警告](https://learn.microsoft.com/en-us/windows/apps/package-and-deploy/smartscreen-reputation)，直到该文件或其证书积累足够的声誉。

## 实施与设计的差异

- 三个 job 位于可复用工作流 `.github/workflows/windows-release.yml` 中，由 `release.yml` 以 `signing-policy: release-signing` 调用。手动 `workflow_dispatch` 运行只用 `test-signing`，且用的是 `v*` tag——`v*.*.*` 触发器匹配不到它，所以 test-signing 运行什么也不发布。
- 已签名构建不恢复 Rust 构建缓存。
- 在签名政策下，缺少 `SIGNPATH_API_TOKEN` 会让发行失败。没有为 fork 留跳过。
- 对 `release-signing`，打包 job 检查签名者证书、状态 `Valid`、签名者 `SignPath Foundation`、时间戳，以及内嵌版本等于 crate 版本。对 `test-signing`，只检查存在签名与版本。
- 第三个政策值 `unsigned` 跳过签名 job，按构建出的样子打包 exe。上一节排除了自动回退到它；`release.yml` 是手工指定它的，3.8.1、3.8.2、3.8.3、3.8.4 与 3.8.5 也确实如此，因为 SignPath Foundation 尚未签发证书、还没有任何签名发行。证书签发后把它改回 `release-signing`。

## 提给 SignPath 的问题

- 来源验证（origin verification）接受来自 tag 的构建吗？其文档只描述了允许的分支名。
- 在发行构建中恢复 Rust 构建缓存（`Swatinem/rust-cache`）是否可接受，还是签名构建必须从干净状态开始？
- 一名维护者同时担任全部三个角色，是否满足政策？
