---
title: "Zep 凭据"
---


Zep 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Zep 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Zep](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-memoryzep/)
* [Zep Vector Store](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-vectorstorezep/)

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API key

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Zep 的 Cloud SDK 文档](https://help.getzep.com/install-sdks)。API 相关信息参见 [Zep 的 REST API 文档](https://getzep.github.io/zep/)。

查看 n8n 的 [Advanced AI](/build/integrate-ai/) 文档。

## 使用 API key <a id="using-api-key"></a>

配置此凭据需要一个至少含一个项目的 [Zep server](https://www.getzep.com/)，以及：

* **API URL**
* **API Key**

设置方式取决于你用的是 Zep Cloud 还是自托管的 Zep Open Source。

### Zep Cloud 设置 <a id="zep-cloud-setup"></a>

如果你使用 [Zep Cloud](https://app.getzep.com)，请按以下说明操作：

1. 在 Zep 中打开 **Project Settings**。
2. 在 **Project Keys** 区域，选择 **Add Key**。
3. 输入 **Key Name**，例如 `n8n integration`。
4. 选择 **Create**。
5. 复制该 key，作为 **API Key** 填入你的 n8n 集成。
6. 打开 **Cloud** 开关。

### 自托管 Zep Open Source 设置 <a id="self-hosted-zep-open-source-setup"></a>

:::caution
**功能可用性**

Zep 团队已于 2025 年 4 月[弃用开源的 Zep Community Edition](https://blog.getzep.com/announcing-a-new-direction-for-zeps-open-source-strategy/)。此日期之后这些说明可能不再适用。
:::

如果你在自托管 Zep Open Source，请按以下说明操作：

1. 把你 Zep 服务器的 JWT token 作为 **API Key** 填入 n8n。
2. 确保 **Cloud** 开关处于关闭状态。
3. 把你 Zep 服务器的 URL 填入 **API URL**。
