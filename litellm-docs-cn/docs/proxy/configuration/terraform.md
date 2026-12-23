---
title: 使用 Terraform provider 管理 LiteLLM
sidebar_label: Terraform
description: 使用 LiteLLM Terraform provider 在已有的网关上管理团队、虚拟密钥、模型和其他资源。
---

# 使用 Terraform provider 管理 LiteLLM

{/* keep-version-note */}

LiteLLM Terraform provider 通过运行中的网关 API 管理团队、虚拟密钥（virtual key）、模型和其他资源。请在部署网关之后使用它。要创建云基础设施，见 [Terraform 部署指南](../deploy/terraform.md)。

## 配置 provider

在 `main.tf` 中声明该 provider：

```hcl title="main.tf"
terraform {
  required_providers {
    litellm = {
      source  = "BerriAI/litellm"
      version = "1.104.9" # Example: replace with your gateway's version.
    }
  }
}

provider "litellm" {}
```

provider 的版本发布跟随 LiteLLM 版本。请把 provider 固定到你的网关所运行的版本。参见 [provider 版本说明](https://github.com/BerriAI/litellm/tree/main/litellm/deploy/terraform/provider#versioning)和[已发布版本](https://registry.terraform.io/providers/BerriAI/litellm/latest)。

设置网关 URL 和一个有权管理你的资源的 LiteLLM API 密钥。provider 从环境变量读取这两个值。请从 CI 的密钥存储中加载密钥，避免把它写进 Terraform 文件。

```bash
export LITELLM_API_BASE="https://llm.example.com"
export LITELLM_API_KEY="<your-management-api-key>"
```

将网关连接到其数据库，并确保运行 Terraform 的机器能够访问该网关。

## 创建团队

在 `main.tf` 中添加以下资源，创建名为 `development-team` 的团队。

```hcl
resource "litellm_team" "development" {
  team_alias = "development-team"
}
```

安装 provider，评审提议的变更，然后应用：

```bash
terraform init
terraform plan
terraform apply
```

团队会出现在管理界面（Admin UI）的 **Teams** 下。要更新其配置，在 Terraform 中修改该资源即可。设置模型访问、预算、速率限制和权限见 [team 资源参考](https://registry.terraform.io/providers/BerriAI/litellm/latest/docs/resources/team)。

## 管理已有团队

添加一个匹配的资源块，然后从 LiteLLM 导入该团队的 ID：

```bash
terraform import litellm_team.development '<team-id>'
terraform plan
```

使用的是团队 ID，它可能与显示名称不同。在下次 apply 之前，请先评审 plan 并更新你的配置。

[provider 参考](https://registry.terraform.io/providers/BerriAI/litellm/latest/docs)列出了受支持的资源和数据源，包括虚拟密钥、模型、用户和 MCP 服务器。provider 源码与开发说明见 [BerriAI/litellm](https://github.com/BerriAI/litellm/tree/main/litellm/deploy/terraform/provider)。
