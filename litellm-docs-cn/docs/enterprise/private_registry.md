---
title: 私有容器镜像仓库
description: 了解 LiteLLM 在其私有镜像仓库中发布哪些内容、如何在你自己的仓库中使用它，以及如何申请访问权限。
---

# 私有容器镜像仓库

{/* keep-version-note */}

LiteLLM 私有镜像仓库托管企业版容器镜像与 LiteLLM Helm chart。对于最严重的漏洞，LiteLLM 会在公开披露之前把修补好的镜像放到这里，让你的团队有时间扫描并部署。你也可以在已经在运行的网关上[激活企业版许可](./activate.md)。

## 如何使用该仓库

LiteLLM 建议把制品镜像到自己的私有仓库。这样你可以在部署前扫描镜像，并在发布过程中从自己的仓库拉取。

在 AWS 上，可以使用 Amazon ECR pull-through cache，经由你自己的 ECR 仓库拉取 LiteLLM 制品。你也可以使用 OAuth 凭证直接从 LiteLLM 拉取，或把制品镜像到其他仓库。

## 申请访问

如果你的组织与 LiteLLM 签有保密协议，请联系[企业版支持](./support.md)获取访问权限和客户配置指南。使用 ECR pull-through cache 时，请附上你的 12 位 AWS 账户 ID，以便 LiteLLM 授予跨账户访问。直接拉取或用 OAuth 镜像的，请索要仓库访问资源包。
