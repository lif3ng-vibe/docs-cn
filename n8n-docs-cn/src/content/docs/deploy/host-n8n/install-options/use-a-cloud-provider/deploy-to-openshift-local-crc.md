---
title: "部署到 OpenShift Local（CRC）"
---


本指南带你把 n8n 部署到 OpenShift Local（CRC）——Red Hat 用于运行本地 OpenShift 集群的工具。它与 AWS/EKS 部署互为映照，但完全在你的本地机器上运行。它专为在本地 OpenShift 环境中测试 n8n 而设计，不产生云成本。

由于 OpenShift 本身消耗大量资源，你需要一台资源充裕的机器。

## OpenShift 概念与标准 Kubernetes 对照 <a id="openshift-concepts-vs-standard-kubernetes"></a>

OpenShift 构建在 Kubernetes 之上，但使用了不同的术语，且安全默认值更严格。如果你熟悉标准 Kubernetes，或熟悉面向托管 Kubernetes 服务（如 EKS）的指南，下表把等价概念对应起来，让你心中有数。

| 标准 Kubernetes / EKS        | OpenShift Local（CRC）                                    |
| ---------------------------- | --------------------------------------------------------- |
| `kubectl`                    | `oc`（OpenShift CLI，也能识别 `kubectl` 命令）            |
| Namespace                    | Project（同一概念，命令不同）                             |
| Ingress / LoadBalancer       | Route（内置于 OpenShift，无需控制器）                     |
| EBS StorageClass (gp3)       | CRC 内置存储供应器（无需配置）                            |
| RDS PostgreSQL               | 集群内 PostgreSQL，经 Helm（Bitnami）                     |
| ElastiCache Redis            | 集群内 Redis，经 Helm（Bitnami）                          |
| AWS S3                       | 集群内 MinIO（S3 兼容）                                   |
| Pod Identity / IRSA          | 经 Kubernetes Secret 使用访问密钥                         |
| AWS Load Balancer Controller | 不需要（Route 内置）                                      |
| OIDC / IAM                   | 不需要                                                    |
| 约 $135–400/月               | 免费（在你自己的机器上运行）                              |

## 前置条件 <a id="prerequisites"></a>

开始之前，确认你的机器具备：

* **CPU**：4 个及以上物理核心（不只是线程），支持虚拟化
* **内存**：至少 32 GB 以上空闲（CRC 会为它的 VM 预留 9 GB）
* **磁盘**：100 GB 空闲
* **操作系统**：Ubuntu（22.04 LTS 或更新）

## 准备 Ubuntu <a id="prepare-ubuntu"></a>

### 打开终端 <a id="open-a-terminal"></a>

按 `Ctrl+Alt+T`，或在应用程序菜单中搜索 **Terminal**。

本指南中的每条命令都输入到终端中，按 **Enter** 运行。

### 更新系统 <a id="update-your-system"></a>

先更新系统，避免依赖问题：

```shell
sudo apt update && sudo apt upgrade -y
```

:::note
**sudo**

`sudo` 意为"以管理员身份运行"。系统会提示你输入密码。你键入的字符不会显示在屏幕上，这是正常的。
:::

### 检查 CPU 虚拟化支持 <a id="check-cpu-virtualization-support"></a>

CRC 运行一台虚拟机。你的 CPU 必须支持硬件虚拟化：

```shell
egrep -c '(vmx|svm)' /proc/cpuinfo
```

* **输出 `0`**：虚拟化被禁用。进入 BIOS/UEFI 设置并启用 VT-x（Intel）或 AMD-V（AMD），然后重启再试。
* **输出 `1` 或更高**：可以继续。

### 安装 KVM 与 libvirt <a id="install-kvm-and-libvirt"></a>

KVM 是 Linux 内置的虚拟机管理程序（hypervisor）。CRC 用它来运行 OpenShift 集群虚拟机：

```shell
sudo apt install -y qemu-kvm libvirt-daemon-system libvirt-clients bridge-utils
```

安装 `virtiofsd`，CRC 需要它与集群虚拟机共享文件系统：

```shell
sudo apt install -y virtiofsd
```

启动 libvirt 服务并配置为开机自启：

```shell
sudo systemctl start libvirtd
sudo systemctl enable libvirtd
```

确认它正在运行：

```shell
sudo systemctl status libvirtd
```

应能看到绿色的 `Active: active (running)`。按 `q` 退出。

### 把用户加入所需用户组 <a id="add-user-to-required-groups"></a>

这样你就能使用 KVM 和 libvirt，而不必每条命令都输入 `sudo`：

```shell
sudo usermod -aG libvirt $USER
sudo usermod -aG kvm $USER
```

:::note
**警告**

**你必须注销并重新登录（或重启），这一步才会生效**。如果跳过，CRC 会报 "permission denied" 错误而失败。
:::

现在重启：

```shell
sudo reboot
```

