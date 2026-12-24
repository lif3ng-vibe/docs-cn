---
title: "Enable SSRF protection"
description: "Protect your self-hosted n8n instance from Server-Side Request Forgery (SSRF) attacks."
---


Protect your self-hosted n8n instance from Server-Side Request Forgery (SSRF) attacks.

:::note
**Feature availability**

SSRF protection is available from n8n 2.12.0.
:::

Server-Side Request Forgery (SSRF) attacks abuse workflow nodes to make requests to internal network resources, cloud metadata endpoints, or localhost services that shouldn't be accessible.

:::caution
SSRF protection is an additional application-level defense. You should always configure network-level protections (firewalls, security groups, network policies) on your infrastructure as your primary line of defense. n8n's SSRF protection adds defense-in-depth on top of those controls.
:::

## Enable SSRF protection <a id="enable-ssrf-protection"></a>

```
N8N_SSRF_PROTECTION_ENABLED=true
```

When enabled, n8n validates all outbound HTTP requests from user-controllable nodes (such as the HTTP Request node) against the configured blocked and allowed ranges. This includes redirect targets and DNS resolution to prevent bypass techniques like DNS rebinding.

## Default blocked ranges <a id="default-blocked-ranges"></a>

When SSRF protection is enabled, the following IP ranges are blocked by default:

| Range                                                                                             | Description                                                  |
| ------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`                                                   | RFC 1918 private addresses                                   |
| `127.0.0.0/8`, `::1/128`                                                                          | Loopback                                                     |
| `169.254.0.0/16`, `fe80::/10`                                                                     | Link-local                                                   |
| `fc00::/7`, `fd00::/8`                                                                            | IPv6 unique local                                            |
| `100.64.0.0/10`                                                                                   | Shared address space (RFC 6598)                              |
| `2002::/16`, `64:ff9b::/96`, `::/128`                                                             | IPv6 transition (6to4 and NAT64) and the unspecified address |
| `0.0.0.0/8`, `192.0.0.0/24`, `192.0.2.0/24`, `198.18.0.0/15`, `198.51.100.0/24`, `203.0.113.0/24` | Reserved/special purpose                                     |

You can extend this list with `N8N_SSRF_BLOCKED_IP_RANGES=default,192.88.99.0/24`.

## Allow access to internal services <a id="allow-access-to-internal-services"></a>

If your workflows need to reach legitimate internal services, use allowlists. Allowlists take precedence over blocklists, following this order: hostname allowlist > IP allowlist > IP blocklist.

Allow by hostname pattern (supports wildcards like `*.n8n.internal`):

```
N8N_SSRF_ALLOWED_HOSTNAMES=*.n8n.internal,*.company.local
```

Allow by IP range:

```
N8N_SSRF_ALLOWED_IP_RANGES=10.0.1.0/24,10.0.2.50/32
```

:::caution
Only allowlist hostnames within your control (internal DNS zones). Hostname allowlists bypass IP blocklist checks.
:::

## Related resources <a id="related-resources"></a>

* [Security](/deploy/host-n8n/configure-n8n/security/): audit, harden, and restrict a self-hosted instance.
* [SSRF protection environment variables](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/ssrf-protection/): the full list of configuration options.
* [Configuration methods](/deploy/host-n8n/configure-n8n/basic-configuration/): more information on setting environment variables.

