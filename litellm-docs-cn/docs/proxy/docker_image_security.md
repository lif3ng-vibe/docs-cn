---
description: LiteLLM 从 v1.83.0 起使用 cosign 为发布到 GHCR 的 Docker 镜像签名。本页介绍如何验证签名、在 CI/CD 中强制校验，以及推荐的部署实践。
---

# Docker 镜像安全指南

LiteLLM 使用 [cosign](https://docs.sigstore.dev/quickstart/quickstart-cosign/) 为发布到 GHCR 的每一个 Docker 镜像签名 <SinceVersion v="1.83.0" />。更早的镜像没有签名。本页介绍如何验证签名、如何在 CI/CD 中强制校验，以及推荐的部署实践。

## 已签名的镜像

请使用 `ghcr.io/berriai/litellm`，其在 `docker.litellm.ai/berriai/litellm` 提供同步镜像。对你实际部署的 release 标签或 digest 进行验证。

[Dockerfile](https://github.com/BerriAI/litellm/blob/f52f26d9c636038c6e3609cc7d17cf625d434c3e/Dockerfile) 会构建一个同时覆盖 proxy、gateway、backend、UI、migrations、metrics 和 collector 的镜像。较旧的 release 标签可能使用不同的 Dockerfile。请按照 [Helm 指南](https://docs.litellm.ai/docs/proxy/deploy/helm)使 chart 与镜像相匹配。内部构建请用你自己的密钥或身份签名；LiteLLM 的签名身份只匹配 LiteLLM 自己签名的镜像。

自 2026 年 11 月 15 日的 `v1.111.0-dev.3` 起，所有发布均采用 cosign 无密钥（keyless）签名，包括较旧版本线上的补丁版本（如 `v1.108.10` 及之后）。这种方式不存储任何签名密钥：每次发布运行都会从 Sigstore 获得一张绑定 LiteLLM 发布工作流的短期证书，签名则记录在公开的 Rekor 透明日志中。有效签名对应的证书身份（certificate identity）为 `https://github.com/BerriAI/project-releaser/.github/workflows/release.yml@refs/heads/main`，OIDC 签发者为 `https://token.actions.githubusercontent.com`。`ghcr.io/berriai/litellm/chart/litellm` 处的 Helm chart 也以同样方式签名。

:::warning[2026 年 11 月 15 日之前发布的版本]
更早的版本保留其发布时所用的密钥签名，而 `cosign verify --key` 无法用于无密钥签名的版本。2026 年 10 月 24 日至 11 月 15 日之间发布的版本使用 [commit `e82a3c6`](https://github.com/BerriAI/litellm/commit/e82a3c646908ba0a6ee0beddc4310d7a6cac4065) 中的密钥签名，其 `cosign.pub` 的 SHA-256 指纹为 `e3fe3e08c44b16407fe0b37c43b4f8b603b3a0f4ee74c29e647bc022d762c2c0`。更早的版本使用 [commit `0112e53`](https://github.com/BerriAI/litellm/commit/0112e53046018d726492c814b3644b7d376029d0) 中的上一把密钥签名。在 [2026 年 10 月 21 日安全事件](https://docs.litellm.ai/blog/security-incident-oct-21-2026#image-signing-key-rotation)之后，这把密钥已于 2026 年 10 月 23 日轮换。对这把密钥的签名，只应信任 2026 年 10 月 21 日 `v1.107.0` 发布之前上线的镜像。[镜像签名公告](https://github.com/BerriAI/litellm/discussions/48242)列出了各版本分别携带哪种签名。
:::

## 验证镜像签名

按照[官方说明](https://docs.sigstore.dev/cosign/system_config/installation/)安装 cosign。

### 无密钥签名的版本

```bash
cosign verify \
  --certificate-identity https://github.com/BerriAI/project-releaser/.github/workflows/release.yml@refs/heads/main \
  --certificate-oidc-issuer https://token.actions.githubusercontent.com \
  ghcr.io/berriai/litellm:v1.108.15
```

把示例标签换成你实际部署的版本。签名验证只回答"镜像是谁签的"，还要确认该版本包含你的 chart 所需的入口点和功能。请传入精确的身份，而不是宽松的 `--certificate-identity-regexp`，这样来自其他工作流或分支的签名都无法通过。

Helm chart 的验证方式相同，只是其标签为不带 `v` 前缀的纯版本号：

```bash
cosign verify \
  --certificate-identity https://github.com/BerriAI/project-releaser/.github/workflows/release.yml@refs/heads/main \
  --certificate-oidc-issuer https://token.actions.githubusercontent.com \
  ghcr.io/berriai/litellm/chart/litellm:1.108.15
```

### 密钥签名的版本

使用该版本签名时所用的密钥，并按 commit 哈希固定。commit 哈希不可变，因此密钥不会中途被替换。对于 2026 年 10 月 24 日至 11 月 15 日之间发布的版本：

```bash
cosign verify \
  --key https://raw.githubusercontent.com/BerriAI/litellm/e82a3c646908ba0a6ee0beddc4310d7a6cac4065/cosign.pub \
  ghcr.io/berriai/litellm:v1.108.9
```

对于 2026 年 10 月 21 日之前发布的版本，请改用 `https://raw.githubusercontent.com/BerriAI/litellm/0112e53046018d726492c814b3644b7d376029d0/cosign.pub` 处的上一把密钥。[镜像签名讨论帖](https://github.com/BerriAI/litellm/discussions/48242)完整列出了每把密钥分别签署了哪些版本。

### 预期输出

```
Verification for ghcr.io/berriai/litellm:v1.108.15 --
The following checks were performed on each of these signatures:
  - The cosign claims were validated
  - Existence of the claims in the transparency log was verified offline
  - The code-signing certificate was verified using trusted certificate authority certificates
```

密钥签名的版本最后一项检查则会输出 `The signatures were verified against the specified public key`。

## 在 CI/CD 中强制验证

### Kubernetes 上的 Sigstore Policy Controller

[Sigstore Policy Controller](https://docs.sigstore.dev/policy-controller/overview/) 会拒绝镜像未通过 cosign 验证的 Pod。

1. 安装控制器：

```bash
helm repo add sigstore https://sigstore.github.io/helm-charts
helm install policy-controller sigstore/policy-controller \
  -n cosign-system --create-namespace
```

2. 创建一个要求 LiteLLM 发布身份的 `ClusterImagePolicy`：

```yaml
apiVersion: policy.sigstore.dev/v1beta1
kind: ClusterImagePolicy
metadata:
  name: litellm-signed-images
spec:
  images:
    - glob: "ghcr.io/berriai/litellm*"
  authorities:
    - keyless:
        identities:
          - issuer: https://token.actions.githubusercontent.com
            subject: https://github.com/BerriAI/project-releaser/.github/workflows/release.yml@refs/heads/main
```

如果你仍在运行 2026 年 11 月 15 日之前发布的版本，请把 commit `e82a3c6` 中的密钥添加为第二个 authority。镜像只要匹配其中任意一个 authority 即可通过策略，因此等所有工作负载都运行无密钥签名的版本之后，就可以把这把密钥移除：

```yaml
    - key:
        data: |
          -----BEGIN PUBLIC KEY-----
          MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAEG06dpKM+vEDnmp2zcjyXgVCXxzRg
          JA5H2LnmwBKQafZGka6OOrWujCEWATQewiAgyD4WQdJ0pvU9RC4mvNAjvQ==
          -----END PUBLIC KEY-----
```

3. 给命名空间打标签以启用强制校验：

```bash
kubectl label namespace litellm policy.sigstore.dev/include=true
```

该命名空间中，任何使用 `ghcr.io/berriai/litellm*` 镜像但没有匹配签名的 Pod 都会在准入阶段被拒绝。

### GCP 的 Binary Authorization

[Binary Authorization](https://cloud.google.com/binary-authorization/docs) 的证明者（attestor）及其 [Sigstore 签名检查](https://cloud.google.com/binary-authorization/docs/cv-sigstore-check)都是针对公钥校验签名，因此无法校验 LiteLLM 的无密钥签名。在 GKE 上请使用前文的 Sigstore Policy Controller；在 Cloud Run 上，请像下文的 GitHub Actions 门禁那样，在部署流水线中运行 `cosign verify`，并以 digest 部署验证过的镜像。

### AWS 的 ECS / ECR

AWS 在部署时不会原生校验 cosign 签名。常见做法：

- **CI/CD 门禁**：在推送到 ECR 或更新 ECS 任务定义之前，先在部署流水线中运行 `cosign verify`；验证失败就让流水线失败。
- **EKS 上的 OPA/Gatekeeper**：如果运行在 EKS 上，请使用 Sigstore Policy Controller（与上文 Kubernetes 方案相同）。

### GitHub Actions 门禁

在所有部署 job 之前加一个验证步骤：

```yaml
- name: Verify LiteLLM image signature
  run: |
    cosign verify \
      --certificate-identity https://github.com/BerriAI/project-releaser/.github/workflows/release.yml@refs/heads/main \
      --certificate-oidc-issuer https://token.actions.githubusercontent.com \
      ghcr.io/berriai/litellm:${{ env.LITELLM_VERSION }}
```

## 推荐的部署实践

### 按 digest 固定

按 digest 固定可以保证镜像内容完全一致，不受标签变动影响：

```yaml
image: ghcr.io/berriai/litellm@sha256:<digest>
```

拉取之后这样获取 digest：

```bash
docker inspect --format='{{index .RepoDigests 0}}' \
  ghcr.io/berriai/litellm:v1.108.15
```

cosign 验证同样支持 digest：

```bash
cosign verify \
  --certificate-identity https://github.com/BerriAI/project-releaser/.github/workflows/release.yml@refs/heads/main \
  --certificate-oidc-issuer https://token.actions.githubusercontent.com \
  'ghcr.io/berriai/litellm@sha256:<digest>'
```

### 使用稳定的 release 标签

如果按 digest 固定对你的工作流来说过于死板，可以直接使用 semver / PEP 440 格式的 release 标签（如 `v1.86.2`）。这些是不可变的发布标签，不会被覆盖。

:::warning[`main-stable` 和 `main-latest` 已弃用]

LiteLLM 已改用 PEP 440 / semver 版本方案，稳定版现在以普通的 `vX.Y.Z` 标签（如 `v1.86.2`）发布，不再使用旧的 `vX.Y.Z-stable` 形式。滚动标签 `main-stable` 为兼容旧用法仍在更新，但已弃用，请改为固定到具体的 `vX.Y.Z` 标签（或 digest）。滚动标签 `main-latest` 已弃用且不再更新，请改用 `latest`。
:::

生产环境请避免使用 `latest`。这个滚动标签指向最近一次构建，两次部署之间可能发生变化。

### 安全升级清单

1. **验证新镜像**。对新 release 标签或 digest 运行 `cosign verify`。
2. **在预发环境测试**。用你打算使用的 chart 和 values 部署验证过的镜像。
3. **更新固定引用**。修改部署清单中的 digest 或标签。
4. **部署到生产**。按常规部署流程上线。
5. **检查就绪状态**。确认升级后代理运行正常。

### 运行时用户与入口点

[LiteLLM v1.111.0](https://docs.litellm.ai/release_notes/v1.111.0/v1-111-0) 合并了 Docker 镜像。从该版本起，标准 `litellm` 镜像默认以 UID/GID `65532:65532` 运行。v1.111.0 之前，如需默认非 root，请在可用的场景改用单独的 `litellm-non_root` 镜像。标签与升级指引见 [Docker 快速上手](./docker_quick_start.md#non-root-docker-image)。

合并后镜像的入口点接受 `proxy`、`gateway`、`backend`、`ui`、`migrations`、`metrics` 或 `collector` 作为第一个参数。不传参数，或传入 `--config` 这类 CLI 标志，则启动完整的代理。请保留该入口点；在 Kubernetes 中通过 `args` 选择组件。

在依赖这个非 root 默认值之前，请先确认你所用镜像的具体情况。较早发布的镜像使用不同的入口点，且可能以 root 运行：

```bash
docker image inspect "$LITELLM_IMAGE" \
  --format '{{.Config.User}} {{json .Config.Entrypoint}}'
```

把挂载的凭据限制为仅供运行时用户访问。如果使用只读的根文件系统，请为临时文件添加可写卷；chart 不会自动添加。为每个启用的负载（包括迁移 Job）分别配置安全上下文与挂载。参见 [chart values](https://github.com/BerriAI/litellm/blob/f52f26d9c636038c6e3609cc7d17cf625d434c3e/helm/litellm/values.yaml)。

## 延伸阅读

- [供应链安全](./security/supply_chain.md)——涵盖 PyPI PEP 740 校验、wheel 与标签的核对，以及 LiteLLM 完整的发布加固姿态
- [CI/CD v2 公告](https://docs.litellm.ai/blog/ci-cd-v2-improvements)——介绍 LiteLLM 的签名基础设施
- [无密钥签名](https://docs.litellm.ai/blog/security-incident-oct-21-2026#keyless-signing)——2026 年 10 月 21 日事件博文解释了为何不再存储签名密钥
- [镜像签名公告](https://github.com/BerriAI/litellm/discussions/48242)——列出了各版本分别用哪把密钥签名
- [部署概览](./deploy.md)——Helm、Terraform 与参考架构指南入口
- [cosign 文档](https://docs.sigstore.dev/quickstart/quickstart-cosign/)——签名验证与密钥管理
- [Sigstore Policy Controller](https://docs.sigstore.dev/policy-controller/overview/)——Kubernetes 准入控制
