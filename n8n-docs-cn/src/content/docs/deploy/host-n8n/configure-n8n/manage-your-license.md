---
title: "管理你的许可证"
description: "如何激活你的许可证密钥。"
---


如何激活你的许可证密钥。

要启用某些许可功能，必须先激活许可证。你可以通过 UI 操作，也可以通过设置环境变量来完成。

## 通过 UI 添加许可证密钥 <a id="add-a-license-key-using-the-ui"></a>

在你的 n8n 实例中：

1. 以**管理员**（Admin）**或**所有者（Owner）身份登录。
2. 选择**实例设置** > **套餐与用量**。
3. 选择**输入激活密钥**。
4. 粘贴你的许可证密钥。
5. 选择**激活**。

## 通过环境变量添加许可证密钥 <a id="add-a-license-key-using-an-environment-variables"></a>

在 n8n 配置中，将 `N8N_LICENSE_ACTIVATION_KEY` 设为你的许可证密钥。如果实例已有已激活的许可证，该变量不会生效。

了解更多 n8n 配置方式请参阅[环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/)。

### 将许可证服务器 IP 地址加入白名单 <a id="allowlist-the-license-server-ip-addresses"></a>

n8n 使用 Cloudflare 托管许可证服务器。由于具体 IP 地址可能变化，你需要把 [Cloudflare 的全部 IP 地址段](https://www.cloudflare.com/ips/)加入白名单，确保 n8n 始终能访问许可证服务器。

## 通过环境变量添加许可证证书

对于某些场景（例如物理隔离环境），n8n 可以签发许可证证书而不是许可证密钥。许可证证书是 n8n 提供的 Base64 编码字符串。

在 n8n 配置中，将 `N8N_LICENSE_CERT` 设为你从 n8n 收到的字符串：

```bash
N8N_LICENSE_CERT=<base64-encoded-license-string>
```

设置 `N8N_LICENSE_CERT` 或 `N8N_LICENSE_ACTIVATION_KEY` 之一，绝不要两者都设。

从物理隔离实例上报用量请参阅[从物理隔离实例上报用量](/deploy/host-n8n/configure-n8n/report-usage-from-air-gapped-instances/)。

## 请求 ID 请求头

当实例激活或续期许可证时，会向 n8n 许可证服务器发送一个 `x-request-id` 请求头。

n8n 为每个请求生成一个随机标识符。它并非由你的许可证密钥、实例或硬件派生，也不能跨请求识别你的实例。

n8n 用它把单次激活或续期与许可证服务器日志中的对应条目关联起来。如果你报告激活或续期失败，这个标识符可以帮助定位到确切的请求。

没有可以关闭该请求头的设置。

## 安装 ID

:::note
**功能可用性**

安装 ID 自 n8n 2.50.0 起可用。
:::

实例在激活或续期许可证时会向 n8n 许可证服务器发送一个安装 ID。

n8n 在首次以新数据库启动时随机生成安装 ID，并将其存储在该数据库中。共享该数据库的所有 main 和 worker 进程都会发送相同的安装 ID。它并非由你的许可证密钥、加密密钥或硬件派生，也无法通过环境变量设置。

默认情况下，n8n 从你的加密密钥派生实例 ID，因此共享同一加密密钥的两个安装也会共享同一实例 ID，但它们仍会得到不同的安装 ID。许可证服务器会把安装 ID 与你的许可证激活一起存储。n8n 用它来区分这些安装，并把各自上报的用量归属到发送它的安装。

只要你保留该数据库，安装 ID 就保持不变，因此它能在多次激活和续期之间标识你的安装。没有可以停止发送它的设置。

## 相关资源

* [配置 n8n](/deploy/host-n8n/configure-n8n/)
* [从物理隔离实例上报用量](/deploy/host-n8n/configure-n8n/report-usage-from-air-gapped-instances/)

