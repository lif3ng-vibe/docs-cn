---
title: "管理执行数据"
---


取决于执行设置和数据量，你的 n8n 数据库可能不断增大，最终耗尽存储空间。

为避免这种情况，n8n 建议你不要保存不必要的数据，并开启旧执行数据的清理。

为此，请配置相应的[环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/executions/)。

## 减少保存的数据 <a id="reduce-saved-data"></a>

:::note
**工作流级别的配置**

你也可以在单个工作流中通过[工作流设置](/build/manage-workflows/configure-workflow-settings/)配置这些选项。
:::

你可以选择 n8n 保存哪些执行数据。例如，只保存结果为 `Error` 的执行。

```sh
# npm <a id="npm"></a>
# 保存以错误结束的执行 <a id="save-executions-ending-in-errors"></a>
export EXECUTIONS_DATA_SAVE_ON_ERROR=all

# 不保存成功的执行 <a id="dont-save-successful-executions"></a>
export EXECUTIONS_DATA_SAVE_ON_SUCCESS=none

# 不保存每次执行的节点进度 <a id="dont-save-node-progress-for-each-execution"></a>
export EXECUTIONS_DATA_SAVE_ON_PROGRESS=false

# 不保存手动启动的执行 <a id="dont-save-manually-launched-executions"></a>
export EXECUTIONS_DATA_SAVE_MANUAL_EXECUTIONS=false

```

```sh
# Docker <a id="docker"></a>
docker run -it --rm \
 --name n8n \
 -p 5678:5678 \
 -e EXECUTIONS_DATA_SAVE_ON_ERROR=all \
 -e EXECUTIONS_DATA_SAVE_ON_SUCCESS=none \
 -e EXECUTIONS_DATA_SAVE_ON_PROGRESS=true \
 -e EXECUTIONS_DATA_SAVE_MANUAL_EXECUTIONS=false \
 n8nio/n8n
```

```yaml
# Docker Compose <a id="docker-compose"></a>
n8n:
    environment:
      - EXECUTIONS_DATA_SAVE_ON_ERROR=all
      - EXECUTIONS_DATA_SAVE_ON_SUCCESS=none
      - EXECUTIONS_DATA_SAVE_ON_PROGRESS=true
      - EXECUTIONS_DATA_SAVE_MANUAL_EXECUTIONS=false
```

## 启用执行记录清理 <a id="enable-executions-pruning"></a>

执行记录清理（executions pruning）会按固定周期删除已完成的执行及其执行数据和二进制数据。n8n 默认开启清理。出于性能考虑，清理会先将目标标记为待删除，之后再彻底移除。

满足以下**任一**条件时，n8n 就会清理执行记录：

* **时间**：执行完成已超过 `EXECUTIONS_DATA_MAX_AGE` 小时（默认：336 小时，即 14 天）。
* **数量**：执行总数超过 `EXECUTIONS_DATA_PRUNE_MAX_COUNT`（默认：10,000）。此时 n8n 会按从最旧到最新的顺序删除执行。

请注意：

* 状态为 `new`、`running` 或 `waiting` 的执行不会被清理。
* 已标注的执行（例如带标签或评分的执行）永远不会被清理。
* 清理会遵守 `EXECUTIONS_DATA_HARD_DELETE_BUFFER` 小时（默认：1 小时）的安全缓冲期，确保你在搭建或调试工作流时最近的数据仍然可用。

```sh
# 启用执行记录清理 <a id="enable-executions-pruning"></a>
export EXECUTIONS_DATA_PRUNE=true

# 已完成的执行须满多少小时才符合软删除条件 <a id="how-old-hours-a-finished-execution-must-be-to-qualify-for-soft-deletion"></a>
export EXECUTIONS_DATA_MAX_AGE=168

# 要保留的已完成执行的最大数量。实际清理数量不一定严格等于该最大值。设为 `0` 表示不限制。 <a id="max-number-of-finished-executions-to-keep-may-not-strictly-prune-back-down-to-the-exact-max-count-set-to-0-for-unlimited"></a>
export EXECUTIONS_DATA_PRUNE_MAX_COUNT=50000
```

```sh
# Docker <a id="docker"></a>
docker run -it --rm \
 --name n8n \
 -p 5678:5678 \
 -e EXECUTIONS_DATA_PRUNE=true \
 -e EXECUTIONS_DATA_MAX_AGE=168 \
 n8nio/n8n
```

```yaml
# Docker Compose <a id="docker-compose"></a>
n8n:
    environment:
      - EXECUTIONS_DATA_PRUNE=true
      - EXECUTIONS_DATA_MAX_AGE=168
      - EXECUTIONS_DATA_PRUNE_MAX_COUNT=50000
```

:::note
**SQLite**

如果使用默认的 SQLite 数据库运行 n8n，被清理数据占用的磁盘空间不会自动释放，而是留待后续执行数据复用。要释放这些空间，请配置 `DB_SQLITE_VACUUM_ON_STARTUP` [环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/database/#sqlite)，或手动执行 [VACUUM](https://www.sqlite.org/lang_vacuum.html) 操作。
:::

:::note
**二进制数据清理**

二进制数据清理只作用于当前启用的二进制数据模式。例如，实例曾把数据存到 S3，后来切换到 filesystem 模式，那么 n8n 只会清理 filesystem 中的二进制数据。未来这一点可能会改变。
:::

## 相关资源

* [扩缩容](/deploy/host-n8n/configure-n8n/scaling/)
* [测量性能](/deploy/host-n8n/configure-n8n/scaling/measure-performance/)
* [启用队列模式](/deploy/host-n8n/configure-n8n/scaling/enable-queue-mode/)
* [控制并发](/deploy/host-n8n/configure-n8n/scaling/control-concurrency/)
* [处理二进制数据](/deploy/host-n8n/configure-n8n/scaling/handle-binary-data/)
* [使用外部存储](/deploy/host-n8n/configure-n8n/scaling/use-external-storage/)
* [解决内存问题](/deploy/host-n8n/configure-n8n/scaling/fix-memory-issues/)
