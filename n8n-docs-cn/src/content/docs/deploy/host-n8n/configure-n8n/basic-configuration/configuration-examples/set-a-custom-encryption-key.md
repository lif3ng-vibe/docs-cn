---
title: "设置自定义加密密钥"
description: "为 n8n 设置自定义加密密钥，安全地加密凭据。"
---


为 n8n 设置自定义加密密钥，安全地加密凭据。

n8n 会在首次启动时自动创建一个随机加密密钥，并保存在 `~/.n8n` 文件夹中。在凭据写入数据库之前，n8n 用这个密钥对其进行加密。如果设置文件中还没有该密钥，你可以通过环境变量设置它，让 n8n 使用你的自定义密钥而不是重新生成。

在[队列模式](/deploy/host-n8n/configure-n8n/scaling/enable-queue-mode/)下，必须为所有 worker 指定加密密钥环境变量。

```bash
export N8N_ENCRYPTION_KEY=<SOME RANDOM STRING>
```

关于该变量的更多信息，请参阅[环境变量参考](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/deployment/)。

## 保护加密密钥

生产实例应做到：

* **生成强密钥。** 例如运行 `openssl rand -hex 32`。
* **每个连接同一数据库的 n8n 进程都使用同一个密钥**：main 实例、worker 和 webhook 处理器。
* **每个环境使用不同的密钥。** 不要在开发、预发布和生产之间共用密钥。
* **把密钥备份在与实例不同的位置**，例如密钥管理服务。密钥丢失后，n8n 无法解密已存储的凭据，你必须重新创建它们。
* **不要在已有数据库上更换密钥。** n8n 无法用新的实例密钥重新加密已有数据，也不会以不同的密钥启动。要轮换数据加密密钥，请使用[加密密钥轮换](/deploy/host-n8n/configure-n8n/security/rotate-encryption-keys/)。如果实例密钥本身已泄露，请[迁移到新的数据库和实例](/deploy/host-n8n/configure-n8n/security/rotate-encryption-keys/#replace-a-compromised-instance-encryption-key)。

## 相关资源

* [配置示例](/deploy/host-n8n/configure-n8n/basic-configuration/configuration-examples/)
