---
title: "版本与镜像"
description: "查找 Lens 的 Compose 发行包、容器镜像和 Helm chart，并校验发布版本。"
slug: "/proxy/lens/deployment/releases"
---

# 版本与镜像

最新的版本号见 [Lens 发布页](https://github.com/BerriAI/lens/releases/latest)。下文示例使用 [Lens v0.13.0](https://github.com/BerriAI/lens/releases/tag/v0.13.0)。所有制品都是公开的，不需要镜像仓库凭据。

[Compose 发行包](https://github.com/BerriAI/lens/releases/download/v0.13.0/lens-install-0.13.0.tar.gz)无需构建或克隆 Git 仓库即可启动 Lens 与 ClickHouse。安装方法见[服务器上的 Docker Compose](./server.md)。如果只是想在自己的机器上试试 Lens，[快速上手](./local.md)更简单。

## 容器镜像 {#container-images}

使用 `ghcr.io/berriai/lens:0.13.0`。发行包和 chart 都按 digest 固定镜像版本，release 中的 `manifest.txt` 列有该 digest。

## Helm chart {#helm-charts}

使用 `oci://ghcr.io/berriai/charts/lens` 并加上 `--version 0.13.0`。步骤见 [Kubernetes 指南](./kubernetes.md#new-deployment)。

升级时，先完成[备份与升级检查](./upgrades.md)，再更改发行包、镜像或 chart 版本。数据和凭据要保留。Lens 与 LiteLLM 各自独立更新。关于能用网关会话打开已安装 Lens UI 的仪表板构建，参见[将 Lens 接入 LiteLLM](./litellm.md)。

## 校验发布版本

可以选择从 release 资产中下载 `manifest.txt` 和 `manifest.sigstore.json`，并用 Cosign 校验。下面的证书身份对应 Lens 的发布签名流水线。

```sh
cosign verify-blob --bundle manifest.sigstore.json \
  --certificate-identity 'https://github.com/BerriAI/lens-releaser/.github/workflows/release.yml@refs/heads/main' \
  --certificate-oidc-issuer 'https://token.actions.githubusercontent.com' manifest.txt
```

按照该 release 页面的说明，用已校验清单中的校验和与 digest 核对下载到的制品。

## 源码 chart {#source-charts}

源码构建参见[开发指南](./development.md)。客户安装不需要克隆源码。
