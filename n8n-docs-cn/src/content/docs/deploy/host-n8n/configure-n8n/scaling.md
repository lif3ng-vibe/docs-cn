---
title: "扩缩容"
---


当你大规模运行 n8n（大量用户、工作流或执行）时，需要调整 n8n 配置以保证良好的性能。

n8n 可以根据需要以不同的[模式](/deploy/host-n8n/configure-n8n/scaling/enable-queue-mode/)运行。`queue` 模式提供最佳的可扩展性。配置细节请参阅[队列模式](/deploy/host-n8n/configure-n8n/scaling/enable-queue-mode/)。

你可以配置数据保存与清理来提升数据库性能。详情请参阅[执行数据](/deploy/host-n8n/configure-n8n/scaling/manage-execution-data/)。

## 本节内容

* [测量性能](/deploy/host-n8n/configure-n8n/scaling/measure-performance/)：对 n8n 的性能和资源消耗进行基准测试。
* [启用队列模式](/deploy/host-n8n/configure-n8n/scaling/enable-queue-mode/)：跨多个 worker 进程运行 n8n，获得最佳可扩展性。
* [控制并发](/deploy/host-n8n/configure-n8n/scaling/control-concurrency/)：限制同时运行的执行数量。
* [管理执行数据](/deploy/host-n8n/configure-n8n/scaling/manage-execution-data/)：配置数据保存与清理以提升数据库性能。
* [处理二进制数据](/deploy/host-n8n/configure-n8n/scaling/handle-binary-data/)：处理大文件而不拖累 n8n 的性能。
* [使用外部存储](/deploy/host-n8n/configure-n8n/scaling/use-external-storage/)：把二进制数据和执行数据存储在外部。
* [解决内存问题](/deploy/host-n8n/configure-n8n/scaling/fix-memory-issues/)：识别并避免与内存相关的错误。

## 相关资源

* [配置 n8n](/deploy/host-n8n/configure-n8n/)

