---
title: "预配置 Microsoft OAuth 凭据"
description: "使用凭据覆盖（credential overwrites）在 n8n 中预配置 Microsoft OAuth2 凭据，让用户无需自行注册应用即可连接。"
---


使用凭据覆盖（credential overwrites）在 n8n 中预配置 Microsoft OAuth2 凭据，让用户无需自行注册应用即可连接。

在[创建具有委托访问权限的 Microsoft Entra ID 应用注册](/integrations/builtin/credentials/microsoftentra/#delegated-access-for-organisation-wide-microsoft-integrations)之后，你可以使用[凭据覆盖](/administer/manage-credentials/credential-overwrites/)在 n8n 启动时注入 Client ID 和 Client Secret。这样，组织内的用户无需自行完成 OAuth 应用注册即可连接 Microsoft 服务。

n8n 支持三个用于凭据覆盖的环境变量。本指南使用 `CREDENTIALS_OVERWRITE_DATA_FILE`。完整变量参考请参阅[凭据环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/credentials/)。

## 创建凭据文件 <a id="create-the-credentials-file"></a>

在运行 n8n 的主机上，在与 `docker-compose.yaml` 相同的目录中创建一个名为 `credentials-overwrite.json` 的文件。

该文件包含一个 JSON 对象，以 n8n 凭据类型名称作为键。例如，预配置 Microsoft Outlook：

```json
{
  "microsoftOutlookOAuth2Api": {
    "clientId": "YOUR_CLIENT_ID",
    "clientSecret": "YOUR_CLIENT_SECRET"
  }
}
```

想一次预配置多个 Microsoft 服务，把每种凭据类型分别作为一个键加入：

```json
{
  "microsoftOutlookOAuth2Api": {
    "clientId": "YOUR_CLIENT_ID",
    "clientSecret": "YOUR_CLIENT_SECRET"
  },
  "microsoftOneDriveOAuth2Api": {
    "clientId": "YOUR_CLIENT_ID",
    "clientSecret": "YOUR_CLIENT_SECRET"
  }
}
```

:::note
**JSON 必须是压缩格式**

n8n 要求 JSON 是压缩过的（不含空格和换行）。上面的示例为了可读性做了格式化。请确保你的实际文件不含多余空白：

```json
{"microsoftOutlookOAuth2Api":{"clientId":"YOUR_CLIENT_ID","clientSecret":"YOUR_CLIENT_SECRET"}}
```

:::

各 Microsoft 服务的凭据类型名称请参阅[各集成的所需权限范围](/integrations/builtin/credentials/microsoftentra/#required-scopes-by-integration)。

## Docker Compose <a id="docker-compose"></a>

把凭据文件以只读卷的形式挂载，并在 `compose.yaml` 中设置环境变量：

```yaml
services:
  n8n:
    image: n8nio/n8n:latest
    container_name: n8n
    restart: always
    ports:
      - "5678:5678"
    environment:
      - GENERIC_TIMEZONE=America/New_York
      - TZ=America/New_York
      - N8N_ENFORCE_SETTINGS_FILE_PERMISSIONS=true
      - N8N_LOG_LEVEL=debug
      - N8N_LOG_OUTPUT=file,console
      - N8N_LOG_FILE_COUNT_MAX=5
      - CREDENTIALS_OVERWRITE_DATA_FILE=/run/secrets/credentials-overwrite.json
    volumes:
      - n8n_data:/home/node/.n8n
      - ./credentials-overwrite.json:/run/secrets/credentials-overwrite.json:ro
    networks:
      - default
volumes:
  n8n_data:
    name: ${N8N_VOLUME:-n8n_data}
    external: true
```

重启容器以应用更改：

```bash
docker compose up -d
```

## 验证覆盖是否生效 <a id="verify-the-overwrite-is-applied"></a>

n8n 启动后，让用户为某个预配置的服务（例如 Microsoft Outlook）创建新凭据。他们应该在凭据选择中看到 **Managed OAuth2 (recommended)** 选项。

![Microsoft Entra 凭据界面](/img/F1dGgucG5n-microsoft-entra-oauth.png)

用户可以点击 **Connect to Microsoft Outlook**，无需任何认证。应会出现 **Account connected** 提示。

如果 **Managed OAuth 2** 选项没有出现，说明环境变量没有正确生效。请检查卷挂载中的文件路径是否与 `CREDENTIALS_OVERWRITE_DATA_FILE` 的值一致。

## Kubernetes <a id="kubernetes"></a>

对于 Kubernetes 部署，用 Kubernetes 原生机制替代 Docker 卷挂载。具体做法因云服务商而异，请选择与你的环境匹配的小节。

### 原生 Kubernetes Secret（EKS / AKS / GKE） <a id="plain-kubernetes-secret-eks-aks-gke"></a>

这种方式在三家托管 Kubernetes 服务上都可用，无需额外依赖。

**1. 创建 Secret**：

```yaml
apiVersion: v1
kind: Secret
metadata:
  name: n8n-credentials-overwrite
  namespace: your-namespace
type: Opaque
stringData:
  credentials-overwrite.json: '{"microsoftOutlookOAuth2Api":{"clientId":"YOUR_CLIENT_ID","clientSecret":"YOUR_CLIENT_SECRET"}}'
```

**2. 在 Deployment 中挂载 Secret**：

```yaml
spec:
  containers:
    - name: n8n
      image: n8nio/n8n:latest
      env:
        - name: CREDENTIALS_OVERWRITE_DATA_FILE
          value: /run/secrets/credentials-overwrite.json
        # ...your other env vars
      volumeMounts:
        - name: credentials-overwrite
          mountPath: /run/secrets/credentials-overwrite.json
          subPath: credentials-overwrite.json
          readOnly: true
  volumes:
    - name: credentials-overwrite
      secret:
        secretName: n8n-credentials-overwrite
```

`subPath` 字段很重要。没有它，Kubernetes 会替换整个 `/run/secrets/` 目录，而不是只挂载这一个文件。

:::note
**替代方案：内联环境变量**

想完全跳过卷挂载，可以把 Secret 直接作为环境变量引用：

```yaml
env:
  - name: CREDENTIALS_OVERWRITE_DATA
    valueFrom:
      secretKeyRef:
        name: n8n-credentials-overwrite
        key: credentials-overwrite.json
```

```yaml
stringData:
  credentials-json: '{"microsoftOutlookOAuth2Api":{"clientId":"...","clientSecret":"..."}}'
```

这种方式对单服务部署更简洁，但注意某些 Kubernetes 环境会限制环境变量的大小（例如每个变量最多 128KB）。如果凭据覆盖项很多，基于文件的方式更稳妥。
:::

### AWS Secrets Manager（EKS） <a id="aws-secrets-manager-eks"></a>

这种方式使用 [AWS Secrets Store CSI Driver](https://docs.aws.amazon.com/secretsmanager/latest/userguide/integrating_csi_driver.html) 把 AWS Secrets Manager 中的密钥直接挂载到 Pod，并带来轮换支持、CloudTrail 审计日志和集中式密钥管理。

**前提条件**：

* 集群上已安装 Secrets Store CSI Driver 和 ASCP（AWS Secrets and Configuration Provider）
* 已为集群配置 IAM OIDC provider（IRSA 需要）
* 一个具有 `secretsmanager:GetSecretValue` 和 `secretsmanager:DescribeSecret` 权限的 IAM 角色

**1. 在 AWS Secrets Manager 中创建密钥**：

```bash
aws secretsmanager create-secret \
  --name n8n/credentials-overwrite \
  --description "n8n credential overwrites for Microsoft OAuth" \
  --secret-string '{"microsoftOutlookOAuth2Api":{"clientId":"YOUR_CLIENT_ID","clientSecret":"YOUR_CLIENT_SECRET"}}'
```

**2. 创建 IAM 策略**：

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "secretsmanager:GetSecretValue",
        "secretsmanager:DescribeSecret"
      ],
      "Resource": "arn:aws:secretsmanager:REGION:ACCOUNT_ID:secret:n8n/credentials-overwrite-*"
    }
  ]
}
```

```bash
aws iam create-policy \
  --policy-name n8n-credentials-overwrite-read \
  --policy-document file://policy.json
