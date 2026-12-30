---
title: 用 Lambda MicroVM 在 EC2 上部署 Moyai
sidebar_label: EC2 快速上手
description: 用 Terraform 把 Moyai 部署在一台私有 EC2 主机上，在 Lambda MicroVM 里运行智能体命令，并验证一个会话能找回自己的文件。
---

<span id="ec2-with-lambda-microvm-computers" />

把这份快速上手用于你的第一次 AWS 部署。Moyai、Temporal 和一个 LiteLLM 网关运行在同一台私有 EC2 主机上。工作节点通过 LiteLLM 使用主机的 IAM 角色调用 Bedrock，并把 shell 与文件命令发给 Lambda MicroVM。单主机部署没有自动应用故障转移。

已有 EKS 集群时，请[用 Helm 安装 Moyai](./helm.md)。

## 基础设施

![EC2 与 Lambda 部署：HTTPS 入口指向 EC2，经 LiteLLM 调用 Bedrock 推理，Lambda MicroVM 执行工具，RDS 存应用数据，S3 存文件与检查点，EBS 存安装密钥与 Temporal。](./aws-infrastructure.svg)

[打开完整大图的 EC2 与 Lambda 基础设施图](./aws-infrastructure.svg)

浏览器经 HTTPS 负载均衡器访问 EC2。运维人员通过 Systems Manager 登录主机。RDS PostgreSQL 存储应用记录。S3 存储保存的文件与工作区检查点。加密的 EBS 存放安装密钥和 Temporal 的数据库。MicroVM 客户机没有 IAM 执行角色，也没有模型凭据。

## 开始之前

选择一个你的账号能在其中构建镜像并启动 **Lambda MicroVM** 的 AWS 区域。你还需要一个已启用的 Bedrock 模型或推理配置文件（inference profile）、一个已有的 Route 53 公有托管区、一个未被使用的主机名，以及创建该资源栈和运行 SSM 命令的权限。即使没有任务在跑，这个栈也会为主机、网络和存储产生费用。

安装 Git、AWS CLI、Terraform 1.9 或更新但不低于 2.0 的版本、带 AMD64 Buildx 构建器的 Docker，以及 [uv](https://docs.astral.sh/uv/)。从源码构建需要 Python 3.13、Node.js 22 或更新版本，以及 Rust 1.88 或更新版本。 {/* keep-python-version */}

## 1. 创建基础设施

```bash
git clone https://github.com/BerriAI/moyai.git
cd moyai
uv sync --frozen
aws sts get-caller-identity
cp deploy/aws/terraform.tfvars.example deploy/aws/terraform.tfvars
```

确认这是你想要的 AWS 账号。在 `deploy/aws/terraform.tfvars` 中设置资源名称、区域、主机名、Route 53 托管区、Bedrock 模型 ID 和允许的推理 ARN。跨区域推理配置文件需要同时填它自己的 ARN 和目标模型的 ARN。首次 apply 时保持 `moyai_image` 不设置。若要长期保留这套安装，先配置好加密的远端 Terraform state 与锁。

```bash
terraform -chdir=deploy/aws init
terraform -chdir=deploy/aws plan -out=installation.tfplan
terraform -chdir=deploy/aws apply installation.tfplan
```

## 2. 构建并固定应用镜像

构建镜像和部署脚本要使用同一份检出代码。在仓库根目录，把镜像发布到 Terraform 创建的 ECR 仓库。

```bash
MOYAI_REPOSITORY=$(terraform -chdir=deploy/aws output -raw application_repository)
MOYAI_REVISION=$(git rev-parse HEAD)
MOYAI_REGION=$(terraform -chdir=deploy/aws output -json quickstart | python3 -c 'import json,sys; print(json.load(sys.stdin)["region"])')

aws ecr get-login-password --region "$MOYAI_REGION" |
  docker login --username AWS --password-stdin "${MOYAI_REPOSITORY%%/*}"
docker buildx build --platform linux/amd64 \
  --build-arg MOYAI_BUILD_SHA="$MOYAI_REVISION" \
  --tag "$MOYAI_REPOSITORY:$MOYAI_REVISION" --push .
docker logout "${MOYAI_REPOSITORY%%/*}"

aws ecr describe-images --region "$MOYAI_REGION" \
  --repository-name "${MOYAI_REPOSITORY#*/}" \
  --image-ids "imageTag=$MOYAI_REVISION" \
  --query 'imageDetails[0].imageDigest' --output text
```

把 `terraform.tfvars` 里的 `moyai_image` 设为仓库 URL，后面跟上 `@` 和返回的 `sha256:` 摘要。然后应用更新后的配置。

```bash
terraform -chdir=deploy/aws plan -out=application.tfplan
terraform -chdir=deploy/aws apply application.tfplan
```

## 3. 安装并登录

在 Secrets Manager 中生成安装凭据，构建 ARM64 客户机镜像，并把服务装到 EC2 上。下面的第一条命令会搭建一个仅浏览器访问的安装。要在安装时启用 Slack，请在这一步提供 [Slack 设置](https://github.com/BerriAI/moyai/blob/main/deploy/aws/README.md#2-initialize-credentials-outside-terraform)。

```bash
uv run python deploy/aws/quickstart.py secrets
uv run python deploy/aws/quickstart.py image
uv run python deploy/aws/quickstart.py install
uv run python deploy/aws/quickstart.py status
terraform -chdir=deploy/aws output -raw app_url
```

`status` 报告安装成功后，打开 `app_url`。以 `admin` 身份登录，密码取自 Secrets Manager 中该安装的 runtime secret 里的 `WORKSPACE_PASSWORD`。运行 `terraform -chdir=deploy/aws output -raw runtime_secret_arn` 可以找到这个 secret。

## 4. 验证执行与恢复

[运行文件任务](./setup.md#check-the-model-connection)并下载结果。等会话的 VM 空闲并挂起后，在同一个对话里让 Moyai 读取该文件。在生命周期到期之前，同一台 VM 可以带着内存和进程原样恢复。

到期之后，一台替补 VM 会恢复最后一次被接受的 S3 文件系统检查点。请保留被引用的客户机镜像版本，并给检查点使用 S3 托管加密（SSE-S3）。要验收一次部署，需要同时测试挂起/恢复和到期后的恢复。[MicroVM 恢复验收](https://github.com/BerriAI/moyai/blob/main/docs/aws-lambda-microvms.md#slack-and-checkpointrestore-acceptance)

对已有安装的变更请遵循[维护流程](https://github.com/BerriAI/moyai/blob/main/deploy/docker/README.md#maintenance-upgrades)。要移除一次试用，请按 [AWS 资源清理指南](https://github.com/BerriAI/moyai/blob/main/deploy/aws/README.md#operations-upgrades-and-teardown)处理保留的存储桶、客户机镜像、ECR 镜像和备份。
