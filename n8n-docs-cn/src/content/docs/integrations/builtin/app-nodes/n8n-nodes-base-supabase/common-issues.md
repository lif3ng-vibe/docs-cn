---
title: "常见问题"
---


n8n（自动化工作流平台）中 Supabase 节点常见问题与疑问的文档。包含问题的详细说明和建议的解决方案。

以下是 [Supabase 节点](/integrations/builtin/app-nodes/n8n-nodes-base-supabase/)的一些常见错误和问题，以及解决或排查它们的步骤。

## 按元数据过滤行 <a id="filtering-rows-by-metadata"></a>

要按 [Supabase 元数据](https://supabase.com/docs/guides/ai/python/metadata)过滤行，请将 **Select Type** 设置为 **String**。

然后，你可以在 **Filters (String)** 参数中构造查询，使用受 [MongoDB 选择器](https://www.mongodb.com/docs/manual/reference/operator/query/)格式启发的 [Supabase 元数据查询语言](https://supabase.com/docs/guides/ai/python/metadata#metadata-query-language)来过滤元数据。使用 [Postgres `->>` 箭头 JSON 操作符](https://www.postgresql.org/docs/current/functions-json.html#FUNCTIONS-JSON-PROCESSING)访问元数据属性，格式如下（花括号表示需要填充的部分）：

```
metadata->>{your-property}={comparison-operator}.{comparison-value}
```

例如，要访问元数据中的 `age` 属性并返回大于等于 21 的结果，可以在 **Filters (String)** 字段中输入：

```
metadata->>age=gte.21
```

你可以组合这些操作符来构造更复杂的查询。

## 使用 Docker 时无法连接本地 Supabase 数据库 <a id="cant-connect-to-a-local-supabase-database-when-using-docker"></a>

在 Docker 中运行 Supabase 时，你需要配置网络，让 n8n 能够连接到 Supabase。

解决方案取决于这两个组件的托管方式。

### 如果只有 Supabase 在 Docker 中 <a id="if-only-supabase-is-in-docker"></a>

如果只有 Supabase 在 Docker 中运行，[自托管指南](https://supabase.com/docs/guides/self-hosting/docker)使用的 Docker Compose 文件已经把 Supabase 绑定到了正确的网络接口上。

配置 [Supabase 凭据](/integrations/builtin/credentials/supabase/)时，`localhost` 地址应该可以直接使用（把 **Host** 设置为 `localhost`）。

### 如果 Supabase 和 n8n 运行在不同的 Docker 容器中 <a id="if-supabase-and-n8n-are-running-in-separate-docker-containers"></a>

如果 n8n 和 Supabase 都在 Docker 中但运行于不同容器，你可以使用 Docker 网络把它们连接起来。

通过绑定到容器内的 `0.0.0.0`，让 Supabase 监听所有网络接口（官方 [Docker compose 配置](https://supabase.com/docs/guides/self-hosting/docker)已经这样做了）。如果你还没有在同一个 Docker Compose 文件中统一管理两者，请把 Supabase 和 n8n 组件加入同一个[用户自定义桥接网络](https://docs.docker.com/engine/network/drivers/bridge/)。

配置 [Supabase 凭据](/integrations/builtin/credentials/supabase/)时，请使用 Supabase API 网关容器的名称（默认为 `supabase-kong`）作为主机地址，而不是 `localhost`。例如，如果你使用默认配置，应把 **Host** 设置为 `http://supabase-kong:8000`。

## 记录可以通过 Postgres 访问但无法通过 Supabase 访问 <a id="records-are-accessible-through-postgres-but-not-supabase"></a>

如果使用 Supabase 节点查询记录返回空结果，但通过 [Postgres](/integrations/builtin/app-nodes/n8n-nodes-base-postgres/) 节点或 Postgres 客户端可以查到，则可能与 Supabase 的[行级安全（Row Level Security，RLS）](https://supabase.com/docs/guides/database/postgres/row-level-security)策略冲突。

在 Table Editor 中于 public schema 创建表时，Supabase 总是会启用 RLS。启用 RLS 后，在你创建策略之前，API 不会使用公开的 `anon` 密钥返回任何数据。这是一项安全措施，用于确保你只暴露自己打算公开的数据。

要以 `anon` 角色访问启用了 RLS 的表中的数据，请[创建策略](https://supabase.com/docs/guides/database/postgres/row-level-security#creating-policies)来开放你打算使用的访问模式。
