---
title: "指定用户文件夹路径"
description: "指定存储用户数据的文件夹位置。"
---


指定存储用户数据的文件夹位置。

n8n 会把加密密钥、SQLite 数据库文件、隧道 ID（如使用）等用户数据保存在启动 n8n 的用户目录下的 `.n8n` 子文件夹中。你可以用环境变量覆盖该用户文件夹。

```bash
export N8N_USER_FOLDER=/home/jim/n8n
```

关于该变量的更多信息，请参阅[环境变量参考](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/deployment/)。

## 相关资源

* [配置示例](/deploy/host-n8n/configure-n8n/basic-configuration/configuration-examples/)
