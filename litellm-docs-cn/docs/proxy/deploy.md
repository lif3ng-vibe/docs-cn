---
keywords: [gateway deployment, gateway deployment options, deploy litellm]
title: 部署 LiteLLM
sidebar_label: 概览
hide_table_of_contents: true
description: Helm、Terraform、容量规划、参考架构、生产就绪、升级与健康检查等部署指南。
---

import GitHubSourceCard from '@site/src/components/GitHubSourceCard';

# 部署 LiteLLM

在 Kubernetes 上使用 Helm，或在 AWS 与 GCP 上使用 Terraform 部署 LiteLLM。这些指南涵盖容量规划、网络设计与生产运维。

<GitHubSourceCard
  items={[
    {
      title: '部署清单',
      path: 'litellm/deploy',
      description: '在 GitHub 上浏览 Docker Compose、Kubernetes 与云部署文件。',
      href: 'https://github.com/BerriAI/litellm/tree/main/litellm/deploy',
    },
    {
      title: 'Helm values.yaml',
      path: 'litellm/deploy/helm/litellm/values.yaml',
      description: '查看 Helm chart 中副本、Ingress、数据库与 Redis 的全部默认值。',
      href: 'https://github.com/BerriAI/litellm/blob/main/litellm/deploy/helm/litellm/values.yaml',
    },
  ]}
/>

| 主题 | 页面 |
| --- | --- |
| [Docker](./docker_quick_start.md) | [非 root 镜像](./docker_quick_start.md#non-root-docker-image)：v1.111.0 之前可用 `litellm-non_root`；自 v1.111.0 起为标准 `litellm` |
| [Helm](https://docs.litellm.ai/docs/proxy/deploy/helm) | 使用 `values.yaml` 进行 Kubernetes 部署 |
| [Terraform](https://docs.litellm.ai/docs/proxy/deploy/terraform) | [AWS](https://docs.litellm.ai/docs/proxy/deploy/terraform)、[GCP](https://docs.litellm.ai/docs/proxy/deploy/terraform) |
| [容量与扩缩](https://docs.litellm.ai/docs/proxy/deploy/sizing) | [自动扩缩容](https://docs.litellm.ai/docs/proxy/deploy/autoscaling)、[PostgreSQL](./db_sizing.md)、[Redis](./redis_sizing.md)、[服务器调优](./server_tuning.md) |
| [参考架构](https://docs.litellm.ai/docs/proxy/deploy/architecture) | [云部署](https://docs.litellm.ai/docs/proxy/deploy/cloud/overview)、[Identity-Aware Proxy](https://docs.litellm.ai/docs/proxy/deploy/iap/overview)、[mTLS](https://docs.litellm.ai/docs/proxy/deploy/mtls)、[高可用](https://docs.litellm.ai/docs/proxy/deploy/ha/overview)、[多区域](./multi_region.md)、[全局控制面](./global_control_plane.md) |
| [生产最佳实践](./prod.md) | 生产配置与就绪检查 |
| [升级指南](https://docs.litellm.ai/docs/proxy/upgrade_guide) | 零停机升级与回滚 |
| [健康检查](./health.md) | Readiness 与 liveness 探针 |
