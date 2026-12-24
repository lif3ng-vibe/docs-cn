---
title: "Handle binary data"
description: "How to handle large files without degrading n8n's performance."
---


How to handle large files without degrading n8n's performance.

Binary data is any file-type data, such as image files or documents generated or processed during the execution of a workflow.

In queue mode, binary data storage also backs webhook responses too large to send through the queue. Refer to [Large webhook responses](/deploy/host-n8n/configure-n8n/scaling/enable-queue-mode/#large-webhook-responses) for details.

## Binary data storage mode <a id="binary-data-storage-mode"></a>

n8n saves binary data to disk by default. The `N8N_DEFAULT_BINARY_DATA_MODE` [environment variable](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/binary-data/) is `filesystem` unless you set it.

In queue mode, the default is `database` instead. If you use `filesystem` in queue mode, all main instances, workers, and webhook processors that handle binary data must access the same shared volume at the same configured path.

## Binary data pruning <a id="binary-data-pruning"></a>

n8n executes binary data pruning as part of execution data pruning. Refer to [Execution data | Enable executions pruning](/deploy/host-n8n/configure-n8n/scaling/manage-execution-data/#enable-executions-pruning) for details.

If you configure multiple binary data modes, binary data pruning operates on the active binary data mode. For example, if your instance stored data in S3, and you later switched to filesystem mode, n8n only prunes binary data in the filesystem. Refer to [External storage](/deploy/host-n8n/configure-n8n/scaling/use-external-storage/#usage) for details.

## Related resources

* [Scaling](/deploy/host-n8n/configure-n8n/scaling/)
* [Measure performance](/deploy/host-n8n/configure-n8n/scaling/measure-performance/)
* [Enable queue mode](/deploy/host-n8n/configure-n8n/scaling/enable-queue-mode/)
* [Control concurrency](/deploy/host-n8n/configure-n8n/scaling/control-concurrency/)
* [Manage execution data](/deploy/host-n8n/configure-n8n/scaling/manage-execution-data/)
* [Use external storage](/deploy/host-n8n/configure-n8n/scaling/use-external-storage/)
* [Fix memory issues](/deploy/host-n8n/configure-n8n/scaling/fix-memory-issues/)

