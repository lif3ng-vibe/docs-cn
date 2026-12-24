---
title: "时区与本地化"
description: "为自托管 n8n 实例设置时区和默认语言区域。"
---


为自托管 n8n 实例设置时区和默认语言区域。

:::note
**基于文件的配置**

你可以为单个变量添加 `_FILE` 后缀，将其配置放在单独的文件中提供。详情请参阅[将敏感数据保存在单独的文件中](/deploy/host-n8n/configure-n8n/basic-configuration/#keeping-sensitive-data-in-separate-files)。
:::

| 变量                 | 类型   | 默认值             | 说明                                                                                                                                                                                                                                                                                                                                                           |
| -------------------- | ------ | ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GENERIC_TIMEZONE`   | \*     | `America/New_York` | n8n 实例的时区。对定时节点（schedule）（例如 Cron）非常重要。                                                                                                                                                                                                                                                                                                  |
| `N8N_DEFAULT_LOCALE` | String | `en`               | 语言区域标识符，与 [Accept-Language 头](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Accept-Language)兼容。n8n 不支持区域标识符，例如 `de-AT`。以默认值之外的语言区域运行时，n8n 会用所选语言区域显示 UI 字符串，未翻译的字符串则回退到 `en`。 |

## 相关资源

* [环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/)

