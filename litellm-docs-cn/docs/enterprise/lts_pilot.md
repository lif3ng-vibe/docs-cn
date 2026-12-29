---
title: 长期支持（LTS）
description: LiteLLM 每 12 周发布一条新的长期支持（LTS）版本线，并获得约 14 周的补丁支持。当前 LTS 版本线为 1.108。
---

# 长期支持（LTS）

LTS 版本线面向希望固定在一个版本上持续获得修复、而不必每周升级的部署。它的补丁集中在安全修复、重大 LLM 适配修复与重大成本追踪修复，也包括对部分新模型和新端点的支持。

我们计划每 12 周发布一条新的 LTS 版本线。新版本线发布后，上一条还会继续获得 2 周支持，给你留出升级时间。也就是说每条版本线大约有 14 周支持期。

当前 LTS 版本线为 1.108，我们计划支持到 2027 年 2 月 10 日前后。下一条是 1.120，计划在 2027 年 1 月 26 日前后发布。参见[发布公告](https://docs.litellm.ai/blog/lts-official)。{/* keep-version-note */}

每周发布节奏以及 minor 与 patch 版本的区别，参见[发布周期](../proxy/release_cycle.md)。

## 受支持的版本

LiteLLM 支持当前 LTS 版本线、新版本线发布后 2 周内的上一条 LTS 版本线，以及最近四个稳定 minor 版本线。其他版本线不再获得更新。政策细节见[版本支持](./version_support.md)。当前稳定版与 rc 版本见[发布说明](https://docs.litellm.ai/release_notes)。

## 停留在最新的 LTS 补丁

浮动镜像标签 `lts` 始终指向最新 LTS 版本线上的最新补丁。新的 LTS 版本线发布后，该标签会切过去并停在那里，即便上一条版本线随后又发了补丁也是如此。想在上一条版本线仍受支持的期间留在它上面，就固定（pin）那条线上的某个补丁，并在新补丁发布时更新固定版本。v1.111.0 之前，`litellm-database` 与 `litellm-non_root` 镜像使用相同的标签。

[LiteLLM v1.111.0](https://docs.litellm.ai/release_notes/v1.111.0/v1-111-0) 把这些变体合并进了标准镜像，标准镜像默认以非 root 运行。从该版本起的 LTS 发布，请使用标准镜像的 `lts` 标签。旧变体的 `lts` 标签仍可能指向更早的发布版本。各版本应使用哪个非 root 镜像，参见[按版本选择非 root 镜像](../proxy/docker_quick_start.md#non-root-docker-image)。

```bash
docker pull docker.litellm.ai/berriai/litellm:lts
```

想自己控制升级时机，就固定一个具体版本，比如 `1.108.2` 或 `1.108.2-lts`。当该版本是最新 LTS 发布时，这两个标签与 `lts` 指向同一个镜像。
