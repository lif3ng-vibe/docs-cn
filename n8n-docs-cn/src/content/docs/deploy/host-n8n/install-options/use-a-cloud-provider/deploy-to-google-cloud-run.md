---
title: "部署到 Google Cloud Run"
---


本托管指南演示如何在 Google Cloud Run（一种无服务器容器运行时）上自托管 n8n。如果你刚接触 n8n、不需要生产级部署，可以直接用下方的"简单模式"部署。反之，如果你打算大规模使用这个 n8n 部署，请参阅下文的"持久模式"说明。

你还可以启用通过 OAuth 访问 Google Workspace（如 Gmail 和 Drive）的能力，把这些服务用作 n8n 工作流的工具。授予 n8n 访问权限的操作说明见本文档末尾。

如果你想改为部署到 Google Kubernetes Engine（GKE），可以参考[这些说明](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-google-kubernetes/)。

:::note
**自托管知识前置条件**

自托管 n8n 需要一定的技术知识，包括：

* 搭建和配置服务器与容器
* 管理应用资源与扩缩容
* 保护服务器与应用安全
* 配置 n8n

n8n 建议只有专家用户才自行托管。操作失误可能导致数据丢失、安全问题与停机。如果你没有管理服务器的经验，n8n 推荐 [n8n Cloud](https://n8n.io/cloud/)。
:::

:::note
**稳定版与 Beta 版**

n8n 大多数周都会发布新的次版本。`stable` 版本面向生产使用；`beta` 是最新的发布版本，可能不稳定。如需报告问题，请使用[论坛](https://community.n8n.io/c/questions/12)。

当前 `stable`：3.7.5 当前 `beta`：3.8.1
:::

## 开始之前：获取一个 Google Cloud 项目 <a id="before-you-begin-get-a-google-cloud-project"></a>

如果你还没有创建 Google Cloud 项目，请[先完成这一步](https://developers.google.com/workspace/guides/create-project)（并确保项目已启用结算；即使你的 Cloud Run 服务免费运行，也必须激活结算才能部署）。否则，请前往你想部署 n8n 的项目。

## 简单模式 <a id="easy-mode"></a>

这是在 Cloud Run 上部署 n8n 最快的方式。这种部署中 n8n 的数据保存在内存里，因此只建议用于演示。**只要这个 Cloud Run 服务扩缩到零实例或被重新部署，n8n 数据就会丢失**。如果你需要生产级部署，请参阅下文的持久模式说明。

如果你还没有创建 Google Cloud 项目，请[先完成这一步](https://developers.google.com/workspace/guides/create-project)（并确保项目已启用结算；即使你的 Cloud Run 服务将免费运行，也必须启用结算才能部署）。否则，请前往你想部署 n8n 的项目。

打开 Cloud Shell 终端（在 Google Cloud 控制台中，依次按 "G" 再按 "S"，或点击右上角的终端图标）。

会话打开后，你可能需要先运行这条命令登录（并按它提示的步骤操作）：

```sh
gcloud auth login
```

你也可以显式启用 Cloud Run API（即使不这样做，部署时它也会询问你是否启用）：

```sh
gcloud services enable run.googleapis.com
```

:::caution
**必需：自定义健康检查端点**

Google Cloud Run 为自己的健康检查保留了 `/healthz`。n8n 默认使用这个路径，可能产生冲突，导致工作流画布出现连接问题。解决办法是把 `N8N_ENDPOINT_HEALTH` 环境变量设为一个自定义路径（下方的部署命令中已包含）。
:::

部署 n8n：

```sh
gcloud run deploy n8n \
    --image=n8nio/n8n \
    --region=us-west1 \
    --allow-unauthenticated \
    --port=5678 \
    --no-cpu-throttling \
    --memory=2Gi \
    --set-env-vars="N8N_ENDPOINT_HEALTH=health"
```

（可以把 "us-west1" 换成你偏好的任意区域）

部署完成后，另开一个标签页前往 Service URL。n8n 可能仍在加载，你会看到 "n8n is starting up. Please wait" 的提示，稍等片刻就会出现 n8n 登录界面。

可选：如果你想让这个 n8n 服务尽可能长时间地运行以避免数据丢失，可以把手动扩缩设为 1，防止它自动缩到 0。

```sh
gcloud run deploy n8n \
    --image=n8nio/n8n \
    --region=us-west1 \
    --allow-unauthenticated \
    --port=5678 \
    --no-cpu-throttling \
    --memory=2Gi \
    --scaling=1 \
    --set-env-vars="N8N_ENDPOINT_HEALTH=health"
```

这并不能完全避免数据丢失，例如 Cloud Run 服务被重新部署/更新时。如果你要真正持久化的数据，请参阅下文挂载数据库的说明。

## 持久模式 <a id="durable-mode"></a>

以下说明面向更持久、生产级的 n8n Cloud Run 部署。它包括用于持久化的数据库和存放敏感数据的 Secret Manager 等资源。

如果你想通过 Terraform 部署下面这套配置，可以参考这个[示例](https://github.com/ryanpei/n8n-hosting/tree/main/google-cloud-run)，它部署的配置与下文相同（但不包括 Google Workspace 工具的 OAuth 设置）。

## 启用 API 并设置环境变量 <a id="enable-apis-and-set-env-vars"></a>

打开 Cloud Shell 终端（在 Google Cloud 控制台中，依次按 "G" 再按 "S"，或点击右上角的终端图标），在终端会话中运行这些命令：

```sh
## 你可能需要先登录 <a id="you-may-need-to-login-first"></a>
gcloud auth login

gcloud services enable run.googleapis.com
gcloud services enable sqladmin.googleapis.com
gcloud services enable secretmanager.googleapis.com
```

你还需要为后续步骤设置一些环境变量：

```sh
export PROJECT_ID=your-project
export REGION=region-where-you-want-this-deployed
```

## 搭建你的 Postgres 数据库 <a id="setup-your-postgres-database"></a>

运行这条命令创建 Postgres 数据库实例（需要几分钟完成；另外记得把 root 密码字段改成你自己想要的密码）：

```sh
gcloud sql instances create n8n-db \
    --database-version=POSTGRES_17 \
    --tier=db-f1-micro \
    --region=$REGION \
    --root-password="change-this-password" \
    --storage-size=10GB \
    --availability-type=ZONAL \
    --no-backup \
    --storage-type=HDD
```

完成后，即可添加 n8n 要使用的数据库：

```sh
gcloud sql databases create n8n --instance=n8n-db
```

为 n8n 创建数据库用户（当然要改掉密码值）：

```sh
gcloud sql users create n8n-user \
    --instance=n8n-db \
    --password="change-this-password"
```

你可以把这个 n8n-user 的密码保存到一个文件里，供下一步存入 Secret Manager 时使用。之后务必删除这个文件。

## 把敏感数据存入 Secret Manager <a id="store-sensitive-data-in-secret-manager"></a>

虽然不是必需，但强烈建议把敏感数据存进 Secrets Manager。

为数据库密码创建一个 secret（把 "/your/password/file" 替换成你上一步为 n8n-user 密码创建的文件）：

```sh
gcloud secrets create n8n-db-password \
    --data-file=/your/password/file \
    --replication-policy="automatic"
```

创建一个加密密钥（你可以用自己已有的，本示例随机生成一个）：

```sh
openssl rand -base64 -out my-encryption-key 42
```

为这个加密密钥创建一个 secret（如果你用自己的密钥，请替换 "my-encryption-key"）：

```sh
gcloud secrets create n8n-encryption-key \
    --data-file=my-encryption-key \
    --replication-policy="automatic"
```

现在可以删除你创建的 my-encryption-key 和数据库密码文件了。这些值已安全地存放在 Secret Manager 中。

## 为 Cloud Run 创建服务账号 <a id="create-a-service-account-for-cloud-run"></a>

你希望这个 Cloud Run 服务只能访问它需要的资源。以下命令会创建服务账号，并添加访问 secret 和数据库所需的权限：

```sh
gcloud iam service-accounts create n8n-service-account \
    --display-name="n8n Service Account"

gcloud secrets add-iam-policy-binding n8n-db-password \
    --member="serviceAccount:n8n-service-account@$PROJECT_ID.iam.gserviceaccount.com" \
    --role="roles/secretmanager.secretAccessor"

gcloud secrets add-iam-policy-binding n8n-encryption-key \
    --member="serviceAccount:n8n-service-account@$PROJECT_ID.iam.gserviceaccount.com" \
    --role="roles/secretmanager.secretAccessor"

gcloud projects add-iam-policy-binding $PROJECT_ID \
    --member="serviceAccount:n8n-service-account@$PROJECT_ID.iam.gserviceaccount.com" \
    --role="roles/cloudsql.client"
```

## 部署 Cloud Run 服务 <a id="deploy-the-cloud-run-service"></a>

现在可以部署你的 n8n 服务了：

```sh
gcloud run deploy n8n \
    --image=n8nio/n8n:latest \
    --command="/bin/sh" \
    --args="-c,sleep 5;n8n start" \
    --region=$REGION \
    --allow-unauthenticated \
    --port=5678 \
    --memory=2Gi \
    --no-cpu-throttling \
    --set-env-vars="N8N_PORT=5678,N8N_PROTOCOL=https,N8N_ENDPOINT_HEALTH=health,DB_TYPE=postgresdb,DB_POSTGRESDB_DATABASE=n8n,DB_POSTGRESDB_USER=n8n-user,DB_POSTGRESDB_HOST=/cloudsql/$PROJECT_ID:$REGION:n8n-db,DB_POSTGRESDB_PORT=5432,DB_POSTGRESDB_SCHEMA=public,GENERIC_TIMEZONE=UTC,QUEUE_HEALTH_CHECK_ACTIVE=true" \
    --set-secrets="DB_POSTGRESDB_PASSWORD=n8n-db-password:latest,N8N_ENCRYPTION_KEY=n8n-encryption-key:latest" \
    --add-cloudsql-instances=$PROJECT_ID:$REGION:n8n-db \
    --service-account=n8n-service-account@$PROJECT_ID.iam.gserviceaccount.com
```

部署完成后，另开一个标签页前往 Service URL。你应该会看到 n8n 登录界面。

## 故障排查 <a id="troubleshooting"></a>

如果你看到 "Cannot GET /" 界面，通常说明 n8n 还在启动中。刷新页面，最终应该能加载出来。

## （可选）把 Google Workspace 服务启用为 n8n 工具 <a id="optional-enabling-google-workspace-services-as-n8n-tools"></a>

如果你想用 Google Workspace 服务（Gmail、Calendar、Drive 等）作为 n8n 中的工具，建议设置 OAuth 来访问这些服务。

先确保启用你要用到的各 API：

```sh
## 启用你需要的任意 API <a id="enable-whichever-apis-you-need"></a>
## 注意：如果要用 Sheets/Docs，仅启用 Drive 是不够的；这些服务各有自己的 API <a id="note-if-you-want-sheetsdocs-its-not-enough-to-just-enable-drive-these-services-each-have-their-own-api"></a>
gcloud services enable gmail.googleapis.com
gcloud services enable drive.googleapis.com
gcloud services enable sheets.googleapis.com
gcloud services enable docs.googleapis.com
gcloud services enable calendar-json.googleapis.com
```

带着必要的 OAuth 回调 URL 环境变量重新部署 Cloud Run 上的 n8n：

```sh
export SERVICE_URL="your-n8n-service-URL"
## 例如 https://n8n-12345678.us-west1.run.app <a id="eg-httpsn8n-12345678us-west1runapp"></a>

gcloud run services update n8n \
    --region=$REGION \
    --update-env-vars="N8N_HOST=$(echo $SERVICE_URL | sed 's/https:\/\///'),N8N_WEBHOOK_URL=$SERVICE_URL,N8N_EDITOR_BASE_URL=$SERVICE_URL"
```

`N8N_WEBHOOK_URL` 从 n8n 2.30.0 起可用；更早的版本请使用 `WEBHOOK_URL`。

最后，你还必须为这些服务设置 OAuth。访问 `https://console.cloud.google.com/auth` 并按以下步骤操作：

1. 如果显示 "Get Started" 按钮（即你尚未在此 Cloud 项目中设置过 OAuth），点击它。
2. 在 "App Information" 中，填入你偏好的 "App Name" 和 "User Support Email"。
3. 在 "Audience" 中，如果你只打算让同一个 Google Workspace 内的用户访问，选择 "Internal"；否则可选 "External"。
4. 填写 "Contact Information"。
5. 如果你选择了 "External"，请点击 "Audience" 并添加需要授权访问的测试用户。
6. 点击 "Clients" > "Create client"，"Application type" 选择 "Web application"，把你的 n8n 服务 URL 填入 "Authorized JavaScript origins"，并把 "/rest/oauth2-credential/callback" 填入 "Authorized redirect URIs"（其中 YOUR-N8N-URL 也是 n8n 服务 URL，例如 `https://n8n-12345678.us-west1.run.app/rest/oauth2-credential/callback`）。务必下载创建好的客户端 JSON 文件，因为它包含 client secret，之后你在控制台里将无法再查看。
7. 点击 "Data Access"，添加你希望 n8n 访问的 scope（例如要访问 Google Sheets，需要 `https://googleapis.com/auth/drive.file` 和 `https://googleapis.com/auth/spreadsheets`）。
8. 现在你应该就能使用这些 Workspace 服务了。可以登录 n8n、为相应服务添加一个工具，并用第 6 步 OAuth 客户端 JSON 文件中的信息填入其凭据来验证是否可用。

## 相关资源

* [使用云提供商](/deploy/host-n8n/install-options/use-a-cloud-provider/)
* [DigitalOcean](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-digital-ocean/)
* [Heroku](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-heroku/)
* [Hetzner Cloud](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-hetzner/)
* [AWS](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-aws/)
* [Azure](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-azure/)
* [Google Kubernetes Engine](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-google-kubernetes/)
* [OpenShift Local（CRC）](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-openshift-local-crc/)
* [使用 Docker Compose](/deploy/host-n8n/install-options/use-a-cloud-provider/use-docker-compose/)

