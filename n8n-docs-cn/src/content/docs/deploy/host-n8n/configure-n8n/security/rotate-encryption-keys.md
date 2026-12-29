---
title: "轮换加密密钥"
description: "启用并轮换数据加密密钥，保护自托管 n8n 实例上的凭据和其他敏感数据。"
---


启用并轮换数据加密密钥，保护自托管 n8n 实例上的凭据和其他敏感数据。

:::note
**功能可用性**

加密密钥轮换适用于：

* **自托管**：所有版本

n8n Cloud 不提供此功能。

自 n8n 3.0 起加密密钥轮换默认开启。在更早的版本上，你需要用环境变量开启。

你必须是实例拥有者才能开启或关闭该功能并轮换密钥。
:::

加密密钥轮换让你可以定期更换加密 n8n 数据（如凭据、OAuth 令牌和其他敏感内容）的密钥，而无需更换实例的主加密密钥。

## 加密密钥轮换的工作原理 <a id="how-encryption-key-rotation-works"></a>

n8n 使用两层密钥模型：

* **实例加密密钥**（`N8N_ENCRYPTION_KEY`）：你的主密钥，在部署时设置。这把密钥从不更换。n8n 用它保护数据加密密钥和实例机密（例如签名密钥）。
* **数据加密密钥**：直接加密凭据数据的密钥。你要轮换的就是这把密钥。n8n 把它加密后存放在数据库中，由实例密钥保护。

轮换时，n8n 会生成新的数据加密密钥，并把它用于之后的所有写入。用旧密钥加密的既有数据仍然可读。下次更新某条记录时，n8n 会静默地把它重新加密到新密钥。

## 开始之前 <a id="before-you-begin"></a>

:::caution
**先做完整的数据库备份**

