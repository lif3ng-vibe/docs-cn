---
title: 私有容器镜像仓库配置
description: 用 OAuth 凭证从私有镜像仓库拉取 LiteLLM 企业版镜像与 Helm chart，可在 shell 中操作，也可在 Kubernetes 集群中操作。
unlisted: true
---

# 私有容器镜像仓库配置

{/* keep-version-note */}

本指南介绍如何用 OAuth 凭证从[私有容器镜像仓库](./private_registry.md)拉取 LiteLLM 企业版镜像与 Helm chart。

LiteLLM 强烈建议把镜像转存到你自己的内部仓库。这样镜像拉取就不依赖 LiteLLM 的服务可用性，还能在部署前扫描镜像。

## 凭证

如需获取凭证，请联系 [support@berri.ai](mailto:support@berri.ai)。
访问私有镜像仓库的前提是与 LiteLLM 签有有效的保密协议。

## 直接拉取 / Shell

你需要 `curl`、`jq`、Docker 和 [`crane`](https://github.com/google/go-containerregistry/blob/main/cmd/crane/README.md)。

根据你的凭证设置 `CLIENT_ID`、`CLIENT_SECRET`、`TOKEN_URL` 和 `REGISTRY_URL`。

第一步，获取 OAuth 访问令牌：

```bash
AT=$(curl -fsS --user "$CLIENT_ID:$CLIENT_SECRET" \
  --data "grant_type=client_credentials&scope=artifacts/token" \
  "$TOKEN_URL" | jq -r .access_token)
```

用它获取你的仓库凭证：

```bash
curl -fsS --header "Authorization: Bearer $AT" \
  "$REGISTRY_URL" > creds.json
```

然后让 Docker 登录仓库：

```bash
REGISTRY=$(jq -r .ecr.registry creds.json)
jq -r .ecr.password creds.json \
  | docker login --username AWS --password-stdin "$REGISTRY"
```

此时可以列出可用版本：

```bash
crane ls "$REGISTRY/litellm/enterprise/litellm"
```

再拉取一个发布版本，把 `TAG` 设成你想要的版本：

```bash
docker pull "$REGISTRY/litellm/enterprise/litellm:$TAG"
```

OAuth 访问令牌有效期一小时，且只在获取 `creds.json` 时需要。仓库登录有各自的有效期，可以这样查看：

```bash
jq -r .ecr.expiresAt creds.json
```

任一过期后，重复上述步骤即可。`creds.json` 里含有仓库密码，用完请删除。

## Kubernetes / Helm

以下步骤适用于直接从 LiteLLM 仓库拉取镜像的集群。仓库凭证有效期很短，集群需要一种持续续期的机制。LiteLLM 推荐使用 [External Secrets Operator](https://external-secrets.io/)（ESO）。

### 步骤 1：创建可自动续期的镜像拉取 Secret

前提是已安装 ESO，包括 ExternalSecret v1 和 Webhook 这两个 CRD。

把[附录](#appendix-external-secrets-yaml)中的 YAML 保存为 `litellm-enterprise-external-secrets.yaml`。应用它，并等待拉取 Secret 就绪：

```bash
kubectl apply -f litellm-enterprise-external-secrets.yaml

kubectl -n litellm wait --for=condition=Ready \
  externalsecret/litellm-enterprise-pull --timeout=180s
```

这会创建 `litellm` 命名空间，其中包含名为 `litellm-enterprise-pull` 的镜像拉取 Secret。ESO 每 30 分钟续期一次。

### 步骤 2：把 chart 指向私有仓库

把下面内容保存为 `registry-values.yaml`，并将 `<REGISTRY>` 替换为仓库主机名。它是 Docker 登录命令之后 `$REGISTRY` 的值，而不是凭证里的 registry URL。

```yaml
imagePullSecrets:
  - name: litellm-enterprise-pull
gateway:
  image:
    repository: "<REGISTRY>/litellm/enterprise/litellm-gateway"
backend:
  image:
    repository: "<REGISTRY>/litellm/enterprise/litellm-backend"
ui:
  image:
    repository: "<REGISTRY>/litellm/enterprise/litellm-ui"
migrationJob:
  image:
    repository: "<REGISTRY>/litellm/enterprise/litellm-migrations"
```

无需设置镜像标签，它们默认取 chart 的 `appVersion`。

### 步骤 3：登录 Helm 并部署

使用[直接拉取 / Shell](#direct--shell)一节中的 `creds.json` 和 `$REGISTRY`，让 Helm 登录仓库：

```bash
jq -r .ecr.password creds.json \
  | helm registry login "$REGISTRY" \
      --username AWS --password-stdin
```

然后部署 chart。把 `CHART_VERSION` 设成你想要的 chart 发布版本。`values.yaml` 是你自己的应用配置文件。

```bash
helm upgrade --install litellm \
  "oci://$REGISTRY/litellm/enterprise/chart/litellm" \
  --version "$CHART_VERSION" --namespace litellm \
  -f values.yaml -f registry-values.yaml
```

## 附录：External Secrets YAML

把下面内容保存为 `litellm-enterprise-external-secrets.yaml`，将四个占位符（`<CLIENT_ID>`、`<CLIENT_SECRET>`、`<TOKEN_URL>` 和 `<REGISTRY_URL>`）替换为凭证中的值。

保存后文件里就包含你的 client secret，请妥善保管。

```yaml
apiVersion: v1
kind: Namespace
metadata: {name: litellm}
---
apiVersion: v1
kind: Secret
metadata:
  name: litellm-ops-client
  namespace: litellm
  labels:
    external-secrets.io/type: webhook
type: Opaque
stringData:
  client_id: "<CLIENT_ID>"
  client_secret: "<CLIENT_SECRET>"
---
apiVersion: generators.external-secrets.io/v1alpha1
kind: Webhook
metadata: {name: litellm-ops-token, namespace: litellm}
spec:
  url: "<TOKEN_URL>"
  method: POST
  timeout: 30s
  headers:
    Content-Type: application/x-www-form-urlencoded
    Authorization: >-
      Basic {{ printf "%s:%s" .client.client_id
      .client.client_secret | b64enc }}
  body: "grant_type=client_credentials&scope=artifacts%2Ftoken"
  result:
    jsonPath: "$"
  secrets:
    - name: client
      secretRef:
        name: litellm-ops-client
---
apiVersion: external-secrets.io/v1
kind: ExternalSecret
metadata: {name: litellm-ops-access-token, namespace: litellm}
spec:
  refreshPolicy: Periodic
  refreshInterval: 15m
  target:
    name: litellm-ops-access-token
    creationPolicy: Owner
    template:
      engineVersion: v2
      metadata:
        labels:
          external-secrets.io/type: webhook
      data:
        access_token: "{{ .access_token }}"
  dataFrom:
    - sourceRef:
        generatorRef:
          apiVersion: generators.external-secrets.io/v1alpha1
          kind: Webhook
          name: litellm-ops-token
---
apiVersion: generators.external-secrets.io/v1alpha1
kind: Webhook
metadata: {name: litellm-ops-registry-credentials, namespace: litellm}
spec:
  url: "<REGISTRY_URL>"
  method: GET
  timeout: 30s
  headers:
    Authorization: 'Bearer {{ .token.access_token }}'
  result:
    jsonPath: "$.ecr"
  secrets:
    - name: token
      secretRef:
        name: litellm-ops-access-token
---
apiVersion: external-secrets.io/v1
kind: ExternalSecret
metadata: {name: litellm-enterprise-pull, namespace: litellm}
spec:
  refreshPolicy: Periodic
  refreshInterval: 30m
  target:
    name: litellm-enterprise-pull
    creationPolicy: Owner
    template:
      engineVersion: v2
      type: kubernetes.io/dockerconfigjson
      metadata:
        annotations:
          litellm-registry-expires-at: "{{ .expiresAt }}"
      data:
        .dockerconfigjson: >-
          {"auths": {
            {{ .registry | toJson }}: {
              "username": "AWS",
              "password": {{ .password | toJson }},
              "auth": {{ printf "AWS:%s" .password | b64enc | toJson }}
            }
          }}
  dataFrom:
    - sourceRef:
        generatorRef:
          apiVersion: generators.external-secrets.io/v1alpha1
          kind: Webhook
          name: litellm-ops-registry-credentials
```
