---
title: "启用 SSRF 防护"
description: "保护你的自托管 n8n 实例免受服务器端请求伪造（SSRF）攻击。"
---


保护你的自托管 n8n 实例免受服务器端请求伪造（SSRF）攻击。

:::note
**功能可用性**

SSRF 防护自 n8n 2.12.0 起可用。
:::

服务器端请求伪造（SSRF）攻击会滥用工作流节点，向不应可访问的内网资源、云元数据端点或本机（localhost）服务发起请求。

:::caution
SSRF 防护是一项额外的应用层防御。你仍应始终在基础设施上配置网络层防护（防火墙、安全组、网络策略）作为第一道防线。n8n 的 SSRF 防护是在这些控制之上增加的纵深防御。
:::

## 启用 SSRF 防护 <a id="enable-ssrf-protection"></a>

```
N8N_SSRF_PROTECTION_ENABLED=true
```

启用后，n8n 会根据配置的屏蔽与放行范围，校验来自用户可控节点（例如 HTTP Request 节点）的所有出站 HTTP 请求。这包括重定向目标和 DNS 解析，以防范 DNS 重绑定等绕过手段。

## 默认屏蔽的范围 <a id="default-blocked-ranges"></a>

启用 SSRF 防护后，以下 IP 段默认被屏蔽：

| 段                                                                                                 | 说明                                                         |
| ------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| `10.0.0.0/8`、`172.16.0.0/12`、`192.168.0.0/16`                                                   | RFC 1918 私有地址                                            |
| `127.0.0.0/8`、`::1/128`                                                                          | 环回地址                                                     |
| `169.254.0.0/16`、`fe80::/10`                                                                     | 链路本地地址                                                 |
| `fc00::/7`、`fd00::/8`                                                                            | IPv6 唯一本地地址                                            |
| `100.64.0.0/10`                                                                                   | 共享地址空间（RFC 6598）                                     |
| `2002::/16`、`64:ff9b::/96`、`::/128`                                                             | IPv6 过渡地址（6to4 与 NAT64）及未指定地址                   |
| `0.0.0.0/8`、`192.0.0.0/24`、`192.0.2.0/24`、`198.18.0.0/15`、`198.51.100.0/24`、`203.0.113.0/24` | 保留/特殊用途地址                                            |

你可以用 `N8N_SSRF_BLOCKED_IP_RANGES=default,192.88.99.0/24` 扩展这份列表。

## 允许访问内部服务 <a id="allow-access-to-internal-services"></a>

如果你的工作流需要访问合法的内部服务，请使用放行列表。放行列表优先于屏蔽列表，顺序为：主机名放行列表 > IP 放行列表 > IP 屏蔽列表。

按主机名模式放行（支持 `*.n8n.internal` 这类通配符）：

```
N8N_SSRF_ALLOWED_HOSTNAMES=*.n8n.internal,*.company.local
```

按 IP 段放行：

```
N8N_SSRF_ALLOWED_IP_RANGES=10.0.1.0/24,10.0.2.50/32
```

:::caution
只放行你可控范围内的主机名（内部 DNS 区域）。主机名放行列表会绕过 IP 屏蔽列表检查。
:::

## 相关资源 <a id="related-resources"></a>

* [安全](/deploy/host-n8n/configure-n8n/security/)：对自托管实例进行审计、加固和限制。
* [SSRF 防护环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/ssrf-protection/)：完整的配置选项列表。
* [配置方法](/deploy/host-n8n/configure-n8n/basic-configuration/)：关于设置环境变量的更多信息。