n8n 一旦用数据加密密钥写入数据，旧版本的 n8n 就无法读取它。开启该功能之前、以及升级到 n8n 3.0（会自动开启）之前，请先备份数据库。详情参阅[向后兼容与回滚](#backwards-compatibility-and-rollback)。
:::

你还需要确保：

* 所有 n8n 实例（main 和全部 worker）使用相同的 `N8N_ENCRYPTION_KEY` 值。
* 你能直接控制环境变量和 n8n 数据库。这只有在自托管部署上才可能。

## 启用加密密钥轮换 <a id="enable-encryption-key-rotation"></a>

自 n8n 3.0 起，加密密钥轮换默认开启，无需任何设置。升级后的首次启动时，n8n 会生成初始数据加密密钥，加密后存入你的数据库。

在 n8n 2.x 上，你需要自行开启：

1. 在**所有** n8n 实例（main 和 worker）上设置以下环境变量：

   ```sh
   N8N_ENV_FEAT_ENCRYPTION_KEY_ROTATION=true
   ```
2. 重启所有实例。启动时，n8n 会自动生成初始数据加密密钥，加密后存入你的数据库。

要确认功能已生效，请前往**实例设置** > **数据加密密钥**，应能看到列出的活跃密钥。

## 轮换活跃密钥 <a id="rotate-the-active-key"></a>

功能启用后，你可以随时轮换到新的数据加密密钥。

### 使用 UI <a id="using-the-ui"></a>

前往**实例设置** > **数据加密密钥**，选择 **Rotate key**。

### 使用 API <a id="using-the-api"></a>

向 `/encryption/keys` 端点发起 `POST` 请求。请求需要 `encryptionKey:manage` 全局权限范围。n8n 绝不会在 API 响应中返回密钥材料，只返回 ID、算法、状态和时间戳等元数据。

轮换后，n8n 会把新的活跃密钥用于所有新写入。用旧密钥加密的记录仍然可读。下次更新每条记录时，n8n 会把它们重新加密到新密钥。

## 关闭加密密钥轮换

自 n8n 2.40.3 起，你可以重新关闭加密密钥轮换。在**所有** n8n 实例（main 和 worker）上设置以下环境变量，然后重启它们：

```sh
N8N_ENV_FEAT_ENCRYPTION_KEY_ROTATION=false
```

在早于 n8n 2.40.3 的版本上，如果 n8n 已经用新格式写入过数据，再关闭该功能会让这些数据永久无法访问。请先升级到 n8n 2.40.3。

## 向后兼容与回滚 <a id="backwards-compatibility-and-rollback"></a>

:::danger
**加密密钥轮换写入数据后不要降级 n8n**

开启该功能之前、以及升级到 n8n 3.0（会自动开启）之前，请先阅读本节。
:::

加密密钥轮换开启后，n8n 会以包含密钥标识符的新格式写入凭据和其他敏感数据。旧版本的 n8n 无法读取这种格式。

* **不要降级你的 n8n 版本**：在 n8n 以新格式写入数据之后降级，旧版本无法解密这些数据。
* **自 n8n 2.40.3 起关闭该功能是安全的**。在更早的版本上，把 `N8N_ENV_FEAT_ENCRYPTION_KEY_ROTATION` 设为 `false` 会让自开启该功能以来加密的所有数据永久无法访问。

没有自动化工具能把新格式加密的数据转回旧格式。如果你落入一个无法读取它的 n8n 版本，唯一的恢复途径是从数据库备份还原。

## 推荐步骤 <a id="recommended-steps"></a>

1. **备份数据库**。在任何变更之前做完整快照，包括升级到 n8n 3.0 之前。
2. **先在预发环境验证**。在非生产环境开启该功能或升级到 n8n 3.0，重启，并确认凭据仍能正确解密。
3. **再上生产**。只有在预发行为验证通过后才执行。
4. **不要降级**。生产数据一旦以新格式写入，就保持在相同或更新的 n8n 版本上。

## 替换已泄露的实例加密密钥

加密密钥轮换更换的是数据加密密钥，而不是实例加密密钥（`N8N_ENCRYPTION_KEY`）。n8n 没有在既有数据库上更换实例密钥的命令或设置。如果实例密钥泄露，请迁移到新的数据库和使用新密钥的新 n8n 实例。

如果带着不同的 `N8N_ENCRYPTION_KEY` 在既有数据库上启动 n8n，n8n 会报错 `Mismatching encryption keys` 或 `Deployment key '<type>' cannot be read with this instance encryption key`。

### 什么会迁移，什么不会

`n8n export:workflow` 和 `n8n export:credentials` 会迁移工作流、它们的标签和凭据。实例的其余部分不会迁移，包括用户、项目、文件夹、执行历史、变量、数据表和实例设置。这些需要在新实例上重建。

导入的工作流不会自动发布。请先检查，再重新发布。

### 迁移到新实例

:::caution
**保护好导出的凭据**

`--decrypted` 会把你的凭据以明文写入磁盘。请把文件存放在受保护的位置，导入完成后安全删除。
:::

1. 在旧实例上导出你的工作流和凭据：

   ```bash
   n8n export:workflow --all --output=workflows.json
   n8n export:credentials --all --decrypted --output=credentials.json
   ```

   使用 `--all` 时，n8n 会把所有内容导入到同一个拥有者的个人项目中。要保留项目归属，请改用 `--projectId=<project-id>` 逐项目导出而不是 `--all`。这些导出包含与项目共享的条目，因此每个条目只能导入到拥有它的项目下。它们不包含实例级凭据（例如 AI 提供商连接），这类凭据请用 `--all` 或 `--id` 导出。
2. 生成新的实例密钥：

   ```bash
   openssl rand -hex 32
   ```
3. 搭建新的数据库和新的 n8n 实例。把 `N8N_ENCRYPTION_KEY` 设为新密钥。
4. 从空的 n8n 用户目录开始。在 Docker 和 Kubernetes 上，把一个新的空卷挂载到 `/home/node/.n8n`。
5. 在队列模式下，在每个 main、worker 和 Webhook 容器上设置新密钥。
6. 重新安装你的社区节点和自定义扩展，它们存放在用户目录中。
7. 在新实例上完成拥有者设置。没有它，导入命令会失败。如果你按项目导出，请先重建用户和项目。
8. 先导入凭据，再导入工作流。添加 `--projectId=<new-project-id>` 或 `--userId=<new-user-id>` 来选择归属：

   ```bash
   n8n import:credentials --input=credentials.json
   n8n import:workflow --input=workflows.json
   ```
9. 重新设置导出没有带走的内容：
   * 以加密形式存放在数据库中的机密：用户双因素认证、OIDC 客户端密钥、SAML 签名密钥、LDAP 绑定密码、外部密钥连接和源码管理凭据。
   * 企业版：动态凭据解析器、晋升设置、入站认证可信来源和 SCIM。
   * 你的许可证、用户 API 密钥、日志流目的地和持久化的凭据覆盖。
10. 在源头轮换你存放在 n8n 中的凭据，例如 API 密钥、OAuth 密钥和外部密钥存储中的机密。对于既持有旧密钥又拿到旧数据库副本的人，新密钥保护不了这些凭据。
11. 删除导出的文件和旧数据库备份，停用旧实例、旧数据库和旧密钥。

在新实例上，n8n 会生成新的签名机密。用户必须重新登录，旧实例的等待执行链接和签名二进制数据链接也会失效。

不要为此使用 `n8n export:entities` 和 `n8n import:entities`。`--keyFile` 选项只加密归档本身，不会重新加密数据库中的机密。导出和导入命令请参阅[使用命令行](/deploy/host-n8n/configure-n8n/use-the-command-line/)。

## 相关资源 <a id="related-resources"></a>

* [安全](/deploy/host-n8n/configure-n8n/security/)：对自托管实例进行审计、加固和限制。
* [设置自定义加密密钥](/deploy/host-n8n/configure-n8n/basic-configuration/configuration-examples/set-a-custom-encryption-key/)：设置实例级的 `N8N_ENCRYPTION_KEY` 值。
* [部署环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/deployment/)：`N8N_ENCRYPTION_KEY` 和 `N8N_ENV_FEAT_ENCRYPTION_KEY_ROTATION` 的参考。
* [配置队列模式](/deploy/host-n8n/configure-n8n/scaling/enable-queue-mode/)：确保所有 worker 共享相同的实例加密密钥。
* [n8n 3.0 破坏性变更](/changelog/v30-breaking-changes/)：升级时会有哪些变化，包括加密密钥轮换。
