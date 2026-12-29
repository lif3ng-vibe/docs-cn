---
title: "SSRF 防护"
description: "为你的自托管 n8n 实例配置 SSRF 防护。"
---


为你的自托管 n8n 实例配置 SSRF 防护。

:::note
**基于文件的配置**

你可以为单个变量添加 `_FILE` 后缀，将其配置放在单独的文件中提供。详情请参阅[将敏感数据保存在单独的文件中](/deploy/host-n8n/configure-n8n/basic-configuration/#keeping-sensitive-data-in-separate-files)。
:::

服务端请求伪造（SSRF）是一种攻击手段，它诱骗服务器向攻击者选定的地址发起 HTTP 请求，例如 `localhost`、私有网段或云服务商的元数据端点（`169.254.169.254`）等仅限内部访问的目标。由于工作流可以从用户可控的输入构建请求 URL，n8n 可以对目的地来自这类输入的出站请求进行防护。

SSRF 防护默认关闭。本页列出用于开启和调整它的变量。

## 防护覆盖范围

| 变量                          | 类型    | 默认值    | 说明                                                                                                                                                                                                                             |
| ----------------------------- | ------- | --------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `N8N_SSRF_PROTECTION_ENABLED` | Boolean | `false`   | 对发往用户可控目标的请求开启 SSRF 防护。                                                                                                                                                                                         |
| `N8N_SSRF_BLOCKED_IP_RANGES`  | String  | `default` | 要屏蔽的 CIDR 网段，以逗号分隔。关键字 `default`（不区分大小写）会展开为 n8n 的内置集合。可追加自己的网段：`default,192.88.99.0/24`。                                                                                             |
| `N8N_SSRF_ALLOWED_IP_RANGES`  | String  | `-`       | 要允许的 CIDR 网段，以逗号分隔。优先级高于屏蔽列表，可用于访问已知的内部主机。                                                                                                                                                   |
| `N8N_SSRF_ALLOWED_HOSTNAMES`  | String  | `-`       | 要允许的主机名，以逗号分隔。支持 `*.` 前缀通配符：`*.internal.example.com` 匹配任意子域名（包括多级子域名），但不匹配裸域名。匹配不区分大小写。                                                                                   |
| `N8N_SSRF_BLOCKED_HOSTNAMES`  | String  | `-`       | 按名称拒绝的主机名，以逗号分隔，在 DNS 解析之前检查。使用与 `N8N_SSRF_ALLOWED_HOSTNAMES` 相同的 `*.` 前缀通配符和不区分大小写的匹配。被允许的主机名始终优先于被屏蔽的主机名。                                                     |
| `N8N_SSRF_DNS_CACHE_MAX_SIZE` | Number  | `1048576` | 内部 DNS 解析缓存的最大大小（字节，默认 1 MB）。缓存满时 n8n 会淘汰最近最少使用的条目。                                                                                                                                          |

如果你在 `N8N_SSRF_BLOCKED_IP_RANGES` 或 `N8N_SSRF_ALLOWED_IP_RANGES` 中设置了无效的 CIDR 网段，n8n 会记录警告并跳过它们，因此笔误不会导致实例无法启动。

### 默认屏蔽项

当 `N8N_SSRF_BLOCKED_IP_RANGES` 包含 `default` 时，n8n 会屏蔽以下网段：

* 私有网络（[RFC 1918](https://datatracker.ietf.org/doc/html/rfc1918)）：`10.0.0.0/8`、`172.16.0.0/12`、`192.168.0.0/16`
* 环回：`127.0.0.0/8`、`::1/128`
* 链路本地（含云元数据）：`169.254.0.0/16`、`fe80::/10`
* IPv6 唯一本地地址：`fc00::/7`、`fd00::/8`
* 共享地址空间（[RFC 6598](https://datatracker.ietf.org/doc/html/rfc6598)）：`100.64.0.0/10`
* IPv6 过渡（6to4 和 NAT64）与未指定地址：`2002::/16`、`64:ff9b::/96`、`::/128`
* 保留或特殊用途：`0.0.0.0/8`、`192.0.0.0/24`、`192.0.2.0/24`、`198.18.0.0/15`、`198.51.100.0/24`、`203.0.113.0/24`

## n8n 如何评估一个请求

n8n 按以下顺序检查每个目的地，并在首个匹配处停止：

1. **允许的主机名**：如果请求的主机名匹配 `N8N_SSRF_ALLOWED_HOSTNAMES`，n8n 放行该请求。
2. **屏蔽的主机名**：如果请求的主机名匹配 `N8N_SSRF_BLOCKED_HOSTNAMES`，n8n 拦截该请求。此检查在 DNS 解析之前运行，因此 n8n 无需查询即可拒绝该名称，即使它可能解析为公网 IP。
3. **允许的 IP 网段**：如果解析出的 IP 匹配 `N8N_SSRF_ALLOWED_IP_RANGES`，n8n 放行该请求。
4. **屏蔽的 IP 网段**：如果解析出的 IP 匹配 `N8N_SSRF_BLOCKED_IP_RANGES`，n8n 拦截该请求。
5. **其他情况**：n8n 放行该请求。

由于 n8n 先检查允许列表，允许条目始终会覆盖屏蔽列表。

## 常见场景

有意访问内部服务。如果工作流必须调用某个内部主机，请只放行该目标，而不是关闭防护：

```bash
N8N_SSRF_PROTECTION_ENABLED=true
N8N_SSRF_ALLOWED_IP_RANGES=10.20.0.5/32
```

允许一个内部主机名：

```bash
N8N_SSRF_ALLOWED_HOSTNAMES=*.svc.cluster.local
```

在默认基础上收紧。添加你的环境特有的网段：

```bash
N8N_SSRF_BLOCKED_IP_RANGES=default,192.88.99.0/24
```

按名称拒绝主机名。屏蔽某个主机及其所有子域名，无论它解析到哪个 IP：

```bash
N8N_SSRF_BLOCKED_HOSTNAMES=example.com,*.example.com
```

:::note
**按主机名屏蔽是出站治理，而非 SSRF 加固**

`N8N_SSRF_BLOCKED_HOSTNAMES` 按名称拒绝，因此调用方仍可以通过 IP 字面量、其他主机名或 DNS 重绑定访问同一目的地。可以用它来阻止已知的恶意目的地，但 SSRF 防护还是要依赖基于 IP 的屏蔽列表。
:::

## n8n 何时拦截请求

被 IP 屏蔽的请求会失败并报错"The request was blocked because it resolves to a restricted IP address"；被主机名屏蔽的请求会失败并报错"The request was blocked because the destination hostname is restricted"。两种错误信息都会指明目标，并提示用户请 n8n 管理员放行该主机名或 IP 网段。如果请求是正当的，请把预期目标加入 `N8N_SSRF_ALLOWED_IP_RANGES` 或 `N8N_SSRF_ALLOWED_HOSTNAMES`。

:::caution
**在生产环境启用前先审查允许列表**

防护默认关闭，因此不会破坏调用内部服务的既有自托管部署。开启之前，请列出你的工作流需要的内部主机并加入允许列表。宁可用狭窄的允许条目（例如单个主机或主机名），也不要直接关闭防护。
:::

## 相关资源

* [环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/)

