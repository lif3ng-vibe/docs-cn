---
title: "基础配置"
description: "如何为 n8n 设置环境变量。"
---


如何为 n8n 设置环境变量。

你可以用环境变量修改 n8n 的设置。所有可用配置的完整列表请参阅[环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/)。

## 通过命令行设置环境变量 <a id="set-environment-variables-by-command-line"></a>

### npm <a id="npm"></a>

使用 npm 时，在终端中设置所需的环境变量。具体命令取决于你的命令行环境。

Bash 类命令行：

```bash
export <variable>=<value>
```

在 cmd.exe 中：

```bash
set <variable>=<value>
```

在 PowerShell 中：

```powershell
$env:<variable>=<value>
```

### Docker <a id="docker"></a>

在 Docker 中，你可以在命令行使用 `-e` 标志：

```bash
docker run -it --rm \
 --name n8n \
 -p 5678:5678 \
 -e N8N_TEMPLATES_ENABLED="false" \
 n8nio/n8n
```

## Docker Compose 文件 <a id="docker-compose-file"></a>

使用 Docker 时，你可以在 `docker-compose.yaml` 文件的 `n8n: environment:` 元素中设置环境变量。

例如：

```yaml
n8n:
    environment:
      - N8N_TEMPLATES_ENABLED=false
```

## 把敏感数据保存在单独的文件中 <a id="keeping-sensitive-data-in-separate-files"></a>

你可以在单个环境变量名后追加 `_FILE`，把该变量的配置放到单独的文件里，避免通过环境变量直接传递敏感信息。n8n 会从指定名称的文件中加载数据，因此可以从 [Docker secrets](https://docs.docker.com/engine/swarm/secrets/) 和 [Kubernetes secrets](https://kubernetes.io/docs/concepts/configuration/secret/) 读取数据。

每个变量的详细信息请参阅[环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/)。

大多数环境变量都支持 `_FILE` 后缀，但它对凭据[^1]和数据库配置这类敏感数据更有价值。以下是一些示例：

```yaml
CREDENTIALS_OVERWRITE_DATA_FILE=/path/to/credentials_data
DB_TYPE_FILE=/path/to/db_type
DB_POSTGRESDB_DATABASE_FILE=/path/to/database_name
DB_POSTGRESDB_HOST_FILE=/path/to/database_host
DB_POSTGRESDB_PORT_FILE=/path/to/database_port
DB_POSTGRESDB_USER_FILE=/path/to/database_user
DB_POSTGRESDB_PASSWORD_FILE=/path/to/database_password
DB_POSTGRESDB_SCHEMA_FILE=/path/to/database_schema
DB_POSTGRESDB_SSL_CA_FILE=/path/to/ssl_ca
DB_POSTGRESDB_SSL_CERT_FILE=/path/to/ssl_cert
DB_POSTGRESDB_SSL_KEY_FILE=/path/to/ssl_key
DB_POSTGRESDB_SSL_REJECT_UNAUTHORIZED_FILE=/path/to/ssl_reject_unauth
```

## 本节内容

* [环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/)：n8n 支持的所有环境变量参考。
* [配置示例](/deploy/host-n8n/configure-n8n/basic-configuration/configuration-examples/)：针对特定用例配置 n8n 的示例。

## 相关资源

* [配置 n8n](/deploy/host-n8n/configure-n8n/)

[^1]: 在 n8n 中，凭据（credential）保存连接特定应用和服务所需的认证信息。创建包含你的认证信息（用户名和密码、API 密钥、OAuth 密钥等）的凭据后，即可使用对应的应用节点与服务交互。