重新登录后，打开终端并验证组成员身份：

```shell
groups
```

你应该能看到 `libvirt` 和 `kvm`。

### 安装 NetworkManager <a id="install-networkmanager"></a>

CRC 需要 NetworkManager 为集群的内部域名（`*.apps-crc.testing`、`api.crc.testing`）管理 DNS 条目：

```shell
sudo apt install -y network-manager
sudo systemctl start NetworkManager
sudo systemctl enable NetworkManager
```

确认它已连接：

```shell
nmcli general status
```

`STATE` 列应显示 `connected`。

## 安装工具 <a id="install-tools"></a>

### 获取 Red Hat 账号与 pull secret <a id="get-a-red-hat-account-and-pull-secret"></a>

CRC 需要一个免费的 Red Hat 账号来拉取容器镜像。

1. 如果你还没有 Red Hat 账号，[注册一个免费的 Red Hat 账号](https://console.redhat.com/)。
2. 在 [console.redhat.com/openshift/create/local](https://console.redhat.com/openshift/create/local) 页面，点击 **Download OpenShift Local**。
3. 选择 **Linux**，把 `.tar.xz` 文件下载到 `~/Downloads`。
4. 在 Red Hat 控制台的同一页面，点击 **Copy pull secret**。把它粘贴到一个文本文件中保存，稍后使用。

### 安装 CRC <a id="install-crc"></a>

在你的 Downloads 文件夹中打开终端。

```shell
cd ~/Downloads
```

解压压缩包。

```shell
tar xf crc-linux-amd64.tar.xz
```

把 `crc` 二进制文件移动到系统级位置，让它在任何终端都可用：

```shell
sudo mv crc-*-linux-amd64/crc /usr/local/bin/
```

验证安装：

```shell
crc version
```

终端应打印出版本号。

### 安装 Helm <a id="install-helm"></a>

Helm 用于把 n8n 和配套服务安装进集群：

```shell
curl https://raw.githubusercontent.com/helm/helm/main/scripts/get-helm-3 | bash
```

验证：

```shell
helm version
```

### 设置环境变量 <a id="set-environment-variables"></a>

```shell
export NAMESPACE=n8n-$(date +%Y%m%d)
echo "Namespace:$NAMESPACE"
```

:::note
**变量持久性**

这些变量只在当前终端会话内有效。每次打开新终端，请先重新运行这一行再继续。
:::

## 启动 OpenShift Local <a id="start-openshift-local"></a>

### 运行 CRC setup <a id="run-crc-setup"></a>

这一步只需运行一次。它会配置 KVM 网络、检查系统要求，并下载 CRC bundle（约 2.5 GB）：

```shell
crc setup
```

这需要几分钟。如果它报告缺少某些软件包，用 `sudo apt install -y <package-name>` 安装后重新运行。

### 配置 CRC 内存并启动集群 <a id="configure-crc-memory-and-start-the-cluster"></a>

CRC 默认给它的 VM 分配 9 GB 内存。n8n 及其配套服务需要更多余量。启动前把内存设为 14 GB：

```shell
crc config set memory 14336
```

这一步只需运行一次。该设置在 `crc stop` / `crc start` 循环之间保持有效。

**建议**：先把 pull secret 保存到文件，这样就不用每次粘贴：

```shell
# 打开文件，粘贴你的 pull secret（来自前文），然后 Ctrl+O 保存、Ctrl+X 退出 <a id="open-the-file-paste-your-pull-secret-from-earlier-then-ctrlo-to-save-ctrlx-to-exit"></a>
nano ~/pull-secret.txt

# 收紧权限，让只有你能读取 <a id="restrict-permissions-so-only-you-can-read-it"></a>
chmod 600 ~/pull-secret.txt
```

使用该文件启动 CRC：

```shell
crc start --pull-secret-file ~/pull-secret.txt
```

也可以不带该参数运行 `crc start`，在提示时粘贴 secret。

**这一步需要 10–15 分钟**。完成后你会看到类似：

```
Started the OpenShift cluster.

The server is accessible via web console at:
  https://console-openshift-console.apps-crc.testing

Log in as administrator:
  Username: kubeadmin
  Password: <generated-password>

Log in as user:
  Username: developer
  Password: developer
```

**现在就保存 `kubeadmin` 密码**。下一步会用到它。之后你也可以用 `crc console --credentials` 取回。

### 验证 DNS 解析 <a id="verify-dns-resolution"></a>

在 Ubuntu 上，CRC 会通过 NetworkManager 和 systemd-resolved 自动配置系统解析器，无需手动添加 `/etc/hosts` 条目。

验证 API 可达：

```shell
sudo ss -tlnp | grep 6443
```

你应该看到一个绑定在 `127.0.0.1:6443` 上的进程。如果没有输出，重新运行 `crc start`。如果 DNS 无法解析 `*.apps-crc.testing`，参见故障排查部分。

### 配置你的 shell <a id="configure-your-shell"></a>

CRC 把 `oc` CLI 打包在 VM 内。这条命令让它在你的终端中可用：

```shell
eval $(crc oc-env)
```

要永久生效，免得每次打开终端都要重新运行：

```shell
echo 'eval $(crc oc-env)' >> ~/.bashrc
source ~/.bashrc
```

验证 `oc` 可用：

```shell
oc version
```

### 登录集群 <a id="log-in-to-the-cluster"></a>

```shell
oc login -u kubeadmin -p <your-kubeadmin-password> https://api.crc.testing:6443
```

把 `<your-kubeadmin-password>` 替换为你[配置 CRC 内存并启动集群](#configure-crc-memory-and-start-the-cluster)时打印的密码。

确认已登录：

```shell
oc whoami
```

屏幕上应打印出 `kubeadmin`。

## 单实例部署 <a id="standalone-deployment"></a>

单实例模式用一个 pod 运行 n8n，搭配 SQLite，不需要外部数据库或 Redis。适合在本地探索 n8n 和测试工作流。

### 创建项目 <a id="create-the-project"></a>

在 OpenShift 中，**项目**（project）等同于 Kubernetes namespace：一个隔离的资源空间：

```shell
oc new-project $NAMESPACE
```

### 授予所需的安全权限 <a id="grant-the-required-security-permission"></a>

OpenShift 强制执行名为 **Security Context Constraints**（SCC）的严格安全策略。默认情况下，pod 不能以特定用户 ID 运行。n8n chart 以用户 ID `1000` 运行，所以必须显式允许。

请使用完整显式形式。简写的 `-z` 标志在某些 OpenShift 版本中可能静默失败：

```shell
oc adm policy add-scc-to-user anyuid \
  system:serviceaccount:$NAMESPACE:n8n
```

验证绑定已创建：

```shell
oc get rolebindings -n $NAMESPACE
```

你应该能看到一条引用 `system:openshift:scc:anyuid` 的绑定。

### 创建所需的 secret <a id="create-the-required-secret"></a>

```shell
oc create secret generic n8n-secrets \
  --namespace $NAMESPACE \
  --from-literal=N8N_ENCRYPTION_KEY="$(openssl rand -hex 32)" \
  --from-literal=N8N_HOST="localhost" \
  --from-literal=N8N_PORT="5678" \
  --from-literal=N8N_PROTOCOL="http"
```

**立即备份加密密钥**：

```shell
oc get secret n8n-secrets -n $NAMESPACE \
  -o jsonpath='{.data.N8N_ENCRYPTION_KEY}' | base64 --decode
```

复制该输出并存放到安全的地方。一旦丢失，工作流中所有已存储的凭据都将永久无法读取。

### 创建你的 values 文件 <a id="create-your-values-file"></a>

创建一个名为 `n8n-standalone-values.yaml` 的文件。你可以用 `nano`（一个简单的文本编辑器）：

```shell
nano n8n-standalone-values.yaml
```

粘贴以下内容，然后按 `Ctrl+O` 保存、`Ctrl+X` 退出：

```yaml
# n8n-standalone-values.yaml <a id="n8n-standalone-valuesyaml"></a>
# Single pod, SQLite database, no external dependencies. <a id="single-pod-sqlite-database-no-external-dependencies"></a>

queueMode:
  enabled: false

database:
  type: sqlite
  useExternal: false

redis:
  enabled: false

# PVC stores the SQLite database file. <a id="pvc-stores-the-sqlite-database-file"></a>
persistence:
  enabled: true
  size: 5Gi
  # No storageClassName needed — CRC provides a default storage provisioner.

secretRefs:
  existingSecret: "n8n-secrets"

service:
  type: ClusterIP
  port: 5678

# OpenShift: securityContext must be enabled so the pod runs as UID 1000 (node user) <a id="openshift-securitycontext-must-be-enabled-so-the-pod-runs-as-uid-1000-node-user"></a>
# with fsGroup 1000 (so the PVC is writable). The anyuid SCC granted above <a id="with-fsgroup-1000-so-the-pvc-is-writable-the-anyuid-scc-granted-above"></a>
# allows this. The seccompProfile line is removed from the chart template in <a id="allows-this-the-seccompprofile-line-is-removed-from-the-chart-template-in"></a>
# "Deploy n8n" because OpenShift 4.14+ rejects it even with anyuid. <a id="deploy-n8n-because-openshift-414-rejects-it-even-with-anyuid"></a>
securityContext:
  enabled: true

resources:
  main:
    requests:
      cpu: 100m
      memory: 256Mi
    limits:
      cpu: "1"
      memory: 1Gi

config:
  timezone: UTC
```

### 部署 n8n <a id="deploy-n8n"></a>

n8n Helm chart 在 pod spec 中硬编码了 `seccompProfile: RuntimeDefault`。OpenShift 4.14+ 会把它转换成一个已弃用的 alpha 注解，准入控制会拒绝它，即使已授予 `anyuid` SCC。解决办法是把 chart 拉取到本地、删掉那两行，再从修补后的副本安装。

**拉取并修补 chart**：

```shell
helm pull oci://ghcr.io/n8n-io/n8n-helm-chart/n8n --version 1.0.3 --untar
sed -i '/seccompProfile:/d; /type: RuntimeDefault/d' ~/n8n/templates/deployment-main.yaml

# 确认这些行已删除（应无输出） <a id="confirm-the-lines-are-gone-should-return-no-output"></a>
grep -n "seccomp\|RuntimeDefault" ~/n8n/templates/deployment-main.yaml
```

**从修补后的 chart 安装**：

```shell
helm install n8n ~/n8n/ \
  --namespace $NAMESPACE \
  --values n8n-standalone-values.yaml \
  --wait \
  --timeout 10m
```

### 通过端口转发访问 n8n <a id="access-n8n-using-port-forward"></a>

OpenShift Route 需要主机名，这会给本地单实例访问带来额外复杂度。端口转发更简单：

```shell
oc port-forward service/n8n-main --namespace $NAMESPACE 5678:5678
```

保持它运行，然后在浏览器中打开：

```
http://localhost:5678
```

n8n 会提示你创建所有者账号。

:::note
**停止隧道**

按 `Ctrl+C` 停止隧道。之后再次访问 n8n 时，重新运行 `port-forward` 命令即可。
:::

### 检查部署状态 <a id="check-deployment-status"></a>

```shell
oc get pods -n $NAMESPACE
```

预期输出：

```
NAME                       READY   STATUS    RESTARTS   AGE
n8n-main-7d9f8b-xxxx       1/1     Running   0          3m
```

**单实例部署到此完成**。

## 多实例队列模式 <a id="multi-instance-queue-mode"></a>

多实例队列模式运行多个 n8n pod，共享数据库、消息队列和对象存储。它需要 [n8n 企业版许可证](https://n8n.io/pricing/)。

本指南不使用 AWS 托管服务，而是使用集群内的等价组件，对应你在本地部署或客户 OpenShift 环境中会看到的东西：

| AWS 服务          | 本地等价组件                              |
| ----------------- | ----------------------------------------- |
| RDS PostgreSQL    | PostgreSQL（Bitnami Helm chart）          |
| ElastiCache Redis | Redis（Bitnami Helm chart）               |
| S3                | MinIO（S3 兼容，Bitnami Helm chart）      |

### 安装集群内服务 <a id="install-in-cluster-services"></a>

#### 创建项目并添加 Bitnami Helm 仓库 <a id="create-the-project-and-add-bitnami-helm-repo"></a>

```shell
oc new-project $NAMESPACE
```

添加 Bitnami chart 仓库（只需一次）：

```shell
helm repo add bitnami https://charts.bitnami.com/bitnami
helm repo update
```

#### 安装 PostgreSQL <a id="install-postgresql"></a>

在下面的命令中，把 `YourStrongPassword123` 替换成一个足够复杂的密码。

```shell
helm install postgresql bitnami/postgresql \
  --namespace $NAMESPACE \
  --set auth.username=n8n \
  --set auth.password='YourStrongPassword123' \
  --set auth.database=n8n_enterprise \
  --set global.compatibility.openshift.adaptSecurityContext=auto \
  --wait
```

:::note
**标志**

`global.compatibility.openshift.adaptSecurityContext=auto` 标志告诉 Bitnami 让 OpenShift 自动分配正确的用户 ID（避免 SCC 报错）。
:::

记下端点，集群内服务的端点是固定的：

```
postgresql.YOUR_NAMESPACE.svc.cluster.local
```

把 `YOUR_NAMESPACE` 替换为你实际的 `$NAMESPACE` 值（例如 `n8n-20260306`）。

#### 安装 Redis <a id="install-redis"></a>

```shell
helm install redis bitnami/redis \
  --namespace $NAMESPACE \
  --set auth.enabled=false \
  --set architecture=standalone \
  --set global.compatibility.openshift.adaptSecurityContext=auto \
  --wait
```

Redis 端点：`redis-master.$NAMESPACE.svc.cluster.local`

#### 安装 MinIO（S3 兼容存储） <a id="install-minio-s3-compatible-storage"></a>

在下面的命令中，把 `MinioStrongPassword123` 替换成一个足够复杂的密码。

```shell
helm install minio bitnami/minio \
  --namespace $NAMESPACE \
  --set auth.rootUser=minioadmin \
  --set auth.rootPassword='MinioStrongPassword123' \
  --set global.compatibility.openshift.adaptSecurityContext=auto \
  --wait
```

MinIO 端点：`http://minio:9000`（在同一 namespace 内，直接用服务名即可）

#### 在 MinIO 中创建 n8n 存储桶 <a id="create-the-n8n-storage-bucket-in-minio"></a>

MinIO 需要先创建存储桶，n8n 才能使用。用 MinIO 的 Web 控制台：

**打开 MinIO 控制台**：

```shell
oc port-forward svc/minio 9001:9001 -n $NAMESPACE
```

保持它运行，然后在浏览器中打开 `http://localhost:9001`。

使用以下凭据登录：

* **用户名**：`minioadmin`
* **密码**：`MinioStrongPassword123`

在控制台中：

1. 点击左侧边栏的 **Buckets** → **Create Bucket**
2. **Bucket Name**：`n8n-data`
3. 点击 **Create Bucket**

回到终端，按 `Ctrl+C` 停止端口转发。

### 部署 n8n <a id="deploy-n8n"></a>

#### 为 n8n 授予 SCC <a id="grant-scc-for-n8n"></a>

```shell
oc adm policy add-scc-to-user anyuid \
  system:serviceaccount:$NAMESPACE:n8n-enterprise
```

确认 `oc get rolebindings -n $NAMESPACE` 显示了 `system:openshift:scc:anyuid` 的绑定。

#### 创建所需的 secret <a id="create-required-secrets"></a>

```shell
# n8n 核心密钥 <a id="core-n8n-secrets"></a>
oc create secret generic n8n-enterprise-secrets \
  --namespace $NAMESPACE \
  --from-literal=N8N_ENCRYPTION_KEY="$(openssl rand -hex 32)" \
  --from-literal=N8N_HOST="localhost" \
  --from-literal=N8N_PORT="5678" \
  --from-literal=N8N_PROTOCOL="http"
```

**立即备份加密密钥**：

```shell
oc get secret n8n-enterprise-secrets -n $NAMESPACE \
  -o jsonpath='{.data.N8N_ENCRYPTION_KEY}' | base64 --decode
```

把该值存放到安全的地方。

在下面的命令中，把 `YourStrongPassword123` 和 `MinioStrongPassword123` 替换为前面步骤设置的密码。

```shell
# 数据库密码（必须与安装 PostgreSQL 时设置的一致） <a id="database-password-must-match-what-you-set-when-installing-postgresql"></a>
oc create secret generic n8n-enterprise-db-secret \
  --namespace $NAMESPACE \
  --from-literal=password='YourStrongPassword123'

# MinIO 凭据 <a id="minio-credentials"></a>
oc create secret generic n8n-minio-secret \
  --namespace $NAMESPACE \
  --from-literal=root-password='MinioStrongPassword123'
```

#### 创建 values 文件 <a id="create-values-file"></a>

创建 `n8n-multimain-ocp-values.yaml`。替换标注 `# <-- REPLACE` 的 **3 个占位值**：

```shell
nano n8n-multimain-ocp-values.yaml
```

```yaml
# n8n-multimain-ocp-values.yaml <a id="n8n-multimain-ocp-valuesyaml"></a>
# Multi-instance queue mode for OpenShift Local (CRC). <a id="multi-instance-queue-mode-for-openshift-local-crc"></a>
# Uses in-cluster PostgreSQL, Redis, and MinIO instead of AWS services. <a id="uses-in-cluster-postgresql-redis-and-minio-instead-of-aws-services"></a>
# Requires Enterprise license. <a id="requires-enterprise-license"></a>

# --- Enterprise license --- <a id="enterprise-license"></a>
license:
  enabled: true
  activationKey: "your-enterprise-license-key-here"  # <-- REPLACE

# --- Multi-main: 2 replicas (reduced for local resources) --- <a id="multi-main-2-replicas-reduced-for-local-resources"></a>
multiMain:
  enabled: true
  replicas: 2

# --- Queue mode: 2 worker pods --- <a id="queue-mode-2-worker-pods"></a>
queueMode:
  enabled: true
  workerReplicaCount: 2
  workerConcurrency: 5

# --- Webhook processors --- <a id="webhook-processors"></a>
webhookProcessor:
  enabled: true
  replicaCount: 1
  disableProductionWebhooksOnMainProcess: true

# --- PostgreSQL (in-cluster) --- <a id="postgresql-in-cluster"></a>
database:
  type: postgresdb
  useExternal: true
  host: "postgresql.YOUR_NAMESPACE.svc.cluster.local"   # <-- REPLACE YOUR_NAMESPACE
  port: 5432
  database: n8n_enterprise
  schema: "public"
  user: n8n
  passwordSecret:
    name: "n8n-enterprise-db-secret"
    key: "password"

# --- Redis (in-cluster, no TLS) --- <a id="redis-in-cluster-no-tls"></a>
redis:
  enabled: true
  useExternal: true
  host: "redis-master.YOUR_NAMESPACE.svc.cluster.local"  # <-- REPLACE YOUR_NAMESPACE
  port: 6379
  tls: false

# --- MinIO (S3-compatible, in-cluster) --- <a id="minio-s3-compatible-in-cluster"></a>
s3:
  enabled: true
  bucket:
    name: "n8n-data"
    region: "us-east-1"
  host: "http://minio:9000"
  auth:
    autoDetect: false
    accessKeyId: "minioadmin"
    secretAccessKeySecret:
      name: "n8n-minio-secret"
      key: "root-password"
  storage:
    mode: "s3"
    availableModes: "filesystem,s3"
  forcePathStyle: true

# --- Service account --- <a id="service-account"></a>
serviceAccount:
  create: true
  name: n8n
```

保存并退出 nano（`Ctrl+O`、`Ctrl+X`）。

**部署之前**，把两处 `YOUR_NAMESPACE` 占位符替换为你实际的 namespace 值：

```shell
# 查看你的 namespace 值 <a id="check-your-namespace-value"></a>
echo $NAMESPACE

# 在文件中替换（会自动编辑文件） <a id="replace-in-the-file-this-edits-it-automatically"></a>
sed -i "s/YOUR_NAMESPACE/$NAMESPACE/g" n8n-multimain-ocp-values.yaml
```

验证替换结果：

```shell
grep "svc.cluster.local" n8n-multimain-ocp-values.yaml
```

两行都应显示你实际的 namespace 名称，而不是 `YOUR_NAMESPACE`。

#### 部署 n8n <a id="deploy-n8n"></a>

如果你之前没有修补过 chart，先拉取并修补：

```shell
helm pull oci://ghcr.io/n8n-io/n8n-helm-chart/n8n --version 1.0.3 --untar
sed -i '/seccompProfile:/d; /type: RuntimeDefault/d' ~/n8n/templates/deployment-main.yaml
grep -n "seccomp\|RuntimeDefault" ~/n8n/templates/deployment-main.yaml  # 应无输出
```

从修补后的 chart 安装：

```shell
helm install n8n ~/n8n/ \
  --namespace $NAMESPACE \
  --values n8n-multimain-ocp-values.yaml \
  --wait \
  --timeout 15m
```

#### 创建 Route 供外部访问 <a id="create-a-route-for-external-access"></a>

在 OpenShift 中，**Route** 把服务暴露给外部世界。它等价于 Kubernetes 的 Ingress 或 LoadBalancer，不需要额外的控制器：

```shell
oc expose svc/n8n-main -n $NAMESPACE
```

获取 URL：

```shell
export ROUTE=$(oc get route n8n-main -n $NAMESPACE -o jsonpath='{.spec.host}')
echo "n8n URL: http://$ROUTE"
```

URL 类似：`http://n8n-main-n8n-20260306.apps-crc.testing`

#### 更新 host secret <a id="update-the-host-secret"></a>

n8n 需要知道自己的公开 URL。用 Route 主机名更新 secret，然后重启 pod：

```shell
ENCRYPTION_KEY=$(oc get secret n8n-enterprise-secrets -n $NAMESPACE \
  -o jsonpath='{.data.N8N_ENCRYPTION_KEY}' | base64 --decode)

oc create secret generic n8n-enterprise-secrets \
  --namespace $NAMESPACE \
  --from-literal=N8N_ENCRYPTION_KEY="$ENCRYPTION_KEY" \
  --from-literal=N8N_HOST="$ROUTE" \
  --from-literal=N8N_PORT="5678" \
  --from-literal=N8N_PROTOCOL="http" \
  --dry-run=client -o yaml | oc apply -f -

oc rollout restart deployment -n $NAMESPACE
```

等待 rollout 完成：

```shell
oc rollout status deployment/n8n-main -n $NAMESPACE
```

#### 确认所有 pod 都在运行 <a id="verify-all-pods-are-running"></a>

```shell
oc get pods -n $NAMESPACE
```

预期输出（全部 `Running`）：

```
NAME                                    READY   STATUS    RESTARTS   AGE
n8n-main-xxxx-aaaa                      1/1     Running   0          5m
n8n-main-xxxx-bbbb                      1/1     Running   0          5m
n8n-worker-xxxx-aaaa                    1/1     Running   0          5m
n8n-worker-xxxx-bbbb                    1/1     Running   0          5m
n8n-webhook-processor-xxxx-aaaa         1/1     Running   0          5m
postgresql-0                            1/1     Running   0          15m
redis-master-0                          1/1     Running   0          15m
minio-xxxx-xxxx                         1/1     Running   0          15m
```

在浏览器中打开上文打印的 URL。

**多实例部署到此完成**。

## 更新 n8n <a id="updating-n8n"></a>

要修改配置或升级 chart 版本，请拉取并重新修补新的 chart 版本，然后升级：

```shell
# 删除本地旧的 chart 副本 <a id="remove-the-old-local-chart-copy"></a>
rm -rf ~/n8n/

# 拉取并修补新版本 <a id="pull-and-patch-the-new-version"></a>
helm pull oci://ghcr.io/n8n-io/n8n-helm-chart/n8n --version <new-version> --untar
sed -i '/seccompProfile:/d; /type: RuntimeDefault/d' ~/n8n/templates/deployment-main.yaml

# 单实例 <a id="standalone"></a>
helm upgrade n8n ~/n8n/ \
  --namespace $NAMESPACE \
  --values n8n-standalone-values.yaml

# 多实例 <a id="multi-instance"></a>
helm upgrade n8n ~/n8n/ \
  --namespace $NAMESPACE \
  --values n8n-multimain-ocp-values.yaml
```

## 停止与恢复 CRC <a id="stopping-and-resuming-crc"></a>

CRC 不必在两次使用之间删除。你可以停止并重新启动它：

```shell
# 停止集群（保存状态） <a id="stop-the-cluster-saves-state"></a>
crc stop

# 之后再次启动 <a id="start-it-again-later"></a>
crc start
```

重启后，重新运行：

```shell
eval $(crc oc-env)
export NAMESPACE=n8n-YYYYMMDD   # 使用你最初部署的日期
oc login -u kubeadmin -p <password> https://api.crc.testing:6443
```

## 故障排查 <a id="troubleshooting"></a>

### `crc setup` 失败，报 "libvirt not found" <a id="crc-setup-fails-with-libvirt-not-found"></a>

```shell
sudo apt install -y qemu-kvm libvirt-daemon-system libvirt-clients
sudo systemctl start libvirtd
```

然后重新运行 `crc setup`。

### `crc start` 失败，报 "insufficient memory" <a id="crc-start-fails-with-insufficient-memory"></a>

CRC 需要至少 9 GB 空闲内存。关闭其他应用后再试。如果你[按说明配置了 CRC 内存](#configure-crc-memory-and-start-the-cluster)，CRC 已被配置为使用 14 GB。

### n8n pod 卡在 `Pending`，或从未创建，报 SCC 错误 <a id="n8n-pod-stuck-in-pending-or-never-created-scc-error"></a>

查看事件中的报错：

```shell
oc get events -n $NAMESPACE --sort-by='.lastTimestamp' | tail -20
```

如果你看到 `unable to validate against any security context constraint` 或 `seccomp may not be set`，说明 chart 中硬编码的 `seccompProfile: RuntimeDefault` 被拒绝了。OpenShift 4.14+ 会把它转换成一个已弃用的 alpha 注解，即使已授予 `anyuid` SCC，准入控制也会拒绝。

**1. 用显式形式授予 anyuid**（`-z` 简写可能静默失败）：

```shell
# 单实例 <a id="for-standalone"></a>
oc adm policy add-scc-to-user anyuid \
  system:serviceaccount:$NAMESPACE:n8n

# 多实例 <a id="for-multi-instance"></a>
oc adm policy add-scc-to-user anyuid \
  system:serviceaccount:$NAMESPACE:n8n-enterprise
```

验证：运行 `oc get rolebindings -n $NAMESPACE`。你应该能看到 `system:openshift:scc:anyuid` 的绑定。

**2. 本地拉取 chart 并移除 `seccompProfile` 行**：

```shell
helm pull oci://ghcr.io/n8n-io/n8n-helm-chart/n8n --version 1.0.3 --untar
sed -i '/seccompProfile:/d; /type: RuntimeDefault/d' ~/n8n/templates/deployment-main.yaml

# 确认已删除（应无输出） <a id="confirm-theyre-gone-should-return-no-output"></a>
grep -n "seccomp\|RuntimeDefault" ~/n8n/templates/deployment-main.yaml
```

**3. 卸载后从修补过的 chart 重新安装**：

```shell
helm uninstall n8n -n $NAMESPACE
helm install n8n ~/n8n/ \
  --namespace $NAMESPACE \
  --values n8n-standalone-values.yaml \
  --wait \
  --timeout 10m
```

### Route URL 返回 "Application not available" <a id="route-url-returns-application-not-available"></a>

pod 可能仍在启动。检查：

```shell
oc get pods -n $NAMESPACE
oc rollout status deployment/n8n-main -n $NAMESPACE
```

同时确认 Route 存在：

```shell
oc get route -n $NAMESPACE
```

### n8n pod 卡在 `Pending`，报 `Insufficient memory` <a id="n8n-pod-stuck-in-pending-with-insufficient-memory"></a>

CRC 节点没有足够的空闲内存来调度该 pod。

**解决办法**：调大 CRC 的 VM 内存并重启：

```shell
crc stop
crc config set memory 14336
crc start
```

CRC 重启后，pod 应能自动调度。如果几分钟后 pod 仍处于 pending，删除它以强制重新调度：

```shell
oc delete pod -n $NAMESPACE -l app.kubernetes.io/component=main
```

如果你的机器腾不出 14 GB，也可以在 `n8n-standalone-values.yaml` 中调低 pod 的内存请求：

```yaml
resources:
  main:
    requests:
      memory: 256Mi
```

然后升级：`helm upgrade n8n ~/n8n/ -n $NAMESPACE -f n8n-standalone-values.yaml`

### DNS 无法解析 `.apps-crc.testing` 或 `api.crc.testing` <a id="dns-not-resolving-apps-crctesting-or-apicrctesting"></a>

在 Ubuntu 上，CRC 会自动配置 DNS。如果失败，重启 NetworkManager：

```shell
sudo systemctl restart NetworkManager
```

如果仍然不行，手动添加条目（CRC 的流量经 `127.0.0.1` 路由）：

```shell
sudo tee -a /etc/hosts <<EOF
127.0.0.1 api.crc.testing
127.0.0.1 console-openshift-console.apps-crc.testing
127.0.0.1 oauth-openshift.apps-crc.testing
127.0.0.1 default-route-openshift-image-registry.apps-crc.testing
EOF
```

:::note
**子域名**

在多实例部分暴露 Route 时，会创建新的 `*.apps-crc.testing` 子域名。如果你的浏览器无法访问它们，把这些子域名加入 `/etc/hosts` 并指向 `127.0.0.1`。
:::

### n8n pod 崩溃，向 `/home/node/.n8n/` 写入时报 `EACCES: permission denied` <a id="n8n-pod-crashes-with-eacces-permission-denied-writing-to-homenoden8n"></a>

这说明 pod 以 OpenShift 随机分配的 UID 运行，而不是 UID 1000（n8n 镜像期望的 `node` 用户）。当 values 中设置了 `securityContext.enabled: false` 却没有 `runAsUser: 1000` 和 `fsGroup: 1000` 时会发生：OpenShift 分配一个随机 UID，无法写入 PVC。

**解决办法**：确保 values 文件中设置了 `securityContext.enabled: true`，并且 chart 已修补以移除 `seccompProfile`（参见上文的 SCC 错误部分）。两者必须同时满足。

### 查看 pod 日志 <a id="view-pod-logs"></a>

```shell
# 主进程 <a id="main-process"></a>
oc logs -n $NAMESPACE -l app.kubernetes.io/component=main --tail=50

# worker <a id="workers"></a>
oc logs -n $NAMESPACE -l app.kubernetes.io/component=worker --tail=50

# webhook 处理器 <a id="webhook-processors"></a>
oc logs -n $NAMESPACE -l app.kubernetes.io/component=webhook-processor --tail=50
```

### namespace 中的全部事件 <a id="all-events-in-the-namespace"></a>

```shell
oc get events -n $NAMESPACE --sort-by='.lastTimestamp'
```

## 快速参考 <a id="quick-reference"></a>

### 重新打开终端后重新导出变量 <a id="re-export-variables-after-reopening-terminal"></a>

```shell
eval $(crc oc-env)
export NAMESPACE=n8n-YYYYMMDD   # 使用你最初部署的日期
oc login -u kubeadmin -p <password> https://api.crc.testing:6443
```

### 检查集群状态 <a id="check-cluster-status"></a>

```shell
crc status
```

### 打开 OpenShift Web 控制台 <a id="open-the-openshift-web-console"></a>

```shell
crc console
```

用 `kubeadmin` / 你的密码登录，即可图形化查看所有正在运行的内容。

### 需要保存的东西 <a id="things-to-save"></a>

| 条目                            | 为什么重要                                    |
| ------------------------------- | --------------------------------------------- |
| `kubeadmin` 密码                | 登录集群                                      |
| n8n 加密密钥                    | 丢失即所有已存储凭据无法读取                  |
| `n8n-standalone-values.yaml`    | `helm upgrade` 必需                           |
| `n8n-multimain-ocp-values.yaml` | `helm upgrade` 必需                           |
| MinIO root 密码                 | 访问 MinIO 控制台                             |
| PostgreSQL 密码                 | 访问数据库                                    |

## 后续步骤 <a id="next-steps"></a>

* 进一步了解 n8n 的[配置](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/)与[扩缩容](/deploy/host-n8n/configure-n8n/scaling/)。
* 或者开始探索 n8n 的用法：试试[快速开始](/build-your-first-workflow/)。

## 相关资源

* [使用云提供商](/deploy/host-n8n/install-options/use-a-cloud-provider/)
* [DigitalOcean](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-digital-ocean/)
* [Heroku](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-heroku/)
* [Hetzner Cloud](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-hetzner/)
* [AWS](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-aws/)
* [Azure](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-azure/)
* [Google Cloud Run](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-google-cloud-run/)
* [Google Kubernetes Engine](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-google-kubernetes/)
* [使用 Docker Compose](/deploy/host-n8n/install-options/use-a-cloud-provider/use-docker-compose/)

