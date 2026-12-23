---
title: "托管 ClickHouse"
description: "在 ClickHouse Cloud 上运行 Lens，这样你无需自己运维 ClickHouse。复制连接信息，一条命令启动 Lens，然后发送一条追踪记录。"
slug: "/proxy/lens/deployment/managed-clickhouse"
---

# 托管 ClickHouse

Lens 可以把数据存储在 [ClickHouse Cloud](https://clickhouse.com/cloud) 中，这样你只需要运行 Lens 容器，数据库及其副本和备份都由 ClickHouse Cloud 负责运维。Lens 会在首次启动时自建数据库、表和应用状态，你无需配置 Keeper 或任何服务器设置 {/* keep-version-note: A setup guide for existing Lens storage settings; it documents no feature tied to a gateway release. */}

这套方案在运行 ClickHouse 26.6、带三个副本的 ClickHouse Cloud 服务上用 Lens 0.8.0 完成了验证，覆盖：启动与模式初始化、追踪记录写入与读取、追踪密钥变更，以及在数据完整保留的前提下重启

## 1. 复制连接信息

在 [ClickHouse Cloud 控制台](https://console.clickhouse.cloud)中打开你的服务，点击 **Connect**。复制形如 `abc123.us-east-2.aws.clickhouse.cloud` 的主机名，以及 `default` 用户的密码。Lens 使用 HTTPS 端口 8443

## 2. 启动 Lens

```bash
docker run -d --name lens -p 4318:4318 \
  -e LENS_MODE=standalone \
  -e LENS_ADMIN_TOKEN=<a-long-random-token> \
  -e CLICKHOUSE_URL="https://default:<url-encoded-password>@<host>:8443" \
  -e CLICKHOUSE_DATABASE=lens \
  ghcr.io/berriai/lens:0.13.0
```

密码中的特殊字符要做 URL 编码。当 `curl --fail http://localhost:4318/health/ready` 成功返回时，Lens 即已就绪，通常只需几秒钟

## 3. 发送一条追踪记录

打开 `http://localhost:4318/ui/`，用管理员令牌登录，然后按照[发送你的第一条追踪记录](../first-trace.md)操作。你的追踪记录会存入 ClickHouse Cloud 服务中的 `lens` 数据库

## Kubernetes

把同一个 URL 存入 Kubernetes Secret，并在 [Lens Helm chart](./kubernetes.md) 中引用它。该配置会关闭内置的 ClickHouse

```yaml
clickhouseSecret:
  name: lens-clickhouse
  key: url
clickhouseDatabase: lens
```

## 使用专用数据库用户

用 `default` 用户是最快的上手方式。生产环境请在 ClickHouse Cloud SQL 控制台中执行一次下面的语句，然后把 `lens` 及其密码填入 `CLICKHOUSE_URL`：

```sql
CREATE DATABASE IF NOT EXISTS lens;
CREATE USER lens IDENTIFIED BY '<password>';
GRANT CURRENT GRANTS ON lens.* TO lens;
```

ClickHouse Cloud 上会拒绝 `GRANT ALL ON lens.*`，因此要使用 `GRANT CURRENT GRANTS`

## 故障排查

| Lens 启动错误 | 检查项 |
| --- | --- |
| `Storage(Storage(Transport))` | 主机名、端口 8443 和 `https` 协议，以及服务 IP 访问列表是否放行运行 Lens 的机器 |
| `Storage(Storage(SchemaFailed(500)))` 或 `SchemaFailed(403)` | 数据库用户缺少对 Lens 数据库的权限。请应用上面的授权语句 |

其他托管 ClickHouse 服务商尚未经过验证。它们需要 KeeperMap 表引擎，以及[存储与密钥](./storage.md#clickhouse-connection)中描述的权限
