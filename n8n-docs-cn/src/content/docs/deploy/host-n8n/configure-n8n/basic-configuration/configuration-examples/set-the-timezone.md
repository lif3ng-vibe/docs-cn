---
title: "设置时区"
description: "更改自托管 n8n 实例的默认时区。"
---


更改自托管 n8n 实例的默认时区。

默认时区为 America/New\_York。例如，Schedule 节点会依据它判断工作流应该在什么时间启动。要设置不同的默认时区，把 `GENERIC_TIMEZONE` 设为相应的值。例如，想把时区设为柏林（德国）：

```bash
export GENERIC_TIMEZONE=Europe/Berlin
```

时区名称的完整列表请参阅[时区名称列表](https://momentjs.com/timezone/)，找到你所在的时区。

关于该变量的更多信息，请参阅[环境变量参考](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/timezone-and-localization/)。

## 相关资源

* [配置示例](/deploy/host-n8n/configure-n8n/basic-configuration/configuration-examples/)
