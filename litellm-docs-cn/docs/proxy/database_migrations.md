---
title: 数据库迁移
description: 准备 LiteLLM 数据库迁移，测试待执行的 SQL，估算迁移超时，并从旧版 schema 变更中恢复。
toc_max_heading_level: 2
---

# 数据库迁移

{/* keep-version-note */}

本文用于数据库的准备与恢复。部署顺序、流量检查和请求排空请参见[升级指南](./upgrade_guide.md)。

## 运行迁移任务

每个共享数据库只用**目标 LiteLLM 镜像**执行一次迁移。所有服务实例都保持 `DISABLE_SCHEMA_UPDATE=true`，并要求迁移任务在新版本接收流量之前成功完成。上线前要验证新旧两个版本都能在升级后的 schema 上读写。禁用 schema 更新只是防止服务实例改动 schema，并不能让不兼容的应用版本变得兼容。

[Helm chart](./deploy/helm.md) 默认通过 `pre-install` 和 `pre-upgrade` 钩子启用迁移 Job。使用 Argo CD 时，改用其 PreSync 钩子：

```yaml title="values.yaml"
migrationJob:
  enabled: true
  hooks:
    helm:
      enabled: false
    argocd:
      enabled: true
```

官方 [Terraform 模块](./deploy/terraform.md)会在更新服务之前，在 AWS 上运行 ECS 迁移任务，或在 GCP 上运行 Cloud Run 迁移作业。

自定义部署时，在单独的容器中用目标代理镜像运行这条命令，并配置好 `DATABASE_URL` 和所需的数据库凭据：

```bash
DISABLE_SCHEMA_UPDATE=false litellm --skip_server_startup
```