```

**3. 用 IRSA 创建服务账号**：

```bash
eksctl create iamserviceaccount \
  --name n8n-sa \
  --namespace your-namespace \
  --cluster your-cluster \
  --attach-policy-arn arn:aws:iam::ACCOUNT_ID:policy/n8n-credentials-overwrite-read \
  --approve
```

**4. 创建 SecretProviderClass**：

```yaml
apiVersion: secrets-store.csi.x-k8s.io/v1
kind: SecretProviderClass
metadata:
  name: n8n-credentials-overwrite
  namespace: your-namespace
spec:
  provider: aws
  parameters:
    objects: |
      - objectName: "n8n/credentials-overwrite"
        objectType: "secretsmanager"
        objectAlias: "credentials-overwrite.json"
```

**5. 更新你的 n8n Deployment**：

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: n8n
  namespace: your-namespace
spec:
  template:
    spec:
      serviceAccountName: n8n-sa
      containers:
        - name: n8n
          image: n8nio/n8n:latest
          env:
            - name: CREDENTIALS_OVERWRITE_DATA_FILE
              value: /run/secrets/credentials-overwrite.json
          volumeMounts:
            - name: credentials-overwrite
              mountPath: /run/secrets/credentials-overwrite.json
              subPath: credentials-overwrite.json
              readOnly: true
      volumes:
        - name: credentials-overwrite
          csi:
            driver: secrets-store.csi.k8s.io
            readOnly: true
            volumeAttributes:
              secretProviderClass: n8n-credentials-overwrite
```

