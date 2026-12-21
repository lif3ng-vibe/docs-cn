---
title: "环境变量与密钥"
description: "从 OS 钥匙串、AWS Secrets Manager 或 1Password 配置项目环境变量与按主机密钥，不落明文 .env 文件。"
source: "https://orca.dev/docs/model/secrets-and-environment"
---

在 **Project Settings → Secrets & environment** 里为项目配置非机密环境变量与按主机密钥。

每次 worktree 终端、智能体、钩子或 Bot 启动时，Orca 都会在执行主机上解析项目的环境变量与密钥，直接注入子进程环境——绝不把密钥值写到磁盘上的 `.env` 文件。

## 环境变量

普通的非机密 `KEY=VALUE` 对（如 `APP_ENV`、`LOG_LEVEL` 或预发环境 URL），保存在项目配置里，作为默认值注入终端、智能体与钩子。显式的按命令覆盖优先。

- 点 **+ Add variable** 就地添加键值对（在 key 输入框按 `Enter` 跳到 value，再按 `Enter` 保存并开始下一对）。
- 点任意值即可就地编辑。
- 把 `.env` 块直接粘进空状态或 key 输入框，或点 **Import .env** 从文件批量导入。

## 密钥

密钥名可以在 **Project Settings → Secrets & environment** 声明，也可以在 [`orca.yaml`](/model/orca-yaml) 的 `secrets:` 下声明。密钥值按主机绑定（如 **This device** 或已配对的远程主机），在终端或智能体启动时就地解析。

### 密钥来源

| 来源 | 如何就地解析 | 值存放在哪里 |
| --- | --- | --- |
| **Value（This device）** | 进程启动前一刻，从本机 vault 在内存中解密。 | 在你的机器上经 OS 钥匙串 / Electron `safeStorage` 加密。绝不写入 `orca.yaml`，也不同步到其他主机。 |
| **AWS Secrets Manager** | 用你已登录的本地 `aws` CLI 运行 `aws secretsmanager get-secret-value`（带项目的 region 与可选 `--profile`）。指定了 JSON key 时，Orca 从密钥 JSON 里提取该字段。 | AWS Secrets Manager（Orca 不保存长期 AWS 密钥）。 |
| **1Password** | 用你已登录的本地 1Password CLI（`op`）运行 `op read --no-newline op://vault/item/field`，可选 `--account`。 | 1Password（Orca 不保存静态令牌或密钥值）。 |

### 缓存、超时与就绪检查

- 外部密钥查询（AWS Secrets Manager 与 1Password）会在内存里短暂缓存，并受 3.5 秒 spawn 超时约束，离线或缓慢的 CLI 不会拖住终端启动。
- 点 **Secrets** 表头里的 **Check**，在所选主机上跑一次全新的端到端解析。每个密钥显示 **Ready** 或 **Failed**，失败时行下方给出确切的 CLI 错误。
- 项目配置在多台主机上时（如 **This device** 与一台已配对远程主机），用 **Check** 旁边的主机选择器分别查看与绑定各主机的值。

## 密钥提供方

在 **Secret providers** 下为每个项目配置一次外部管理器：

- **AWS Secrets Manager** —— 设默认 region 与可选的本地 `aws` CLI profile。
- **1Password** —— 设可选的默认 vault（用于预填 `op://<vault>/` 引用）与可选的本地 CLI 账号。任一提供方对话框里用 **Verify CLI connection** 复制本地 CLI 验证命令（`aws sts get-caller-identity` 或 `op whoami`）。
