---
title: "处理二进制数据"
description: "如何在不影响 n8n 性能的前提下处理大文件。"
---


如何在不影响 n8n 性能的前提下处理大文件。

二进制数据（binary data）指任何文件类型的数据，例如工作流执行期间生成或处理的图像文件或文档。

在队列模式下，二进制数据存储还用于存放因过大而无法通过队列发送的 Webhook 响应。详情参阅 [大型 Webhook 响应](/deploy/host-n8n/configure-n8n/scaling/enable-queue-mode/#大型-webhook-响应)。

## 二进制数据存储模式 <a id="binary-data-storage-mode"></a>

n8n 默认将二进制数据保存到磁盘。`N8N_DEFAULT_BINARY_DATA_MODE` [环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/binary-data/)在未设置时为 `filesystem`。

在队列模式下，默认值则是 `database`。如果在队列模式中使用 `filesystem`，所有处理二进制数据的 main 实例、worker（工作进程）和 Webhook 处理器都必须以相同的配置路径访问同一个共享卷。

## 二进制数据清理 <a id="binary-data-pruning"></a>

n8n 将二进制数据清理作为执行数据清理的一部分来执行。详情参阅 [执行数据 | 启用执行记录清理](/deploy/host-n8n/configure-n8n/scaling/manage-execution-data/#enable-executions-pruning)。

如果配置过多种二进制数据模式，二进制数据清理只作用于当前启用的模式。例如，实例曾把数据存到 S3，后来切换到 filesystem 模式，那么 n8n 只会清理 filesystem 中的二进制数据。详情参阅 [外部存储](/deploy/host-n8n/configure-n8n/scaling/use-external-storage/#usage)。

## 相关资源

* [扩缩容](/deploy/host-n8n/configure-n8n/scaling/)
* [测量性能](/deploy/host-n8n/configure-n8n/scaling/measure-performance/)
* [启用队列模式](/deploy/host-n8n/configure-n8n/scaling/enable-queue-mode/)
* [控制并发](/deploy/host-n8n/configure-n8n/scaling/control-concurrency/)
* [管理执行数据](/deploy/host-n8n/configure-n8n/scaling/manage-execution-data/)
* [使用外部存储](/deploy/host-n8n/configure-n8n/scaling/use-external-storage/)
* [解决内存问题](/deploy/host-n8n/configure-n8n/scaling/fix-memory-issues/)
