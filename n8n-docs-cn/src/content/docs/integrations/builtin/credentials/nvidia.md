---
title: "NVIDIA Nemotron 凭据"
---


NVIDIA Nemotron 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 NVIDIA Nemotron 的身份验证。

这些凭据可用于以下节点的身份验证：

* [NVIDIA Nemotron Chat Model](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-lmchatnvidia/)

一个凭据即可覆盖两种部署模式：

* **Cloud**：[build.nvidia.com](https://build.nvidia.com/) 上由 NVIDIA 托管的 Nemotron 模型。
* **Self-hosted NIM**：在你自己的基础设施上运行的 [NVIDIA Inference Microservice](https://docs.nvidia.com/nim/) 容器。

## 前置条件 <a id="prerequisites"></a>

云访问需要创建一个 [NVIDIA build](https://build.nvidia.com/) 账户。

自托管访问需要运行一个提供 OpenAI 规范兼容端点的 NIM 容器。设置指引参见 [NVIDIA NIM 文档](https://docs.nvidia.com/nim/)。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API key（连接到不强制身份验证的自托管 NIM 时可选）

## 相关资源 <a id="related-resources"></a>

可用 Nemotron 模型清单参见 NVIDIA 的 [build catalogue](https://build.nvidia.com/models)，自托管指引参见 [NIM 文档](https://docs.nvidia.com/nim/)。

## 使用 API key <a id="using-api-key"></a>

要配置此凭据，你需要：

* 一个 **Base URL**：要调用的 OpenAI 规范兼容端点。build.nvidia.com 云使用默认值 `https://integrate.api.nvidia.com/v1`，自托管则替换为你的 NIM URL（例如 `http://localhost:8000/v1`）。
* 一个 **API Key**：build.nvidia.com 云必填。不需要身份验证的自托管 NIM 可以留空。

为 build.nvidia.com 生成 API key 的步骤：

1. 登录你的 [NVIDIA build](https://build.nvidia.com/) 账户。
2. 在目录中打开一个 Nemotron 模型，选择 **Get API Key**。
3. 复制你的 key，填入 n8n 作为 **API Key**。

连接自托管 NIM 的步骤：

1. 把 **Base URL** 设为你的 NIM 端点，包含 `/v1` 路径（例如 `http://localhost:8000/v1`）。
2. 如果你的 NIM 需要身份验证，把 token 粘贴到 **API Key**；否则留空。
