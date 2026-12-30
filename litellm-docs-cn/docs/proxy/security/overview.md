---
title: 安全
sidebar_label: 概览
description: 保护你的 LiteLLM 网关，管理密钥，并了解网络与合规要求。
---

# 安全

{/* keep-version-note */}

使用这些指南保护你的 LiteLLM 网关、控制它的出站请求，并安全地存放凭据。

生产环境清单请先阅读[安全最佳实践](../security_best_practices.md)。安装与基础设施搭建见[部署](../deploy.md)。

## 选择主题

| 主题 | 涵盖内容 |
| --- | --- |
| [安全最佳实践](../security_best_practices.md) | 安全发布、访问控制、网络设置、密钥与审计日志。 |
| [供应链安全](./supply_chain.md) | 校验 PyPI PEP 740 证明、Docker 与 Helm cosign 签名，以及发布加固控制项。 |
| [基于 mTLS 的客户端认证](../deploy/mtls.md) | 在入口处校验客户端证书并强制使用 LiteLLM 密钥。 |
| [身份感知代理（Identity-Aware Proxy）](../deploy/iap/overview.md) | 在流量到达 LiteLLM 之前校验身份与访问权限。 |
| [SSL 与 HTTP 代理](../../guides/security_settings.md) | 配置证书校验、自定义 CA 证书包和出站 HTTP 代理。 |
| [出站请求与离线模式](../outbound_requests.md) | LiteLLM 会访问哪些外部服务，以及哪些请求可以禁用。 |
| [OWASP LLM Top 10 映射](../security_owasp_llm_top10.md) | 哪些 LLM 风险由 LiteLLM 的控制项应对，哪些需要你的应用自行处理。 |
| [FIPS 镜像](../fips_image.md) | 使用 FIPS 镜像在 FIPS 140-3 认证模块中运行 LiteLLM 的加密功能，并了解已知限制。 |
| [密钥管理器](../../secret_managers/overview.md) | 使用受支持的密钥管理器（secret manager）读取和存放密钥。这些集成需要企业版许可。 |
| [Docker 镜像安全](../docker_image_security.md) | 校验镜像签名并了解镜像安全选项。 |

## 身份与访问

[认证](../authentication.md)识别调用方以及登录 Admin UI 的人员。[访问管理](../access_management/inheritance.md)控制他们可以使用和管理哪些模型、MCP 服务器和 Agent。
