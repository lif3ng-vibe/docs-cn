---
title: "数据库"
description: "用环境变量为自托管 n8n 实例搭建和配置数据库。"
---


用环境变量为自托管 n8n 实例搭建和配置数据库。

:::note
**基于文件的配置**

你可以为单个变量名追加 `_FILE`，把它的配置放到单独的文件里。详情请参阅[把敏感数据保存在单独的文件中](/deploy/host-n8n/configure-n8n/basic-configuration/#keeping-sensitive-data-in-separate-files)。
:::

默认情况下，n8n 使用 SQLite，也支持 PostgreSQL。自 n8n 1.0 起，n8n 已[弃用对 MySQL 和 MariaDB 的支持](/changelog/v10-migration-guide/#mysql-and-mariadb)。

本页列出为自托管 n8n 实例配置所选数据库的环境变量。

| Variable                                             | Type                                                                | Default  | Description                                                                                                                                                            |
| ---------------------------------------------------- | ------------------------------------------------------------------- | -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| <p><code>DB\_TYPE</code><br>/<code>\_FILE</code></p> | <p>Enum string:<br><code>sqlite</code>, <code>postgresdb</code></p> | `sqlite` | 要使用的数据库。                                                                                                                                                   |
| `DB_TABLE_PREFIX`                                    | \*                                                                  | -        | 表名使用的前缀。                                                                                                                                         |
| `DB_PING_INTERVAL_SECONDS`                           | Number                                                              | `2`      | n8n 每隔多少秒向数据库发送一次 ping，检查连接是否仍然存活。                                                                             |
| `DB_PING_TIMEOUT_MS`                                 | Number                                                              | `5000`   | 单次 ping 等待响应的时长（毫秒），超时即计为失败。                                                                     |
| `DB_PING_MAX_FAILURES_BEFORE_RECOVERY`               | Number                                                              | `3`      | 连续多少次 ping 失败后，n8n 才认定连接已丢失并开始恢复。                                                                        |
| `DB_RECOVERY_BACKOFF_MIN_MS`                         | Number                                                              | `1000`   | n8n 在首次恢复尝试之前等待的时长（毫秒）。每次重试的等待时间递增（指数退避）。                                                 |
| `DB_RECOVERY_BACKOFF_MAX_MS`                         | Number                                                              | `30000`  | 恢复尝试之间的最长等待时间（毫秒），为退避的上限。必须大于或等于 `DB_RECOVERY_BACKOFF_MIN_MS`。               |
| `DB_CONNECTION_ACQUISITION_TIMEOUT_MS`               | Number                                                              | `30000`  | 恢复进行期间，一条查询等待连接恢复的时长（毫秒），超时即快速失败并报错。设为 `0` 表示无限等待。仅适用于 PostgreSQL。 |

## PostgreSQL <a id="postgresql"></a>

| Variable                                                                                    | Type    | Default     | Description                                                                                                                                                                                                                                                |
| ------------------------------------------------------------------------------------------- | ------- | ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| <p><code>DB\_POSTGRESDB\_DATABASE</code><br>/<code>\_FILE</code></p>                        | String  | `n8n`       | PostgreSQL 数据库的名称。                                                                                                                                                                                                                       |
| <p><code>DB\_POSTGRESDB\_HOST</code><br>/<code>\_FILE</code></p>                            | String  | `localhost` | PostgreSQL 主机。                                                                                                                                                                                                                                       |
| <p><code>DB\_POSTGRESDB\_PORT</code><br>/<code>\_FILE</code></p>                            | Number  | `5432`      | PostgreSQL 端口。                                                                                                                                                                                                                                       |
| <p><code>DB\_POSTGRESDB\_USER</code><br>/<code>\_FILE</code></p>                            | String  | `postgres`  | PostgreSQL 用户。                                                                                                                                                                                                                                       |
| <p><code>DB\_POSTGRESDB\_PASSWORD</code><br>/<code>\_FILE</code></p>                        | String  | -           | PostgreSQL 密码。                                                                                                                                                                                                                                   |
| <p><code>DB\_POSTGRESDB\_POOL\_SIZE</code><br>/<code>\_FILE</code></p>                      | Number  | `2`         | 控制 n8n 应同时保持多少条打开的 Postgres 连接。调大可能改善资源利用，但连接过多可能降低性能。                                                                                   |
| <p><code>DB\_POSTGRESDB\_CONNECTION\_TIMEOUT</code><br>/<code>\_FILE</code></p>             | Number  | `20000`     | Postgres 连接超时时间（毫秒）。                                                                                                                                                                                                                          |
| <p><code>DB\_POSTGRESDB\_IDLE\_CONNECTION\_TIMEOUT</code><br>/<code>\_FILE</code></p>       | Number  | `30000`     | 空闲连接多久之后可以被回收。                                                                                                                                                                          |
| <p><code>DB\_POSTGRESDB\_MAX\_CONNECTION\_LIFETIME\_MS</code><br>/<code>\_FILE</code></p>   | Number  | `3600000`   | n8n 在回收池化连接之前保留它的时长（毫秒）。回收旧连接有助于避免数据库或网络已断开而 n8n 未能察觉的失效连接。默认为一小时。设为 `0` 表示禁用回收。 |
| <p><code>DB\_POSTGRESDB\_KEEP\_ALIVE</code><br>/<code>\_FILE</code></p>                     | Boolean | `true`      | 是否在连接上启用 TCP keep-alive。借助 keep-alive，n8n 无需先执行查询就能发现已断开的连接。                                                                                                                         |
| <p><code>DB\_POSTGRESDB\_KEEP\_ALIVE\_INITIAL\_DELAY\_MS</code><br>/<code>\_FILE</code></p> | Number  | `10000`     | n8n 在连接上发送首个 TCP keep-alive 探测之前等待的时长（毫秒）。                                                                                                                                                        |
| <p><code>DB\_POSTGRESDB\_SCHEMA</code><br>/<code>\_FILE</code></p>                          | String  | `public`    | PostgreSQL 模式（schema）。                                                                                                                                                                                                                                     |
| <p><code>DB\_POSTGRESDB\_STATEMENT\_TIMEOUT</code><br>/<code>\_FILE</code></p>              | Number  | `300000`    | 单条查询的最长时间（毫秒）。超过该限制的查询会被 n8n 取消。设为 `0` 表示禁用。                                                                                                                                        |
| <p><code>DB\_POSTGRESDB\_SSL\_ENABLED</code><br>/<code>\_FILE</code></p>                    | Boolean | `false`     | 是否启用 SSL。若 `DB_POSTGRESDB_SSL_CA`、`DB_POSTGRESDB_SSL_CERT` 或 `DB_POSTGRESDB_SSL_KEY` 被设为非空值，或 `DB_POSTGRESDB_SSL_REJECT_UNAUTHORIZED` 被设为 `false`，则自动启用。                                  |
| <p><code>DB\_POSTGRESDB\_SSL\_CA</code><br>/<code>\_FILE</code></p>                         | String  | -           | PostgreSQL SSL 证书颁发机构。                                                                                                                                                                                                                  |
| <p><code>DB\_POSTGRESDB\_SSL\_CERT</code><br>/<code>\_FILE</code></p>                       | String  | -           | PostgreSQL SSL 证书。                                                                                                                                                                                                                            |
| <p><code>DB\_POSTGRESDB\_SSL\_KEY</code><br>/<code>\_FILE</code></p>                        | String  | -           | PostgreSQL SSL 密钥。                                                                                                                                                                                                                                    |
| <p><code>DB\_POSTGRESDB\_SSL\_REJECT\_UNAUTHORIZED</code><br>/<code>\_FILE</code></p>       | Boolean | `true`      | n8n 是否应拒绝未经授权的 SSL 连接（true 为拒绝，false 为不拒绝）。                                                                                                                                                                                   |

## SQLite <a id="sqlite"></a>

| Variable                      | Type    | Default | Description                                                                                                                                                                                                                                |
| ----------------------------- | ------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `DB_SQLITE_POOL_SIZE`         | Number  | `3`     | SQLite 连接池中并行 SQL 读连接的数量。至少为 `1`。设为 `0` 会记录警告并回退到默认值。n8n 以 [WAL 模式](https://www.sqlite.org/wal.html)打开 SQLite 文件。 |
| `DB_SQLITE_VACUUM_ON_STARTUP` | Boolean | `false` | 启动时执行 [VACUUM](https://www.sqlite.org/lang_vacuum.html) 操作重建数据库，可减小文件体积并优化索引。这是一个长时间运行的阻塞操作，会延长启动时间。                       |

## 数据库连接恢复的工作原理 <a id="how-database-connection-recovery-works"></a>

n8n 会持续检查自己是否仍能访问你的数据库。如果连接中断（例如数据库重启或网络抖动之后），n8n 可以自行修复连接，而不是一直处于故障状态直到你重启 n8n。

本页的这些变量控制的是如下循环：

1. 每隔 `DB_PING_INTERVAL_SECONDS`，n8n 发送一次 ping。每次 ping 有 `DB_PING_TIMEOUT_MS` 的响应时间。
2. 一旦 `DB_PING_MAX_FAILURES_BEFORE_RECOVERY` 次 ping 连续失败，n8n 即认定连接已丢失。
3. 随后 n8n 重建连接，重试之间的等待时间从 `DB_RECOVERY_BACKOFF_MIN_MS` 起逐步增长，且不会超过 `DB_RECOVERY_BACKOFF_MAX_MS`。
4. 在 PostgreSQL 上，恢复进行期间，任何新查询最多等待 `DB_CONNECTION_ACQUISITION_TIMEOUT_MS` 让连接恢复，之后会报错失败而不是一直挂起。

:::note
**适用于所有数据库**

健康检查和恢复循环（`DB_PING_*` 与 `DB_RECOVERY_BACKOFF_*` 变量）适用于所有数据库类型。其余设置（`DB_CONNECTION_ACQUISITION_TIMEOUT_MS`、`DB_POSTGRESDB_MAX_CONNECTION_LIFETIME_MS`、`DB_POSTGRESDB_KEEP_ALIVE` 和 `DB_POSTGRESDB_KEEP_ALIVE_INITIAL_DELAY_MS`）仅适用于 PostgreSQL。默认值适合大多数部署，除非遇到连接问题，否则无需修改。
:::

## 相关资源

* [环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/)
