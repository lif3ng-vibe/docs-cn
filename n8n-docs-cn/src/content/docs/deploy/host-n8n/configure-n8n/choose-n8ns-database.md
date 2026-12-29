---
title: "选择 n8n 的数据库"
---


默认情况下，n8n 使用 SQLite 保存凭据、历史执行和工作流。n8n 也支持 PostgresDB。n8n 的 PostgreSQL 版本策略请参阅[支持的 PostgreSQL 版本](#supported-postgresql-versions)。

## 不同 n8n 安装方式使用的数据库类型 <a id="database-type-by-n8n-installation"></a>

所用数据库类型取决于你的 n8n 安装方式：

### 自托管 n8n <a id="self-hosted-n8n"></a>

默认情况下，自托管安装使用 **SQLite**。你也可以通过设置相应的环境变量来配置 PostgreSQL（参见 [PostgresDB 配置](#postgresdb)）。

### n8n Cloud <a id="n8n-cloud"></a>

n8n Cloud 安装使用的数据库取决于你的套餐级别：

* **SQLite**：Starter、Pro 和旧版 Enterprise 套餐
* **PostgreSQL**：仅 Enterprise Scaling 套餐

## 共享设置 <a id="shared-settings"></a>

以下环境变量会被所有数据库使用：

* `DB_TABLE_PREFIX` (default: -) - 表名前缀

## PostgresDB <a id="postgresdb"></a>

### 支持的 PostgreSQL 版本 <a id="supported-postgresql-versions"></a>

n8n 支持：

* 最新两个仍在积极维护的 PostgreSQL 大版本（截至 2026 年 7 月为 **17** 和 **18**）。
* 为兼容性额外保留的一个大版本（**16**）。

:::caution
PostgreSQL 16 的支持将在 PostgreSQL 19.1 发布时终止，预计在 2027 年 2 月。此后 n8n 支持 PostgreSQL 18 和 19，并保留 17 以供兼容。请在此之前升级到 PostgreSQL 17 或更新版本。
:::

请在大版本内运行最新的次要版本。

Amazon Aurora PostgreSQL 属于**实验性**支持。n8n 的托管模板在高可用场景下提供该选项，因为主数据库宕机时 Aurora 恢复得更快。n8n 不对 Aurora 做测试或认证，n8n 的 PostgreSQL 版本支持也不涵盖它。除非你明确需要 Aurora 提供的特性，否则请使用上游 PostgreSQL。

n8n 不支持其他 PostgreSQL 兼容衍生产品，例如 AlloyDB、CockroachDB 或 YugabyteDB。

n8n 支持的版本范围每年变动一次，时间是新 PostgreSQL 大版本发布首个次要版本时。多数情况下这发生在 11 月。请以本页列出的当前支持版本为准，不要依赖你在别处看到的具体版本号。

要使用 PostgresDB 作为数据库，可以提供以下环境变量：

* `DB_TYPE=postgresdb`
* `DB_POSTGRESDB_DATABASE` (default: 'n8n')
* `DB_POSTGRESDB_HOST` (default: 'localhost')
* `DB_POSTGRESDB_PORT` (default: 5432)
* `DB_POSTGRESDB_USER` (default: 'postgres')
* `DB_POSTGRESDB_PASSWORD` (default: empty)
* `DB_POSTGRESDB_SCHEMA` (default: 'public')
* `DB_POSTGRESDB_SSL_CA` (default: undefined)：用于验证连接的服务器 CA 证书路径（不支持机会性加密）
* `DB_POSTGRESDB_SSL_CERT` (default: undefined)：客户端 TLS 证书的路径
* `DB_POSTGRESDB_SSL_KEY` (default: undefined)：与证书对应的客户端私钥路径
* `DB_POSTGRESDB_SSL_REJECT_UNAUTHORIZED` (default: true)：是否拒绝未通过验证的 TLS 连接

```bash
export DB_TYPE=postgresdb
export DB_POSTGRESDB_DATABASE=n8n
export DB_POSTGRESDB_HOST=postgresdb
export DB_POSTGRESDB_PORT=5432
export DB_POSTGRESDB_USER=n8n
export DB_POSTGRESDB_PASSWORD=n8n
export DB_POSTGRESDB_SCHEMA=n8n

# optional: <a id="optional"></a>
export DB_POSTGRESDB_SSL_CA_FILE=$(pwd)/ca.crt
export DB_POSTGRESDB_SSL_REJECT_UNAUTHORIZED=false

n8n start
```

### 所需权限 <a id="required-permissions"></a>

n8n 需要创建并修改其所用表的结构。

推荐权限：

```sql
CREATE DATABASE n8n-db;
CREATE USER n8n-user WITH PASSWORD 'random-password';
GRANT ALL PRIVILEGES ON DATABASE n8n-db TO n8n-user;
```

### TLS <a id="tls"></a>

可以在以下配置中选择：

* 不声明（默认）：以 `SSL=off` 连接
* 只声明 CA 和 unauthorized 标志：以 `SSL=on` 连接并验证服务器签名
* 声明 `_{CERT,KEY}` 及上述内容：使用证书和密钥进行客户端 TLS 身份验证

## SQLite <a id="sqlite"></a>

如果未做任何定义，这就是默认使用的数据库。

数据库文件位于：`~/.n8n/database.sqlite`

## 相关资源

* [配置 n8n](/deploy/host-n8n/configure-n8n/)

