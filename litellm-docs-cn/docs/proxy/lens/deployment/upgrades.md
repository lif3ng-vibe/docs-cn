---
title: "升级 Lens"
description: "独立更新 Lens，同时保留其记录、凭据与恢复点。"
slug: "/proxy/lens/deployment/upgrades"
---

# 升级 Lens

选择一个可用的 [Lens 构件](./releases.md)，并阅读其迁移要求。只要契约兼容，Lens 与网关的版本就可以各自独立。关于能通过网关会话打开已安装 Lens UI 的仪表板构建，参见[将 Lens 接入 LiteLLM](./litellm.md)。

在改动持久化安装之前，先[备份并演练恢复](https://github.com/BerriAI/lens/blob/main/docs/backup.md)。完整保留当前安装所用的镜像、源码或安装包、环境变量文件，以及 ClickHouse 数据和 Keeper 状态。

维护窗口开始前，先暂停定时调查。Lens 0.13.0 不会在 UI 中展示调查，因此需要使用代理管理员凭据调用[调查 API](../api.md#use-the-api)：用 `GET /lens` 列出全部调查，用 `GET /lens/{id}` 读取每条调查保存的设置。向 `PUT /lens/admin/{id}` 发送完整设置对象并把 `enabled` 设为 `false`，再用 `POST /lens/admin/{id}/cancel` 取消所有排队或运行中的任务。只取消任务并不会停用它的调度。

## 从网关托管版 Lens 迁出

如果 Lens 的元数据仍存放在 PostgreSQL 中，请按照[元数据迁移指南](https://github.com/BerriAI/lens/blob/main/docs/migration.md)操作：停掉旧的写入方，检查导入计划，执行导入，并在启动新的 Lens 运行时之前核对已保存的身份标识与记录。如果元数据已经存放在 ClickHouse 中，则保留该数据库及其 Keeper 状态，不要再对它跑导入器

部署归属变更同样要求每份资源只由一个控制器管理。把捆绑安装的 Lens 部署从网关发布中拆分出来时，请使用 [Helm 归属转移流程](https://github.com/BerriAI/lens/blob/main/helm/lens/README.md#select-versions-independently)，并保留既有的资源名称、选择器、Secret 与卷

## 更新独立安装

使用 Compose 时，把保留的 `deploy/lens/.env` 中的 `LENS_IMAGE` 改成已验证的构件，然后在配套的 Lens 代码检出目录或安装包里应用该配置：

```sh
docker compose -f deploy/lens/compose.yaml up -d --wait
```

[快速上手](./local.md)安装会把 `.env` 放在下载的 `compose.yaml` 旁边，而该文件还没有 `LENS_IMAGE` 这一行。手工加上这一行并填入已验证的构件，例如 `LENS_IMAGE=ghcr.io/berriai/lens:0.13.0`，然后在该目录下应用配置：

```sh
docker compose up -d --wait
```

使用 Helm 时，保留原有的 release 名称、命名空间与 values，并按照 [Lens Helm 指南](https://github.com/BerriAI/lens/blob/main/helm/lens/README.md)更新 Lens 镜像或 chart。Helm 会凭借集群访问权限复用已生成的凭据；GitOps 则使用[预先创建的 Secret](./storage.md#gitops)

恢复调度之前，先完成[首次追踪检查](../deployment.md#check-the-installation)，打开一条此前保存的追踪记录和对应数据集，确认分析功能仍然可用。在 Developer 视图中，打开 **Settings > Models & analysis** 并选择 **Check configuration**；配置正常时会报告 **Analysis is configured**。在 Internal 视图中，确认 **Settings > Analysis models** 显示四个模型角色全部配置完毕。接入 LiteLLM 时，还要在嵌入页里验证常规推理是否正常，以及既有用户的权限范围是否保持不变

## 携带匹配数据回滚

验证完成之前，保留旧的构件与恢复点。切换镜像前，先确认回滚目标能够读取当前状态。若要退回写 PostgreSQL 的实现，需要配套的快照，并对期间新增的写入做对账；[迁移指南](https://github.com/BerriAI/lens/blob/main/docs/migration.md#interrupted-import-and-rollback)说明了这条边界

环境变量文件和 ClickHouse 卷务必保留。`docker compose down --volumes` 会删除已存储的 Lens 数据
