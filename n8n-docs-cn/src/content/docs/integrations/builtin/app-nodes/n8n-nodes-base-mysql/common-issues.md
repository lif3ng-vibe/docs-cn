---
title: "Common issues"
---


自动化工作流平台 n8n 中 MySQL 节点常见问题与疑问的文档。包含问题的详情和对应的解决建议。

以下是 [MySQL 节点](/integrations/builtin/app-nodes/n8n-nodes-base-mysql/)的一些常见错误和问题，以及解决或排查步骤。

## 按复合键更新行 <a id="update-rows-by-composite-key"></a>

在节点版本 2.6 及更早版本中，**MySQL** 节点的 **Update** 操作可以通过提供 **Column to Match On** 和一个值来更新表中的行。这适用于单列的值就能唯一标识每一行的表。

从 n8n 3.6.0 起（节点版本 2.7 及更高），你要在 **Columns** 参数内的 **Column to match on** 中选择列。无论 **Update** 还是 **Insert or Update**，节点都只匹配一列。如果 **Columns** 中有多个匹配列，节点会停止执行并报错 `Select only one column to match on`。**Update** 可以匹配任意列；**Insert or Update** 只会提供主键列，或该列上单独建有唯一索引的列。

如果表使用[复合键（composite key）](https://en.wikipedia.org/wiki/Composite_key)，即需要多列才能唯一标识一行，就无法使用这种模式。一个例子是 `mysql` 数据库中的 MySQL [`user` 表](https://mariadb.com/kb/en/mysql-user-table/)——你必须同时用 `user` 和 `host` 两列才能唯一标识行。

要更新带复合键的表，请改用 **Execute SQL** 操作手动编写查询。在那里你可以按多个值匹配，例如下面这个同时匹配 `customer_id` 和 `product_id` 的例子：

```sql
UPDATE orders SET quantity = 3 WHERE customer_id = 538 AND product_id = 800;
```

## 使用 Docker 时无法连接本地 MySQL 服务器 <a id="cant-connect-to-a-local-mysql-server-when-using-docker"></a>

当你在 Docker 中运行 n8n 或 MySQL 时，需要配置网络，让 n8n 能连接到 MySQL。

解决方案取决于这两个组件各自的托管方式。

### 只有 MySQL 在 Docker 中 <a id="if-only-mysql-is-in-docker"></a>

如果只有 MySQL 在 Docker 中运行，请让 MySQL 绑定容器内的 `0.0.0.0` 来监听所有网络接口（官方镜像已经这样配置了）。

运行容器时，用 `-p` 参数[发布端口](https://docs.docker.com/engine/network/port-publishing/)。MySQL 默认运行在 3306 端口，所以你的 Docker 命令应类似这样：

```shell
docker run -p 3306:3306 --name my-mysql -d mysql:latest
```

配置 [MySQL 凭据](/integrations/builtin/credentials/mysql/)时，使用 `localhost` 地址应该没有问题（把 **Host** 设为 `localhost`）。

### 只有 n8n 在 Docker 中 <a id="if-only-n8n-is-in-docker"></a>

如果只有 n8n 在 Docker 中运行，请让 MySQL 绑定主机上的 `0.0.0.0` 来监听所有网络接口。

如果你在 **Linux** 上用 Docker 运行 n8n，请在启动容器时使用 `--add-host` 参数把 `host.docker.internal` 映射到 `host-gateway`。例如：

```shell
docker run -it --rm --add-host host.docker.internal:host-gateway --name n8n -p 5678:5678 -v n8n_data:/home/node/.n8n n8nio/n8n
```

如果你使用 Docker Desktop，这一步会自动配置好。

配置 [MySQL 凭据](/integrations/builtin/credentials/mysql/)时，**Host** 地址请使用 `host.docker.internal` 而不是 `localhost`。

### MySQL 和 n8n 在不同的 Docker 容器中运行 <a id="if-mysql-and-n8n-are-running-in-separate-docker-containers"></a>

如果 n8n 和 MySQL 都在 Docker 中、但位于不同的容器，可以用 Docker 网络把它们连接起来。

让 MySQL 绑定容器内的 `0.0.0.0` 来监听所有网络接口（官方镜像已经这样配置了）。把 MySQL 和 n8n 两个容器都加入同一个[用户自定义桥接网络](https://docs.docker.com/engine/network/drivers/bridge/)。

配置 [MySQL 凭据](/integrations/builtin/credentials/mysql/)时，主机地址请使用 MySQL 容器的名称而不是 `localhost`。例如，如果你把 MySQL 容器命名为 `my-mysql`，就把 **Host** 设为 `my-mysql`。

### MySQL 和 n8n 在同一个 Docker 容器中运行 <a id="if-mysql-and-n8n-are-running-in-the-same-docker-container"></a>

如果 MySQL 和 n8n 在同一个 Docker 容器中运行，`localhost` 地址不需要任何特殊配置。你可以让 MySQL 监听 `localhost`，并把 [n8n 中的 MySQL 凭据](/integrations/builtin/credentials/ollama/)里的 **Host** 配置为 `localhost`。

## 小数以字符串形式返回 <a id="decimal-numbers-returned-as-strings"></a>

默认情况下，MySQL 节点把 [`DECIMAL` 值](https://dev.mysql.com/doc/refman/8.4/en/fixed-point-types.html)以字符串形式返回。这是有意为之的，目的是避免精度丢失——JavaScript 表示数字的方式存在局限，可能导致精度损失。这一设计决策的更多说明，参见 n8n 所用 [MySQL 库](https://sidorares.github.io/node-mysql2/docs/api-and-configurations)的文档。

开启 **Output Decimals as Numbers** 选项后，n8n 会把值转换为 JavaScript 数字。但 JavaScript 数字大约只能容纳 15 位有效数字，而 MySQL 的 `DECIMAL` 可以精确存储 65 位数字而不舍入。超出该限制的值会被四舍五入到最近的数字，而且不会给你任何警告。涉及金额、标识符以及任何需要再次比较或存储的值，请不要开启此选项。MySQL 把 `NUMERIC` 视为 `DECIMAL` 的别名，所以此选项对两者都生效。

另一种做法：在 MySQL 节点之后，用 `toFloat()` 函数配合 [`toFixed()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/toFixed)，或用 [Edit Fields (Set) 节点](/integrations/builtin/core-nodes/n8n-nodes-base-set/)手动把字符串转换成小数。注意，这时你可能仍需要考虑潜在的精度丢失。
