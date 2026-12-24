---
title: "维护并销毁 AWS 部署"
description: "在 terraform-aws-n8n 模块中管理加密密钥、验证数据库 TLS，以及配置删除保护。"
---


在 terraform-aws-n8n 模块中管理加密密钥、验证数据库 TLS，以及配置删除保护。

[terraform-aws-n8n](https://github.com/n8n-io/terraform-aws-n8n) 模块会管理加密密钥与数据库保护设置，这些设置在你升级、从故障中恢复或下线部署时最为关键。本页介绍这些设置。关于升级与销毁的逐步排障说明，请参阅该模块在 GitHub 上的[升级指南](https://github.com/n8n-io/terraform-aws-n8n/blob/main/docs/upgrading-n8n.md)与[销毁清单](https://github.com/n8n-io/terraform-aws-n8n/blob/main/docs/destroy-cleanup.md)。

## 自带 KMS 密钥

默认情况下，模块会创建并管理自己的 KMS 密钥，用于加密 RDS 实例和 S3 存储桶。如果你想改用自己已有的密钥加密——例如由中央安全团队控制的密钥：

```hcl
create_db_kms_key = false
db_kms_key_arn    = "arn:aws:kms:eu-west-1:123456789012:key/1a2b3c4d-..."

create_s3_kms_key = false
s3_kms_key_arn    = "arn:aws:kms:eu-west-1:123456789012:key/1a2b3c4d-..."
```

布尔值和 ARN 必须成对设置：只设布尔值会让模块不再创建自己的密钥，而只设 ARN 则会被忽略。

:::note
**CloudWatch Logs 日志组需要单独的密钥策略声明**

RDS 可以通过授权（grant）使用你的密钥，但如果密钥策略中没有显式列出区域性的 Logs 服务主体，CloudWatch Logs 会拒绝该密钥。缺少这条声明时，模块的 `postgresql` 日志组会回退到 CloudWatch 自带的托管密钥，而不是你的密钥。请添加一条声明，向 `logs.<region>.amazonaws.com` 主体授予 `kms:Encrypt`、`kms:Decrypt`、`kms:ReEncrypt*`、`kms:GenerateDataKey*` 和 `kms:DescribeKey` 权限，然后将 `db_logs_kms_key_enabled = true`，并把 `db_logs_kms_key_arn` 指向同一把密钥。
:::

## 验证 PostgreSQL TLS 证书

默认情况下，n8n 与模块 RDS 实例之间的连接是加密但不验证的（`DB_POSTGRESDB_SSL_REJECT_UNAUTHORIZED=false`），因为 RDS 的服务器证书链到 Amazon 自己的证书颁发机构，而 Node.js 默认并不信任它。要在加密连接的同时验证服务器身份：

```hcl
db_postgresdb_ssl_reject_unauthorized = true
db_postgresdb_ssl_ca_pem              = file("${path.module}/global-bundle.pem")
```

请从 AWS 的信任库 `https://truststore.pki.rds.amazonaws.com` 下载合并的 CA 包。模块会以只读方式将它挂载到每个 n8n pod 上，并把 `DB_POSTGRESDB_SSL_CA_FILE` 指向它。

## terraform destroy 之后的 KMS 密钥

在执行 `terraform destroy` 后，模块会将其管理的 KMS 密钥安排在七天后删除，而不是立即删除。密钥一经安排删除就立即不可用，尽管永久丢失要等到七天窗口结束才会发生。如果想在销毁完成后复用某把密钥，需要取消其删除、重新启用，并在重新 apply 之前把它导入回 Terraform 状态：

```bash
aws kms cancel-key-deletion --key-id <key-id>
aws kms enable-key --key-id <key-id>
```

:::caution
**处于待删除状态的密钥会阻断恢复，即使保留了快照或 S3 对象**

一旦密钥进入 `PendingDeletion` 状态，用模块自有 KMS 密钥加密的 RDS 快照和 S3 对象就无法再解密。如果你需要加密备份在 `terraform destroy` 之后仍然可用，请在模块之外自行管理一把保留的 KMS 密钥。对于已有部署，应在销毁前用该密钥复制 RDS 快照，并对 S3 对象重新加密或复制；更改配置中的密钥并不会重新加密已有数据。
:::

## 删除保护与资源回收

模块默认采用便于回收的设置，让示例部署可以干净地销毁：

| 设置                          | 默认值   | 生产环境取值                                      |
| ----------------------------- | ------- | ------------------------------------------------- |
| `db_deletion_protection`      | `false` | `true`                                            |
| `db_skip_final_snapshot`      | `true`  | `false`（还需设置 `db_final_snapshot_identifier`） |
| `db_delete_automated_backups` | `true`  | `false`                                           |
| `s3_force_destroy`            | `true`  | `false`                                           |

这四项在已有部署上都是原地变更，不会触发资源替换。请在运行 `terraform destroy` 之前应用这些设置。Terraform 使用的是状态（state）中的值，而不是尚未应用的配置。因此，编辑 `.tfvars` 文件后立刻运行 destroy，仍会使用旧值。

## 相关资源

* [用 Terraform 部署到 AWS](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-aws-with-terraform/)
* [在 AWS 上部署你的第一个 n8n 实例](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-aws-with-terraform/deploy-your-first-instance/)
* [在 AWS 上扩容并以高可用方式运行](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-aws-with-terraform/scale-and-run-at-high-availability/)
* [在 AWS 上配置企业版功能](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-aws-with-terraform/use-enterprise-features-on-aws/)
* [自定义 AWS 基础设施](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-aws-with-terraform/customize-the-infrastructure/)