**轮换密钥**：

要更新凭据，更新 Secrets Manager 中的值即可：

```bash
aws secretsmanager update-secret \
  --secret-id n8n/credentials-overwrite \
  --secret-string '{"microsoftOutlookOAuth2Api":{"clientId":"NEW_CLIENT_ID","clientSecret":"NEW_CLIENT_SECRET"}}'
```

CSI 驱动会按其轮询间隔（默认两分钟）同步更新后的值。由于 n8n 在启动时读取凭据文件，需要重启 n8n Pod 才能读到更新后的文件。

### Azure Key Vault（AKS） <a id="azure-key-vault-aks"></a>

这种方式使用 [Secrets Store CSI Driver 的 Azure Key Vault Provider](https://learn.microsoft.com/en-us/azure/aks/csi-secrets-store-driver) 把 Azure Key Vault 中的密钥挂载到 Pod。

**前提条件**：

* AKS 集群上已启用 Secrets Store CSI Driver 和 Azure Key Vault Provider 插件
* 一个 Azure Key Vault 实例
* 一个有权访问该保管库的托管标识或服务主体
* 集群上已启用 Workload Identity（建议优先于 pod identity 使用）

**1. 创建或使用现有的 Key Vault**：

```bash
az keyvault create \
  --name n8n-credentials-vault \
  --resource-group your-resource-group \
  --location your-region
```

**2. 在 Key Vault 中创建密钥**：

```bash
az keyvault secret set \
  --vault-name n8n-credentials-vault \
  --name n8n-credentials-overwrite \
  --value '{"microsoftOutlookOAuth2Api":{"clientId":"YOUR_CLIENT_ID","clientSecret":"YOUR_CLIENT_SECRET"}}'
```

**3. 配置 Workload Identity**：

创建托管标识并建立联合凭据：

```bash
# Create a managed identity <a id="create-a-managed-identity"></a>
az identity create \
  --name n8n-workload-identity \
  --resource-group your-resource-group \
  --location your-region

# Get the identity client ID <a id="get-the-identity-client-id"></a>
CLIENT_ID=$(az identity show \
  --name n8n-workload-identity \
  --resource-group your-resource-group \
  --query clientId -o tsv)

# Grant the identity access to the Key Vault <a id="grant-the-identity-access-to-the-key-vault"></a>
az keyvault set-policy \
  --name n8n-credentials-vault \
  --secret-permissions get \
  --spn "$CLIENT_ID"

# Get the OIDC issuer URL for your cluster <a id="get-the-oidc-issuer-url-for-your-cluster"></a>
OIDC_ISSUER=$(az aks show \
  --name your-cluster \
  --resource-group your-resource-group \
  --query "oidcIssuerProfile.issuerUrl" -o tsv)

# Create the federated credential <a id="create-the-federated-credential"></a>
az identity credential create \
  --name n8n-workload-identity \
  --resource-group your-resource-group \
  --issuer "$OIDC_ISSUER" \
  --subject system:serviceaccount:your-namespace:n8n-sa \
  --audience api://AzureADTokenExchange
```

**4. 创建 Kubernetes ServiceAccount**：

```yaml
apiVersion: v1
kind: ServiceAccount
metadata:
  name: n8n-sa
  namespace: your-namespace
  annotations:
    azure.workload.identity/client-id: "YOUR_MANAGED_IDENTITY_CLIENT_ID"
  labels:
    azure.workload.identity/use: "true"
```

**5. 创建 SecretProviderClass**：

```yaml
apiVersion: secrets-store.csi.x-k8s.io/v1
kind: SecretProviderClass
metadata:
  name: n8n-credentials-overwrite
  namespace: your-namespace
spec:
  provider: azure
  parameters:
    usePodIdentity: "false"
    useWorkloadIdentity: "true"
    clientID: "YOUR_MANAGED_IDENTITY_CLIENT_ID"
    keyvaultName: "n8n-credentials-vault"
    objects: |
      array:
        - |
          objectName: n8n-credentials-overwrite
          objectType: secret
          objectAlias: credentials-overwrite.json
    tenantId: "YOUR_TENANT_ID"
```

**6. 更新你的 n8n Deployment**：

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: n8n
  namespace: your-namespace
spec:
  template:
    spec:
      serviceAccountName: n8n-sa
      containers:
        - name: n8n
          image: n8nio/n8n:latest
          env:
            - name: CREDENTIALS_OVERWRITE_DATA_FILE
              value: /run/secrets/credentials-overwrite.json
          volumeMounts:
            - name: credentials-overwrite
              mountPath: /run/secrets/credentials-overwrite.json
              subPath: credentials-overwrite.json
              readOnly: true
      volumes:
        - name: credentials-overwrite
          csi:
            driver: secrets-store.csi.k8s.io
            readOnly: true
            volumeAttributes:
              secretProviderClass: n8n-credentials-overwrite
```

**轮换密钥**：

```bash
az keyvault secret set \
  --vault-name n8n-credentials-vault \
  --name n8n-credentials-overwrite \
  --value '{"microsoftOutlookOAuth2Api":{"clientId":"NEW_CLIENT_ID","clientSecret":"NEW_CLIENT_SECRET"}}'
```

CSI 驱动会按其轮询间隔（默认两分钟）同步。之后重启 n8n Pod，让 n8n 读到更新后的文件。

### Google Secret Manager（GKE） <a id="google-secret-manager-gke"></a>

这种方式使用 [Secrets Store CSI Driver 的 GCP provider](https://github.com/GoogleCloudPlatform/secrets-store-csi-driver-provider-gcp) 把 Google Secret Manager 中的密钥挂载到 Pod。

**前提条件**：

* 一个启用了 Workload Identity Federation 的 GKE 集群
* 项目上已启用 Secret Manager API
* 一个具有 `secretmanager.secretAccessor` 角色的 Google 服务账号

**1. 启用 Secret Manager API**：

```bash
gcloud services enable secretmanager.googleapis.com \
  --project your-project-id
```

**2. 创建密钥**：

```bash
echo -n '{"microsoftOutlookOAuth2Api":{"clientId":"YOUR_CLIENT_ID","clientSecret":"YOUR_CLIENT_SECRET"}}' | \
  gcloud secrets create n8n-credentials-overwrite \
    --data-file=- \
    --project your-project-id
```

**3. 配置 Workload Identity Federation**：

```bash
# Create a Google service account <a id="create-a-google-service-account"></a>
gcloud iam service-accounts create n8n-secret-reader \
  --display-name="n8n Secret Reader" \
  --project your-project-id

# Grant it access to the secret <a id="grant-it-access-to-the-secret"></a>
gcloud secrets add-iam-policy-binding n8n-credentials-overwrite \
  --member="serviceAccount:n8n-secret-reader@your-project-id.iam.gserviceaccount.com" \
  --role="roles/secretmanager.secretAccessor" \
  --project your-project-id

# Bind the Kubernetes service account to the Google service account <a id="bind-the-kubernetes-service-account-to-the-google-service-account"></a>
gcloud iam service-accounts add-iam-policy-binding \
  n8n-secret-reader@your-project-id.iam.gserviceaccount.com \
  --role="roles/iam.workloadIdentityUser" \
  --member="serviceAccount:your-project-id.svc.id.goog[your-namespace/n8n-sa]"
```

**4. 创建 Kubernetes ServiceAccount**：

```yaml
apiVersion: v1
kind: ServiceAccount
metadata:
  name: n8n-sa
  namespace: your-namespace
  annotations:
    iam.gke.io/gcp-service-account: n8n-secret-reader@your-project-id.iam.gserviceaccount.com
```

**5. 安装 CSI Driver 和 GCP provider**：

```bash
# Install the CSI driver <a id="install-the-csi-driver"></a>
helm repo add secrets-store-csi-driver https://kubernetes-sigs.github.io/secrets-store-csi-driver/charts
helm install csi-secrets-store secrets-store-csi-driver/secrets-store-csi-driver \
  --namespace kube-system

# Install the GCP provider <a id="install-the-gcp-provider"></a>
kubectl apply -f https://raw.githubusercontent.com/GoogleCloudPlatform/secrets-store-csi-driver-provider-gcp/main/deploy/provider-gcp-plugin.yaml
```

**6. 创建 SecretProviderClass**：

```yaml
apiVersion: secrets-store.csi.x-k8s.io/v1
kind: SecretProviderClass
metadata:
  name: n8n-credentials-overwrite
  namespace: your-namespace
spec:
  provider: gcp
  parameters:
    secrets: |
      - resourceName: "projects/your-project-id/secrets/n8n-credentials-overwrite/versions/latest"
        path: "credentials-overwrite.json"
```

**7. 更新你的 n8n Deployment**：

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: n8n
  namespace: your-namespace
spec:
  template:
    spec:
      serviceAccountName: n8n-sa
      containers:
        - name: n8n
          image: n8nio/n8n:latest
          env:
            - name: CREDENTIALS_OVERWRITE_DATA_FILE
              value: /run/secrets/credentials-overwrite.json
          volumeMounts:
            - name: credentials-overwrite
              mountPath: /run/secrets/credentials-overwrite.json
              subPath: credentials-overwrite.json
              readOnly: true
      volumes:
        - name: credentials-overwrite
          csi:
            driver: secrets-store.csi.k8s.io
            readOnly: true
            volumeAttributes:
              secretProviderClass: n8n-credentials-overwrite
```

**轮换密钥**：

创建密钥的新版本：

```bash
echo -n '{"microsoftOutlookOAuth2Api":{"clientId":"NEW_CLIENT_ID","clientSecret":"NEW_CLIENT_SECRET"}}' | \
  gcloud secrets versions add n8n-credentials-overwrite \
    --data-file=- \
    --project your-project-id
```

由于 SecretProviderClass 引用的是 `versions/latest`，CSI 驱动会在下一次同步时获取新版本。重启 n8n Pod，让 n8n 读到更新后的文件。

## 相关资源

* [配置示例](/deploy/host-n8n/configure-n8n/basic-configuration/configuration-examples/)