这条命令会执行 schema 迁移**和请求日志索引**，等两者都完成后退出，不启动网关。要求退出码为成功。无法应用到已有数据行的迁移会以 PostgreSQL 的报错和非零退出码失败；用[试运行](https://docs.litellm.ai/docs/proxy/database_migrations#dry-run-the-migrations-before-the-upgrade)可以更早发现这类失败。

## 从 v1.104.0 之前的版本升级

:::danger 旧实例可能丢弃升级后的 schema

在迁移任务或第一个新实例运行之前，给**共享该数据库的每一个旧 LiteLLM 部署**都设置 `DISABLE_SCHEMA_UPDATE=true`。趁数据库还是旧 schema 时把这个配置全部推开。其他部署、重启策略和自动镜像回滚也要覆盖到。

旧版迁移解析器会把线上数据库与旧镜像的 `schema.prisma` 做比较并执行差异。它会删除旧镜像不认识的表和列（连同其中的数据），但这些迁移在 `_prisma_migrations` 中仍记录为已完成。旧实例重启或镜像回滚都可能触发这一行为。

:::

v1.84.0 之前，即使没有待执行的迁移，迁移后的健全性检查也会运行。v1.84.0 到 v1.103.x 中，它仍可能在迁移之后或 `P3009` / `P3018` 恢复期间运行。v1.104.0 起默认使用 v2 解析器，不再执行这种 schema 差异。在更新的版本上用 `USE_V2_MIGRATION_RESOLVER=false` 或 `--use_legacy_migration_resolver` 选择旧版解析器，同样会保留这一风险。

整个发布过程以及任何回滚镜像上都要保持禁用 schema 更新。如果尚未验证与升级后 schema 的兼容性，不要只回滚镜像。应停止部署，用配套的旧镜像恢复升级前的数据库快照。快照之后产生的写入要单独计划找回，或者接受其丢失。

### 迁移历史超前于 schema 时的恢复

如果旧实例已经重置了 schema，立即停止该数据库上的**所有 LiteLLM 实例和迁移任务**，并阻止自动重启。先备份受损的数据库。最稳妥的恢复方式是恢复升级前的快照，然后在旧部署禁用 schema 更新的情况下重新执行升级。

缺失的表（例如 `LiteLLM_DailyEndUserSpend`）可能导致 `P3018` 伴随 PostgreSQL 错误 `42P01`，也可能在运行期失败，即使启动时报告 `No pending migrations to apply`。迁移台账并不能证明表真的存在。只删除失败的迁移记录，并不能重建那张表——它的建表迁移仍被记录为已完成。

如果无法恢复快照，请让数据库管理员先在副本上演练修复。确认线上 schema 与**该确切旧镜像**的 `schema.prisma` 一致，再把台账与该镜像附带的迁移目录做比较。只删除该镜像中不存在的迁移对应的台账行，让目标镜像重新应用它们。不要清空整个台账，也不要把缺表迁移标记为已应用。如果 schema 只是部分被重置或还有其他改动，不要使用这套流程。

<details>
<summary>v1.80.0-stable.1 到 v1.105.0 的特定版本修复</summary>

仅当 v1.80.0-stable.1 的旧版解析器在升级到 v1.105.0 的过程中把数据库重置为该镜像的 schema 时才使用这段 SQL，且必须已停止所有 LiteLLM 进程并完成备份。它会删除较新的迁移记录，让 v1.105.0 能够重放它们。三个显式列出的名称是补写日期的迁移（backdated migrations），单靠时间戳条件会漏掉它们。其他源版本或目标版本需要各自做迁移比较。

```sql
DELETE FROM "_prisma_migrations"
WHERE migration_name > '20251115120539_baseline_diff'
   OR migration_name IN (
     '20251113000000_add_project_table',
     '20251113000001_add_project_fields',
     '20251114180624_Add_org_usage_table'
   );
```

在 schema 更新启用的状态下运行 v1.105.0 迁移任务，所有旧部署保持停止。要求退出码成功，用 `prisma migrate diff` 把修复后的 schema 与目标镜像的 `schema.prisma` 比较，并在网关禁用 schema 更新、恢复流量之前，验证受影响的读写。

</details>

重放迁移重建的是 schema，**而不是被旧实例删掉的数据**。那些数据要从备份中找回。绝不要在修复后的数据库上以启用 schema 更新的方式运行旧镜像。

## 升级前试运行迁移

从 v1.109.0 起，用目标镜像的试运行在升级前测试待执行的迁移：

```bash
docker run \
  -e DATABASE_URL \
  "$TARGET_IMAGE" --check_migrations_against_existing_data
```

把 `TARGET_IMAGE` 设为锁定的目标代理镜像，`DATABASE_URL` 设为**恢复出的生产数据库副本**。容器必须能访问到该数据库。

试运行会按顺序逐个执行每条待迁移的真实 SQL，每条都在一个事务中执行，并在下一条迁移开始前回滚。schema 和 `_prisma_migrations` 保持不变。依赖前一条迁移的迁移（例如对新增列建的索引）会连同其依赖一起重放。退出码 `0` 会列出成功的迁移及其执行时间。退出码 `2` 会报告第一个失败对应的 PostgreSQL 错误，列出之前的执行时间，然后停止。

:::warning 试运行会占用数据库锁

语句是真实执行的，因此会获取表锁。对巨大的 `LiteLLM_SpendLogs` 表执行普通 `CREATE INDEX` 可能阻塞写入数分钟。迁移里的 `CREATE INDEX CONCURRENTLY` 在试运行中按普通索引构建执行，因为 PostgreSQL 不允许在事务内使用并发形式。优先使用恢复出的数据库副本；如果直接对生产库运行，请提前规划其锁和负载影响。

:::

用这些耗时来估算持锁时长，然后在生产规模的副本上计时完整的迁移任务。生产的实际耗时取决于数据库负载和锁等待。schema 迁移之后单独构建的请求日志索引**不包含**在这次试运行中。

如果数据库里有表但没有 `_prisma_migrations` 历史，试运行会执行与启动时相同的基线前检查：迁移目录必须是构建自带的那个，且线上 schema 必须与构建的 `schema.prisma` 一致。自定义的 `LITELLM_MIGRATION_DIR` 会被拒绝。两项检查都通过时，报告 `nothing to dry-run`；否则报告 schema 差异或自定义目录被拒。

仅在 **v1.108.0** 上，这个标志运行只读的行数统计，代理发现不兼容数据时会拒绝启动。从 v1.109.0 起，启动时会应用待执行的迁移并报告 PostgreSQL 的第一个失败。版本相关的失败与恢复见[迁移数据错误](https://docs.litellm.ai/docs/troubleshoot/prisma_migrations#6-database-migration-cannot-proceed-on-rows-the-schema-change-cannot-take)。

## 迁移耗时与超时

迁移任务先应用 schema 变更，再补建缺失的请求日志索引。**两个阶段都计入其运行时长。**已存在的有效索引会跳过。

| 工作内容 | 耗时取决于什么 | 对数据库的影响 |
| --- | --- | --- |
| 新表或可空列 | 通常很短；锁等待可能造成延迟 | 短暂的锁可能延迟其他查询 |
| 请求日志索引 | 花费日志的大小、磁盘速度、内存和负载 | 并发构建允许读写，但消耗资源 |
| 迁移 SQL 中的普通索引构建、表重写或数据回填 | 扫描或修改的行数 | 可能阻塞写入或其他查询；必要时测试并规划维护窗口 |

在生产规模的副本上给**完整任务**计时。仅凭表大小无法预测升级窗口。用[花费日志保留策略](./spend_logs_deletion.md)限制未来索引构建要扫描的数据量。

| 超时项 | 作用范围 |
| --- | --- |
| 迁移任务上的 `LITELLM_PRISMA_MIGRATE_DEPLOY_TIMEOUT`，默认 `600` 秒 | 仅 schema 迁移子进程；不含请求日志索引 |
| Helm 的 `migrationJob.activeDeadlineSeconds`，默认 `1800` 秒 | 完整迁移 Job，包括索引和重试 |
| `helm upgrade --timeout` 或部署控制器的超时 | 部署等待，必须足够让迁移 Job 和发布完成 |
| Terraform ECS 任务或 Cloud Run 作业的超时与部署等待上限 | 对应模块的迁移和部署阶段；Helm 设置不适用 |

### 检查已应用的迁移

```sql
SELECT migration_name, finished_at
FROM "_prisma_migrations"
WHERE finished_at IS NOT NULL
  AND rolled_back_at IS NULL
ORDER BY finished_at;
```

把完整结果与你**目标发布标签**的[迁移文件](https://github.com/BerriAI/litellm/tree/main/litellm/proxy-extras/litellm_proxy_extras/migrations)对比。检查待执行的 SQL 中针对大表的操作。仅凭迁移历史不能确认任务已经完成，因为请求日志索引是独立的阶段。

## 滚动升级与花费日志清理

[花费日志清理](./spend_logs_deletion.md#%E6%B8%85%E7%90%86%E4%BB%BB%E5%8A%A1%E7%9A%84%E8%BF%90%E8%A1%8C%E6%97%B6%E6%9C%BA)使用 `LiteLLM_ScheduledJobRun`，该表由迁移 `20261105000000_scheduled_job_runs` 创建。旧版本用进程内定时器加 Redis 锁来调度清理，没有 Redis 时则不加锁。两个调度器互不协调，因此会同时运行，直到最后一个旧实例下线。

两者使用相同的保留截止时间，并在各自的语句超时内小批量删除。重叠会增加重复工作和删除负载。对大表或缓慢的发布，可以在升级前取消保留设置、升级后再恢复，或者为这部分额外负载预留容量。

新表不会阻止旧实例以 v2 解析器或 `DISABLE_SCHEMA_UPDATE=true` 启动。启用 schema 更新的旧版解析器则可能把它删掉。在目标迁移任务运行之前就应用[旧版本防护措施](https://docs.litellm.ai/docs/proxy/database_migrations#upgrading-from-a-version-before-v11040)，对于显式选择旧版解析器的更新镜像同样适用。

## 迁移缓慢或卡住时

先看迁移任务的日志和状态。在调整超时之前，先在 `pg_stat_activity` 中检查锁等待，在 `pg_stat_progress_create_index` 中检查索引构建进度。只有 schema 阶段需要时才调大 schema 超时；给整个任务和部署留出覆盖两个阶段和重试的足够时间。

失败的迁移和 PostgreSQL 版本相关问题见[迁移故障排查](../troubleshoot/prisma_migrations.md)。
